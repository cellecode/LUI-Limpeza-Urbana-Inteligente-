import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import { LucideX, LucideShield, LucideFileText } from '@lucide/angular';

@Component({
  selector: 'app-terms-modal',
  standalone: true,
  imports: [LucideX, LucideShield, LucideFileText],
  templateUrl: './terms-modal.html',
  styleUrl: './terms-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TermsModal {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  // input()/output() no lugar de @Input/@Output — API funcional recomendada a partir do Angular 17+
  readonly isOpen = input.required<boolean>();
  readonly closed = output<void>();

  constructor() {
    // Equivalente ao useEffect do React que travava o scroll do body enquanto o modal está aberto
    effect(() => {
      this.document.body.style.overflow = this.isOpen() ? 'hidden' : '';
    });

    this.destroyRef.onDestroy(() => {
      this.document.body.style.overflow = '';
    });
  }

  close(): void {
    this.closed.emit();
  }
}
