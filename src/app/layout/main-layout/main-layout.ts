//flujo: eventos del html -> metodos de este componente -> servicios o eventos al componente padre
import { Component, HostListener } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Auth, AuthResponse } from '../../core/services/auth';
import { Login } from '../../features/auth/login/login';
import { ModificarFoto } from '../../features/auth/modificar-foto/modificar-foto';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Rol, MenuItem, Proceso } from '../../core/models/menu';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SesionLocal } from '../../core/services/sesion-local';

//estructura principal: menu, cabecera y login
@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    CommonModule,
    Login,
    ModificarFoto
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css'
})
export class MainLayout {

  //fecha de hoy en texto
  fechaLiteral = '';

  //saludo del backend
  saludo = '';

  //indica si hay una pagina cargada
  contenidoActivo: boolean = false;

  //recibe los servicios que usara este componente
  constructor(
    private authService: Auth,
    private sanitizer: DomSanitizer,
    private router: Router,
    private sesionLocal: SesionLocal
  ) {
    this.sesionLocal.loginRequerido$.pipe(takeUntilDestroyed()).subscribe(requerido => {
      if (requerido) {
        this.limpiarVistaSesion();
        this.mostrarModalLogin = true;
      }
    });
  }

  //muestra el popup de usuario
  mostrarPopupUsuario: boolean = false;

  //muestra el modal de login
  mostrarModalLogin: boolean = false;

  //muestra u oculta el menu lateral
  menuAbierto: boolean = true;

  //roles del usuario conectado
  roles: Rol[] = [];

  //rol elegido en la lista
  rolSeleccionado: Rol | null = null;
  errorMenu = '';

  //abre o cierra el menu lateral
  //muestra u oculta el menu lateral del html
  toggleMenu() {
    this.menuAbierto = !this.menuAbierto;
  }

  //reajusta el menu al cambiar el tamano de la ventana
  @HostListener('window:resize', [])
  //ajusta el menu cuando cambia el ancho del navegador
  onResize() {
    this.ajustarMenuSegunAncho();
  }

  //abre el menu solo en pantallas anchas
  //abre el menu lateral solo en pantallas anchas
  ajustarMenuSegunAncho() {
    this.menuAbierto = window.innerWidth > 768;
  }

  //estado de la sesion
  usuario = {
    nombreCompleto: 'Invitado',
    fotoUrl: '',
    conectado: false
  };

  //inicializa fecha, saludo, menu y sesion
  //inicia la carga de datos al abrir el componente
  ngOnInit() {
    this.cargarFechaLiteral();
    this.cargarSaludo();
    this.ajustarMenuSegunAncho();
    this.restaurarSesion();
  }

  //carga el saludo del backend
  //pide el saludo a core/services/auth.ts y lo muestra en la cabecera
  cargarSaludo() {
    this.authService.obtenerSaludo().subscribe({
      next: (respuesta: string) => {
        this.saludo = respuesta;
      },
      error: () => {
        console.error('No se pudo obtener el saludo del backend.');
      }
    });
  }


  //recupera la sesion guardada
  //recupera datos locales y pide menu y foto mediante core/services/auth.ts
  restaurarSesion() {
    const token = localStorage.getItem('jwt_token');
    const login = localStorage.getItem('usuario_login');
    if (!token || !login) {
      return;
    }

    this.usuario.conectado = true;
    this.usuario.nombreCompleto = localStorage.getItem('usuario_nombre') || login;
    this.cargarMenu();
    this.cargarFoto();
  }

  //retira los datos y ventanas de la sesion anterior
  //restablece usuario menus ventanas y foto de la pantalla
  private limpiarVistaSesion() {
    this.usuario.conectado = false;
    this.usuario.nombreCompleto = 'Invitado';
    this.roles = [];
    this.rolSeleccionado = null;
    this.errorMenu = '';
    this.mostrarPopupUsuario = false;
    this.mostrarModalFoto = false;
    this.cerrandoSesion = false;
    this.limpiarFoto();
  }

