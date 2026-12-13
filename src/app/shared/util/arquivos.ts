/** Gera um arquivo no navegador e inicia o download. */
export function baixarArquivo(
  nome: string,
  conteudo: string,
  tipo = 'text/csv;charset=utf-8',
): void {
  // BOM garante acentuação correta ao abrir o CSV no Excel.
  const blob = new Blob(['﻿', conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Monta um CSV (separador ";", padrão do Excel em pt-BR). */
export function montarCsv(cabecalho: string[], linhas: (string | number)[][]): string {
  const celula = (v: string | number) => {
    const t = String(v);
    return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  return [cabecalho, ...linhas].map((l) => l.map(celula).join(';')).join('\r\n');
}

export type ResultadoCompartilhar = 'compartilhado' | 'copiado' | 'cancelado' | 'indisponivel';

/** Usa o compartilhamento nativo do aparelho; sem ele, copia o link. */
export async function compartilhar(dados: {
  titulo: string;
  texto: string;
  url: string;
}): Promise<ResultadoCompartilhar> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: dados.titulo, text: dados.texto, url: dados.url });
      return 'compartilhado';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelado';
    }
  }
  try {
    await navigator.clipboard.writeText(`${dados.texto}\n${dados.url}`);
    return 'copiado';
  } catch {
    return 'indisponivel';
  }
}
