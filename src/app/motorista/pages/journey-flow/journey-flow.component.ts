import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StepCheckin } from './check-in/step-checkin.component';
import { StepBafometro } from './bafometro/step-bafometro.component';
import { StepChecklist, ChecklistStatus } from './checklist/step-checklist.component';
import { JornadaService } from '../../../core/data/jornada.service';
import { StepColeta } from './coleta/step-coleta.component';
import { StepChecklistRetorno } from './checklist-retorno/step-checklist-retorno.component';
import { StepManutencao, TipoDefeito } from './manutencao/step-manutencao.component';

interface StepDef {
  id: number;
  label: string;
  short: string;
}

// Ordem real do fluxo: o Checklist de Retorno acontece ANTES da Manutenção,
// pois a Manutenção precisa cruzar os defeitos registrados na entrada e no retorno.
const STEPS: StepDef[] = [
  { id: 0, label: 'Check-in', short: '0' },
  { id: 1, label: 'Bafômetro', short: '1' },
  { id: 2, label: 'Checklist', short: '2' },
  { id: 3, label: 'Coleta', short: '3' },
  { id: 4, label: 'Retorno', short: '4' },
  { id: 5, label: 'Manutenção', short: '5' },
];

@Component({
  selector: 'app-journey-flow',
  standalone: true,
  imports: [
    CommonModule,
    StepCheckin,
    StepBafometro,
    StepChecklist,
    StepColeta,
    StepChecklistRetorno,
    StepManutencao,
  ],
  templateUrl: './journey-flow.component.html',
  styleUrl: './journey-flow.component.scss',
})
export class JourneyFlow {
  private readonly router = inject(Router);
  private readonly j = inject(JornadaService);

  readonly steps = STEPS;
  /** Etapa atual: vem do JornadaService, então sobrevive a trocar de tela ou recarregar. */
  readonly step = computed(() => this.j.estado().etapa);

  // Estado por etapa (derivado do serviço, no formato que os passos esperam)
  readonly checkedIn = this.j.emAndamento;
  readonly bafometroFile = computed(() => {
    const nome = this.j.estado().bafometro;
    return nome ? new File([], nome) : null;
  });
  readonly checklistEntrada = computed(() => this.j.estado().entrada as Record<string, ChecklistStatus>);
  readonly pontosColetados = computed(
    () => new Set(Object.entries(this.j.estado().pontos).filter(([, p]) => p.coletado).map(([id]) => +id)),
  );
  readonly fotosPonto = computed(() => {
    const fotos: Record<number, string> = {};
    for (const [id, p] of Object.entries(this.j.estado().pontos)) if (p.foto) fotos[+id] = p.foto;
    return fotos;
  });
  readonly observacoesColeta = computed(() => {
    const obs: Record<number, string> = {};
    for (const [id, p] of Object.entries(this.j.estado().pontos)) if (p.observacao) obs[+id] = p.observacao;
    return obs;
  });
  readonly checklistRetorno = computed(() => this.j.estado().retorno as Record<string, ChecklistStatus>);
  readonly tipoDefeito = computed(() => this.j.estado().tipoDefeito);
  readonly descricaoDefeito = computed(() => this.j.estado().descricaoDefeito);

  readonly progressPercent = computed(
    () => (this.step() / (this.steps.length - 1)) * 100
  );

  readonly canAdvance = computed(() => this.j.podeAvancar() && !this.j.enviando());

  onCheckedInChange(value: boolean) {
    if (value) void this.j.fazerCheckin();
  }

  onBafometroFileChange(file: File | null) {
    if (file) this.j.definirBafometro(file.name);
  }

  onChecklistEntradaChange(value: Record<string, ChecklistStatus>) {
    this.j.definirChecklist('entrada', value);
  }

  onPontosColetadosChange(value: Set<number>) {
    this.j.definirColetados(value);
  }

  onFotosPontoChange(value: Record<number, string>) {
    this.j.definirFotos(value);
  }

  onObservacoesColetaChange(value: Record<number, string>) {
    this.j.definirObservacoes(value);
  }

  onChecklistRetornoChange(value: Record<string, ChecklistStatus>) {
    this.j.definirChecklist('retorno', value);
  }

  onTipoDefeitoChange(value: TipoDefeito) {
    this.j.definirDefeito(value);
  }

  onDescricaoDefeitoChange(value: string) {
    this.j.definirDefeito(this.tipoDefeito(), value);
  }

  handleBack() {
    if (this.step() === 0) {
      this.router.navigate(['/motorista']);
    } else {
      this.j.voltar();
    }
  }

  async handleNext() {
    if (this.step() < this.steps.length - 1) {
      this.j.avancar();
    } else if (await this.j.finalizar()) {
      this.router.navigate(['/motorista/mission-complete']);
    }
  }

  isDone(i: number): boolean {
    return i < this.step();
  }

  isActive(i: number): boolean {
    return i === this.step();
  }
}
