import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';

interface NavItem {
  id: string;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', label: 'Início', icon: 'home' },
  { id: 'chat', label: 'Chat', icon: 'message-square' },
  { id: 'acidente', label: 'Acidente', icon: 'alert-triangle' },
  { id: 'atraso', label: 'Atraso', icon: 'clock' },
  { id: 'perfil', label: 'Perfil', icon: 'user' },
];

@Component({
  selector: 'lui-bottom-nav',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './bottom-nav.component.html',
  styleUrl: './bottom-nav.component.scss',
})
export class BottomNavComponent {
  @Input() active = 'inicio';
  @Output() onChange = new EventEmitter<string>();

  navItems = NAV_ITEMS;

  iconColor(item: NavItem): string {
    const isActive = this.active === item.id;
    const isDanger = item.id === 'acidente';
    if (isActive) return '#39ff14';
    if (isDanger) return '#ff4d4d';
    return '#4a7a5a';
  }
}
