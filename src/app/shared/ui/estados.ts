import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Icone } from './icone';

/** Estado vazio com ícone, título, descrição e ação opcional (conteúdo projetado). */
@Component({
  selector: 'lui-estado-vazio',
  imports: [Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <div
        class="grid size-14 place-items-center rounded-2xl border border-lui-line bg-lui-surface-2 text-mint"
      >
        <lui-icone [nome]="icone()" [tamanho]="26" />
      </div>
      <div>
        <p class="text-base font-black">{{ titulo() }}</p>
        @if (descricao()) {
          <p class="mx-auto mt-1 max-w-sm text-sm font-semibold text-texto-2">{{ descricao() }}</p>
        }
      </div>
      <ng-content />
    </div>
  `,
})
export class EstadoVazio {
  readonly icone = input('Inbox');
  readonly titulo = input.required<string>();
  readonly descricao = input('');
}

/** Falha ao carregar, com botão de tentar novamente. */
@Component({
  selector: 'lui-estado-erro',
  imports: [Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="alert"
      class="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center"
    >
      <div
        class="grid size-14 place-items-center rounded-2xl border border-perigo/40 bg-perigo/10 text-perigo"
      >
        <lui-icone nome="AlertTriangle" [tamanho]="26" />
      </div>
      <div>
        <p class="text-base font-black">Algo deu errado</p>
        <p class="mx-auto mt-1 max-w-sm text-sm font-semibold text-texto-2">{{ mensagem() }}</p>
      </div>
      <button type="button" class="btn btn-secundario" (click)="tentarNovamente.emit()">
        <lui-icone nome="RefreshCw" [tamanho]="16" /> Tentar novamente
      </button>
    </div>
  `,
})
export class EstadoErro {
  readonly mensagem = input('Não foi possível carregar os dados.');
  readonly tentarNovamente = output<void>();
}

/** Bloco "esqueleto" exibido durante o carregamento. */
@Component({
  selector: 'lui-esqueleto',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block esqueleto', '[style.height]': 'altura()', 'aria-hidden': 'true' },
  template: '',
})
export class Esqueleto {
  readonly altura = input('1rem');
}
