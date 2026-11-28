//flujo: httpclient -> jwt en peticion protegida -> backend; error 401 -> core/services/sesion-local.ts
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { SesionLocal } from '../services/sesion-local';

//agrega el token a las peticiones protegidas
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const ruta = new URL(req.url, window.location.origin).pathname;
  const publica = /^\/auth\/(login|saludo)\/?$/.test(ruta);

  if (publica) {
    return next(req.clone({ headers: req.headers.delete('Authorization') }));
  }

  const sesionLocal = inject(SesionLocal);
  const token = localStorage.getItem('jwt_token');
  const peticion = token ? req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  }) : req;

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        sesionLocal.invalidar(token);
      }
      return throwError(() => error);
    })
  );
};
