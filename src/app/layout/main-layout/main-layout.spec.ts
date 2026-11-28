//pruebas de main-layout; comprueban el comportamiento sin cambiar la aplicacion
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthResponse } from '../../core/services/auth';
import { SesionLocal } from '../../core/services/sesion-local';
import { tokenInterceptor } from '../../core/interceptors/token.interceptor';
import { MainLayout } from './main-layout';

//verifica que la vista acompane la sesion sin confundir permisos y errores
describe('MainLayout: sesion y errores HTTP', () => {
  let component: MainLayout;
  let fixture: ComponentFixture<MainLayout>;
  let servidor: HttpTestingController;
  let navegar: jasmine.Spy;
  let previos: (string | null)[];
  const claves = ['jwt_token', 'usuario_login', 'usuario_nombre'];
  const rol = { codr: 1, nombre: 'Administrador', estado: 1, menus: [] };

  beforeEach(async () => {
    previos = claves.map(clave => localStorage.getItem(clave));
    claves.forEach(clave => localStorage.removeItem(clave));
    await TestBed.configureTestingModule({
      imports: [MainLayout],
      providers: [provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();
    fixture = TestBed.createComponent(MainLayout);
    component = fixture.componentInstance;
    servidor = TestBed.inject(HttpTestingController);
    navegar = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture.detectChanges();
    servidor.expectOne('http://localhost:8081/auth/saludo').flush('Hola');
  });

  afterEach(() => {
    servidor.verify();
    fixture.destroy();
    claves.forEach((clave, i) => previos[i] === null
      ? localStorage.removeItem(clave) : localStorage.setItem(clave, previos[i]!));
  });

  function conectar() {
    localStorage.setItem('jwt_token', 'vigente');
    localStorage.setItem('usuario_login', 'prueba');
    localStorage.setItem('usuario_nombre', 'Persona de prueba');
    component.usuario.conectado = true;
    component.usuario.nombreCompleto = 'Persona de prueba';
    component.roles = [rol];
    component.rolSeleccionado = rol;
  }

  for (const estado of [0, 403, 500]) {
    it(`mantiene la sesion y muestra error de menu ante ${estado}`, () => {
      conectar();
      component.cargarMenu();
      const peticion = servidor.expectOne('http://localhost:8081/menu');
      if (estado === 0) peticion.error(new ProgressEvent('error'));
      else peticion.flush({}, { status: estado, statusText: 'Error' });
      fixture.detectChanges();
      expect(localStorage.getItem('jwt_token')).toBe('vigente');
      expect(component.usuario.conectado).toBeTrue();
      expect(component.mostrarModalLogin).toBeFalse();
      expect(component.errorMenu).toContain(estado === 403 ? 'permiso' : estado === 0 ? 'conectar' : 'cargar');
      expect(component.roles).toEqual(estado === 403 ? [] : [rol]);
      expect(fixture.nativeElement.querySelector('nav [role="alert"]').textContent).toContain(component.errorMenu);
      expect(navegar).not.toHaveBeenCalled();
    });
  }

  it('limpia la vista y abre un solo login ante 401 de menu y foto', () => {
    conectar();
    component.mostrarPopupUsuario = true;
    component.mostrarModalFoto = true;
    component.cargarMenu();
    component.cargarFoto();
    servidor.expectOne('http://localhost:8081/menu').flush({}, { status: 401, statusText: 'Unauthorized' });
    servidor.expectOne('http://localhost:8081/foto').flush(null, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();
    expect(component.usuario.conectado).toBeFalse();
    expect(component.usuario.nombreCompleto).toBe('Invitado');
    expect(component.roles).toEqual([]);
    expect(component.mostrarPopupUsuario).toBeFalse();
    expect(component.mostrarModalFoto).toBeFalse();
    expect(component.mostrarModalLogin).toBeTrue();
    expect(component.errorMenu).toBe('');
    expect(fixture.nativeElement.querySelectorAll('app-login').length).toBe(1);
    expect(navegar).toHaveBeenCalledTimes(1);
  });

  it('un menu exitoso tardio no restaura la vista de la sesion invalidada', () => {
    conectar();
    component.cargarMenu();
    TestBed.inject(SesionLocal).invalidar('vigente');
    servidor.expectOne('http://localhost:8081/menu').flush([rol]);
    expect(component.roles).toEqual([]);
    expect(component.usuario.conectado).toBeFalse();
    expect(component.mostrarModalLogin).toBeTrue();
  });

  it('el 401 del logout conserva abierto el login de reautenticacion', () => {
    conectar();
    component.manejarConexion();
    servidor.expectOne('http://localhost:8081/auth/logout').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(component.mostrarModalLogin).toBeTrue();
    expect(component.usuario.conectado).toBeFalse();
    expect(navegar).toHaveBeenCalledTimes(1);
  });

  it('un nuevo login guarda la nueva sesion y cierra el formulario', () => {
    conectar();
    TestBed.inject(SesionLocal).invalidar('vigente');
    component.loginCorrecto({ token: 'nuevo', username: 'otro', user: 'Otra persona' } as AuthResponse);
    servidor.expectOne('http://localhost:8081/menu').flush([rol]);
    servidor.expectOne('http://localhost:8081/foto').flush(null, { status: 404, statusText: 'Not Found' });
    expect(localStorage.getItem('jwt_token')).toBe('nuevo');
    expect(localStorage.getItem('usuario_login')).toBe('otro');
    expect(component.usuario.conectado).toBeTrue();
    expect(component.mostrarModalLogin).toBeFalse();
    expect(component.roles).toEqual([rol]);
  });
  it('conserva opciones futuras sin publicar enlaces rotos', () => {
    conectar();
    const menu = { codm: 1, nombre: 'Gesti?n', estado: 1, procesos: [
      { codp: 1, nombre: 'Usuarios', estado: 1, enlace: '/usuarios' },
      { codp: 2, nombre: 'Libros', estado: 1, enlace: '/libros' },
      { codp: 4, nombre: 'Mis datos', estado: 1, enlace: '/perfil' }
    ] };
    component.rolSeleccionado = { ...rol, menus: [menu] };
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a[href="/usuarios"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="/libros"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[aria-disabled="true"]').textContent).toContain('Mis datos');
  });
});
