import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { EstatisticasUsuario, Usuario } from '../models';
import { ToastService } from '../ui/toast.service';
import { EstadoCarga } from './colecao.store';
import { mensagemDeErro } from './erros';
import { RegistroEstadoService } from './registro-estado.service';

@Injectable({ providedIn: 'root' })
export class PerfilService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly url = `${environment.apiUrl}/usuarios/me`;

  readonly estatisticas = signal<EstatisticasUsuario | null>(null);
  readonly estado = signal<EstadoCarga>('ocioso');
  readonly erro = signal<string | null>(null);

  constructor() {
    inject(RegistroEstadoService).registrar(() => {
      this.estatisticas.set(null);
      this.estado.set('ocioso');
    });
  }

  carregarEstatisticas(): void {
    if (this.estado() === 'carregando') return;
    if (this.estado() !== 'pronto') this.estado.set('carregando');
    this.http.get<EstatisticasUsuario>(`${this.url}/estatisticas`).subscribe({
      next: (e) => {
        this.estatisticas.set(e);
        this.estado.set('pronto');
      },
      error: (e: unknown) => {
        this.erro.set(mensagemDeErro(e, 'Não foi possível carregar suas estatísticas.'));
        this.estado.set('erro');
      },
    });
  }

  async atualizar(
    dados: { nome?: string; foto?: string | null },
    sucesso: string,
  ): Promise<Usuario> {
    try {
      const usuario = await firstValueFrom(this.http.patch<Usuario>(this.url, dados));
      this.auth.atualizarUsuario(usuario);
      this.toast.sucesso(sucesso);
      return usuario;
    } catch (e) {
      this.toast.erro(mensagemDeErro(e));
      throw e;
    }
  }

  async alterarSenha(senhaAtual: string, novaSenha: string): Promise<void> {
    try {
      await firstValueFrom(this.http.post(`${this.url}/senha`, { senhaAtual, novaSenha }));
      this.toast.sucesso('Senha alterada com sucesso.');
    } catch (e) {
      this.toast.erro(mensagemDeErro(e));
      throw e;
    }
  }
}
