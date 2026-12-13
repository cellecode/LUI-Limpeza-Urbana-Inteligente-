import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  LucideClock3,
  LucideHouse,
  LucideSend,
  LucideShieldAlert,
  LucideUserPlus,
  LucideWrench,
} from '@lucide/angular';
import { PaginaAdmin } from '../dados-admin';

/** Ícone de cada item do menu administrativo. */
@Component({
  selector: 'lui-icone-menu',
  imports: [LucideClock3, LucideHouse, LucideSend, LucideShieldAlert, LucideUserPlus, LucideWrench],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (pagina()) {
      @case ('users') {
        <svg lucideUserPlus [size]="tamanho()"></svg>
      }
      @case ('alerts') {
        <svg lucideShieldAlert [size]="tamanho()"></svg>
      }
      @case ('maintenance') {
        <svg lucideWrench [size]="tamanho()"></svg>
      }
      @case ('overtime') {
        <svg lucideClock3 [size]="tamanho()"></svg>
      }
      @case ('tasks') {
        <svg lucideSend [size]="tamanho()"></svg>
      }
      @default {
        <svg lucideHouse [size]="tamanho()"></svg>
      }
    }
  `,
  host: { style: 'display: contents' },
})
export class IconeMenu {
  readonly pagina = input.required<PaginaAdmin>();
  readonly tamanho = input(24);
}
