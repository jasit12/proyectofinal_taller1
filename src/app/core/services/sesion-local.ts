//flujo: componente -> servicio -> httpclient -> interceptor -> backend -> respuesta al componente
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

//coordina la limpieza local y una sola solicitud de login por sesion
@Injectable({ providedIn: 'root' })
export class SesionLocal {
  private loginPendiente = new BehaviorSubject(false);
  readonly loginRequerido$ = this.loginPendiente.asObservable();
  private invalidada = false;

  //recibe router para volver al inicio cuando se invalida la sesion
  constructor(private router: Router) {}

  //limpia solo los datos locales de autenticacion
  //borra del navegador el token y los datos del usuario
  limpiar() {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('usuario_login');
    localStorage.removeItem('usuario_nombre');
  }

  //ignora respuestas tardias de otra sesion y evita redirecciones repetidas
  //limpia la sesion vigente y avisa a layout/main-layout para abrir login
  invalidar(tokenEnviado: string | null) {
    if (this.invalidada || localStorage.getItem('jwt_token') !== tokenEnviado) {
      return;
    }

    this.invalidada = true;
    this.limpiar();
    this.loginPendiente.next(true);
    void this.router.navigate(['/'], { replaceUrl: true });
  }

  //habilita el manejo de errores para la nueva sesion
  //habilita el control de errores para el nuevo login
  iniciar() {
    this.invalidada = false;
    this.ocultarLogin();
  }

  //permite cancelar el login sin reabrirlo por peticiones pendientes
  //avisa a layout/main-layout que ya no debe solicitar login
  ocultarLogin() {
    this.loginPendiente.next(false);
  }
}
