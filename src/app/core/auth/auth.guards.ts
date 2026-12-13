import { inject } from '@angular/core';
import { CanActivateFn, CanDeactivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { PerfilUsuario } from '../models';
import { AuthService } from './auth.service';

/** Tela inicial de cada perfil. */
export function rotaInicial(perfil: PerfilUsuario | null | undefined): string {
  if (perfil === 'motorista') return '/motorista';
  if (perfil === 'administrador') return '/administracao';
  return '/dashboard';
}

/** Protege as rotas privadas: sem sessão válida, vai para o login (guardando o destino). */
export const autenticadoGuard: CanActivateFn = (_rota, estado) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const paraLogin = router.createUrlTree(['/login'], { queryParams: { retorno: estado.url } });
  if (!auth.autenticado()) return paraLogin;
  return auth.validarSessao().pipe(map((ok) => (ok ? true : paraLogin)));
};

/** Impede que quem já está logado veja a tela de login. */
export const visitanteGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.autenticado() ? inject(Router).createUrlTree([rotaInicial(auth.perfil())]) : true;
};

/**
 * Restringe um grupo de rotas a certos perfis. Quem tenta entrar na área do outro perfil
 * volta para a tela inicial do próprio perfil.
 */
export function perfilGuard(...permitidos: PerfilUsuario[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const perfil = auth.perfil();
    if (perfil && permitidos.includes(perfil)) return true;
    return inject(Router).createUrlTree([rotaInicial(perfil)]);
  };
}

/** Componentes com formulário que podem ter alterações não salvas. */
export interface ComAlteracoesPendentes {
  podeSair(): boolean | Promise<boolean>;
}

export const alteracoesPendentesGuard: CanDeactivateFn<ComAlteracoesPendentes> = (componente) =>
  componente.podeSair();
