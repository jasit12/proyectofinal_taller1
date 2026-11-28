//pruebas de login; comprueban el comportamiento sin cambiar la aplicacion
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { tokenInterceptor } from '../../../core/interceptors/token.interceptor';
import { Login } from './login';

//distingue credenciales incorrectas de fallos del servidor sin redirigir
describe('Login: errores de autenticacion', () => {
  for (const estado of [0, 401, 500]) {
    it(`muestra el mensaje correspondiente al error ${estado}`, async () => {
      await TestBed.configureTestingModule({
        imports: [Login],
        providers: [provideHttpClient(withInterceptors([tokenInterceptor])),
          provideHttpClientTesting(), provideRouter([])]
      }).compileComponents();
      const navegar = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      const fixture = TestBed.createComponent(Login);
      const login = fixture.componentInstance;
      login.credenciales = { usuario: 'prueba', password: 'clave-temporal' };
      login.aceptarLogin();
      const servidor = TestBed.inject(HttpTestingController);
      const peticion = servidor.expectOne('http://localhost:8081/auth/login');
      expect(peticion.request.headers.has('Authorization')).toBeFalse();
      if (estado === 0) peticion.error(new ProgressEvent('error'));
      else peticion.flush({}, { status: estado, statusText: 'Error' });
      expect(login.mensajeError).toBe(estado === 0
        ? 'No se pudo conectar con el servidor.'
        : estado === 401 ? 'Usuario o contraseña incorrectos.' : 'No se pudo iniciar sesión. Inténtelo nuevamente.');
      expect(navegar).not.toHaveBeenCalled();
      servidor.verify();
      fixture.destroy();
    });
  }
});
