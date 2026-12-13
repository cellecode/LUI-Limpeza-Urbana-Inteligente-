import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Location } from '@angular/common';
import { RouterLink } from '@angular/router';
import { rotaInicial } from '../../core/auth/auth.guards';
import { AuthService } from '../../core/auth/auth.service';
import { Icone } from '../../shared/ui/icone';

@Component({
  selector: 'lui-nao-encontrada',
  imports: [RouterLink, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="grid min-h-dvh place-items-center bg-lui-bg bg-grade px-6 text-center">
      <div class="flex max-w-md flex-col items-center">
        <p
          class="text-7xl font-black tracking-widest text-neon [text-shadow:0_0_18px_rgb(57_255_20/0.5)] sm:text-8xl"
        >
          404
        </p>
        <div
          class="mt-6 grid size-14 place-items-center rounded-2xl border border-lui-line bg-lui-surface-2 text-mint"
        >
          <lui-icone nome="Compass" [tamanho]="28" />
        </div>
        <h1 class="mt-4 text-2xl font-black">Página não encontrada</h1>
        <p class="mt-2 font-semibold text-texto-2">
          O endereço acessado não existe ou foi movido. Confira o link ou volte para o início.
        </p>
        <div class="mt-8 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <button type="button" class="btn btn-secundario" (click)="voltar()">
            <lui-icone nome="ArrowLeft" [tamanho]="18" /> Voltar
          </button>
          <a [routerLink]="auth.autenticado() ? inicio() : '/login'" class="btn btn-primario">
            <lui-icone nome="Home" [tamanho]="18" />
            {{ auth.autenticado() ? 'Ir para o início' : 'Ir para o login' }}
          </a>
        </div>
      </div>
    </main>
  `,
})
export class NaoEncontrada {
  protected readonly auth = inject(AuthService);
  protected readonly inicio = computed(() => rotaInicial(this.auth.perfil()));
  private readonly location = inject(Location);

  protected voltar(): void {
    if (history.length > 1) this.location.back();
    else window.location.assign('/');
  }
}
