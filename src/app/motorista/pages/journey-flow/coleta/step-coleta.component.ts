import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { redimensionar } from '../../../../shared/util/imagem';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface PontoColeta {
  id: number;
  nome: string;
  rua: string;
}

const PONTOS_COLETA: PontoColeta[] = [
  { id: 1, nome: 'Ponto Norte A', rua: 'Av. Brasil, 1200' },
  { id: 2, nome: 'Ponto Norte B', rua: 'Rua das Flores, 45' },
  { id: 3, nome: 'Praça Central', rua: 'Praça da República, s/n' },
  { id: 4, nome: 'Ponto Sul C', rua: 'Rua Ipiranga, 302' },
];

@Component({
  selector: 'app-step-coleta',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './step-coleta.component.html',
  styleUrl: './step-coleta.component.scss',
})
export class StepColeta {
  @Input() pontosColetados: Set<number> = new Set();
  @Input() fotosPonto: Record<number, string> = {};
  @Input() observacoes: Record<number, string> = {};

  @Output() pontosColetadosChange = new EventEmitter<Set<number>>();
  @Output() fotosPontoChange = new EventEmitter<Record<number, string>>();
  @Output() observacoesChange = new EventEmitter<Record<number, string>>();

  readonly pontos = PONTOS_COLETA;

  get coletados(): number {
    return this.pontosColetados.size;
  }

  get total(): number {
    return this.pontos.length;
  }

  isColetado(id: number): boolean {
    return this.pontosColetados.has(id);
  }

  temFoto(id: number): boolean {
    return !!this.fotosPonto[id];
  }

  observacaoDe(id: number): string {
    return this.observacoes[id] || '';
  }

  @ViewChild('fotoInput') fotoInput!: ElementRef<HTMLInputElement>;
  private pontoDaFoto = 0;

  /** Abre a câmera (ou a galeria no desktop) para fotografar a caçamba do ponto. */
  capturarFoto(id: number) {
    this.pontoDaFoto = id;
    this.fotoInput.nativeElement.click();
  }

  async onFotoSelecionada(event: Event) {
    const input = event.target as HTMLInputElement;
    const arquivo = input.files?.[0];
    input.value = '';
    if (!arquivo || !arquivo.type.startsWith('image/')) return;
    try {
      const foto = await redimensionar(arquivo, 480, 0.6);
      this.fotosPontoChange.emit({ ...this.fotosPonto, [this.pontoDaFoto]: foto });
    } catch {
      // imagem ilegível: o motorista pode tentar outra
    }
  }

  onObservacaoChange(id: number, valor: string) {
    this.observacoesChange.emit({ ...this.observacoes, [id]: valor });
  }

  marcarColetado(id: number) {
    const next = new Set(this.pontosColetados);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.pontosColetadosChange.emit(next);
  }
}
