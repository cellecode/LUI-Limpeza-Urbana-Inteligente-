import { Component, EventEmitter, Output, computed, inject } from '@angular/core';
import { EscalasService } from '../../../../core/data/escalas.service';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../components/icon/icon.component';

@Component({
  selector: 'lui-escala-modal',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './escala-modal.component.html',
  styleUrl: './escala-modal.component.scss',
})
export class EscalaModalComponent {
  @Output() onClose = new EventEmitter<void>();

  private readonly escalas = inject(EscalasService);

  colunas = [
    'TURNO',
    'FISCAL',
    'CONDUTOR',
    'PLACA',
    'TIPO VEÍC/EQUIP',
    'SETOR',
    'DESTINAÇÃO',
    'SAÍDA',
    'CHEGADA',
    'PESO 1',
    'PESO 2',
  ];

  /** Escala publicada mais recente (a lista já vem ordenada por data). */
  readonly escala = computed(() => this.escalas.itens().find(e => e.status === 'publicada') ?? null);

  readonly subtitulo = computed(() => {
    const e = this.escala();
    if (!e) return 'Nenhuma escala publicada';
    const [a, m, d] = e.data.split('-');
    return `Data: ${d}/${m}/${a} · Turno ${e.turno}`;
  });

  readonly linhas = computed<string[][]>(() => {
    const peso = (v: number | null) => (v == null ? '—' : v.toLocaleString('pt-BR'));
    return (this.escala()?.linhas ?? []).map(l => [
      (this.escala()?.turno ?? '').toUpperCase(),
      l.fiscal.toUpperCase() || '—',
      l.condutor.toUpperCase(),
      l.placa.toUpperCase(),
      l.tipoVeiculo.toUpperCase() || '—',
      l.setor.toUpperCase() || '—',
      l.destinacao.toUpperCase() || '—',
      l.saida || '—',
      l.chegada || '—',
      peso(l.peso1),
      peso(l.peso2),
    ]);
  });

  constructor() {
    this.escalas.carregar();
  }
}
