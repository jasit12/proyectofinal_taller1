//flujo: eventos del html -> metodos de este componente -> servicios o eventos al componente padre
import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { HttpErrorResponse } from '@angular/common/http';

import { PersonasService } from './services/personas';
import { Pagina, Persona, PersonaForm } from './models/persona';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { AccesoDialog } from './components/acceso-dialog/acceso-dialog';
import { PersonaFormDialog } from './components/persona-form-dialog/persona-form-dialog';
import { PersonaViewDialog } from './components/persona-view-dialog/persona-view-dialog';

//pantalla b-4: gestion de usuarios
@Component({
  selector: 'app-usuarios',
imports: [
    CommonModule,
    FormsModule,
    ConfirmDialog,
    AccesoDialog,
    PersonaFormDialog,
    PersonaViewDialog
  ],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css'
})
export class Usuarios implements OnInit, OnDestroy {

  //texto de busqueda
  filtro = '';
  //tipo de personal: a, p o t
  tipo = 'T';
  //estado: 1 activos, 0 bajas, -1 todos
  estado = 1;

  //personas de la pagina actual
  personas: Persona[] = [];
  //pagina actual (desde 0)
  pagina = 0;
  totalPaginas = 0;
  totalElementos = 0;
  //numeros del paginador
  paginasVisibles: number[] = [];

  //indica si esta cargando
  cargando = false;
  errorLista = '';
  //true si el backend responde 403
  sinPermiso = false;

  //fotos por codigo de persona
  fotos: Record<number, SafeUrl> = {};
  private urlsFotos: string[] = [];

  //recibe los servicios que usara este componente
  constructor(private personasService: PersonasService, private sanitizer: DomSanitizer) {}

  //carga la lista al abrir
  //inicia la carga de datos al abrir el componente
  ngOnInit() {
    this.recargar();
  }

  //libera las fotos y el temporizador al salir
  //libera los recursos del componente al salir
  ngOnDestroy() {
    clearTimeout(this.temporizadorAviso);
    this.limpiarFotos();
  }

  //aplica filtros desde la primera pagina
  //aplica los filtros desde la primera pagina
  buscar() {
    this.pagina = 0;
    this.recargar();
  }

  //cambia de pagina
  //cambia de pagina y llama a recargar
  irAPagina(numero: number) {
    if (numero < 0 || numero >= this.totalPaginas || numero === this.pagina) {
      return;
    }
    this.pagina = numero;
    this.recargar();
  }

  //pide la lista al backend
  //pide la pagina a services/personas.ts y actualiza tabla y fotos
  recargar() {
    if (!localStorage.getItem('jwt_token')) {
      this.errorLista = 'Conéctese al sistema para ver esta pantalla.';
      this.personas = [];
      this.totalPaginas = 0;
      this.paginasVisibles = [];
      return;
    }

    this.cargando = true;
    this.sinPermiso = false;
    this.errorLista = '';

    //services/personas.ts envia el get; subscribe actualiza la vista o su error
    this.personasService.listar(this.filtro, this.tipo, this.estado, this.pagina).subscribe({
      next: (resultado: Pagina<Persona>) => {
        if (resultado.contenido.length === 0 && resultado.pagina > 0) {
          this.pagina = resultado.pagina - 1;
          this.recargar();
          return;
        }
        this.personas = resultado.contenido;
        this.pagina = resultado.pagina;
        this.totalPaginas = resultado.totalPaginas;
        this.totalElementos = resultado.totalElementos;
        this.calcularPaginas();
        this.cargarFotos();
        this.cargando = false;
      },
      error: (err: HttpErrorResponse) => {
        this.sinPermiso = err.status === 403;
        this.errorLista = this.textoError(err);
        this.personas = [];
        this.cargando = false;
      }
    });
  }

  //calcula hasta 5 numeros del paginador
  //calcula hasta cinco numeros para el paginador del html
  private calcularPaginas() {
    const inicio = Math.max(0, Math.min(this.pagina - 2, this.totalPaginas - 5));
    const fin = Math.min(this.totalPaginas, inicio + 5);
    this.paginasVisibles = [];
    for (let i = inicio; i < fin; i++) {
      this.paginasVisibles.push(i);
    }
  }

  //pide la foto de cada persona
  //pide las imagenes a services/personas.ts para mostrarlas en la tabla
  private cargarFotos() {
    this.limpiarFotos();
    for (const persona of this.personas) {
      this.personasService.obtenerFoto(persona.codper).subscribe({
        next: (blob: Blob) => {
          const url = URL.createObjectURL(blob);
          this.urlsFotos.push(url);
          this.fotos[persona.codper] = this.sanitizer.bypassSecurityTrustUrl(url);
        },
        error: () => { /*usa la foto por defecto*/ }
      });
    }
  }

