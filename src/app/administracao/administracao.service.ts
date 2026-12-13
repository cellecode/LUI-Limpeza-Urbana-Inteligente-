import { Injectable, computed, signal } from '@angular/core';
import {
  ACIDENTES_INICIAIS,
  FUNCIONARIOS_INICIAIS,
  ORDEM_PRIORIDADE,
  Prioridade,
  StatusTarefaRecebida,
  TAREFAS_INICIAIS,
  TAREFAS_RECEBIDAS_INICIAIS,
  dataBr,
} from './dados-admin';

export interface NovoFuncionario {
  name: string;
  registration: string;
  cpf: string;
  sector: string;
}

export interface NovaTarefa {
  name: string;
  deadline: string;
  notes: string;
  priority: Prioridade;
}

/**
 * Estado da área de administração. Dados de exemplo em memória (só front-end por enquanto);
 * ficam guardados enquanto a pessoa navega entre as telas.
 */
@Injectable({ providedIn: 'root' })
export class AdministracaoService {
  readonly funcionarios = signal(FUNCIONARIOS_INICIAIS);
  readonly acidentes = signal(ACIDENTES_INICIAIS);
  readonly tarefas = signal(TAREFAS_INICIAIS);
  readonly tarefasRecebidas = signal(TAREFAS_RECEBIDAS_INICIAIS);

  readonly acidentesPendentes = computed(() => this.acidentes().filter((a) => !a.read).length);
  readonly tarefasOrdenadas = computed(() =>
    [...this.tarefas()].sort(
      (a, b) => ORDEM_PRIORIDADE.indexOf(a.priority) - ORDEM_PRIORIDADE.indexOf(b.priority),
    ),
  );

  adicionarFuncionario(dados: NovoFuncionario): boolean {
    if (!dados.name || !dados.registration || !dados.cpf || !dados.sector) return false;
    this.funcionarios.update((itens) => [...itens, { id: Date.now(), ...dados, active: true }]);
    return true;
  }

  alternarAcesso(id: number): void {
    this.funcionarios.update((itens) =>
      itens.map((f) => (f.id === id ? { ...f, active: !f.active } : f)),
    );
  }

  alternarCiencia(id: number): void {
    this.acidentes.update((itens) => itens.map((a) => (a.id === id ? { ...a, read: !a.read } : a)));
  }

  adicionarTarefa(dados: NovaTarefa): boolean {
    if (!dados.name || !dados.deadline) return false;
    this.tarefas.update((itens) => [
      ...itens,
      { id: Date.now(), ...dados, deadline: dataBr(dados.deadline), status: 'Solicitadas' },
    ]);
    return true;
  }

  mudarPrioridade(id: number, prioridade: Prioridade): void {
    this.tarefas.update((itens) =>
      itens.map((t) => (t.id === id ? { ...t, priority: prioridade } : t)),
    );
  }

  mudarStatusRecebida(id: number, status: StatusTarefaRecebida): void {
    this.tarefasRecebidas.update((itens) => itens.map((t) => (t.id === id ? { ...t, status } : t)));
  }
}
