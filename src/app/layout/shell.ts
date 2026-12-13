import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { AuthService } from '../core/auth/auth.service';
import { ChatService } from '../core/data/chat.service';
import { NotificacoesService } from '../core/data/notificacoes.service';
import { ConfirmacaoService } from '../core/ui/confirmacao.service';
import { Avatar } from '../shared/ui/avatar';
import { Icone } from '../shared/ui/icone';

interface ItemMenu {
  rota: string;
  rotulo: string;
  icone: string;
  contador?: () => number;
}

/** Estrutura das páginas autenticadas: menu lateral (desktop), gaveta + barra inferior (mobile). */
@Component({
  selector: 'lui-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgTemplateOutlet, Icone, Avatar, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.html',
  host: { '(document:keydown.escape)': 'fecharGaveta()' },
})
export class Shell {
  protected readonly auth = inject(AuthService);
  protected readonly notificacoes = inject(NotificacoesService);
  protected readonly chat = inject(ChatService);
  private readonly router = inject(Router);
  private readonly confirmacao = inject(ConfirmacaoService);

  protected readonly gavetaAberta = signal(false);
  protected readonly navegando = signal(false);
  protected readonly hoje = new Date();

  protected readonly conversasNaoLidas = computed(() =>
    this.chat.itens().reduce((total, c) => total + c.naoLidas, 0),
  );
  protected readonly primeiroNome = computed(() => this.auth.usuario()?.nome.split(' ')[0] ?? '');

  protected readonly menu: ItemMenu[] = [
    { rota: '/dashboard', rotulo: 'Início', icone: 'Home' },
    { rota: '/operacoes', rotulo: 'Operações', icone: 'Activity' },
    { rota: '/frota', rotulo: 'Status da frota', icone: 'Truck' },
    { rota: '/historico', rotulo: 'Histórico de viagens', icone: 'Route' },
    { rota: '/escalas', rotulo: 'Escalas', icone: 'CalendarDays' },
    {
      rota: '/chat',
      rotulo: 'Chat',
      icone: 'MessageCircle',
      contador: () => this.conversasNaoLidas(),
    },
    {
      rota: '/notificacoes',
      rotulo: 'Notificações',
      icone: 'Bell',
      contador: () => this.notificacoes.naoLidas(),
    },
    { rota: '/perfil', rotulo: 'Meu perfil', icone: 'User' },
  ];

  protected readonly barraInferior: ItemMenu[] = [
    { rota: '/dashboard', rotulo: 'Início', icone: 'Home' },
    { rota: '/operacoes', rotulo: 'Operações', icone: 'Activity' },
    { rota: '/escalas', rotulo: 'Escalas', icone: 'CalendarDays' },
    {
      rota: '/chat',
      rotulo: 'Chat',
      icone: 'MessageCircle',
      contador: () => this.conversasNaoLidas(),
    },
    { rota: '/perfil', rotulo: 'Perfil', icone: 'User' },
  ];

  constructor() {
    const destroyRef = inject(DestroyRef);

    // Dados usados pelos contadores do menu; atualiza a cada minuto.
    this.notificacoes.carregar();
    this.chat.carregar();
    const intervalo = setInterval(() => {
      this.notificacoes.carregar();
      this.chat.carregar();
    }, 60_000);
    destroyRef.onDestroy(() => clearInterval(intervalo));

    this.router.events.pipe(takeUntilDestroyed()).subscribe((e) => {
      if (e instanceof NavigationStart) this.navegando.set(true);
      if (
        e instanceof NavigationEnd ||
        e instanceof NavigationCancel ||
        e instanceof NavigationError
      ) {
        this.navegando.set(false);
        this.gavetaAberta.set(false);
      }
    });

    effect(() => document.documentElement.classList.toggle('sem-rolagem', this.gavetaAberta()));
    destroyRef.onDestroy(() => document.documentElement.classList.remove('sem-rolagem'));
  }

  protected fecharGaveta(): void {
    this.gavetaAberta.set(false);
  }

  protected async sair(): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Sair da conta?',
      mensagem: 'Você precisará informar matrícula e senha para entrar novamente.',
      confirmar: 'Sair',
      perigo: true,
    });
    if (ok) await this.auth.logout();
  }
}
