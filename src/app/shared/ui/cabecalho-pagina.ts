import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icone } from './icone';

/** Cabeçalho padrão das páginas: voltar (opcional), sobrelinha, título, descrição e ações. */
@Component({
  selector: 'lui-cabecalho-pagina',
  imports: [Icone, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block mb-5 sm:mb-6' },
  template: `
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div class="flex min-w-0 items-start gap-3">
        @if (voltarPara()) {
          <a
            [routerLink]="voltarPara()"
            class="btn btn-secundario btn-icone mt-0.5 shrink-0 rounded-full"
            aria-label="Voltar"
          >
            <lui-icone nome="ArrowLeft" [tamanho]="18" />
          </a>
        }
        <div class="min-w-0">
          @if (sobrelinha()) {
            <p class="sobrelinha">{{ sobrelinha() }}</p>
          }
          <h1 class="mt-0.5 truncate text-2xl font-black sm:text-3xl">{{ titulo() }}</h1>
          @if (descricao()) {
            <p class="mt-1 text-sm font-semibold text-texto-2">{{ descricao() }}</p>
          }
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2 empty:hidden">
        <ng-content />
      </div>
    </div>
  `,
})
export class CabecalhoPagina {
  readonly titulo = input.required<string>();
  readonly sobrelinha = input('');
  readonly descricao = input('');
  readonly voltarPara = input<string | null>(null);
}
