import { Directive, ElementRef, afterNextRender, inject } from '@angular/core';

/** Coloca o foco no elemento assim que ele aparece na tela. */
@Directive({ selector: '[luiAutofoco]' })
export class Autofoco {
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef);
    afterNextRender(() => {
      el.nativeElement.focus();
      if (el.nativeElement instanceof HTMLInputElement) el.nativeElement.select();
    });
  }
}
