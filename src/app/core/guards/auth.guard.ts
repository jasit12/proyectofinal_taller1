//flujo: app.routes.ts -> presencia de token local -> permite la ruta o vuelve al inicio
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

//permite el paso solo con sesion iniciada
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);

  if (localStorage.getItem('jwt_token')) {
    return true;
  }
  return router.createUrlTree(['/']);
};