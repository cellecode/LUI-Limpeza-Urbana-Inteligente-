import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, firstValueFrom, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CredenciaisLogin, PerfilUsuario, Sessao, Usuario } from '../models';
import { RegistroEstadoService } from '../data/registro-estado.service';
import { ToastService } from '../ui/toast.service';

type Armazenamento = 'local' | 'sessao';

/**
 * Sessão do usuário: login, persistência do token (localStorage quando
 * "Lembrar de mim" está marcado, senão sessionStorage), expiração e logout.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly registro = inject(RegistroEstadoService);
  private readonly toast = inject(ToastService);

  private readonly _sessao = signal<Sessao | null>(null);
  private armazenamento: Armazenamento = 'sessao';
  private validadaNoServidor = false;
  private timerExpiracao: ReturnType<typeof setTimeout> | undefined;

  readonly sessao = this._sessao.asReadonly();
  readonly usuario = computed<Usuario | null>(() => this._sessao()?.usuario ?? null);
  readonly autenticado = computed(() => this._sessao() !== null);
  readonly perfil = computed<PerfilUsuario | null>(() => this._sessao()?.usuario.perfil ?? null);

  constructor() {
    this.restaurar();
  }

  get token(): string | null {
    return this._sessao()?.token ?? null;
  }

  async login(credenciais: CredenciaisLogin, lembrar: boolean): Promise<Usuario> {
    const sessao = await firstValueFrom(
      this.http.post<Sessao>(`${environment.apiUrl}/auth/login`, credenciais),
    );
    this.armazenamento = lembrar ? 'local' : 'sessao';
    this.definirSessao(sessao);
    this.validadaNoServidor = true;
    return sessao.usuario;
  }

  /**
   * Confirma no servidor que o token restaurado ainda vale (uma vez por carga do app).
   * Usado pelo guard das rotas privadas.
   */
  validarSessao(): Observable<boolean> {
    if (!this._sessao()) return of(false);
    if (this.validadaNoServidor) return of(true);
    return this.http.get<Usuario>(`${environment.apiUrl}/auth/me`).pipe(
      tap((usuario) => {
        this.validadaNoServidor = true;
        this.atualizarUsuario(usuario);
      }),
      map(() => true),
      catchError(() => {
        this.encerrar();
        return of(false);
      }),
    );
  }

  /** Atualiza os dados do usuário da sessão (ex.: após editar o perfil). */
  atualizarUsuario(usuario: Usuario): void {
    const atual = this._sessao();
    if (atual) this.definirSessao({ ...atual, usuario });
  }

  /** Logout iniciado pelo usuário. */
  async logout(): Promise<void> {
    if (this.token) {
      // Revoga o token no servidor; se falhar (offline), a sessão local é encerrada mesmo assim.
      await firstValueFrom(this.http.post(`${environment.apiUrl}/auth/logout`, {})).catch(
        () => undefined,
      );
    }
    this.encerrar();
    this.toast.info('Você saiu da sua conta.');
    await this.router.navigate(['/login']);
  }

  /** Sessão inválida/expirada detectada pela API ou pelo relógio. */
  expirar(): void {
    if (!this._sessao()) return;
    const retorno = this.router.url;
    this.encerrar();
    this.toast.erro('Sua sessão expirou. Entre novamente.');
    void this.router.navigate(['/login'], {
      queryParams: retorno.startsWith('/login') ? {} : { retorno },
    });
  }

  private encerrar(): void {
    clearTimeout(this.timerExpiracao);
    this._sessao.set(null);
    this.validadaNoServidor = false;
    localStorage.removeItem(environment.chaveSessao);
    sessionStorage.removeItem(environment.chaveSessao);
    this.registro.limparTudo();
  }

  private definirSessao(sessao: Sessao): void {
    this._sessao.set(sessao);
    const alvo = this.armazenamento === 'local' ? localStorage : sessionStorage;
    const outro = this.armazenamento === 'local' ? sessionStorage : localStorage;
    outro.removeItem(environment.chaveSessao);
    try {
      alvo.setItem(environment.chaveSessao, JSON.stringify(sessao));
    } catch {
      // Sem armazenamento disponível: a sessão vale só enquanto a aba estiver aberta.
    }
    this.agendarExpiracao(sessao);
  }

  private restaurar(): void {
    const candidatos: [Armazenamento, Storage][] = [
      ['local', localStorage],
      ['sessao', sessionStorage],
    ];
    for (const [tipo, storage] of candidatos) {
      const bruto = storage.getItem(environment.chaveSessao);
      if (!bruto) continue;
      try {
        const sessao = JSON.parse(bruto) as Sessao;
        if (sessao.token && new Date(sessao.expiraEm).getTime() > Date.now()) {
          this.armazenamento = tipo;
          this._sessao.set(sessao);
          this.agendarExpiracao(sessao);
          return;
        }
      } catch {
        // valor corrompido
      }
      storage.removeItem(environment.chaveSessao);
    }
  }

  private agendarExpiracao(sessao: Sessao): void {
    clearTimeout(this.timerExpiracao);
    const restante = new Date(sessao.expiraEm).getTime() - Date.now();
    // setTimeout aceita no máximo ~24,8 dias
    this.timerExpiracao = setTimeout(
      () => this.expirar(),
      Math.min(Math.max(restante, 0), 2 ** 31 - 1),
    );
  }
}
