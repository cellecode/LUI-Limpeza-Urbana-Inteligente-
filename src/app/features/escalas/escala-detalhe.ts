import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { EscalasService } from '../../core/data/escalas.service';
import { mensagemDeErro } from '../../core/data/erros';
import { Escala } from '../../core/models';
import { ConfirmacaoService } from '../../core/ui/confirmacao.service';
import { CabecalhoPagina } from '../../shared/ui/cabecalho-pagina';
import { EstadoErro, EstadoVazio, Esqueleto } from '../../shared/ui/estados';
import { Icone } from '../../shared/ui/icone';
import { baixarArquivo, montarCsv } from '../../shared/util/arquivos';
import { dataLocal } from '../../shared/util/datas';
import { COR_TURNO, ROTULO_STATUS, fiscaisDa, pesoTotalKg } from './escala-util';

@Component({
  selector: 'lui-escala-detalhe',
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
  templateUrl: './escala-detalhe.html',
})
export class EscalaDetalhe {
  private readonly servico = inject(EscalasService);
  private readonly router = inject(Router);
  private readonly confirmacao = inject(ConfirmacaoService);

  readonly id = input.required<string>();

  protected readonly escala = signal<Escala | null>(null);
  protected readonly estado = signal<'carregando' | 'pronto' | 'nao-encontrada' | 'erro'>(
    'carregando',
  );
  protected readonly erro = signal('');
  protected readonly processando = signal(false);
  protected readonly status = ROTULO_STATUS;
  protected readonly corTurno = COR_TURNO;
  protected readonly dataLocal = dataLocal;

  protected readonly resumo = computed(() => {
    const e = this.escala();
    if (!e) return null;
    return { veiculos: e.linhas.length, fiscais: fiscaisDa(e), pesoT: pesoTotalKg(e) / 1000 };
  });

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => this.carregar(id));
    });
  }

  protected carregar(id: string): void {
    this.estado.set('carregando');
    this.servico.obter(id).subscribe({
      next: (e) => {
        this.escala.set(e);
        this.estado.set('pronto');
      },
      error: (e: unknown) => {
        if (e instanceof HttpErrorResponse && e.status === 404) this.estado.set('nao-encontrada');
        else {
          this.erro.set(mensagemDeErro(e, 'Não foi possível carregar a escala.'));
          this.estado.set('erro');
        }
      },
    });
  }

  protected async publicar(e: Escala): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Publicar escala?',
      mensagem: `A escala será publicada para ${e.linhas.length} veículo(s) e ficará visível para fiscais e condutores.`,
      confirmar: 'Publicar',
    });
    if (!ok) return;
    this.processando.set(true);
    try {
      const salva = await this.servico.salvar(e.id, {
        data: e.data,
        turno: e.turno,
        linhas: e.linhas,
        status: 'publicada',
      });
      this.escala.set(salva);
    } catch {
      // erro exibido em toast (ex.: linhas incompletas)
    } finally {
      this.processando.set(false);
    }
  }

  protected async excluir(e: Escala): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Excluir escala?',
      mensagem: 'Esta ação não pode ser desfeita.',
      confirmar: 'Excluir',
      perigo: true,
    });
    if (!ok) return;
    this.processando.set(true);
    try {
      await this.servico.remover(e.id);
      await this.router.navigate(['/escalas']);
    } catch {
      this.processando.set(false);
    }
  }

  protected exportar(e: Escala): void {
    const cab = [
      'Fiscal',
      'Condutor',
      'Placa',
      'Veículo/equip.',
      'Setor',
      'Destinação',
      'Saída',
      'Chegada',
      'Peso 1 (kg)',
      'Peso 2 (kg)',
    ];
    const linhas = e.linhas.map((l) => [
      l.fiscal,
      l.condutor,
      l.placa,
      l.tipoVeiculo,
      l.setor,
      l.destinacao,
      l.saida,
      l.chegada,
      l.peso1 ?? '',
      l.peso2 ?? '',
    ]);
    baixarArquivo(`escala-${e.data}-${e.turno.toLowerCase()}.csv`, montarCsv(cab, linhas));
  }
}
