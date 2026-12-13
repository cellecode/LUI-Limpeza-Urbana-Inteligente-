import { Injectable } from '@angular/core';

/** Guarda as funções de limpeza dos stores para zerar tudo no logout. */
@Injectable({ providedIn: 'root' })
export class RegistroEstadoService {
  private readonly limpezas = new Set<() => void>();

  registrar(limpar: () => void): void {
    this.limpezas.add(limpar);
  }

  limparTudo(): void {
    this.limpezas.forEach((limpar) => limpar());
  }
}
