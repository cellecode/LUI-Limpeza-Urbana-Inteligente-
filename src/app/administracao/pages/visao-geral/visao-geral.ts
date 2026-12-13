import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  LucideChevronLeft,
  LucideChevronRight,
  LucideGauge,
  LucideTriangleAlert,
  LucideTruck,
} from '@lucide/angular';
import { DADOS_MENSAIS, numeroBr } from '../../dados-admin';
import { Grafico } from '../../grafico/grafico';
import { configProdutividade } from '../../grafico/configs';
import { CabecalhoSecao } from '../../ui/cabecalho-secao';
import { LuiBadge, LuiButton } from '../../ui/ui';

type IconeMetrica = 'truck' | 'alert' | 'gauge';

@Component({
  selector: 'lui-visao-geral',
  imports: [
    CabecalhoSecao,
    Grafico,
    LuiBadge,
    LuiButton,
    LucideChevronLeft,
    LucideChevronRight,
    LucideGauge,
    LucideTriangleAlert,
    LucideTruck,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './visao-geral.html',
})
export class VisaoGeral {
  protected readonly indiceMes = signal(DADOS_MENSAIS.length - 1);
  protected readonly ultimo = DADOS_MENSAIS.length - 1;

  protected readonly selecionado = computed(() => DADOS_MENSAIS[this.indiceMes()]);
  private readonly janela = computed(() =>
    DADOS_MENSAIS.slice(Math.max(0, this.indiceMes() - 5), this.indiceMes() + 1),
  );
  protected readonly config = computed(() => configProdutividade(this.janela()));

  protected readonly metricas = computed<
    { rotulo: string; valor: string; detalhe: string; icone: IconeMetrica; cor: string }[]
  >(() => {
    const atual = this.selecionado();
    const anterior = DADOS_MENSAIS[Math.max(0, this.indiceMes() - 1)];
    const variacao = Math.round(((atual.tons - anterior.tons) / anterior.tons) * 100);
    return [
      {
        rotulo: 'Toneladas coletadas',
        valor: `${numeroBr(atual.tons)} t`,
        detalhe: `${variacao >= 0 ? '+' : ''}${variacao}% vs. mês anterior`,
        icone: 'truck',
        cor: '#059669',
      },
      {
        rotulo: 'Avarias no mês',
        valor: String(atual.breakdowns),
        detalhe: `R$ ${numeroBr(atual.cost)} em manutenção`,
        icone: 'alert',
        cor: '#ef4444',
      },
      {
        rotulo: 'Frotas ativas',
        valor: `${atual.fleet} / 10`,
        detalhe: `${10 - atual.fleet} veículo(s) em manutenção`,
        icone: 'gauge',
        cor: '#6ee7b7',
      },
    ];
  });

  protected mudarMes(passo: number): void {
    this.indiceMes.update((valor) => valor + passo);
  }
}
