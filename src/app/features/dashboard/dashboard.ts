import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { PrioridadesService, TarefasService } from '../../core/data/tarefas.service';
import { NivelPrioridade, Prioridade, StatusTarefa, Tarefa } from '../../core/models';
import { ConfirmacaoService } from '../../core/ui/confirmacao.service';
import { CabecalhoPagina } from '../../shared/ui/cabecalho-pagina';
import { Dialogo } from '../../shared/ui/dialogo';
import { EstadoErro, EstadoVazio, Esqueleto } from '../../shared/ui/estados';
import { Autofoco } from '../../shared/ui/autofoco';
import { Icone } from '../../shared/ui/icone';
import { dataLocal, hojeISO, situacaoPrazo } from '../../shared/util/datas';

interface ColunaTarefa {
  status: StatusTarefa;
  titulo: string;
  cor: string;
  fundo: string;
}

@Component({
  selector: 'lui-dashboard',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    DatePipe,
    CdkDropListGroup,
    CdkDropList,
    CdkDrag,
    CabecalhoPagina,
    Dialogo,
    EstadoErro,
    EstadoVazio,
    Esqueleto,
    Icone,
    Autofoco,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.html',
})
export class Dashboard {
  protected readonly auth = inject(AuthService);
  protected readonly tarefas = inject(TarefasService);
  protected readonly prioridades = inject(PrioridadesService);
  private readonly confirmacao = inject(ConfirmacaoService);

  protected readonly colunas: ColunaTarefa[] = [
    { status: 'pendente', titulo: 'Pendente', cor: '#94a3b8', fundo: 'rgb(148 163 184 / 0.06)' },
    {
      status: 'progresso',
      titulo: 'Em progresso',
      cor: '#fbbf24',
      fundo: 'rgb(251 191 36 / 0.06)',
    },
    { status: 'concluido', titulo: 'Concluído', cor: '#00c853', fundo: 'rgb(0 200 83 / 0.06)' },
  ];
  protected readonly niveis: { nivel: NivelPrioridade; titulo: string; cor: string }[] = [
    { nivel: 'imediato', titulo: 'Imediato', cor: '#ef4444' },
    { nivel: 'urgente', titulo: 'Urgente', cor: '#fbbf24' },
    { nivel: 'pouco-urgente', titulo: 'Pouco urgente', cor: '#3b82f6' },
  ];

  protected readonly porStatus = computed(() => {
    const grupos: Record<StatusTarefa, Tarefa[]> = { pendente: [], progresso: [], concluido: [] };
    for (const t of [...this.tarefas.itens()].sort((a, b) => a.prazo.localeCompare(b.prazo)))
      grupos[t.status].push(t);
    return grupos;
  });

  protected readonly atalhos = [
    { rota: '/frota', rotulo: 'Status da frota', icone: 'Truck' },
    { rota: '/historico', rotulo: 'Histórico', icone: 'Route' },
    { rota: '/escalas', rotulo: 'Escala operacional', icone: 'CalendarDays' },
  ];

  // ─── Formulário de tarefa (criar/editar) ───
  protected readonly dialogoAberto = signal(false);
  protected readonly editando = signal<Tarefa | null>(null);
  protected readonly salvando = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    titulo: ['', [Validators.required, Validators.maxLength(120)]],
    responsavel: ['', [Validators.required, Validators.maxLength(60)]],
    prazo: [hojeISO(), Validators.required],
  });

  constructor() {
    this.tarefas.carregar();
    this.prioridades.carregar();
  }

  protected situacao = situacaoPrazo;
  protected dataLocal = dataLocal;

  // ─── Responsável das prioridades (editável pelo setor) ───
  protected readonly prioridadeEmEdicao = signal<string | null>(null);
  protected readonly salvandoResponsavel = signal(false);

  /** Nomes já usados, sugeridos no campo de responsável. */
  protected readonly sugestoesResponsavel = computed(() =>
    [
      ...new Set([
        ...this.tarefas.itens().map((t) => t.responsavel),
        ...this.prioridades.itens().map((p) => p.responsavel),
      ]),
    ]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'pt-BR')),
  );

  protected editarResponsavel(p: Prioridade): void {
    this.prioridadeEmEdicao.set(p.id);
  }

  protected async salvarResponsavel(p: Prioridade, valor: string): Promise<void> {
    const responsavel = valor.trim();
    if (!responsavel || responsavel === p.responsavel) {
      this.prioridadeEmEdicao.set(null);
      return;
    }
    this.salvandoResponsavel.set(true);
    try {
      await this.prioridades.definirResponsavel(p.id, responsavel);
      this.prioridadeEmEdicao.set(null);
    } catch {
      // erro exibido em toast; mantém o campo aberto
    } finally {
      this.salvandoResponsavel.set(false);
    }
  }

  protected prioridadesDo(nivel: NivelPrioridade) {
    return this.prioridades.itens().filter((p) => p.nivel === nivel);
  }

  protected soltar(evento: CdkDragDrop<StatusTarefa, StatusTarefa, Tarefa>): void {
    if (evento.previousContainer === evento.container) return;
    void this.tarefas.mover(evento.item.data.id, evento.container.data).catch(() => undefined);
  }

  protected mover(tarefa: Tarefa, evento: Event): void {
    const status = (evento.target as HTMLSelectElement).value as StatusTarefa;
    void this.tarefas.mover(tarefa.id, status).catch(() => undefined);
  }

  protected abrirNova(): void {
    this.editando.set(null);
    this.form.reset({ titulo: '', responsavel: '', prazo: hojeISO() });
    this.dialogoAberto.set(true);
  }

  protected abrirEdicao(tarefa: Tarefa): void {
    this.editando.set(tarefa);
    this.form.reset({
      titulo: tarefa.titulo,
      responsavel: tarefa.responsavel,
      prazo: tarefa.prazo,
    });
    this.dialogoAberto.set(true);
  }

  protected async salvar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.salvando.set(true);
    try {
      const dados = this.form.getRawValue();
      const alvo = this.editando();
      if (alvo) await this.tarefas.editar(alvo.id, dados);
      else await this.tarefas.criar(dados);
      this.dialogoAberto.set(false);
    } catch {
      // erro já exibido em toast; mantém o diálogo aberto para correção
    } finally {
      this.salvando.set(false);
    }
  }

  protected async excluir(tarefa: Tarefa): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Excluir tarefa?',
      mensagem: `“${tarefa.titulo}” será removida da demanda do dia.`,
      confirmar: 'Excluir',
      perigo: true,
    });
    if (ok) await this.tarefas.remover(tarefa.id).catch(() => undefined);
  }

  protected invalido(campo: 'titulo' | 'responsavel' | 'prazo'): boolean {
    const c = this.form.controls[campo];
    return c.invalid && c.touched;
  }
}