  //cierra la sesion local despues del logout
  //limpia core/services/sesion-local.ts y vuelve a la ruta inicial
  private cerrarSesionLocal() {
    this.sesionLocal.limpiar();
    this.sesionLocal.ocultarLogin();
    this.limpiarVistaSesion();
    this.mostrarModalLogin = false;
    this.router.navigate(['/']);
  }

  //calcula la fecha en texto
  //convierte la fecha del navegador en texto para la cabecera
  cargarFechaLiteral() {
    const opciones: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    this.fechaLiteral = new Date().toLocaleDateString('es-ES', opciones);
  }

  //muestra u oculta el popup de usuario
  //muestra u oculta las opciones del usuario
  toggleModalUsuario() {
    this.mostrarPopupUsuario = !this.mostrarPopupUsuario;
  }

  //evita cerrar sesion dos veces
  cerrandoSesion = false;

  //conecta o desconecta segun la sesion
  //abre login o llama a logout en core/services/auth.ts
  manejarConexion() {
    if (this.cerrandoSesion) {
      return;
    }

    if (!this.usuario.conectado) {
      this.mostrarPopupUsuario = false;
      this.mostrarModalLogin = true;
      return;
    }

    this.cerrandoSesion = true;

    this.authService.logout().subscribe({
      next: () => {
        this.cerrandoSesion = false;
        this.mostrarPopupUsuario = false;
        this.cerrarSesionLocal();
      },
      error: (err) => {
        this.cerrandoSesion = false;

        if (err.status === 401) {
          return;
        }

        alert(
          'No se pudieron cerrar todas las sesiones. Compruebe que el backend esté funcionando e inténtelo nuevamente.'
        );
      }
    });
  }

  //cierra el login
  //oculta el login y avisa a core/services/sesion-local.ts
  cancelarLogin() {
    this.mostrarModalLogin = false;
    this.sesionLocal.ocultarLogin();
  }

  //guarda la sesion iniciada
  //recibe el login guarda el jwt y carga menu y foto desde core/services
  loginCorrecto(respuesta: AuthResponse) {
    this.usuario.nombreCompleto =
      respuesta.user || respuesta.username;

    this.usuario.conectado = true;

    localStorage.setItem(
      'jwt_token',
      respuesta.token
    );

    localStorage.setItem(
      'usuario_login',
      respuesta.username
    );

    localStorage.setItem(
      'usuario_nombre',
      this.usuario.nombreCompleto
    );

    this.sesionLocal.iniciar();
    this.mostrarModalLogin = false;
    this.cargarMenu();
    this.cargarFoto();

  }

  //carga los roles y menus del usuario
  //pide roles y menus a core/services/auth.ts y actualiza el menu lateral
  cargarMenu() {
    const token = localStorage.getItem('jwt_token');
    this.errorMenu = '';
    this.authService.obtenerMenu().subscribe({
      next: (rolesRecibidos: Rol[]) => {
        if (token !== localStorage.getItem('jwt_token')) {
          return;
        }
        const rolAnterior = this.rolSeleccionado?.codr;
        this.roles = rolesRecibidos;
        this.rolSeleccionado =
          rolesRecibidos.find(rol => rol.codr === rolAnterior) || rolesRecibidos[0] || null;
      },
      error: (err) => {
        if (err.status === 401 || token !== localStorage.getItem('jwt_token')) {
          return;
        }

        if (err.status === 403) {
          this.roles = [];
          this.rolSeleccionado = null;
          this.errorMenu = 'No tiene permiso para consultar el menú.';
          return;
        }

        this.errorMenu = err.status === 0
          ? 'No se pudo conectar con el servidor para cargar el menú.'
          : 'No se pudo cargar el menú. Inténtelo nuevamente.';
      }
    });
  }

  //identifica las pantallas disponibles en esta version
  @HostListener('window:menu-actualizado')
  actualizarMenu() { this.cargarMenu(); }

