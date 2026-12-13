import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Conversa, Mensagem } from '../models';
import { ColecaoStore } from './colecao.store';
import { mensagemDeErro } from './erros';
import { RegistroEstadoService } from './registro-estado.service';

export interface EstadoMensagens {
  carregando: boolean;
  erro: string | null;
  lista: Mensagem[];
}

@Injectable({ providedIn: 'root' })
export class ChatService extends ColecaoStore<Conversa> {
  protected readonly recurso = 'conversas';

  /** Mensagens por conversa (cache). */
  readonly mensagens = signal<Record<string, EstadoMensagens>>({});

  constructor() {
    super();
    inject(RegistroEstadoService).registrar(() => this.mensagens.set({}));
  }

  carregarMensagens(conversaId: string): void {
    const atual = this.mensagens()[conversaId];
    this.definir(conversaId, { carregando: !atual, erro: null, lista: atual?.lista ?? [] });
    this.http.get<Mensagem[]>(`${this.url}/${conversaId}/mensagens`).subscribe({
      next: (lista) => this.definir(conversaId, { carregando: false, erro: null, lista }),
      error: (e: unknown) =>
        this.definir(conversaId, {
          carregando: false,
          erro: mensagemDeErro(e, 'Não foi possível carregar as mensagens.'),
          lista: atual?.lista ?? [],
        }),
    });
  }

  async enviar(conversaId: string, texto: string): Promise<void> {
    const provisoria: Mensagem = {
      id: `tmp-${Date.now()}`,
      conversaId,
      autor: 'eu',
      texto,
      enviadaEm: new Date().toISOString(),
    };
    this.alterarLista(conversaId, (lista) => [...lista, provisoria]);
    try {
      const salva = await firstValueFrom(
        this.http.post<Mensagem>(`${this.url}/${conversaId}/mensagens`, { texto }),
      );
      this.alterarLista(conversaId, (lista) =>
        lista.map((m) => (m.id === provisoria.id ? salva : m)),
      );
      this.itens.update((lista) =>
        lista
          .map((c) =>
            c.id === conversaId
              ? { ...c, ultimaMensagem: texto, atualizadaEm: salva.enviadaEm }
              : c,
          )
          .sort((a, b) => b.atualizadaEm.localeCompare(a.atualizadaEm)),
      );
    } catch (e) {
      this.alterarLista(conversaId, (lista) => lista.filter((m) => m.id !== provisoria.id));
      this.toast.erro(mensagemDeErro(e, 'A mensagem não foi enviada.'));
      throw e;
    }
  }

  marcarLida(conversaId: string): void {
    const conversa = this.itens().find((c) => c.id === conversaId);
    if (!conversa || (conversa.naoLidas === 0 && !conversa.alerta)) return;
    this.itens.update((lista) =>
      lista.map((c) => (c.id === conversaId ? { ...c, naoLidas: 0, alerta: false } : c)),
    );
    this.http.post(`${this.url}/${conversaId}/lida`, {}).subscribe({ error: () => undefined });
  }

  /** Abre (ou cria) a conversa com um motorista. */
  async abrirCom(motorista: string): Promise<Conversa> {
    try {
      const conversa = await firstValueFrom(this.http.post<Conversa>(this.url, { motorista }));
      if (!this.itens().some((c) => c.id === conversa.id))
        this.itens.update((l) => [conversa, ...l]);
      return conversa;
    } catch (e) {
      this.toast.erro(mensagemDeErro(e, 'Não foi possível abrir a conversa.'));
      throw e;
    }
  }

  private definir(id: string, estado: EstadoMensagens): void {
    this.mensagens.update((m) => ({ ...m, [id]: estado }));
  }

  private alterarLista(id: string, fn: (lista: Mensagem[]) => Mensagem[]): void {
    const atual = this.mensagens()[id] ?? { carregando: false, erro: null, lista: [] };
    this.definir(id, { ...atual, lista: fn(atual.lista) });
  }
}
