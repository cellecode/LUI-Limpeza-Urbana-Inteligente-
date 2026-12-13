import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Icone } from './icone';

/**
 * Diálogo modal acessível baseado em <dialog> nativo
 * (foco preso, ESC fecha). No celular abre como "bottom sheet".
 */
@Component({
  selector: 'lui-dialogo',
  imports: [Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #el
      class="dialogo-lui text-texto"
      [class.dialogo-largo]="largo()"
      [attr.aria-labelledby]="idTitulo"
      (close)="fechar.emit()"
      (click)="cliqueNoFundo($event)"
    >
      <div class="flex max-h-[88dvh] flex-col">
        <header class="flex items-center justify-between gap-3 border-b border-lui-line px-5 py-4">
          <h2 [id]="idTitulo" class="text-lg font-black">{{ titulo() }}</h2>
          <button
            type="button"
            class="btn btn-fantasma btn-icone -mr-2"
            aria-label="Fechar"
            (click)="fechar.emit()"
          >
            <lui-icone nome="X" />
          </button>
        </header>
        <div class="overflow-y-auto px-5 py-5 rolagem-fina">
          <ng-content />
        </div>
      </div>
    </dialog>
  `,
})
export class Dialogo {
  private static seq = 0;
  readonly aberto = input.required<boolean>();
  readonly titulo = input.required<string>();
  /** Diálogo mais largo (ex.: visualização de fotos). */
  readonly largo = input(false);
  readonly fechar = output<void>();

  protected readonly idTitulo = `dialogo-titulo-${++Dialogo.seq}`;
  private readonly el = viewChild.required<ElementRef<HTMLDialogElement>>('el');

  constructor() {
    effect(() => {
      const dialog = this.el().nativeElement;
      if (this.aberto() && !dialog.open) dialog.showModal();
      if (!this.aberto() && dialog.open) dialog.close();
    });
  }

  protected cliqueNoFundo(evento: MouseEvent): void {
    // Clique fora do conteúdo (no backdrop) fecha o diálogo.
    if (evento.target === this.el().nativeElement) this.fechar.emit();
  }
}
