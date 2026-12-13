import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { ChatService } from '../../core/data/chat.service';
import { OperacoesService } from '../../core/data/operacoes.service';
import { AlertaOperacao, Operacao, StatusOperacao, TipoVeiculo } from '../../core/models';
import { CabecalhoPagina } from '../../shared/ui/cabecalho-pagina';
import { Dialogo } from '../../shared/ui/dialogo';
import { EstadoErro, EstadoVazio, Esqueleto } from '../../shared/ui/estados';
import { Icone } from '../../shared/ui/icone';
import { normalizar } from '../../shared/util/datas';

@Component({
  selector: 'lui-operacoes',
  imports: [DatePipe, CabecalhoPagina, Dialogo, EstadoErro, EstadoVazio, Esqueleto, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './operacoes.html',
})
export class Operacoes {
  protected readonly ops = inject(OperacoesService);
  private readonly chat = inject(ChatService);
  private readonly router = inject(Router);

  protected readonly colunas: {
    status: StatusOperacao;
    titulo: string;
    cor: string;
    icone: string;
  }[] = [
    { status: 'checkin', titulo: 'Check-in', cor: '#6ee7b7', icone: 'Clock' },
    { status: 'emrota', titulo: 'Em rota', cor: '#fbbf24', icone: 'Truck' },
    { status: 'concluido', titulo: 'Concluído', cor: '#00c853', icone: 'CheckCircle' },
  ];
  protected readonly corTipo: Record<TipoVeiculo, string> = {
    Truck: '#10b981',
    Toco: '#38bdf8',
    Agilix: '#a78bfa',
  };
  protected readonly rotuloAlerta: Record<AlertaOperacao, string> = {
    atraso: 'Atraso',
    acidente: 'Acidente',
  };

  protected readonly busca = signal('');
  protected readonly soAlertas = signal(false);
  protected readonly selecionadaId = signal<string | null>(null);
  protected readonly abrindoChat = signal(false);

  protected readonly selecionada = computed(
    () => this.ops.itens().find((o) => o.id === this.selecionadaId()) ?? null,
  );

  protected readonly filtradas = computed(() => {
    const termo = normalizar(this.busca());
    return this.ops
      .itens()
      .filter(
        (o) =>
          (!this.soAlertas() || o.alerta) &&
          (!termo || normalizar(`${o.placa} ${o.motorista} ${o.rota}`).includes(termo)),
      );
  });

  protected readonly porStatus = computed(() => {
    const g: Record<StatusOperacao, Operacao[]> = { checkin: [], emrota: [], concluido: [] };
    for (const o of [...this.filtradas()].sort(
      (a, b) => Number(!!b.alerta) - Number(!!a.alerta) || a.horario.localeCompare(b.horario),
    ))
      g[o.status].push(o);
    return g;
  });

  protected readonly totais = computed(() => {
    const l = this.ops.itens();
    return {
      checkin: l.filter((o) => o.status === 'checkin').length,
      emrota: l.filter((o) => o.status === 'emrota').length,
      concluido: l.filter((o) => o.status === 'concluido').length,
      alertas: l.filter((o) => o.alerta).length,
    };
  });

  constructor() {
    this.ops.carregar();
    // Status e progresso vêm do app do motorista: o painel se atualiza sozinho.
    const intervalo = setInterval(() => this.ops.carregar(), 30_000);
    inject(DestroyRef).onDestroy(() => clearInterval(intervalo));
  }

  protected corStatus(status: StatusOperacao): string {
    return this.colunas.find((c) => c.status === status)?.cor ?? '#6ee7b7';
  }

  protected rotuloStatus(status: StatusOperacao): string {
    return this.colunas.find((c) => c.status === status)?.titulo ?? status;
  }

  protected definirAlerta(o: Operacao, evento: Event): void {
    const valor = (evento.target as HTMLSelectElement).value;
    const alerta: AlertaOperacao | null = valor === 'atraso' || valor === 'acidente' ? valor : null;
    void this.ops.definirAlerta(o.id, alerta).catch(() => undefined);
  }

  protected async conversar(o: Operacao): Promise<void> {
    this.abrindoChat.set(true);
    try {
      const conversa = await this.chat.abrirCom(o.motorista);
      this.selecionadaId.set(null);
      await this.router.navigate(['/chat', conversa.id]);
    } catch {
      // erro exibido em toast
    } finally {
      this.abrindoChat.set(false);
    }
  }

  protected limpar(): void {
    this.busca.set('');
    this.soAlertas.set(false);
  }
}
