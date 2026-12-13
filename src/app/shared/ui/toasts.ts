import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../core/ui/toast.service';
import { Icone } from './icone';

@Component({
  selector: 'lui-toasts',
  imports: [Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'pointer-events-none fixed inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-[60] flex flex-col items-center gap-2 lg:inset-x-auto lg:bottom-6 lg:right-6 lg:items-end',
  },
  template: `
    @for (t of toasts.toasts(); track t.id) {
      <div
        class="pointer-events-auto flex w-full max-w-sm animate-entrar items-start gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur"
        [class]="estilo[t.tipo]"
        [attr.role]="t.tipo === 'erro' ? 'alert' : 'status'"
      >
        <lui-icone [nome]="icone[t.tipo]" [tamanho]="18" class="mt-0.5" />
        <p class="flex-1 text-sm font-bold leading-snug">{{ t.mensagem }}</p>
        <button
          type="button"
          class="-m-1 grid size-8 place-items-center rounded-lg opacity-70 hover:opacity-100"
          aria-label="Fechar aviso"
          (click)="toasts.fechar(t.id)"
        >
          <lui-icone nome="X" [tamanho]="16" />
        </button>
      </div>
    }
  `,
})
export class Toasts {
  protected readonly toasts = inject(ToastService);
  protected readonly estilo = {
    sucesso: 'border-neon/40 bg-[#062312]/95 text-[#c9ffbf]',
    erro: 'border-perigo/50 bg-[#2a0a0a]/95 text-[#fecaca]',
    info: 'border-mint/30 bg-lui-surface/95 text-mint',
  } as const;
  protected readonly icone = { sucesso: 'CheckCircle', erro: 'AlertCircle', info: 'Info' } as const;
}
