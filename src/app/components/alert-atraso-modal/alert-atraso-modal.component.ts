import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'lui-alert-atraso-modal',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './alert-atraso-modal.component.html',
  styleUrl: './alert-atraso-modal.component.scss',
})
export class AlertAtrasoModalComponent {
  @Input() isOpen = false;
  @Output() onConfirm = new EventEmitter<void>();
  @Output() onCancel = new EventEmitter<void>();
}
