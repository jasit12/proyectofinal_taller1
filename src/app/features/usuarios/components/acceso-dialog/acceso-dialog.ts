//flujo: eventos del html -> metodos de este componente -> servicios o eventos al componente padre
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Persona } from '../../models/persona';

//modal para gestionar datos de acceso
@Component({
  selector: 'app-acceso-dialog',
  imports: [CommonModule, FormsModule],
  templateUrl: './acceso-dialog.html',
  styleUrl: './acceso-dialog.css'
})
export class AccesoDialog implements OnChanges {

  @Input() persona: Persona | null = null;
  @Input() error = '';
  @Input() guardando = false;

  @Output() cancelar = new EventEmitter<void>();
  @Output() guardar = new EventEmitter<{
    login: string;
    passwd: string;
  }>();

  acceso = {
    login: '',
    passwd: '',
    repetir: ''
  };

  errorLocal = '';

  //indica si se esta asignando acceso
  //indica al html si corresponde crear un acceso
  get accesoNuevo(): boolean {
    return !!this.persona && !this.persona.conAcceso;
  }

  //carga los datos al cambiar la persona
  //actualiza el formulario cuando cambian los datos recibidos
  ngOnChanges(changes: SimpleChanges) {
    if (changes['persona']) {
      this.acceso = {
        login: this.persona?.login ?? '',
        passwd: '',
        repetir: ''
      };

      this.errorLocal = '';
    }
  }

  //devuelve el nombre completo
  //une apellidos y nombre para mostrarlos en el html
  nombreCompleto(): string {
    if (!this.persona) {
      return '';
    }

    return [
      this.persona.ap,
      this.persona.am,
      this.persona.nombre
    ]
      .filter(parte => !!parte)
      .join(' ');
  }

  //valida los datos de acceso
  //valida y emite login y clave a pedirguardaracceso en usuarios.ts
  pedirGuardar() {
    if (this.guardando) {
      return;
    }
    this.errorLocal = '';

    if (this.accesoNuevo && !this.acceso.login.trim()) {
      this.errorLocal =
        'El nombre de usuario es obligatorio.';
      return;
    }

    if (this.acceso.passwd.length < 4) {
      this.errorLocal =
        'La contraseña debe tener al menos 4 caracteres.';
      return;
    }

    if (this.acceso.passwd !== this.acceso.repetir) {
      this.errorLocal =
        'Las contraseñas no coinciden.';
      return;
    }

    //envia los datos al padre; este formulario no hace la peticion http
    this.guardar.emit({
      login: this.acceso.login.trim(),
      passwd: this.acceso.passwd
    });
  }

  //cancela la operacion
  //emite cancelar a usuarios.ts si no se esta guardando
  cancelarAcceso() {
    if (this.guardando) {
      return;
    }
    this.cancelar.emit();
  }
}
