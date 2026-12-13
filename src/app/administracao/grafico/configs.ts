import { Chart, ChartConfiguration, ChartOptions, Plugin, TooltipItem } from 'chart.js';
import { DadoMensal, DADOS_HORAS_EXTRAS, DADOS_MANUTENCAO, numeroBr } from '../dados-admin';

const FONTE = 'Nunito, sans-serif';
const COR_GRADE = 'rgba(5,150,105,.1)';

/** Fundo claro atrás da coluna sob o cursor (o `cursor` do Tooltip do Recharts). */
const cursorColuna: Plugin = {
  id: 'cursorColuna',
  beforeDatasetsDraw(chart) {
    const ativos = chart.tooltip?.getActiveElements() ?? [];
    if (!ativos.length) return;
    const x = chart.scales['x'];
    const largura = x.width / (chart.data.labels?.length || 1);
    const centro = ativos[0].element.x;
    const { ctx, chartArea } = chart;
    ctx.save();
    ctx.fillStyle = 'rgba(110,231,183,.06)';
    ctx.fillRect(centro - largura / 2, chartArea.top, largura, chartArea.bottom - chartArea.top);
    ctx.restore();
  },
};

/** Escala "bonita" de 5 marcas (0 a 4 passos), como o eixo automático do Recharts. */
function escalaBonita(maximo: number): { max: number; stepSize: number } {
  const bruto = maximo / 4;
  const ordem = Math.pow(10, Math.floor(Math.log10(bruto)));
  const unidade = ordem / 2;
  const passo = Math.ceil(bruto / unidade) * unidade;
  return { max: passo * 4, stepSize: passo };
}

function opcoesBase(
  rotuloValor: (item: TooltipItem<'bar' | 'line'>) => string,
  maximos: { y: number; y1?: number },
): ChartOptions {
  const duplo = maximos.y1 !== undefined;
  const eixoY = (posicao: 'left' | 'right') => ({
    position: posicao,
    beginAtZero: true,
    max: escalaBonita(posicao === 'left' ? maximos.y : (maximos.y1 ?? 0)).max,
    border: { display: false },
    grid: posicao === 'left' ? { color: COR_GRADE, lineWidth: 1 } : { drawOnChartArea: false },
    ticks: {
      stepSize: escalaBonita(posicao === 'left' ? maximos.y : (maximos.y1 ?? 0)).stepSize,
      color: '#9ca3af',
      font: { family: FONTE, size: 11 },
      padding: 8,
      callback: (valor: string | number) => String(valor),
    },
    afterFit(escala: { width: number }) {
      escala.width = 60;
    },
  });

  return {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 0, right: 5, bottom: 0, left: 5 } },
    interaction: { mode: 'index', intersect: false },
    hover: { mode: 'nearest', intersect: true },
    animation: { duration: 650 },
    scales: {
      x: {
        border: { display: false },
        grid: { display: false },
        ticks: { color: '#6b7280', font: { family: FONTE, size: 12, weight: 700 }, padding: 0 },
      },
      y: eixoY('left'),
      ...(duplo ? { y1: eixoY('right') } : {}),
    },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          boxWidth: 14,
          boxHeight: 14,
          padding: 10,
          font: { family: FONTE, size: 12, weight: 700 },
          generateLabels(grafico: Chart) {
            return grafico.data.datasets.map((conjunto, i) => {
              const cor = (conjunto as { legendaCor?: string }).legendaCor ?? '#000';
              return {
                text: conjunto.label ?? '',
                fillStyle: cor,
                strokeStyle: cor,
                fontColor: cor,
                lineWidth: conjunto.type === 'line' ? 3 : 0,
                pointStyle: conjunto.type === 'line' ? 'line' : 'rect',
                datasetIndex: i,
                hidden: !grafico.isDatasetVisible(i),
              };
            });
          },
        },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        displayColors: false,
        backgroundColor: '#07170e',
        borderColor: 'rgba(5,150,105,.18)',
        borderWidth: 1,
        cornerRadius: 12,
        padding: 10,
        titleColor: '#ffffff',
        titleFont: { family: FONTE, size: 14, weight: 700 },
        bodyFont: { family: FONTE, size: 14, weight: 700 },
        bodySpacing: 4,
        callbacks: {
          label: rotuloValor,
          labelTextColor: (item) => (item.dataset as { legendaCor?: string }).legendaCor ?? '#fff',
        },
      },
    },
  };
}

