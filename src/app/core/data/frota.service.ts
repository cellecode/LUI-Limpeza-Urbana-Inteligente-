import { Injectable } from '@angular/core';
import { NovoVeiculoManutencao, StatusManutencao, VeiculoManutencao } from '../models';
import { ColecaoStore } from './colecao.store';

@Injectable({ providedIn: 'root' })
export class FrotaService extends ColecaoStore<VeiculoManutencao> {
  protected readonly recurso = 'frota';

  registrar(dados: NovoVeiculoManutencao): Promise<VeiculoManutencao> {
    return this.criarNaApi(dados, `Veículo ${dados.placa.toUpperCase()} registrado.`);
  }

  editar(id: string, dados: NovoVeiculoManutencao): Promise<VeiculoManutencao> {
    return this.atualizarOtimista(id, dados, 'Registro atualizado.');
  }

  mover(id: string, status: StatusManutencao): Promise<VeiculoManutencao> {
    return this.atualizarOtimista(id, { status });
  }

  remover(id: string): Promise<void> {
    return this.removerOtimista(id, 'Registro removido.');
  }
}
