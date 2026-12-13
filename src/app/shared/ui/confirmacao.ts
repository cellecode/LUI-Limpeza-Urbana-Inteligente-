import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ConfirmacaoService } from '../../core/ui/confirmacao.service';
import { Dialogo } from './dialogo';

@Component({
  selector: 'lui-confirmacao',
  imports: [Dialogo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lui-dialogo
      [aberto]="!!pedido()"
      [titulo]="pedido()?.titulo ?? ''"
      (fechar)="servico.responder(false)"
    >
      <p class="text-sm font-semibold leading-relaxed text-texto-2">{{ pedido()?.mensagem }}</p>
      <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" class="btn btn-fantasma" (click)="servico.responder(false)">
          Cancelar
        </button>
        <button
          type="button"
          class="btn"
          [class.btn-perigo]="pedido()?.perigo"
          [class.btn-primario]="!pedido()?.perigo"
          (click)="servico.responder(true)"
        >
          {{ pedido()?.confirmar ?? 'Confirmar' }}
        </button>
      </div>
    </lui-dialogo>
  `,
})
export class Confirmacao {
  protected readonly servico = inject(ConfirmacaoService);
  protected readonly pedido = computed(() => this.servico.ativo());
}
