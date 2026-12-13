import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Cabeçalho de cada tela (o `SectionHead` do original); o botão de ação entra por projeção. */
@Component({
  selector: 'lui-cabecalho-secao',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-section-head">
      <div>
        <p class="admin-eyebrow">{{ eyebrow() }}</p>
        <p class="admin-section-title">{{ titulo() }}</p>
        <p class="admin-section-copy">{{ texto() }}</p>
      </div>
      <ng-content />
    </div>
  `,
  host: { style: 'display: contents' },
})
export class CabecalhoSecao {
  readonly eyebrow = input.required<string>();
  readonly titulo = input.required<string>();
  readonly texto = input.required<string>();
}
