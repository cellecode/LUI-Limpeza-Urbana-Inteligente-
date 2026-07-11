import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then(m => m.Login),
  },
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/home/home').then(m => m.Home),
  },
  {
    path: 'chat',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/chat/chat').then(m => m.Chat),
  },
  {
    path: 'perfil',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/perfil/perfil').then(m => m.Perfil),
  },
  {
    // Página única da Jornada Operacional.
    // As etapas (check-in, bafômetro, checklist-entrada, coleta,
    // manutenção, checklist-retorno) NÃO são rotas — são subcomponentes
    // renderizados internamente pelo journey-flow via signal `step`.
    path: 'journey-flow',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/journey-flow/journey-flow.component').then(m => m.JourneyFlow),
  },
  {
    // Exibida automaticamente ao finalizar a última etapa da journey-flow.
    path: 'mission-complete',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/mission-complete/mission-complete').then(m => m.MissionComplete),
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' },
];
