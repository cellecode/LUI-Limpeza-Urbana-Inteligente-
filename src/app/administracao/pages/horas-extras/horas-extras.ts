import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DADOS_HORAS_EXTRAS } from '../../dados-admin';
import { configHorasExtras } from '../../grafico/configs';
import { Grafico } from '../../grafico/grafico';
import { CabecalhoSecao } from '../../ui/cabecalho-secao';

@Component({
  selector: 'lui-horas-extras',
  imports: [CabecalhoSecao, Grafico],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './horas-extras.html',
})
export class HorasExtras {
  protected readonly config = configHorasExtras();

  private readonly totalAtual = DADOS_HORAS_EXTRAS.reduce((soma, item) => soma + item.atual, 0);
  private readonly totalAnterior = DADOS_HORAS_EXTRAS.reduce(
    (soma, item) => soma + item.anterior,
    0,
  );
  private readonly maior = [...DADOS_HORAS_EXTRAS].sort((a, b) => b.atual - a.atual)[0];

  protected readonly resumo = [
    { rotulo: 'Total neste mês', valor: `${this.totalAtual}h`, cor: '#059669' },
    { rotulo: 'Mês anterior', valor: `${this.totalAnterior}h`, cor: '#3b82f6' },
    {
      rotulo: 'Variação',
      valor: `+${Math.round(((this.totalAtual - this.totalAnterior) / this.totalAnterior) * 100)}%`,
      cor: '#f59e0b',
    },
    { rotulo: 'Maior demanda', valor: this.maior.setor, cor: '#ef4444' },
  ];
}
