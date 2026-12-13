import { Injectable } from '@angular/core';
import { NovaTarefa, Prioridade, StatusTarefa, Tarefa } from '../models';
import { ColecaoStore } from './colecao.store';

@Injectable({ providedIn: 'root' })
export class TarefasService extends ColecaoStore<Tarefa> {
  protected readonly recurso = 'tarefas';

  criar(dados: NovaTarefa): Promise<Tarefa> {
    return this.criarNaApi(dados, 'Tarefa adicionada.');
  }

  editar(id: string, dados: NovaTarefa): Promise<Tarefa> {
    return this.atualizarOtimista(id, dados, 'Tarefa atualizada.');
  }

  mover(id: string, status: StatusTarefa): Promise<Tarefa> {
    return this.atualizarOtimista(id, { status });
  }

  remover(id: string): Promise<void> {
    return this.removerOtimista(id, 'Tarefa excluída.');
  }
}

@Injectable({ providedIn: 'root' })
export class PrioridadesService extends ColecaoStore<Prioridade> {
  protected readonly recurso = 'prioridades';

  definirResponsavel(id: string, responsavel: string): Promise<Prioridade> {
    return this.atualizarOtimista(id, { responsavel }, 'Responsável atualizado.');
  }
}
