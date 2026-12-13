import { HttpErrorResponse } from '@angular/common/http';

/** Extrai uma mensagem amigável de qualquer erro HTTP. */
export function mensagemDeErro(
  erro: unknown,
  padrao = 'Não foi possível concluir a operação.',
): string {
  if (erro instanceof HttpErrorResponse) {
    if (erro.status === 0) return 'Sem conexão com o servidor. Verifique sua internet.';
    const corpo = erro.error as { mensagem?: unknown } | null;
    if (corpo && typeof corpo.mensagem === 'string') return corpo.mensagem;
    if (erro.status >= 500) return 'O servidor está indisponível no momento. Tente novamente.';
  }
  return padrao;
}