  //comprueba si el enlace corresponde a una pantalla implementada
  rutaDisponible(enlace: string): boolean {
    return ['/usuarios','/areas','/editoriales','/tipos','/autores','/libros','/ejemplares','/prestamos','/prestamos/nuevo','/devoluciones','/devoluciones/anulaciones','/roles','/menus','/asignaciones/procesos','/asignaciones/menus','/asignaciones/roles','/busquedas'].includes(enlace);
  }

  //ordena los grupos funcionales sin cambiar sus asignaciones ni permisos
  menusOrdenados(): MenuItem[] {
    const orden = ['/usuarios','/libros','/ejemplares','/prestamos','/prestamos/nuevo',
      '/devoluciones','/devoluciones/anulaciones','/areas','/editoriales','/tipos',
      '/autores','/roles','/menus','/asignaciones/procesos','/asignaciones/menus',
      '/asignaciones/roles','/busquedas'];
    const posicion = (menu: MenuItem) => Math.min(...menu.procesos.map(proceso => {
      const indice = orden.indexOf(proceso.enlace);
      return indice < 0 ? orden.length : indice;
    }));
    return [...(this.rolSeleccionado?.menus || [])].sort((a, b) => posicion(a) - posicion(b));
  }

  //el alta queda en el boton del listado; se mantiene el enlace para roles que solo pueden crear
  mostrarProceso(proceso: Proceso): boolean {
    return proceso.enlace !== '/prestamos/nuevo' ||
      !this.rolSeleccionado?.menus.some(menu => menu.procesos.some(opcion => opcion.enlace === '/prestamos'));
  }

  //cambia el rol activo
  //cambia el rol del menu visible sin enviar el rol al backend
  seleccionarRol(codr: string) {
    const encontrado = this.roles.find(r => r.codr === Number(codr));
    this.rolSeleccionado = encontrado || null;
  }
  

  //foto del usuario (null usa la de defecto)
  fotoSrc: SafeUrl | null = null;
  private fotoObjectUrl: string | null = null;

  //pide la foto al backend
  //pide la imagen a core/services/auth.ts para mostrarla en la cabecera
  cargarFoto() {
    const token = localStorage.getItem('jwt_token');
    this.authService.obtenerFoto().subscribe({
      next: (blob: Blob) => {
        if (token === localStorage.getItem('jwt_token')) {
          this.mostrarFoto(blob);
        }
      },
      error: () => {
        if (token === localStorage.getItem('jwt_token')) {
          this.limpiarFoto();
        }
      }
    });
  }

  //muestra la foto recibida
  //crea una direccion temporal para mostrar la imagen recibida
  private mostrarFoto(blob: Blob) {
    this.limpiarFoto();
    this.fotoObjectUrl = URL.createObjectURL(blob);
    this.fotoSrc = this.sanitizer.bypassSecurityTrustUrl(this.fotoObjectUrl);
  }

  //libera la foto actual
  //libera la direccion temporal de la foto del usuario
  private limpiarFoto() {
    if (this.fotoObjectUrl) {
      URL.revokeObjectURL(this.fotoObjectUrl);
    }
    this.fotoObjectUrl = null;
    this.fotoSrc = null;
  }
  //estado del modal de cambiar foto
  mostrarModalFoto = false;

  //abre el modal de cambiar foto
  //abre features/auth/modificar-foto desde la cabecera
  abrirModificarFoto() {
    this.mostrarPopupUsuario = false;
    this.mostrarModalFoto = true;
  }

  //cierra el modal de cambiar foto
  //cierra la ventana de foto o emite cancelar al componente padre
  cancelarModificarFoto() {
    this.mostrarModalFoto = false;
  }

  //actualiza la foto modificada
  //cierra el modal y vuelve a pedir la foto mediante core/services/auth.ts
  fotoModificada() {
    this.mostrarModalFoto = false;
    this.cargarFoto();
  }
}
