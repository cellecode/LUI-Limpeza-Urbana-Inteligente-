import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

/** Envia o token nas chamadas à API e encerra a sessão quando ela expira (401). */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const ehApi = req.url.startsWith(environment.apiUrl);
  const token = auth.token;
  const requisicao =
    ehApi && token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(requisicao).pipe(
    catchError((erro: unknown) => {
      const ehLogin = req.url.endsWith('/auth/login');
      if (ehApi && !ehLogin && erro instanceof HttpErrorResponse && erro.status === 401)
        auth.expirar();
      return throwError(() => erro);
    }),
  );
};
