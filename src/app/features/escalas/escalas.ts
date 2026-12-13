import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EscalasService } from '../../core/data/escalas.service';
import { StatusEscala } from '../../core/models';
import { CabecalhoPagina } from '../../shared/ui/cabecalho-pagina';
import { EstadoErro, EstadoVazio, Esqueleto } from '../../shared/ui/estados';
import { Icone } from '../../shared/ui/icone';
import { dataLocal, normalizar } from '../../shared/util/datas';
import { COR_TURNO, ROTULO_STATUS, fiscaisDa } from './escala-util';

@Component({
  selector: 'lui-escalas',
  imports: [RouterLink, DatePipe, CabecalhoPagina, EstadoErro, EstadoVazio, Esqueleto, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './escalas.html',
})
export class Escalas {
  protected readonly escalas = inject(EscalasService);

  protected readonly busca = signal('');
  protected readonly filtro = signal<StatusEscala | null>(null);
  protected readonly status = ROTULO_STATUS;
  protected readonly corTurno = COR_TURNO;
  protected readonly fiscais = fiscaisDa;
  protected readonly dataLocal = dataLocal;

  protected readonly contagem = computed(() => {
    const lista = this.escalas.itens();
    return {
      todas: lista.length,
      publicada: lista.filter((e) => e.status === 'publicada').length,
      rascunho: lista.filter((e) => e.status === 'rascunho').length,
    };
  });

  protected readonly filtradas = computed(() => {
    const termo = normalizar(this.busca());
    const f = this.filtro();
    return this.escalas.itens().filter((e) => {
      if (f && e.status !== f) return false;
      if (!termo) return true;
      const [a, m, d] = e.data.split('-');
      return normalizar(
        `${d}/${m}/${a} ${e.turno} ${fiscaisDa(e)} ${e.linhas.map((l) => `${l.placa} ${l.condutor}`).join(' ')}`,
      ).includes(termo);
    });
  });

  constructor() {
    this.escalas.carregar();
  }

  protected limpar(): void {
    this.busca.set('');
    this.filtro.set(null);
  }
}