  //libera las fotos cargadas
  //libera las direcciones temporales de las fotos de personas
  private limpiarFotos() {
    this.urlsFotos.forEach(url => URL.revokeObjectURL(url));
    this.urlsFotos = [];
    this.fotos = {};
  }

  //apellidos y nombre juntos
  //une apellidos y nombre para mostrarlos en el html
  nombreCompleto(p: Persona): string {
    return [p.ap, p.am, p.nombre].filter(parte => !!parte).join(' ');
  }

  //texto del tipo de personal
  //convierte el codigo de personal en su nombre visible
  etiquetaTipo(codigo: string): string {
    return codigo === 'A' ? 'Administrativo' : 'Público';
  }

  //mensaje de exito o error
  aviso = '';
  avisoEsError = false;
  private temporizadorAviso?: ReturnType<typeof setTimeout>;

  //muestra un aviso por unos segundos
  //muestra un mensaje temporal de exito o error
  private mostrarAviso(texto: string, esError = false) {
    clearTimeout(this.temporizadorAviso);
    this.aviso = texto;
    this.avisoEsError = esError;
    this.temporizadorAviso = setTimeout(() => this.aviso = '', 4500);
  }

  //confirmacion pendiente (b-5)
  confirmacion: { mensaje: string; accion: () => void } | null = null;

  //abre la confirmacion
  //abre shared/components/confirm-dialog con una accion pendiente
  private pedirConfirmacion(mensaje: string, accion: () => void) {
    this.confirmacion = { mensaje, accion };
  }

  //ejecuta la accion confirmada
  //ejecuta la accion pendiente cuando confirma el usuario
  aceptarConfirmacion() {
    const accion = this.confirmacion?.accion;
    this.confirmacion = null;
    if (accion) {
      accion();
    }
  }

  //estado del formulario de persona
  mostrarFormulario = false;
  modo: 'nuevo' | 'modificar' = 'nuevo';
  personaEditando: Persona | null = null;
  errorFormulario = '';
  
  //bloquea el formulario durante el guardado
  guardandoPersona = false;

  //abre el formulario para una persona nueva
  //abre components/persona-form-dialog para crear una persona
  abrirNuevo() {
    this.modo = 'nuevo';
    this.personaEditando = null;
    this.errorFormulario = '';
    this.mostrarFormulario = true;
  }

  //abre el formulario con los datos de la persona
  //abre components/persona-form-dialog con la persona elegida
  abrirModificar(p: Persona) {
    this.modo = 'modificar';
    this.personaEditando = p;
    this.errorFormulario = '';
    this.mostrarFormulario = true;
  }

  //cierra el formulario
  //oculta el formulario de persona si no se esta guardando
  cerrarFormulario() {
    if (this.guardandoPersona) {
      return;
    }

    this.mostrarFormulario = false;
  }



  //pide confirmacion para guardar la persona
  //recibe el formulario y pide confirmacion antes de guardarpersona
  pedirGuardarPersona(evento: {
    datos: PersonaForm;
    foto: File | null;
  }) {
    if (this.guardandoPersona || this.confirmacion) {
      return;
    }
    const mensaje = this.modo === 'nuevo'
      ? '¿Seguro de guardar los datos de la persona?'
      : '¿Seguro de modificar los datos de la persona?';

    this.pedirConfirmacion(
      mensaje,
      () => this.guardarPersona(evento)
    );
  }

  //crea o modifica la persona
  //llama a crear o modificar en services/personas.ts y luego sube la foto
  private guardarPersona(evento: {
    datos: PersonaForm;
    foto: File | null;
  }) {
    if (this.guardandoPersona) {
      return;
    }

    this.guardandoPersona = true;
    this.errorFormulario = '';
    const peticion = this.modo === 'nuevo'
      ? this.personasService.crear(evento.datos)
      : this.personasService.modificar(
          (this.personaEditando as Persona).codper,
          evento.datos
        );

    peticion.subscribe({
      next: (persona: Persona) =>
        this.despuesDeGuardar(
          persona.codper,
          evento.foto
        ),
      error: (err: HttpErrorResponse) => {
        this.guardandoPersona = false;
        this.errorFormulario = this.textoError(err);
      }
    });
  }

  //sube la foto y recarga la lista
  //sube la foto con services/personas.ts y recarga la lista
  private despuesDeGuardar(
    codper: number,
    foto: File | null
  ) {
    const textoOk =
      this.modo === 'nuevo'
        ? 'Persona registrada correctamente.'
        : 'Datos modificados correctamente.';

    //finaliza la operacion muestra el resultado y vuelve a consultar la lista
    const terminar = (
      mensaje: string,
      esError = false
    ) => {
      this.guardandoPersona = false;
      this.mostrarFormulario = false;
      this.mostrarAviso(mensaje, esError);
      this.recargar();
    };

    //si no se eligio imagen termina con la persona ya guardada
    if (!foto) {
      terminar(textoOk);
      return;
    }

    this.personasService
      //la foto se envia en otra peticion despues de guardar la persona
      .subirFoto(
        codper,
        foto
      )
      .subscribe({
        next: () =>
          terminar(textoOk),

        error: () =>
          terminar(
            'Los datos de la persona se guardaron, pero la foto no pudo actualizarse. Abra Modificar y seleccione nuevamente la imagen. No vuelva a registrar a la persona.',
            true
          )
      });
  }