function barra(
  rotulo: string,
  dados: number[],
  cor: string,
  ativa: { fill: string; stroke: string },
) {
  return {
    type: 'bar' as const,
    label: rotulo,
    data: dados,
    legendaCor: cor,
    backgroundColor: cor,
    hoverBackgroundColor: ativa.fill,
    hoverBorderColor: ativa.stroke,
    hoverBorderWidth: 2,
    borderRadius: { topLeft: 7, topRight: 7, bottomLeft: 0, bottomRight: 0 },
    borderSkipped: false,
    categoryPercentage: 0.85,
    barPercentage: 0.96,
  };
}

/** Visão geral: toneladas × horas dos últimos 6 meses. */
export function configProdutividade(dados: DadoMensal[]): ChartConfiguration {
  return {
    type: 'bar',
    plugins: [cursorColuna],
    data: {
      labels: dados.map((d) => d.month),
      datasets: [
        barra('Toneladas', dados.map((d) => d.tons), '#059669', { fill: '#10b981', stroke: '#39ff14' }),
        barra('Horas', dados.map((d) => d.hours), '#6ee7b7', { fill: '#a7f3d0', stroke: '#ffffff' }),
      ],
    },
    options: opcoesBase((item) => {
      const valor = numeroBr(Number(item.raw));
      return `${item.dataset.label} : ${valor} ${item.dataset.label === 'Toneladas' ? 't' : 'h'}`;
    }, { y: Math.max(...dados.flatMap((d) => [d.tons, d.hours])) }),
  };
}

/** Avarias (barras) × custo (linha, eixo à direita). */
export function configCustos(): ChartConfiguration {
  const opcoes = opcoesBase((item) =>
    item.dataset.label === 'Custo (R$)'
      ? `${item.dataset.label} : R$ ${numeroBr(Number(item.raw))}`
      : `${item.dataset.label} : ${item.raw}`,
    {
      y: Math.max(...DADOS_MANUTENCAO.map((d) => d.avarias)),
      y1: Math.max(...DADOS_MANUTENCAO.map((d) => d.custo)),
    },
  );
  return {
    type: 'bar',
    plugins: [cursorColuna],
    data: {
      labels: DADOS_MANUTENCAO.map((d) => d.mes),
      datasets: [
        {
          ...barra('Avarias', DADOS_MANUTENCAO.map((d) => d.avarias), '#ef4444', {
            fill: '#ef4444',
            stroke: '#ef4444',
          }),
          hoverBorderWidth: 0,
          yAxisID: 'y',
          order: 1,
        },
        {
          type: 'line',
          label: 'Custo (R$)',
          data: DADOS_MANUTENCAO.map((d) => d.custo),
          legendaCor: '#f59e0b',
          borderColor: '#f59e0b',
          backgroundColor: '#f59e0b',
          borderWidth: 3,
          tension: 0,
          pointRadius: 4,
          pointBackgroundColor: '#f59e0b',
          pointBorderColor: '#f59e0b',
          pointBorderWidth: 1,
          pointHoverRadius: 4,
          pointHoverBorderColor: '#ffffff',
          pointHoverBorderWidth: 2,
          yAxisID: 'y1',
          order: 0,
        },
      ] as never,
    },
    options: opcoes,
  };
}

/** Horas extras: mês anterior × mês atual por setor. */
export function configHorasExtras(): ChartConfiguration {
  const opcoes = opcoesBase((item) => `${item.dataset.label} : ${numeroBr(Number(item.raw))}h`, {
    y: Math.max(...DADOS_HORAS_EXTRAS.flatMap((d) => [d.anterior, d.atual])),
  });
  (opcoes.scales!['x'] as { ticks: { font: { size: number } } }).ticks.font.size = 11;
  return {
    type: 'bar',
    plugins: [cursorColuna],
    data: {
      labels: DADOS_HORAS_EXTRAS.map((d) => d.setor),
      datasets: [
        barra('Mês anterior', DADOS_HORAS_EXTRAS.map((d) => d.anterior), '#a7f3d0', {
          fill: '#d1fae5',
          stroke: '#6ee7b7',
        }),
        barra('Mês atual', DADOS_HORAS_EXTRAS.map((d) => d.atual), '#059669', {
          fill: '#10b981',
          stroke: '#39ff14',
        }),
      ],
    },
    options: opcoes,
  };
}
