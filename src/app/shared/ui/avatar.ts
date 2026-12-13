import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Foto do usuário ou iniciais. */
@Component({
  selector: 'lui-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full border-2 border-neon bg-lui-surface-2 font-black text-neon',
    '[style.width.px]': 'tamanho()',
    '[style.height.px]': 'tamanho()',
    '[style.font-size.px]': 'tamanho() * 0.32',
  },
  template: `
    @if (foto()) {
      <img [src]="foto()" [alt]="'Foto de ' + nome()" class="size-full object-cover" />
    } @else {
      <span aria-hidden="true">{{ iniciais() }}</span>
      <span class="sr-only">{{ nome() }}</span>
    }
  `,
})
export class Avatar {
  readonly nome = input.required<string>();
  readonly foto = input<string | null>(null);
  readonly tamanho = input(40);

  protected readonly iniciais = computed(() =>
    this.nome()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join(''),
  );
}
