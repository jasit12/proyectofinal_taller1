//pruebas del formulario real de textos y sus tipos activos o dados de baja
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LibroComponent } from './libros';
import { Catalogos, Texto } from './libros.model';

describe('Textos: seleccion de tipos y datos del formulario', () => {
  let fixture: ComponentFixture<LibroComponent>;
  let libros: LibroComponent;
  let http: HttpTestingController;
  const url = 'http://localhost:8081/libros';
  const catalogos: Catalogos = {
    areas: [{ coda: 1, nombre: 'Área activa', estado: 1 },
      { coda: 6, nombre: 'Área retirada', estado: 0 }],
    editoriales: [{ code: 2, nombre: 'Editorial activa', estado: 1 },
      { code: 7, nombre: 'Editorial retirada', estado: 0 }],
    tipos: [{ codtipo: 3, nombre: 'Impreso', estado: 1, sw: 0 },
      { codtipo: 4, nombre: 'prueba tipo mod', estado: 0, sw: 1 }],
    autores: [{ coda: 5, nombre: 'Autor activo', estado: 1 },
      { coda: 8, nombre: 'Autor retirado', estado: 0 }]
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LibroComponent], providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    fixture = TestBed.createComponent(LibroComponent);
    libros = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(url + '/catalogos').flush(catalogos);
    http.expectOne(r => r.url === url).flush({ contenido: [], pagina: 0, totalElementos: 0, totalPaginas: 0 });
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => { http.verify(); fixture.destroy(); });

  async function abrir(texto: Texto | null = null) {
    libros.abrir(texto);
    //cada apertura obtiene el estado actual de los catalogos, si lo solicita
    http.match(url + '/catalogos').forEach(r => r.flush(catalogos));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function seleccionar(selector: string) {
    const campo: HTMLSelectElement = fixture.nativeElement.querySelector(selector);
    campo.selectedIndex = 1;
    campo.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
  }

  it('excluye tipos de baja del filtro y permite marcar el tipo activo en el alta', async () => {
    expect(fixture.nativeElement.querySelector('.barra').textContent).not.toContain('prueba tipo mod');
    await abrir();
    expect(fixture.nativeElement.querySelector('form').textContent).not.toContain('prueba tipo mod');
    const radio: HTMLInputElement = fixture.nativeElement.querySelector('input[name="codtipo"]');
    expect(radio.disabled).toBeFalse();
    radio.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(libros.datos.codtipo).toBe(3);
  });

  it('oculta areas, editoriales y autores de baja en las opciones del alta', async () => {
    await abrir();
    for (const nombre of ['Área retirada', 'Editorial retirada', 'Autor retirado']) {
      expect(fixture.nativeElement.querySelector('form').textContent).not.toContain(nombre);
      expect(fixture.nativeElement.querySelector('.barra').textContent).not.toContain(nombre);
    }
    for (const selector of ['select[name="coda"]', 'select[name="code"]', 'select[name="autorAgregar"]']) {
      const opciones: HTMLOptionElement[] = [...fixture.nativeElement.querySelector(selector).options];
      expect(opciones.length).toBe(2);
      expect(opciones.some(o => o.disabled)).toBeFalse();
    }
  });

  it('conserva las relaciones anteriores de baja al editar sin ofrecerlas para nuevas asignaciones', async () => {
    const texto = { codt: 11, titulo: 'Texto con catálogos anteriores', area: catalogos.areas[1],
      editorial: catalogos.editoriales[1], tipo: catalogos.tipos[0], autores: [catalogos.autores[1]],
      documento: null, estado: 1, resumen: '', isbn: '', edicion: null, fechapub: '' } as Texto;
    await abrir(texto);
    expect(fixture.nativeElement.querySelector('select[name="coda"]').selectedOptions[0].textContent).toContain('Área retirada (de baja)');
    expect(fixture.nativeElement.querySelector('select[name="code"]').selectedOptions[0].textContent).toContain('Editorial retirada (de baja)');
    expect(fixture.nativeElement.querySelector('select[name="autorAgregar"]').textContent).not.toContain('Autor retirado');
    expect(fixture.nativeElement.querySelector('form ul').textContent).toContain('Autor retirado');
    expect(libros.datos.autores).toEqual([8]);
  });

  it('conserva el tipo anterior de baja al editar y permite cambiar a uno activo', async () => {
    const texto = { codt: 10, titulo: 'Texto anterior', area: catalogos.areas[0],
      editorial: catalogos.editoriales[0], tipo: catalogos.tipos[1], autores: catalogos.autores,
      documento: 'anterior.pdf', estado: 1, resumen: '', isbn: '', edicion: null, fechapub: '' } as Texto;
    await abrir(texto);
    expect(fixture.nativeElement.querySelector('form').textContent).toContain('de baja');
    const radios: HTMLInputElement[] = [...fixture.nativeElement.querySelectorAll('input[name="codtipo"]')];
    expect(radios[1].checked).toBeTrue();
    const activo = radios[0];
    expect(activo.disabled).toBeFalse();
    activo.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(libros.datos.codtipo).toBe(3);
  });

  it('envia todos los datos seleccionados en el formulario despues de confirmar B-5', async () => {
    await abrir();
    const titulo: HTMLInputElement = fixture.nativeElement.querySelector('input[name="titulo"]');
    titulo.value = 'Texto completo';
    titulo.dispatchEvent(new Event('input', { bubbles: true }));
    await seleccionar('select[name="coda"]');
    await seleccionar('select[name="code"]');
    fixture.nativeElement.querySelector('input[name="codtipo"]').click();
    await seleccionar('select[name="autorAgregar"]');
    fixture.nativeElement.querySelector('select[name="autorAgregar"] + button').click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(libros.error).toBe('');
    expect(fixture.nativeElement.querySelector('app-confirm-dialog')).not.toBeNull();
    libros.aceptar();
    const peticion = http.expectOne({ method: 'POST', url });
    const enviados = JSON.parse(await ((peticion.request.body as FormData).get('datos') as Blob).text());
    expect(enviados).toEqual(jasmine.objectContaining({ titulo: 'Texto completo', coda: 1, code: 2, codtipo: 3, autores: [5] }));
    peticion.flush({});
    http.expectOne(r => r.url === url).flush({ contenido: [], pagina: 0, totalElementos: 0, totalPaginas: 0 });
  });

  it('indica que falta agregar el autor sin pedir otra vez los campos completos', async () => {
    await abrir();
    libros.datos = { ...libros.datos, titulo: 'Texto', coda: 1, code: 2, codtipo: 3 };
    libros.autorAgregar = 5;
    libros.guardar();
    expect(libros.error).toContain('autor');
    expect(libros.error).toContain('+');
    expect(libros.error).not.toContain('título');
    expect(libros.confirmacion).toBeNull();
  });

  it('actualiza los tipos al abrir de nuevo el formulario despues de una baja', async () => {
    libros.abrir();
    http.expectOne(url + '/catalogos').flush({ ...catalogos,
      tipos: catalogos.tipos.map(t => ({ ...t, estado: 0 })) });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('input[name="codtipo"]').length).toBe(0);
    expect(fixture.nativeElement.querySelector('form').textContent).toContain('No hay tipos activos');
    expect(fixture.nativeElement.querySelector('.barra').textContent).not.toContain('Impreso');
  });

  it('sigue exigiendo PDF al elegir un tipo digital activo', async () => {
    libros.abrir();
    http.expectOne(url + '/catalogos').flush({ ...catalogos,
      tipos: catalogos.tipos.map(t => ({ ...t, estado: 1 })) });
    libros.datos = { ...libros.datos, titulo: 'Texto digital', coda: 1, code: 2, codtipo: 4, autores: [5] };
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('input[type="file"]')).not.toBeNull();
    libros.guardar();
    expect(libros.error).toBe('Seleccione un documento PDF.');
    expect(libros.confirmacion).toBeNull();
  });
});
