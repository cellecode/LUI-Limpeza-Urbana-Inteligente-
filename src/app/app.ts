import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Confirmacao } from './shared/ui/confirmacao';
import { Toasts } from './shared/ui/toasts';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Toasts, Confirmacao],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <router-outlet />
    <lui-toasts />
    <lui-confirmacao />
  `,
})
export class App {}