  //da de baja tras confirmar (b-4.3)
  //pide confirmacion y llama a dardebaja en services/personas.ts
  pedirEliminar(p: Persona) {
    this.pedirConfirmacion('¿Seguro de eliminar los datos de la persona?', () => {
      this.personasService.darDeBaja(p.codper).subscribe({
        next: () => {
          this.mostrarAviso('Persona dada de baja.');
          this.recargar();
        },
        error: (err: HttpErrorResponse) => this.mostrarAviso(this.textoError(err), true)
      });
    });
  }

  //habilita tras confirmar (b-4.4)
  //pide confirmacion y llama a habilitar en services/personas.ts
  pedirHabilitar(p: Persona) {
    this.pedirConfirmacion('¿Seguro de habilitar a la persona?', () => {
      this.personasService.habilitar(p.codper).subscribe({
        next: () => {
          this.mostrarAviso('Persona habilitada.');
          this.recargar();
        },
        error: (err: HttpErrorResponse) => this.mostrarAviso(this.textoError(err), true)
      });
    });
  } 

  //persona mostrada en la ficha
  personaVista: Persona | null = null;

  //abre la ficha
  //envia la persona a components/persona-view-dialog para ver su ficha
  verPersona(p: Persona) {
    this.personaVista = p;
  }

  //cierra la ficha
  //cierra la ficha de persona mediante el estado o el evento del componente
  cerrarVista() {
    this.personaVista = null;
  }

  //persona con datos de acceso abiertos (b-4.5 y b-4.6)
  personaAcceso: Persona | null = null;
  //error de los datos de acceso
  errorAcceso = '';
  //bloquea el formulario durante el guardado del acceso
  guardandoAcceso = false;

  //abre los datos de acceso
  //envia la persona a components/acceso-dialog
  abrirAcceso(p: Persona) {
    this.personaAcceso = p;
    this.errorAcceso = '';
  }

  //cierra los datos de acceso
  //oculta el acceso si no se esta guardando
  cerrarAcceso() {
    if (this.guardandoAcceso) {
      return;
    }
    this.personaAcceso = null;
  }


  //pide confirmacion para guardar el acceso
  //recibe el acceso y pide confirmacion antes de guardaracceso
  pedirGuardarAcceso(datos: {
    login: string;
    passwd: string;
  }) {
    if (this.guardandoAcceso || this.confirmacion || !this.personaAcceso) {
      return;
    }
    const persona = this.personaAcceso;

    const accesoNuevo = !persona.conAcceso;

    const mensaje = accesoNuevo
      ? '¿Seguro de guardar los datos de acceso?'
      : '¿Seguro de modificar la contraseña?';

    this.pedirConfirmacion(
      mensaje,
      () => this.guardarAcceso(
        datos,
        accesoNuevo
      )
    );
  }

  //asigna usuario o cambia la clave
  //llama a crearacceso o cambiarclave en services/personas.ts
  private guardarAcceso(
    datos: {
      login: string;
      passwd: string;
    },
    accesoNuevo: boolean
  ) {
    if (this.guardandoAcceso || !this.personaAcceso) {
      return;
    }
    const persona = this.personaAcceso;
    this.guardandoAcceso = true;
    this.errorAcceso = '';

    const peticion = accesoNuevo
      ? this.personasService.crearAcceso(
          persona.codper,
          datos.login,
          datos.passwd
        )
      : this.personasService.cambiarClave(
          persona.codper,
          datos.passwd
        );

    const textoOk = accesoNuevo
      ? 'Datos de acceso guardados.'
      : 'Contraseña modificada.';

    peticion.subscribe({
      next: () => {
        this.guardandoAcceso = false;
        this.personaAcceso = null;
        this.mostrarAviso(textoOk);
        this.recargar();
      },
      error: (err: HttpErrorResponse) => {
        this.guardandoAcceso = false;
        this.errorAcceso =
          this.textoError(err);
      }
    });
  }

  //mensaje de error para mostrar
  //convierte el error http en el mensaje que muestra la pantalla
  private textoError(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return 'No se pudo conectar con el servidor.';
    }
    if (err.status === 401) {
      return 'La sesión ya no es válida. Inicie sesión nuevamente.';
    }
    if (err.status === 403) {
      return 'No tiene permiso para esta opción.';
    }
    return err.error?.mensaje ?? 'Ocurrió un error inesperado.';
  }
}
