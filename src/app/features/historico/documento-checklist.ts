import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { FotoViagem, RespostaChecklist, Viagem } from '../../core/models';
import { Dialogo } from '../../shared/ui/dialogo';
import { Icone } from '../../shared/ui/icone';

interface OpcaoResposta {
  valor: RespostaChecklist;
  rotulo: string;
  icone: string;
  cor: string;
}

/**
 * Documento da viagem: todas as respostas do checklist (com a opção marcada)
 * e todas as fotos anexadas pelo motorista. Pode ser impresso ou salvo em PDF.
 */
@Component({
  selector: 'lui-documento-checklist',
  imports: [DatePipe, Dialogo, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './documento-checklist.html',
})
export class DocumentoChecklist {
  readonly viagem = input.required<Viagem>();

  protected readonly opcoes: OpcaoResposta[] = [
    { valor: 'conforme', rotulo: 'Conforme', icone: 'Check', cor: '#047857' },
    { valor: 'nao-conforme', rotulo: 'Não conforme', icone: 'X', cor: '#dc2626' },
    { valor: 'nao-se-aplica', rotulo: 'Não se aplica', icone: 'Minus', cor: '#64748b' },
  ];

  protected readonly totais = computed(() => {
    const itens = this.viagem().checklist.flatMap((s) => s.itens);
    return {
      total: itens.length,
      conforme: itens.filter((i) => i.resposta === 'conforme').length,
      naoConforme: itens.filter((i) => i.resposta === 'nao-conforme').length,
      naoSeAplica: itens.filter((i) => i.resposta === 'nao-se-aplica').length,
    };
  });

  /** Índice da foto aberta em tamanho grande. */
  protected readonly fotoAberta = signal<number | null>(null);
  protected readonly foto = computed<FotoViagem | null>(() => {
    const i = this.fotoAberta();
    return i === null ? null : (this.viagem().fotos[i] ?? null);
  });

  protected navegarFoto(passo: number): void {
    const i = this.fotoAberta();
    const total = this.viagem().fotos.length;
    if (i === null || total === 0) return;
    this.fotoAberta.set((i + passo + total) % total);
  }

  protected teclaFoto(evento: KeyboardEvent): void {
    if (evento.key === 'ArrowRight') this.navegarFoto(1);
    if (evento.key === 'ArrowLeft') this.navegarFoto(-1);
  }

  protected imprimir(): void {
    window.print();
  }
}
