import { Injectable, signal } from '@angular/core';

export type TipoToast = 'sucesso' | 'erro' | 'info';

export interface Toast {
  id: number;
  tipo: TipoToast;
  mensagem: string;
}

/** Mensagens de feedback rápidas (canto da tela). */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private seq = 0;
  private readonly _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  sucesso(mensagem: string): void {
    this.mostrar('sucesso', mensagem);
  }

  erro(mensagem: string): void {
    this.mostrar('erro', mensagem, 6000);
  }

  info(mensagem: string): void {
    this.mostrar('info', mensagem);
  }

  fechar(id: number): void {
    this._toasts.update((lista) => lista.filter((t) => t.id !== id));
  }

  private mostrar(tipo: TipoToast, mensagem: string, duracaoMs = 4000): void {
    const id = ++this.seq;
    // Evita empilhar a mesma mensagem repetida.
    this._toasts.update((lista) =>
      [...lista.filter((t) => t.mensagem !== mensagem), { id, tipo, mensagem }].slice(-4),
    );
    setTimeout(() => this.fechar(id), duracaoMs);
  }
}
