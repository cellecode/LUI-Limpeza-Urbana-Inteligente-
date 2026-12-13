import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  LucideArrowDownToLine,
  LucideArrowUpRight,
  LucideCalendarDays,
  LucidePlus,
  LucideSend,
  LucideX,
} from '@lucide/angular';
import { AdministracaoService } from '../../administracao.service';
import {
  COLUNAS_RECEBIDAS,
  COR_PRIORIDADE,
  ORDEM_PRIORIDADE,
  Prioridade,
  StatusTarefaRecebida,
} from '../../dados-admin';
import { CabecalhoSecao } from '../../ui/cabecalho-secao';
import { LuiBadge, LuiButton, LuiInput, LuiLabel, LuiTextarea } from '../../ui/ui';

@Component({
  selector: 'lui-tarefas',
  imports: [
    CabecalhoSecao,
    LuiBadge,
    LuiButton,
    LuiInput,
    LuiLabel,
    LuiTextarea,
    LucideArrowDownToLine,
    LucideArrowUpRight,
    LucideCalendarDays,
    LucidePlus,
    LucideSend,
    LucideX,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tarefas.html',
})
export class Tarefas {
  protected readonly admin = inject(AdministracaoService);

  protected readonly colunasEnviadas = ORDEM_PRIORIDADE;
  protected readonly colunasRecebidas = COLUNAS_RECEBIDAS;
  protected readonly cor = COR_PRIORIDADE;

  protected readonly mostrarForm = signal(false);
  protected readonly arrastandoId = signal<number | null>(null);
  protected readonly arrastandoRecebidaId = signal<number | null>(null);
  protected readonly form = signal({
    name: '',
    deadline: '',
    notes: '',
    priority: 'Urgente' as Prioridade,
  });

  protected alternarForm(): void {
    this.mostrarForm.update((valor) => !valor);
  }

  protected definirCampo(chave: 'name' | 'deadline' | 'notes', evento: Event): void {
    const valor = (evento.target as HTMLInputElement | HTMLTextAreaElement).value;
    this.form.update((atual) => ({ ...atual, [chave]: valor }));
  }

  protected definirPrioridade(priority: Prioridade): void {
    this.form.update((atual) => ({ ...atual, priority }));
  }

  protected enviar(): void {
    if (!this.admin.adicionarTarefa(this.form())) return;
    this.form.set({ name: '', deadline: '', notes: '', priority: 'Urgente' });
    this.mostrarForm.set(false);
  }

  protected contarEnviadas(coluna: Prioridade): number {
    return this.admin.tarefas().filter((t) => t.priority === coluna).length;
  }

  protected contarRecebidas(coluna: StatusTarefaRecebida): number {
    return this.admin.tarefasRecebidas().filter((t) => t.status === coluna).length;
  }

  protected soltarEnviada(coluna: Prioridade): void {
    const id = this.arrastandoId();
    if (id !== null) this.admin.mudarPrioridade(id, coluna);
    this.arrastandoId.set(null);
  }

  protected soltarRecebida(coluna: StatusTarefaRecebida): void {
    const id = this.arrastandoRecebidaId();
    if (id !== null) this.admin.mudarStatusRecebida(id, coluna);
    this.arrastandoRecebidaId.set(null);
  }

  /** Classe da coluna recebida (`is-solicitadas`, `is-em-andamento`, `is-concluidas`). */
  protected classeColuna(coluna: StatusTarefaRecebida): string {
    return `is-${coluna.toLowerCase().replace(' ', '-').replace('í', 'i')}`;
  }
}
