import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Viagem } from '../models';
import { ColecaoStore } from './colecao.store';

@Injectable({ providedIn: 'root' })
export class ViagensService extends ColecaoStore<Viagem> {
  protected readonly recurso = 'viagens';

  obter(id: string): Observable<Viagem> {
    const emCache = this.itens().find((v) => v.id === id);
    return emCache ? of(emCache) : this.http.get<Viagem>(`${this.url}/${id}`);
  }
}
