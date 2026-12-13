import { Escala, StatusEscala, TurnoEscala } from '../../core/models';

export const TURNOS: TurnoEscala[] = ['Diurno', 'Vespertino', 'Noturno'];

export const ROTULO_STATUS: Record<StatusEscala, { rotulo: string; classe: string }> = {
  publicada: { rotulo: 'Publicada', classe: 'text-neon' },
  rascunho: { rotulo: 'Rascunho', classe: 'text-info' },
};

export const COR_TURNO: Record<TurnoEscala, string> = {
  Diurno: 'text-ambar',
  Vespertino: 'text-[#fb923c]',
  Noturno: 'text-[#a78bfa]',
};

export function fiscaisDa(escala: Escala): string {
  const nomes = [...new Set(escala.linhas.map((l) => l.fiscal).filter(Boolean))];
  return nomes.length ? nomes.join(', ') : 'Sem fiscal definido';
}

export function pesoTotalKg(escala: Escala): number {
  return escala.linhas.reduce((t, l) => t + (l.peso1 ?? 0) + (l.peso2 ?? 0), 0);
}
