//pruebas de usuarios-avisos; comprueban el comportamiento sin cambiar la aplicacion
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Persona } from './models/persona';
import { Usuarios } from './usuarios';

//comprueba la duracion de avisos sucesivos con reloj controlado
describe('Usuarios: temporizador de avisos', () => {
  let fixture: ComponentFixture<Usuarios>;
  let usuarios: Usuarios;
  let http: HttpTestingController;
  const persona = { codper: 42 } as Persona;
  const url = 'http://localhost:8081/personas/42';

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

  function avisoBaja() {
    usuarios.pedirEliminar(persona);
    usuarios.aceptarConfirmacion();
    http.expectOne({ method: 'DELETE', url }).flush(null);
  }

  it('un aviso nuevo de error dura sus propios 4500 ms y el siguiente recupera el estilo de exito', fakeAsync(() => {
    avisoBaja();
    tick(3000);
    usuarios.pedirHabilitar(persona);
    usuarios.aceptarConfirmacion();
    http.expectOne(`${url}/habilitar`).flush({ mensaje: 'No se pudo habilitar.' }, {
      status: 500, statusText: 'Error'
    });
    tick(1500);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.aviso-error').textContent).toContain('No se pudo habilitar.');
    tick(2999);
    expect(usuarios.aviso).toBe('No se pudo habilitar.');
    tick(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.aviso')).toBeNull();
    avisoBaja();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.aviso-error')).toBeNull();
    expect(usuarios.aviso).toBe('Persona dada de baja.');
    tick(4500);
    expect(usuarios.aviso).toBe('');
  }));

  it('cancela el temporizador al destruir la pantalla', fakeAsync(() => {
    avisoBaja();
    fixture.destroy();
    tick(4500);
    expect(usuarios.aviso).toBe('Persona dada de baja.');
  }));
});
