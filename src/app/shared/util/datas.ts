/** yyyy-mm-dd de hoje (fuso local). */
export function hojeISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Converte yyyy-mm-dd em Date local (sem deslocamento de fuso). */
export function dataLocal(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export type SituacaoPrazo = 'atrasado' | 'hoje' | 'futuro';

export function situacaoPrazo(prazo: string): SituacaoPrazo {
  const hoje = hojeISO();
  if (prazo < hoje) return 'atrasado';
  return prazo === hoje ? 'hoje' : 'futuro';
}

/** Normaliza texto para buscas (sem acento, minúsculo). */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
