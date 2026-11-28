//pruebas de usuarios; comprueban el comportamiento sin cambiar la aplicacion
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { PersonaFormDialog } from './components/persona-form-dialog/persona-form-dialog';
import { Persona, PersonaForm } from './models/persona';
import { Usuarios } from './usuarios';

//comprueba el guardado de datos y foto con peticiones controladas
describe('Usuarios: bloqueo al guardar persona y foto', () => {
  let fixture: ComponentFixture<Usuarios>;
  let usuarios: Usuarios;
  let http: HttpTestingController;
  let dialogo: PersonaFormDialog;
  const url = 'http://localhost:8081/personas';
  const datos: PersonaForm = {
    cedula: 123456,
    nombre: 'Prueba',
    ap: 'Persona',
    am: '',
    genero: 'F',
    tipoper: 'P',
    telefonos: ['12345678']
  };
  const persona: Persona = {
    ...datos,
    codper: 42,
    estado: 1,
    conAcceso: false,
    login: null
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Usuarios],
      providers: [provideHttpClient(), provideHttpClientTesting()]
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

  //abre el formulario real y prepara datos validos
  function abrir(modo: 'nuevo' | 'modificar', conFoto = false) {
    if (modo === 'nuevo') {
      usuarios.abrirNuevo();
    } else {
      usuarios.abrirModificar(persona);
    }
    fixture.detectChanges();
    dialogo = fixture.debugElement.query(By.directive(PersonaFormDialog)).componentInstance;
    dialogo.form = { ...datos, telefonos: [...datos.telefonos] };
    dialogo.fotoSeleccionada = conFoto
      ? new File(['foto de prueba'], 'foto.png', { type: 'image/png' })
      : null;
  }

  //confirma desde los botones de las ventanas existentes
  function confirmar() {
    fixture.nativeElement.querySelector('app-persona-form-dialog .btn-primario').click();
    fixture.detectChanges();
    const accion = usuarios.confirmacion!.accion;
    fixture.nativeElement.querySelector('app-confirm-dialog .btn-primario').click();
    fixture.detectChanges();
    return accion;
  }

  //verifica botones, reenvios y escape mientras hay una peticion pendiente
  function comprobarBloqueo() {
    fixture.detectChanges();
    expect(usuarios.guardandoPersona).toBeTrue();
    expect(dialogo.guardando).toBeTrue();
    const botones: NodeListOf<HTMLButtonElement> = fixture.nativeElement
      .querySelectorAll('app-persona-form-dialog .modal-botones button');
    expect(Array.from(botones).every(boton => boton.disabled)).toBeTrue();
    expect(botones[1].textContent).toContain('Guardando…');

    let envios = 0;
    let cierres = 0;
    const guardar = dialogo.guardar.subscribe(() => envios++);
    const cancelar = dialogo.cancelar.subscribe(() => cierres++);
    dialogo.pedirGuardar();
    dialogo.cancelarFormulario();
    fixture.nativeElement.querySelector('#f-nombre').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    expect(envios).toBe(0);
    expect(cierres).toBe(0);
    guardar.unsubscribe();
    cancelar.unsubscribe();

    usuarios.pedirGuardarPersona({ datos, foto: dialogo.fotoSeleccionada });
    usuarios.cerrarFormulario();
    expect(usuarios.confirmacion).toBeNull();
    expect(usuarios.mostrarFormulario).toBeTrue();
  }

  for (const modo of ['nuevo', 'modificar'] as const) {
    const metodo = modo === 'nuevo' ? 'POST' : 'PUT';
    const destino = modo === 'nuevo' ? url : `${url}/${persona.codper}`;

    it(`${modo}: mantiene el bloqueo entre datos y foto y termina con exito`, () => {
      abrir(modo, true);
      const repetirAccion = confirmar();
      const peticion = http.expectOne({ method: metodo, url: destino });
      expect(peticion.request.body).toEqual(datos);
      comprobarBloqueo();
      repetirAccion();
      http.expectNone(destino);
      http.expectNone(`${url}/${persona.codper}/foto`);

      peticion.flush(persona);
      const foto = http.expectOne({ method: 'POST', url: `${url}/${persona.codper}/foto` });
      expect(foto.request.body.get('archivo')).toBe(dialogo.fotoSeleccionada);
      comprobarBloqueo();
      repetirAccion();
      http.expectNone(destino);
      foto.flush(null);
      fixture.detectChanges();

      expect(usuarios.guardandoPersona).toBeFalse();
      expect(usuarios.mostrarFormulario).toBeFalse();
      expect(usuarios.avisoEsError).toBeFalse();
      expect(usuarios.aviso).toBe(modo === 'nuevo'
        ? 'Persona registrada correctamente.'
        : 'Datos modificados correctamente.');
      expect(usuarios.recargar).toHaveBeenCalledTimes(2);
      expect(fixture.debugElement.query(By.directive(PersonaFormDialog))).toBeNull();
    });

    it(`${modo}: termina sin segunda peticion cuando no hay foto`, () => {
      abrir(modo);
      confirmar();
      http.expectOne({ method: metodo, url: destino }).flush(persona);
      expect(usuarios.guardandoPersona).toBeFalse();
      expect(usuarios.mostrarFormulario).toBeFalse();
      expect(usuarios.avisoEsError).toBeFalse();
      http.expectNone(`${url}/${persona.codper}/foto`);
    });

    it(`${modo}: libera el bloqueo ante error de datos y permite reintentar`, () => {
      abrir(modo, true);
      confirmar();
      http.expectOne({ method: metodo, url: destino }).flush(
        { mensaje: 'La cédula ya está registrada.' },
        { status: 409, statusText: 'Conflict' }
      );
      fixture.detectChanges();
      expect(usuarios.guardandoPersona).toBeFalse();
      expect(usuarios.mostrarFormulario).toBeTrue();
      expect(fixture.nativeElement.querySelector('.mensaje-error').textContent)
        .toContain('La cédula ya está registrada.');
      const botones: NodeListOf<HTMLButtonElement> = fixture.nativeElement
        .querySelectorAll('app-persona-form-dialog .modal-botones button');
      expect(Array.from(botones).every(boton => !boton.disabled)).toBeTrue();
      http.expectNone(`${url}/${persona.codper}/foto`);

      confirmar();
      expect(usuarios.errorFormulario).toBe('');
      http.expectOne({ method: metodo, url: destino }).flush(persona);
      http.expectOne(`${url}/${persona.codper}/foto`).flush(null);
      expect(usuarios.guardandoPersona).toBeFalse();
      expect(usuarios.mostrarFormulario).toBeFalse();
    });

    it(`${modo}: libera el bloqueo y conserva el aviso si falla solo la foto`, () => {
      abrir(modo, true);
      confirmar();
      http.expectOne({ method: metodo, url: destino }).flush(persona);
      expect(usuarios.guardandoPersona).toBeTrue();
      http.expectOne(`${url}/${persona.codper}/foto`).flush(null, {
        status: 500, statusText: 'Internal Server Error'
      });
      fixture.detectChanges();
      expect(usuarios.guardandoPersona).toBeFalse();
      expect(usuarios.mostrarFormulario).toBeFalse();
      expect(usuarios.avisoEsError).toBeTrue();
      expect(usuarios.aviso).toBe(
        'Los datos de la persona se guardaron, pero la foto no pudo actualizarse. Abra Modificar y seleccione nuevamente la imagen. No vuelva a registrar a la persona.'
      );
      expect(usuarios.recargar).toHaveBeenCalledTimes(2);
      abrir(modo);
      fixture.nativeElement.querySelector('#f-nombre').dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
      );
      fixture.detectChanges();
      expect(usuarios.mostrarFormulario).toBeFalse();
    });
  }

  it('conserva una sola confirmacion ante varios intentos antes de guardar', () => {
    abrir('nuevo');
    dialogo.pedirGuardar();
    const confirmacion = usuarios.confirmacion;
    dialogo.pedirGuardar();
    expect(usuarios.confirmacion).toBe(confirmacion);
    http.expectNone(url);
    usuarios.confirmacion = null;
    expect(usuarios.guardandoPersona).toBeFalse();
  });
});

