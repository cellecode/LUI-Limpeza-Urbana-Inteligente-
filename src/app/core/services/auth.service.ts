import { Injectable, computed, signal } from '@angular/core';
import { Observable, delay, of, tap } from 'rxjs';
import { AuthenticatedUser, LoginCredentials } from '../models/auth.model';

const TOKEN_KEY = 'lui_token';
const USER_KEY = 'lui_user';

/**
 * Versão front-end only: não existe backend ainda.
 * O login "autentica" localmente (mock), do mesmo jeito que o React fazia
 * com o setTimeout de 1200ms simulando uma chamada de rede.
 *
 * Quando o backend existir, troca-se apenas o corpo de `login()` por uma
 * chamada real via HttpClient — a interface pública do service não muda,
 * então nenhum componente que usa AuthService precisa ser alterado.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user = signal<AuthenticatedUser | null>(this.restoreUser());
  private readonly _token = signal<string | null>(this.restoreToken());

  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._token() !== null);

  login(credentials: LoginCredentials): Observable<AuthenticatedUser> {
    const mockUser: AuthenticatedUser = {
      id: 'mock-id',
      matricula: credentials.matricula,
      nome: 'Herói LUI',
    };
    const mockToken = `mock-token-${Date.now()}`;

    return of(mockUser).pipe(
      delay(1200), // mesma sensação de "autenticando..." do protótipo React
      tap(user => this.setSession(mockToken, user, credentials.lembrar)),
    );
  }

  logout(): void {
    this._user.set(null);
    this._token.set(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  }

  getToken(): string | null {
    return this._token();
  }

  private setSession(token: string, user: AuthenticatedUser, lembrar: boolean): void {
    this._token.set(token);
    this._user.set(user);

    const storage = lembrar ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, token);
    storage.setItem(USER_KEY, JSON.stringify(user));
  }

  private restoreToken(): string | null {
    return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
  }

  private restoreUser(): AuthenticatedUser | null {
    const raw = localStorage.getItem(USER_KEY) ?? sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }
}
