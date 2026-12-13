import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../components/icon/icon.component';

@Component({
  selector: 'lui-quick-card',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './quick-card.component.html',
  styleUrl: './quick-card.component.scss',
})
export class QuickCardComponent {
  @Input() icon = '';
  @Input() title = '';
  @Input() subtitle = '';
  @Input() accent = false;
  @Output() onClick = new EventEmitter<void>();
}
