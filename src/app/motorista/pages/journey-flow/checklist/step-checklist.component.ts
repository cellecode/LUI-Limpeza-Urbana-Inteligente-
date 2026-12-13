import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ChecklistStatus = 'ok' | 'defeito' | null;

interface ChecklistItem {
  id: string;
  label: string;
  icon: string;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  { id: 'freios', label: 'Freios', icon: '🔴' },
  { id: 'pneus', label: 'Pneus', icon: '⚫' },
  { id: 'iluminacao', label: 'Iluminação', icon: '💡' },
  { id: 'compactador', label: 'Compactador', icon: '🔩' },
  { id: 'hidraulico', label: 'Sistema Hidráulico', icon: '💧' },
  { id: 'espelhos', label: 'Espelhos Retrovisores', icon: '🔲' },
  { id: 'cinto', label: 'Cinto de Segurança', icon: '🔗' },
  { id: 'extintor', label: 'Extintor de Incêndio', icon: '🧯' },
  { id: 'lataria', label: 'Lataria / Carroceria', icon: '🚛' },
  { id: 'oleo', label: 'Nível de Óleo', icon: '🛢️' },
];

@Component({
  selector: 'app-step-checklist',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step-checklist.component.html',
  styleUrl: './step-checklist.component.scss',
})
export class StepChecklist {
  @Input() checklist: Record<string, ChecklistStatus> = {};
  @Output() checklistChange = new EventEmitter<Record<string, ChecklistStatus>>();

  readonly items = CHECKLIST_ITEMS;

  get done(): number {
    return this.items.filter((i) => this.checklist[i.id]).length;
  }

  get total(): number {
    return this.items.length;
  }

  statusOf(id: string): ChecklistStatus {
    return this.checklist[id] ?? null;
  }

  setStatus(id: string, value: 'ok' | 'defeito') {
    this.checklistChange.emit({ ...this.checklist, [id]: value });
  }
}
