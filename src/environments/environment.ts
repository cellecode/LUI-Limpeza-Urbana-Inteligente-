export const environment = {
  /** Prefixo de todas as chamadas HTTP. */
  apiUrl: '/api',
  /**
   * Enquanto não houver backend publicado, as chamadas a `apiUrl` são atendidas
   * por uma API local (src/app/core/api) que persiste os dados no navegador.
   * Para usar um backend real, defina como `false` e aponte `apiUrl` para ele.
   */
  usarApiLocal: true,
  /** Chaves de armazenamento local. */
  chaveSessao: 'lui.sessao',
};
