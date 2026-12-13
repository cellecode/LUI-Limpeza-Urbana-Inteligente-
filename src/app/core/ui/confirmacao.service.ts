import { Injectable, signal } from '@angular/core';

export interface PedidoConfirmacao {
  titulo: string;
  mensagem: string;
  confirmar?: string;
  perigo?: boolean;
}

interface PedidoAtivo extends PedidoConfirmacao {
  responder: (ok: boolean) => void;
}

/** Diálogo de confirmação global (substitui window.confirm). */
@Injectable({ providedIn: 'root' })
export class ConfirmacaoService {
  private readonly _ativo = signal<PedidoAtivo | null>(null);
  readonly ativo = this._ativo.asReadonly();

  perguntar(pedido: PedidoConfirmacao): Promise<boolean> {
    this._ativo()?.responder(false);
    return new Promise<boolean>((resolve) => {
      this._ativo.set({ ...pedido, responder: resolve });
    });
  }

  responder(ok: boolean): void {
    const ativo = this._ativo();
    this._ativo.set(null);
    ativo?.responder(ok);
  }
}
