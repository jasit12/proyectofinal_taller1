//pruebas de usuarios-acceso; comprueban el comportamiento sin cambiar la aplicacion
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { AccesoDialog } from './components/acceso-dialog/acceso-dialog';
import { Persona } from './models/persona';
import { Usuarios } from './usuarios';

//comprueba el bloqueo del acceso con el dialogo y peticiones controladas
describe('Usuarios: guardado de acceso', () => {
  let fixture: ComponentFixture<Usuarios>;
  let usuarios: Usuarios;
  let http: HttpTestingController;
  let dialogo: AccesoDialog;
  const url = 'http://localhost:8081/personas/42/acceso';
  const persona: Persona = {
    codper: 42, nombre: 'Prueba', ap: 'Acceso', am: '', cedula: 123456,
    genero: 'F', tipoper: 'P', telefonos: [], estado: 1, conAcceso: false, login: null
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Usuarios], providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    fixture = TestBed.createComponent(Usuarios);
    usuarios = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    spyOn(usuarios, 'recargar');
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    fixture.destroy();
  });

  function abrir(conAcceso: boolean) {
    usuarios.abrirAcceso({ ...persona, conAcceso, login: conAcceso ? 'prueba' : null });
    fixture.detectChanges();
    dialogo = fixture.debugElement.query(By.directive(AccesoDialog)).componentInstance;
    dialogo.acceso = { login: 'prueba', passwd: 'clave-prueba', repetir: 'clave-prueba' };
  }

  function confirmar() {
    fixture.nativeElement.querySelector('app-acceso-dialog .btn-primario').click();
    fixture.detectChanges();
    const accion = usuarios.confirmacion!.accion;
    fixture.nativeElement.querySelector('app-confirm-dialog .btn-primario').click();
    fixture.detectChanges();
    return accion;
  }

  function escape() {
    fixture.nativeElement.querySelector('#a-pass').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    fixture.detectChanges();
  }

  function botones() {
    return Array.from(fixture.nativeElement.querySelectorAll(
      'app-acceso-dialog .modal-botones button'
    )) as HTMLButtonElement[];
  }

  for (const conAcceso of [false, true]) {
    const operacion = conAcceso ? 'cambiar clave' : 'crear acceso';
    const method = conAcceso ? 'PUT' : 'POST';

    it(`${operacion}: bloquea botones, Enter, Escape y reenvios hasta terminar`, () => {
      abrir(conAcceso);
      const repetir = confirmar();
      const peticion = http.expectOne({ method, url });
      expect(peticion.request.body).toEqual(conAcceso
        ? { passwd: 'clave-prueba' } : { login: 'prueba', passwd: 'clave-prueba' });
      expect(botones().every(boton => boton.disabled)).toBeTrue();
      expect(botones()[1].textContent).toContain('Guardando…');
      const guardar = spyOn(dialogo.guardar, 'emit');
      const cancelar = spyOn(dialogo.cancelar, 'emit');
      botones().forEach(boton => boton.click());
      dialogo.pedirGuardar();
      dialogo.cancelarAcceso();
      fixture.nativeElement.querySelector('#a-repetir').dispatchEvent(
        new KeyboardEvent('keyup', { key: 'Enter', bubbles: true })
      );
      escape();
      usuarios.pedirGuardarAcceso(dialogo.acceso);
      usuarios.cerrarAcceso();
      repetir();
      expect(guardar).not.toHaveBeenCalled();
      expect(cancelar).not.toHaveBeenCalled();
      expect(usuarios.personaAcceso).not.toBeNull();
      expect(usuarios.confirmacion).toBeNull();
      http.expectNone(url);

      peticion.flush(null, { status: conAcceso ? 204 : 201, statusText: 'OK' });
      fixture.detectChanges();
      expect(usuarios.guardandoAcceso).toBeFalse();
      expect(fixture.nativeElement.querySelector('app-acceso-dialog')).toBeNull();
      expect(usuarios.aviso).toBe(conAcceso ? 'Contraseña modificada.' : 'Datos de acceso guardados.');
      expect(usuarios.recargar).toHaveBeenCalledTimes(2);
      abrir(conAcceso);
      expect(botones().every(boton => !boton.disabled)).toBeTrue();
      escape();
      expect(usuarios.personaAcceso).toBeNull();
    });

    for (const status of [0, 400, 401, 403, 500]) {
      it(`${operacion}: error ${status} libera el bloqueo y permite reintentar o salir`, () => {
        abrir(conAcceso);
        confirmar();
        const peticion = http.expectOne({ method, url });
        if (status === 0) peticion.error(new ProgressEvent('error'));
        else peticion.flush({ mensaje: 'Error de prueba.' }, { status, statusText: 'Error' });
        fixture.detectChanges();
        expect(usuarios.guardandoAcceso).toBeFalse();
        expect(botones().every(boton => !boton.disabled)).toBeTrue();
        expect(fixture.nativeElement.querySelector('app-acceso-dialog .mensaje-error')).not.toBeNull();
        expect(dialogo.acceso.passwd).toBe('clave-prueba');

        confirmar();
        expect(usuarios.errorAcceso).toBe('');
        http.expectOne({ method, url }).error(new ProgressEvent('error'));
        fixture.detectChanges();
        escape();
        expect(usuarios.personaAcceso).toBeNull();
        abrir(conAcceso);
        fixture.nativeElement.querySelector('app-acceso-dialog .btn-claro').click();
        expect(usuarios.personaAcceso).toBeNull();
      });
    }

    it(`${operacion}: conserva una confirmacion y cancelarla no inicia ni bloquea el envio`, () => {
      abrir(conAcceso);
      dialogo.pedirGuardar();
      const confirmacion = usuarios.confirmacion;
      dialogo.pedirGuardar();
      expect(usuarios.confirmacion).toBe(confirmacion);
      fixture.detectChanges();
      fixture.nativeElement.querySelector('app-confirm-dialog .btn-claro').click();
      expect(usuarios.confirmacion).toBeNull();
      expect(usuarios.guardandoAcceso).toBeFalse();
      http.expectNone(url);
      escape();
      expect(usuarios.personaAcceso).toBeNull();
    });
  }
});
