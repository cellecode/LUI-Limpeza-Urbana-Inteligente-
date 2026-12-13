import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  ChartConfiguration,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
);

/**
 * Gráfico Chart.js ajustado ao tamanho do contêiner (no original em React era o Recharts).
 * Recebe a configuração pronta (`configs.ts`) e atualiza os dados sem recriar o gráfico.
 */
@Component({
  selector: 'lui-grafico',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas #tela role="img" [attr.aria-label]="descricao()"></canvas>`,
  host: { style: 'display: block; position: relative; width: 100%; height: 100%' },
})
export class Grafico {
  readonly config = input.required<ChartConfiguration>();
  readonly descricao = input('Gráfico');

  private readonly tela = viewChild.required<ElementRef<HTMLCanvasElement>>('tela');
  private grafico: Chart | null = null;

  constructor() {
    afterNextRender(() => {
      this.grafico = new Chart(this.tela().nativeElement, this.config());
    });
    effect(() => {
      const config = this.config();
      const grafico = this.grafico;
      if (!grafico) return;
      grafico.data.labels = config.data.labels;
      grafico.data.datasets.forEach((conjunto, i) => {
        const novo = config.data.datasets[i];
        if (novo) conjunto.data = novo.data;
      });
      grafico.update();
    });
    inject(DestroyRef).onDestroy(() => this.grafico?.destroy());
  }
}
