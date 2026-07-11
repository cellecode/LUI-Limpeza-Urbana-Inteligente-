import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StepCheckin } from './check-in/step-checkin.component';
import { StepBafometro } from './bafometro/step-bafometro.component';
import { StepChecklist, ChecklistStatus } from './checklist/step-checklist.component';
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

const CHECKLIST_IDS = [
  'freios',
  'pneus',
  'iluminacao',
  'compactador',
  'hidraulico',
  'espelhos',
  'cinto',
  'extintor',
  'lataria',
  'oleo',
];

const TOTAL_PONTOS_COLETA = 4;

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
  constructor(private router: Router) {}

  readonly steps = STEPS;
  readonly step = signal(0);

  // Estado por etapa
  readonly checkedIn = signal(false);
  readonly bafometroFile = signal<File | null>(null);
  readonly checklistEntrada = signal<Record<string, ChecklistStatus>>({});
  readonly pontosColetados = signal<Set<number>>(new Set());
  readonly fotosPonto = signal<Record<number, string>>({});
  readonly observacoesColeta = signal<Record<number, string>>({});
  readonly checklistRetorno = signal<Record<string, ChecklistStatus>>({});
  readonly tipoDefeito = signal<TipoDefeito | null>(null);
  readonly descricaoDefeito = signal('');

  readonly progressPercent = computed(
    () => (this.step() / (this.steps.length - 1)) * 100
  );

  readonly canAdvance = computed(() => {
    const s = this.step();
    if (s === 0) return this.checkedIn();
    if (s === 1) return this.bafometroFile() !== null;
    if (s === 2) {
      const checklist = this.checklistEntrada();
      return CHECKLIST_IDS.every((id) => checklist[id] != null);
    }
    if (s === 3) return this.pontosColetados().size === TOTAL_PONTOS_COLETA;
    if (s === 4) {
      const checklist = this.checklistRetorno();
      return CHECKLIST_IDS.every((id) => checklist[id] != null);
    }
    // etapa 5 (manutenção): sem bloqueio por enquanto — se não houver defeitos,
    // avança direto; se houver, o requerimento é opcional até definirmos regra de negócio.
    return true;
  });

  onCheckedInChange(value: boolean) {
    this.checkedIn.set(value);
  }

  onBafometroFileChange(file: File | null) {
    this.bafometroFile.set(file);
  }

  onChecklistEntradaChange(value: Record<string, ChecklistStatus>) {
    this.checklistEntrada.set(value);
  }

  onPontosColetadosChange(value: Set<number>) {
    this.pontosColetados.set(value);
  }

  onFotosPontoChange(value: Record<number, string>) {
    this.fotosPonto.set(value);
  }

  onObservacoesColetaChange(value: Record<number, string>) {
    this.observacoesColeta.set(value);
  }

  onChecklistRetornoChange(value: Record<string, ChecklistStatus>) {
    this.checklistRetorno.set(value);
  }

  onTipoDefeitoChange(value: TipoDefeito) {
    this.tipoDefeito.set(value);
  }

  onDescricaoDefeitoChange(value: string) {
    this.descricaoDefeito.set(value);
  }

  handleBack() {
    if (this.step() === 0) {
      this.router.navigate(['/home']);
    } else {
      this.step.update((s) => s - 1);
    }
  }

  handleNext() {
    if (this.step() < this.steps.length - 1) {
      this.step.update((s) => s + 1);
    } else {
      // TODO: quando existir tela de resumo/conclusão da jornada, navegar pra ela.
      this.router.navigate(['/home']);
    }
  }

  isDone(i: number): boolean {
    return i < this.step();
  }

  isActive(i: number): boolean {
    return i === this.step();
  }
}