//comprueba los mensajes que recibe la pantalla desde el backend
describe('Usuarios: mensajes de errores HTTP', () => {
  for (const estado of [0, 401, 403, 500]) {
    it(`distingue el error ${estado} al listar`, async () => {
      const anterior = localStorage.getItem('jwt_token');
      localStorage.setItem('jwt_token', 'prueba');
      await TestBed.configureTestingModule({
        imports: [Usuarios],
        providers: [provideHttpClient(), provideHttpClientTesting()]
      }).compileComponents();
      const fixture = TestBed.createComponent(Usuarios);
      const servidor = TestBed.inject(HttpTestingController);
      try {
        fixture.componentInstance.recargar();
        const peticion = servidor.expectOne(req => req.url === 'http://localhost:8081/personas');
        if (estado === 0) peticion.error(new ProgressEvent('error'));
        else peticion.flush({ mensaje: 'Error del servidor de prueba.' }, { status: estado, statusText: 'Error' });
        const esperado = estado === 0 ? 'No se pudo conectar con el servidor.'
          : estado === 401 ? 'La sesión ya no es válida. Inicie sesión nuevamente.'
          : estado === 403 ? 'No tiene permiso para esta opción.' : 'Error del servidor de prueba.';
        expect(fixture.componentInstance.errorLista).toBe(esperado);
        expect(fixture.componentInstance.sinPermiso).toBe(estado === 403);
        servidor.verify();
      } finally {
        fixture.destroy();
        if (anterior === null) localStorage.removeItem('jwt_token');
        else localStorage.setItem('jwt_token', anterior);
      }
    });
  }
});
