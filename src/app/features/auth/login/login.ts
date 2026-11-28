//flujo: eventos del html -> metodos de este componente -> servicios o eventos al componente padre
import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Auth, AuthResponse } from '../../../core/services/auth';

//modal de autenticacion b-3.1
@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  @Output() conectado = new EventEmitter<AuthResponse>();
  @Output() cancelar = new EventEmitter<void>();

  //datos escritos en el login
  credenciales = {
    usuario: '',
    password: ''
  };

  //mensaje de error
  mensajeError = '';

  //recibe auth de core/services para enviar las credenciales
  constructor(private authService: Auth) {}

  //valida e inicia sesion
  //valida llama a core/services/auth.ts y emite conectado a main-layout
  aceptarLogin() {
    this.mensajeError = '';

    if (!this.credenciales.usuario.trim() || !this.credenciales.password.trim()) {
      this.mensajeError = 'Debe completar usuario y contraseña.';
      return;
    }

    this.authService.login({
      login: this.credenciales.usuario,
      passwd: this.credenciales.password
    }).subscribe({
      next: (respuesta: AuthResponse) => {
        this.conectado.emit(respuesta);
        this.limpiar();
      },
      error: (err) => {
        this.mensajeError = err.status === 0
          ? 'No se pudo conectar con el servidor.'
          : err.status === 401
            ? 'Usuario o contraseña incorrectos.'
            : 'No se pudo iniciar sesión. Inténtelo nuevamente.';
      }
    });
  }

  //cancela el inicio de sesion
  //limpia el formulario y emite cancelar a main-layout
  cancelarLogin() {
    this.limpiar();
    this.cancelar.emit();
  }

  //limpia los campos
  //vacia credenciales y mensaje de error del formulario
  private limpiar() {
    this.credenciales = {
      usuario: '',
      password: ''
    };

    this.mensajeError = '';
  }
}
