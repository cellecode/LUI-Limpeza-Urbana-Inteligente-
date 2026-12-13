import { Injectable } from '@angular/core';
import { AlertaOperacao, Operacao } from '../models';
import { ColecaoStore } from './colecao.store';

@Injectable({ providedIn: 'root' })
export class OperacoesService extends ColecaoStore<Operacao> {
  protected readonly recurso = 'operacoes';

  definirAlerta(id: string, alerta: AlertaOperacao | null): Promise<Operacao> {
    return this.atualizarOtimista(
      id,
      { alerta },
      alerta ? 'Alerta registrado.' : 'Alerta resolvido.',
    );
  }
}
