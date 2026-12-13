import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localePt from '@angular/common/locales/pt';
import {
  ApplicationConfig,
  LOCALE_ID,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import {
  ActivatedRouteSnapshot,
  PreloadAllModules,
  ViewTransitionInfo,
  TitleStrategy,
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withPreloading,
  withViewTransitions,
} from '@angular/router';
import { routes } from './app.routes';
import { apiLocalInterceptor } from './core/api/api-local.interceptor';
import { authInterceptor } from './core/auth/auth.interceptor';
import { TituloLui } from './titulo.strategy';

registerLocaleData(localePt);

/** Rota mais profunda de um snapshot. */
function folha(rota: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  return rota.firstChild ? folha(rota.firstChild) : rota;
}

/**
 * Só anima quando a página muda; mudanças de query string (filtros) na mesma
 * tela não disparam a transição.
 */
function pularTransicaoNaMesmaRota({ transition, from, to }: ViewTransitionInfo): void {
  const a = folha(from);
  const b = folha(to);
  if (a.routeConfig === b.routeConfig && JSON.stringify(a.params) === JSON.stringify(b.params)) {
    transition.skipTransition();
  }
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: pularTransicaoNaMesmaRota,
      }),
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
      withPreloading(PreloadAllModules),
    ),
    // A ordem importa: o token é anexado antes de a requisição chegar à API.
    provideHttpClient(withInterceptors([authInterceptor, apiLocalInterceptor])),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    { provide: TitleStrategy, useClass: TituloLui },
  ],
};
