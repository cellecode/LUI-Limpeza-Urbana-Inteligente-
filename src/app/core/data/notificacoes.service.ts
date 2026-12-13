import { Injectable, computed } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Notificacao } from '../models';
import { ColecaoStore } from './colecao.store';

@Injectable({ providedIn: 'root' })
export class NotificacoesService extends ColecaoStore<Notificacao> {
  protected readonly recurso = 'notificacoes';
  readonly naoLidas = computed(() => this.itens().filter((n) => !n.lida).length);

  async marcarLida(id: string): Promise<void> {
    const alvo = this.itens().find((n) => n.id === id);
    if (!alvo || alvo.lida) return;
    this.itens.update((lista) => lista.map((n) => (n.id === id ? { ...n, lida: true } : n)));
    await firstValueFrom(this.http.post(`${this.url}/${id}/lida`, {})).catch(() => undefined);
  }

  async marcarTodas(): Promise<void> {
    const anterior = this.itens();
    this.itens.update((lista) => lista.map((n) => ({ ...n, lida: true })));
    try {
      await firstValueFrom(this.http.post(`${this.url}/lidas`, {}));
      this.toast.sucesso('Todas as notificações foram marcadas como lidas.');
    } catch {
      this.itens.set(anterior);
      this.toast.erro('Não foi possível atualizar as notificações.');
    }
  }
}
