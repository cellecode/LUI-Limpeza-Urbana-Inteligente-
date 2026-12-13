import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChecklistStatus } from '../checklist/step-checklist.component';

export type TipoDefeito = 'mecanica' | 'eletrica' | 'hidraulico' | 'lataria' | 'outro';

interface DefeitoItem {
  id: string;
  label: string;
  icon: string;
  origem: 'entrada' | 'retorno';
}

const LABELS: Record<string, string> = {
  freios: 'Freios',
  pneus: 'Pneus',
  iluminacao: 'Iluminação',
  compactador: 'Compactador',
  hidraulico: 'Sistema Hidráulico',
  espelhos: 'Espelhos Retrovisores',
  cinto: 'Cinto de Segurança',
  extintor: 'Extintor de Incêndio',
  lataria: 'Lataria / Carroceria',
  oleo: 'Nível de Óleo',
};

const ICONS: Record<string, string> = {
  freios: '🔴',
  pneus: '⚫',
  iluminacao: '💡',
  compactador: '🔩',
  hidraulico: '💧',
  espelhos: '🔲',
  cinto: '🔗',
  extintor: '🧯',
  lataria: '🚛',
  oleo: '🛢️',
};

const TIPOS_DEFEITO: { id: TipoDefeito; label: string }[] = [
  { id: 'mecanica', label: 'Mecânica' },
  { id: 'eletrica', label: 'Elétrica' },
  { id: 'hidraulico', label: 'Hidráulico' },
  { id: 'lataria', label: 'Lataria' },
  { id: 'outro', label: 'Outro' },
];

@Component({
  selector: 'app-step-manutencao',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './step-manutencao.component.html',
  styleUrl: './step-manutencao.component.scss',
})
export class StepManutencao {
  @Input() checklistEntrada: Record<string, ChecklistStatus> = {};
  @Input() checklistRetorno: Record<string, ChecklistStatus> = {};
  @Input() tipoDefeito: TipoDefeito | null = null;
  @Input() descricaoDefeito = '';

  @Output() tipoDefeitoChange = new EventEmitter<TipoDefeito>();
  @Output() descricaoDefeitoChange = new EventEmitter<string>();

  readonly tipos = TIPOS_DEFEITO;

  private calcularDefeitos(): DefeitoItem[] {
    const itens: DefeitoItem[] = [];
    const jaAdicionados = new Set<string>();

    for (const id of Object.keys(this.checklistEntrada)) {
      if (this.checklistEntrada[id] === 'defeito') {
        itens.push({ id, label: LABELS[id] ?? id, icon: ICONS[id] ?? '⚠️', origem: 'entrada' });
        jaAdicionados.add(id);
      }
    }

    for (const id of Object.keys(this.checklistRetorno)) {
      if (this.checklistRetorno[id] === 'defeito' && !jaAdicionados.has(id)) {
        itens.push({ id, label: LABELS[id] ?? id, icon: ICONS[id] ?? '⚠️', origem: 'retorno' });
      }
    }

    return itens;
  }

  get defeitos(): DefeitoItem[] {
    return this.calcularDefeitos();
  }

  get hasDefeitos(): boolean {
    return this.defeitos.length > 0;
  }

  selecionarTipo(id: TipoDefeito) {
    this.tipoDefeitoChange.emit(id);
  }

  onDescricaoChange(valor: string) {
    this.descricaoDefeitoChange.emit(valor);
  }
}
