import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { mensagemDeErro } from '../../core/data/erros';
import { ViagensService } from '../../core/data/viagens.service';
import { Viagem } from '../../core/models';
import { CabecalhoPagina } from '../../shared/ui/cabecalho-pagina';
import { EstadoErro, EstadoVazio, Esqueleto } from '../../shared/ui/estados';
import { Icone } from '../../shared/ui/icone';
import { AcoesViagem } from './acoes-viagem';
import { DocumentoChecklist } from './documento-checklist';
import { duracaoViagem } from './relatorio';

@Component({
  selector: 'lui-viagem-detalhe',
  imports: [
    DocumentoChecklist,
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
  templateUrl: './viagem-detalhe.html',
})
export class ViagemDetalhe {
  private readonly servico = inject(ViagensService);
  protected readonly acoes = inject(AcoesViagem);

  readonly id = input.required<string>();

  protected readonly viagem = signal<Viagem | null>(null);
  protected readonly estado = signal<'carregando' | 'pronto' | 'nao-encontrada' | 'erro'>(
    'carregando',
  );
  protected readonly erro = signal('');
  protected duracao = duracaoViagem;

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => this.carregar(id));
    });
  }

  protected carregar(id: string): void {
    this.estado.set('carregando');
    this.servico.obter(id).subscribe({
      next: (v) => {
        this.viagem.set(v);
        this.estado.set('pronto');
      },
      error: (e: unknown) => {
        if (e instanceof HttpErrorResponse && e.status === 404) this.estado.set('nao-encontrada');
        else {
          this.erro.set(mensagemDeErro(e, 'Não foi possível carregar a viagem.'));
          this.estado.set('erro');
        }
      },
    });
  }
}
