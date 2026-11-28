//pruebas de token.interceptor; comprueban el comportamiento sin cambiar la aplicacion
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SesionLocal } from '../services/sesion-local';
import { tokenInterceptor } from './token.interceptor';

//verifica errores concurrentes y separacion entre sesion y permisos
describe('tokenInterceptor', () => {
  let http: HttpClient;
  let servidor: HttpTestingController;
  let sesion: SesionLocal;
  let navegar: jasmine.Spy;
  let previos: (string | null)[];
  const claves = ['jwt_token', 'usuario_login', 'usuario_nombre'];

  beforeEach(() => {
    previos = claves.map(clave => localStorage.getItem(clave));
    claves.forEach(clave => localStorage.setItem(clave, 'anterior'));
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(), provideRouter([])]
    });
    http = TestBed.inject(HttpClient);
    servidor = TestBed.inject(HttpTestingController);
    sesion = TestBed.inject(SesionLocal);
    navegar = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });

  afterEach(() => {
    servidor.verify();
    claves.forEach((clave, i) => previos[i] === null
      ? localStorage.removeItem(clave) : localStorage.setItem(clave, previos[i]!));
  });

  it('envia el JWT en peticiones protegidas', () => {
    http.get('/menu').subscribe();
    const peticion = servidor.expectOne('/menu');
    expect(peticion.request.headers.get('Authorization')).toBe('Bearer anterior');
    peticion.flush([]);
  });

  for (const ruta of ['/auth/login', 'http://localhost:8081/auth/login?prueba=1', '/auth/saludo']) {
    it(`no envia JWT ni cierra la sesion por un 401 publico: ${ruta}`, () => {
      let estado = 0;
      http.post(ruta, {}, { headers: { Authorization: 'Bearer invalido' } })
        .subscribe({ error: error => estado = error.status });
      const peticion = servidor.expectOne(ruta);
      expect(peticion.request.headers.has('Authorization')).toBeFalse();
      peticion.flush({}, { status: 401, statusText: 'Unauthorized' });
      expect(estado).toBe(401);
      expect(localStorage.getItem('jwt_token')).toBe('anterior');
      expect(navegar).not.toHaveBeenCalled();
    });
  }

  it('limpia las tres claves y solicita login una sola vez ante 401 concurrentes', () => {
    let aperturas = 0;
    const suscripcion = sesion.loginRequerido$.subscribe(valor => { if (valor) aperturas++; });
    for (const ruta of ['/menu', '/foto']) http.get(ruta).subscribe({ error: () => {} });
    for (const ruta of ['/menu', '/foto']) {
      servidor.expectOne(ruta).flush({}, { status: 401, statusText: 'Unauthorized' });
    }
    expect(claves.map(clave => localStorage.getItem(clave))).toEqual([null, null, null]);
    expect(aperturas).toBe(1);
    expect(navegar).toHaveBeenCalledOnceWith(['/'], { replaceUrl: true });
    sesion.ocultarLogin();
    http.get('/menu').subscribe({ error: () => {} });
    servidor.expectOne('/menu').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(aperturas).toBe(1);
    expect(navegar).toHaveBeenCalledTimes(1);
    suscripcion.unsubscribe();
  });

  for (const estado of [0, 403, 500]) {
    it(`conserva la sesion ante error ${estado}`, () => {
      http.get('/menu').subscribe({ error: () => {} });
      const peticion = servidor.expectOne('/menu');
      if (estado === 0) peticion.error(new ProgressEvent('error'));
      else peticion.flush({}, { status: estado, statusText: 'Error' });
      expect(claves.map(clave => localStorage.getItem(clave))).toEqual(['anterior', 'anterior', 'anterior']);
      expect(navegar).not.toHaveBeenCalled();
    });
  }

  it('ignora un 401 tardio si ya se inicio otra sesion', () => {
    http.get('/menu').subscribe({ error: () => {} });
    localStorage.setItem('jwt_token', 'nuevo');
    sesion.iniciar();
    servidor.expectOne('/menu').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(localStorage.getItem('jwt_token')).toBe('nuevo');
    expect(navegar).not.toHaveBeenCalled();
  });

  it('vuelve a manejar 401 despues de un nuevo login', () => {
    sesion.invalidar('anterior');
    localStorage.setItem('jwt_token', 'nuevo');
    sesion.iniciar();
    http.get('/menu').subscribe({ error: () => {} });
    servidor.expectOne('/menu').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(localStorage.getItem('jwt_token')).toBeNull();
    expect(navegar).toHaveBeenCalledTimes(2);
  });

  it('solicita login ante un 401 protegido sin token local', () => {
    localStorage.removeItem('jwt_token');
    http.get('/menu').subscribe({ error: () => {} });
    servidor.expectOne('/menu').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(navegar).toHaveBeenCalledTimes(1);
  });
});
