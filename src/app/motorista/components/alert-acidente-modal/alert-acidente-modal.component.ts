import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'lui-alert-acidente-modal',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './alert-acidente-modal.component.html',
  styleUrl: './alert-acidente-modal.component.scss',
})
export class AlertAcidenteModalComponent {
  @Input() isOpen = false;
  @Output() onConfirm = new EventEmitter<void>();
  @Output() onCancel = new EventEmitter<void>();
}
