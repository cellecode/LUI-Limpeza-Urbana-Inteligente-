import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

interface ResumoItem {
  icon: 'truck' | 'route' | 'users' | 'clock';
  label: string;
  value: string;
}

@Component({
  selector: 'app-step-checkin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step-checkin.component.html',
  styleUrl: './step-checkin.component.scss',
})
export class StepCheckin {
  @Input() checkedIn = false;
  @Output() checkedInChange = new EventEmitter<boolean>();

  readonly resumo: ResumoItem[] = [
    { icon: 'truck', label: 'Veículo', value: 'Cam. Comp. #447' },
    { icon: 'route', label: 'Rota', value: 'Norte — Zona 3' },
    { icon: 'users', label: 'Equipe', value: '4 Agentes' },
    { icon: 'clock', label: 'Turno', value: '6h às 14h' },
  ];

  handleCheckin() {
    if (!this.checkedIn) {
      this.checkedInChange.emit(true);
    }
  }
}
