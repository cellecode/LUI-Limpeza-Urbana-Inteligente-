import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DADOS_MANUTENCAO, numeroBr } from '../../dados-admin';
import { configCustos } from '../../grafico/configs';
import { Grafico } from '../../grafico/grafico';
import { CabecalhoSecao } from '../../ui/cabecalho-secao';

@Component({
  selector: 'lui-custos',
  imports: [CabecalhoSecao, Grafico],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './custos.html',
})
export class Custos {
  protected readonly config = configCustos();

  private readonly custoTotal = DADOS_MANUTENCAO.reduce((soma, item) => soma + item.custo, 0);
  private readonly totalAvarias = DADOS_MANUTENCAO.reduce((soma, item) => soma + item.avarias, 0);

  protected readonly resumo = [
    { rotulo: 'Custo acumulado', valor: `R$ ${numeroBr(this.custoTotal)}`, cor: '#ef4444' },
    { rotulo: 'Total de avarias', valor: String(this.totalAvarias), cor: '#f59e0b' },
    {
      rotulo: 'Custo médio / avaria',
      valor: `R$ ${numeroBr(Math.round(this.custoTotal / this.totalAvarias))}`,
      cor: '#059669',
    },
    { rotulo: 'Variação mensal', valor: '+52,9%', cor: '#3b82f6' },
  ];
}
