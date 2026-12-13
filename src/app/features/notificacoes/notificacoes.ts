import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { NotificacoesService } from '../../core/data/notificacoes.service';
import { Notificacao, TipoNotificacao } from '../../core/models';
import { CabecalhoPagina } from '../../shared/ui/cabecalho-pagina';
import { EstadoErro, EstadoVazio, Esqueleto } from '../../shared/ui/estados';
import { Icone } from '../../shared/ui/icone';

@Component({
  selector: 'lui-notificacoes',
  imports: [DatePipe, CabecalhoPagina, EstadoErro, EstadoVazio, Esqueleto, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notificacoes.html',
})
export class Notificacoes {
  protected readonly notif = inject(NotificacoesService);
  private readonly router = inject(Router);

  protected readonly soNaoLidas = signal(false);
  protected readonly lista = computed(() =>
    this.notif.itens().filter((n) => !this.soNaoLidas() || !n.lida),
  );
  protected readonly estilo: Record<TipoNotificacao, { icone: string; classe: string }> = {
    alerta: { icone: 'AlertTriangle', classe: 'text-perigo border-perigo/40 bg-perigo/10' },
    info: { icone: 'Info', classe: 'text-ambar border-ambar/40 bg-ambar/10' },
    sucesso: { icone: 'CheckCircle', classe: 'text-neon border-neon/40 bg-neon/10' },
  };

  constructor() {
    this.notif.carregar();
  }

  protected async abrir(n: Notificacao): Promise<void> {
    await this.notif.marcarLida(n.id);
    if (n.link) await this.router.navigateByUrl(n.link);
  }
}
