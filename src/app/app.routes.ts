import { Routes } from '@angular/router';
import {
  alteracoesPendentesGuard,
  autenticadoGuard,
  perfilGuard,
  visitanteGuard,
} from './core/auth/auth.guards';
import { Shell } from './layout/shell';
import { ShellAdmin } from './administracao/shell-admin';
import { ShellMotorista } from './motorista/shell-motorista';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Entrar',
    canActivate: [visitanteGuard],
    loadComponent: () => import('./motorista/pages/login/login').then((m) => m.Login),
  },
  // ─── App do motorista (mobile) ───
  {
    path: 'motorista',
    component: ShellMotorista,
    canActivate: [autenticadoGuard, perfilGuard('motorista')],
    canActivateChild: [autenticadoGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Início',
        loadComponent: () => import('./motorista/pages/home/home').then((m) => m.Home),
      },
      {
        path: 'journey-flow',
        title: 'Jornada',
        loadComponent: () =>
          import('./motorista/pages/journey-flow/journey-flow.component').then((m) => m.JourneyFlow),
      },
      {
        path: 'mission-complete',
        title: 'Missão concluída',
        loadComponent: () =>
          import('./motorista/pages/mission-complete/mission-complete').then((m) => m.MissionComplete),
      },
      {
        path: 'chat',
        title: 'Chat com o tráfego',
        loadComponent: () => import('./motorista/pages/chat/chat').then((m) => m.Chat),
      },
      {
        path: 'perfil',
        title: 'Meu perfil',
        loadComponent: () => import('./motorista/pages/perfil/perfil').then((m) => m.Perfil),
      },
    ],
  },
  // ─── Administração operacional ───
  {
    path: 'administracao',
    component: ShellAdmin,
    canActivate: [autenticadoGuard, perfilGuard('administrador')],
    canActivateChild: [autenticadoGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Administração · visão geral',
        loadComponent: () =>
          import('./administracao/pages/visao-geral/visao-geral').then((m) => m.VisaoGeral),
      },
      {
        path: 'usuarios',
        title: 'Administração · usuários',
        loadComponent: () =>
          import('./administracao/pages/usuarios/usuarios').then((m) => m.Usuarios),
      },
      {
        path: 'alertas',
        title: 'Administração · alertas de acidente',
        loadComponent: () => import('./administracao/pages/alertas/alertas').then((m) => m.Alertas),
      },
      {
        path: 'custos',
        title: 'Administração · avarias e custos',
        loadComponent: () => import('./administracao/pages/custos/custos').then((m) => m.Custos),
      },
      {
        path: 'horas-extras',
        title: 'Administração · horas extras',
        loadComponent: () =>
          import('./administracao/pages/horas-extras/horas-extras').then((m) => m.HorasExtras),
      },
      {
        path: 'tarefas',
        title: 'Administração · tarefas para o tráfego',
        loadComponent: () => import('./administracao/pages/tarefas/tarefas').then((m) => m.Tarefas),
      },
    ],
  },
  // ─── Painel do agente de tráfego ───
  {
    path: '',
    component: Shell,
    canActivate: [autenticadoGuard, perfilGuard('agente-trafego')],
    canActivateChild: [autenticadoGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Início',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'operacoes',
        title: 'Painel de operações',
        loadComponent: () => import('./features/operacoes/operacoes').then((m) => m.Operacoes),
      },
      {
        path: 'frota',
        title: 'Status da frota',
        loadComponent: () => import('./features/frota/frota').then((m) => m.Frota),
      },
      {
        path: 'historico',
        title: 'Histórico de viagens',
        loadComponent: () => import('./features/historico/historico').then((m) => m.Historico),
      },
      {
        path: 'historico/:id',
        title: 'Detalhes da viagem',
        loadComponent: () =>
          import('./features/historico/viagem-detalhe').then((m) => m.ViagemDetalhe),
      },
      {
        path: 'escalas',
        title: 'Escalas operacionais',
        loadComponent: () => import('./features/escalas/escalas').then((m) => m.Escalas),
      },
      {
        path: 'escalas/nova',
        title: 'Nova escala',
        canDeactivate: [alteracoesPendentesGuard],
        loadComponent: () => import('./features/escalas/escala-form').then((m) => m.EscalaForm),
      },
      {
        path: 'escalas/:id',
        title: 'Escala',
        loadComponent: () =>
          import('./features/escalas/escala-detalhe').then((m) => m.EscalaDetalhe),
      },
      {
        path: 'escalas/:id/editar',
        title: 'Editar escala',
        canDeactivate: [alteracoesPendentesGuard],
        loadComponent: () => import('./features/escalas/escala-form').then((m) => m.EscalaForm),
      },
      {
        path: 'chat',
        title: 'Chat',
        loadComponent: () => import('./features/chat/chat').then((m) => m.Chat),
      },
      {
        path: 'chat/:id',
        title: 'Chat',
        loadComponent: () => import('./features/chat/chat').then((m) => m.Chat),
      },
      {
        path: 'notificacoes',
        title: 'Notificações',
        loadComponent: () =>
          import('./features/notificacoes/notificacoes').then((m) => m.Notificacoes),
      },
      {
        path: 'perfil',
        title: 'Meu perfil',
        loadComponent: () => import('./features/perfil/perfil').then((m) => m.Perfil),
      },
    ],
  },
  {
    path: '**',
    title: 'Página não encontrada',
    loadComponent: () =>
      import('./features/nao-encontrada/nao-encontrada').then((m) => m.NaoEncontrada),
  },
];
