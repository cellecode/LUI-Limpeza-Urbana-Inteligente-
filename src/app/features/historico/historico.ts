import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ViagensService } from '../../core/data/viagens.service';
import { CabecalhoPagina } from '../../shared/ui/cabecalho-pagina';
import { EstadoErro, EstadoVazio, Esqueleto } from '../../shared/ui/estados';
import { Icone } from '../../shared/ui/icone';
import { normalizar } from '../../shared/util/datas';
import { AcoesViagem } from './acoes-viagem';
import { duracaoViagem, exportarViagens } from './relatorio';

type CampoBusca = 'todos' | 'motorista' | 'placa' | 'local';

@Component({
  selector: 'lui-historico',
  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe,
    CabecalhoPagina,
    EstadoErro,
    EstadoVazio,
    Esqueleto,
    Icone,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './historico.html',
})
export class Historico {
  protected readonly viagens = inject(ViagensService);
  protected readonly acoes = inject(AcoesViagem);
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);

  protected readonly campos: { id: CampoBusca; rotulo: string; icone: string }[] = [
    { id: 'todos', rotulo: 'Tudo', icone: 'Search' },
    { id: 'motorista', rotulo: 'Motorista', icone: 'User' },
    { id: 'placa', rotulo: 'Placa', icone: 'Truck' },
    { id: 'local', rotulo: 'Local', icone: 'MapPin' },
  ];

  // Filtros iniciam a partir da URL (?q=&campo=&data=), permitindo compartilhar a busca.
  private readonly params = this.rota.snapshot.queryParamMap;
  protected readonly busca = signal(this.params.get('q') ?? '');
  protected readonly campo = signal<CampoBusca>(this.campoValido(this.params.get('campo')));
  protected readonly data = signal(this.params.get('data') ?? '');

  protected readonly temFiltro = computed(() => !!this.busca() || !!this.data());
  protected readonly filtradas = computed(() => {
    const termo = normalizar(this.busca());
    const campo = this.campo();
    const data = this.data();
    return this.viagens.itens().filter((v) => {
      if (data && !this.mesmoDia(v.inicio, data)) return false;
      if (!termo) return true;
      const alvo = campo === 'todos' ? `${v.motorista} ${v.placa} ${v.local} ${v.rota}` : v[campo];
      return normalizar(alvo).includes(termo);
    });
  });

  protected duracao = duracaoViagem;

  constructor() {
    this.viagens.carregar();
  }

  protected definirBusca(valor: string): void {
    this.busca.set(valor);
    this.sincronizarUrl();
  }

  protected definirCampo(c: CampoBusca): void {
    this.campo.set(c);
    this.sincronizarUrl();
  }

  protected definirData(valor: string): void {
    this.data.set(valor);
    this.sincronizarUrl();
  }

  protected limpar(): void {
    this.busca.set('');
    this.data.set('');
    this.campo.set('todos');
    this.sincronizarUrl();
  }

  protected exportar(): void {
    exportarViagens(this.filtradas());
  }

  protected rotuloBusca(): string {
    const c = this.campos.find((x) => x.id === this.campo());
    return c && c.id !== 'todos'
      ? `Buscar por ${c.rotulo.toLowerCase()}`
      : 'Buscar motorista, placa ou local';
  }

  private mesmoDia(iso: string, dia: string): boolean {
    const d = new Date(iso);
    const local = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return local === dia;
  }

  private campoValido(v: string | null): CampoBusca {
    return v === 'motorista' || v === 'placa' || v === 'local' ? v : 'todos';
  }

  private sincronizarUrl(): void {
    void this.router.navigate([], {
      relativeTo: this.rota,
      replaceUrl: true,
      queryParams: {
        q: this.busca() || null,
        campo: this.campo() === 'todos' ? null : this.campo(),
        data: this.data() || null,
      },
    });
  }
}
