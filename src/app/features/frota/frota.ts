import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FrotaService } from '../../core/data/frota.service';
import { GravidadeDefeito, StatusManutencao, VeiculoManutencao } from '../../core/models';
import { ConfirmacaoService } from '../../core/ui/confirmacao.service';
import { CabecalhoPagina } from '../../shared/ui/cabecalho-pagina';
import { Dialogo } from '../../shared/ui/dialogo';
import { EstadoErro, EstadoVazio, Esqueleto } from '../../shared/ui/estados';
import { Icone } from '../../shared/ui/icone';
import { dataLocal, hojeISO, normalizar } from '../../shared/util/datas';

export const GRAVIDADES: Record<GravidadeDefeito, { rotulo: string; cor: string }> = {
  grave: { rotulo: 'Grave', cor: '#ef4444' },
  medio: { rotulo: 'Médio', cor: '#fbbf24' },
  simples: { rotulo: 'Simples', cor: '#6ee7b7' },
};

const PLACA = /^[A-Za-z]{3}-?\d[A-Za-z0-9]\d{2}$/;

@Component({
  selector: 'lui-frota',
  imports: [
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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './frota.html',
})
export class Frota {
  protected readonly frota = inject(FrotaService);
  private readonly confirmacao = inject(ConfirmacaoService);

  protected readonly gravidades = GRAVIDADES;
  protected readonly listaGravidades = Object.entries(GRAVIDADES) as [
    GravidadeDefeito,
    { rotulo: string; cor: string },
  ][];
  protected readonly equipamentos = [
    'Truck 12t',
    'Toco 8t',
    'Agilix 4t',
    'Compactador 15m³',
    'Basculante 6m³',
    'Varredeira mecânica',
  ];
  protected readonly colunas: { status: StatusManutencao; titulo: string; cor: string }[] = [
    { status: 'pendente', titulo: 'Pendente', cor: '#94a3b8' },
    { status: 'analise', titulo: 'Em análise', cor: '#fbbf24' },
    { status: 'resolvido', titulo: 'Resolvido', cor: '#00c853' },
  ];

  protected readonly busca = signal('');
  protected readonly filtroGravidade = signal<GravidadeDefeito | null>(null);

  protected readonly filtrados = computed(() => {
    const termo = normalizar(this.busca());
    const g = this.filtroGravidade();
    return this.frota
      .itens()
      .filter(
        (v) =>
          (!g || v.gravidade === g) &&
          (!termo || normalizar(`${v.placa} ${v.equipamento} ${v.defeito}`).includes(termo)),
      );
  });

  protected readonly porStatus = computed(() => {
    const grupos: Record<StatusManutencao, VeiculoManutencao[]> = {
      pendente: [],
      analise: [],
      resolvido: [],
    };
    const ordem: Record<GravidadeDefeito, number> = { grave: 0, medio: 1, simples: 2 };
    for (const v of [...this.filtrados()].sort((a, b) => ordem[a.gravidade] - ordem[b.gravidade]))
      grupos[v.status].push(v);
    return grupos;
  });

  protected readonly dialogoAberto = signal(false);
  protected readonly editando = signal<VeiculoManutencao | null>(null);
  protected readonly salvando = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    placa: ['', [Validators.required, Validators.pattern(PLACA)]],
    equipamento: ['Truck 12t', Validators.required],
    defeito: ['', [Validators.required, Validators.maxLength(160)]],
    gravidade: ['medio' as GravidadeDefeito, Validators.required],
    registradoEm: [hojeISO(), Validators.required],
  });

  protected dataLocal = dataLocal;
  protected readonly dataMaxima = hojeISO();

  constructor() {
    this.frota.carregar();
  }

  protected limparFiltros(): void {
    this.busca.set('');
    this.filtroGravidade.set(null);
  }

  protected soltar(
    evento: CdkDragDrop<StatusManutencao, StatusManutencao, VeiculoManutencao>,
  ): void {
    if (evento.previousContainer === evento.container) return;
    void this.frota.mover(evento.item.data.id, evento.container.data).catch(() => undefined);
  }

  protected mover(v: VeiculoManutencao, evento: Event): void {
    void this.frota
      .mover(v.id, (evento.target as HTMLSelectElement).value as StatusManutencao)
      .catch(() => undefined);
  }

  protected abrirNovo(): void {
    this.editando.set(null);
    this.form.reset({
      placa: '',
      equipamento: 'Truck 12t',
      defeito: '',
      gravidade: 'medio',
      registradoEm: hojeISO(),
    });
    this.dialogoAberto.set(true);
  }

  protected abrirEdicao(v: VeiculoManutencao): void {
    this.editando.set(v);
    this.form.reset({
      placa: v.placa,
      equipamento: v.equipamento,
      defeito: v.defeito,
      gravidade: v.gravidade,
      registradoEm: v.registradoEm,
    });
    this.dialogoAberto.set(true);
  }

  protected formatarPlaca(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    let v = campo.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 7);
    if (v.length > 3) v = `${v.slice(0, 3)}-${v.slice(3)}`;
    if (v !== campo.value) this.form.controls.placa.setValue(v);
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
      if (alvo) await this.frota.editar(alvo.id, dados);
      else await this.frota.registrar(dados);
      this.dialogoAberto.set(false);
    } catch {
      // erro exibido em toast
    } finally {
      this.salvando.set(false);
    }
  }

  protected async remover(v: VeiculoManutencao): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Remover registro?',
      mensagem: `O registro de manutenção do veículo ${v.placa} será excluído.`,
      confirmar: 'Remover',
      perigo: true,
    });
    if (ok) await this.frota.remover(v.id).catch(() => undefined);
  }

  protected invalido(campo: 'placa' | 'defeito' | 'registradoEm'): boolean {
    const c = this.form.controls[campo];
    return c.invalid && c.touched;
  }
}
