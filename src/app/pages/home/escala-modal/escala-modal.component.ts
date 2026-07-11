import { Component, EventEmitter, Output } from '@angular/core';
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

  linhas: string[][] = [
    ['DIURNO', 'LUCIANO', 'NAIRTON', 'PLF-2075', 'TRUCK VW/17.260', 'NL-05', 'CAMPINAS DE BROTAS', '06:00', '17:58', '9.950', '—'],
    ['DIURNO', 'LUCIANO', 'AILTON', 'PLF-9582', 'TRUCK MB ATEGO 1729', 'NL-05', 'DIQUE TORORÓ', '06:15', '19:00', '10.760', 'CHEIO'],
    ['DIURNO', 'LUCIANO', 'RIBEIRO/ROBERVAL', 'PLF-2075/9469', 'TRUCK VW/17.260', 'NL-05', 'MATATU/CANDEAL', '08:36', '18:22', '10.040', 'CHEIO'],
    ['DIURNO', 'LUCIANO', 'ALCINEI', 'PKH-5051', '—', 'NL-05', 'HORTO/VILA LAURA', '06:35', '13:55', '7.480', '8.270'],
    ['DIURNO', 'LUCIANO', 'EDIRLAN', 'PKH-4696', '—', 'NL-05', 'COSME DE FARIAS', '06:25', '16:35', '9.410', '7.320'],
    ['DIURNO', 'LUCIANO', 'PLINIO', 'PLF-0841', 'TOCO VW/17.260', 'NL-05', 'ENG. BROTAS', '06:00', '17:20', '10.270', 'CHEIO'],
    ['DIURNO', 'LUCIANO', 'ASSIS', 'PKH-4388', '—', 'NL-05', 'BROTAS', '06:40', '17:20', '4.070', '5.230'],
    ['DIURNO', 'LUCIANO', 'GOMES', 'PLF-4627', 'AGILIX VW/17.190', 'NL-05', 'LUIS ANSELMO', '06:27', '17:48', '3.770', 'CHEIO'],
    ['DIURNO', 'ROBERTO', 'LAZARO', 'PLF-6206', 'TRUCK VW/17.260', 'NL-04', 'IAPI', '06:21', '19:30', '8.430', 'CHEIO'],
    ['DIURNO', 'ROBERTO', 'ROSENALDO', 'PLF-3315', 'TOCO', 'NL-04', 'AVENIDAS 04', '06:50', '17:26', '9.080', '8.290'],
    ['DIURNO', 'ROBERTO', 'RUI', 'PLE-9707', 'TOCO VW/17.260', 'NL-04', 'PERO VAZ', '14:10', '18:25', '8.250', '—'],
    ['DIURNO', 'ROBERTO', 'ARNALDO', 'PLR-5876', '—', 'NL-04', 'CIDADE NOVA', '06:32', '17:05', '7.040', '7.670'],
    ['DIURNO', 'ROBERTO', 'ADRIANO', 'PLF-7682', 'TOCO VW/17.260', 'NL-03', 'ALTO DO CABRITO', '06:00', '16:10', '6.810', '7.770'],
  ];
}
