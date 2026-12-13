import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { Conversa, Mensagem } from '../models';
import { ToastService } from '../ui/toast.service';
import { mensagemDeErro } from './erros';
import { RegistroEstadoService } from './registro-estado.service';

/** Conversa do motorista com o setor de tráfego (uma única conversa por motorista). */
@Injectable({ providedIn: 'root' })
export class ChatMotoristaService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly url = `${environment.apiUrl}/minha-conversa`;

  readonly conversa = signal<Conversa | null>(null);
  readonly mensagens = signal<Mensagem[]>([]);
  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);
  /** Momento da última leitura (mensagens do tráfego depois disso contam como não lidas). */
  private readonly lidoEm = signal<string>(this.lerLido());

  readonly naoLidas = computed(
    () => this.mensagens().filter((m) => m.autor !== 'motorista' && m.enviadaEm > this.lidoEm()).length,
  );

  constructor() {
    inject(RegistroEstadoService).registrar(() => {
      this.conversa.set(null);
      this.mensagens.set([]);
      this.lidoEm.set('');
    });
  }

  private get chaveLido(): string {
    return `lui.chat.lido.${this.auth.usuario()?.matricula ?? ''}`;
  }

  private lerLido(): string {
    try {
      return localStorage.getItem(this.chaveLido) ?? '';
    } catch {
      return '';
    }
  }

  /** Carrega as mensagens. Em segundo plano (`silencioso`), não mostra esqueleto nem erro. */
  carregar(silencioso = false): void {
    if (!silencioso && !this.mensagens().length) this.carregando.set(true);
    this.http.get<Mensagem[]>(`${this.url}/mensagens`).subscribe({
      next: (lista) => {
        this.mensagens.set(lista);
        this.carregando.set(false);
        this.erro.set(null);
        if (this.lidoEm() === '' && !lista.length) this.lidoEm.set(new Date().toISOString());
      },
      error: (e: unknown) => {
        this.carregando.set(false);
        if (!silencioso) this.erro.set(mensagemDeErro(e, 'Não foi possível carregar a conversa.'));
      },
    });
  }

  marcarLido(): void {
    const ultima = this.mensagens().at(-1)?.enviadaEm;
    if (!ultima || ultima <= this.lidoEm()) return;
    this.lidoEm.set(ultima);
    try {
      localStorage.setItem(this.chaveLido, ultima);
    } catch {
      // sem armazenamento: vale só nesta sessão
    }
  }

  async enviar(texto: string): Promise<void> {
    const provisoria: Mensagem = {
      id: `tmp-${Date.now()}`,
      conversaId: this.conversa()?.id ?? '',
      autor: 'motorista',
      texto,
      enviadaEm: new Date().toISOString(),
    };
    this.mensagens.update((l) => [...l, provisoria]);
    try {
      const msg = await firstValueFrom(this.http.post<Mensagem>(`${this.url}/mensagens`, { texto }));
      this.mensagens.update((l) => l.map((m) => (m.id === provisoria.id ? msg : m)));
    } catch (e) {
      this.mensagens.update((l) => l.filter((m) => m.id !== provisoria.id));
      this.toast.erro(mensagemDeErro(e, 'Não foi possível enviar a mensagem.'));
      throw e;
    }
  }
}
