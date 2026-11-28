//flujo: eventos del html -> metodos de este componente -> servicios o eventos al componente padre
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Persona, PersonaForm } from '../../models/persona';

//modal para adicionar o modificar personas
@Component({
  selector: 'app-persona-form-dialog',
  imports: [CommonModule, FormsModule],
  templateUrl: './persona-form-dialog.html',
  styleUrl: './persona-form-dialog.css'
})
export class PersonaFormDialog implements OnChanges {

  @Input() modo: 'nuevo' | 'modificar' = 'nuevo';
  @Input() persona: Persona | null = null;
  @Input() error = '';
  @Input() guardando = false;

  @Output() cancelar = new EventEmitter<void>();

  @Output() guardar = new EventEmitter<{
    datos: PersonaForm;
    foto: File | null;
  }>();

  form: PersonaForm = this.formVacio();

  fotoSeleccionada: File | null = null;
  errorLocal = '';

  //carga los datos de la persona
  //actualiza el formulario cuando cambian los datos recibidos
  ngOnChanges(changes: SimpleChanges) {
    if (changes['persona'] || changes['modo']) {
      this.cargarFormulario();
    }
  }

  //crea un formulario vacio
  //prepara los valores iniciales de una persona nueva
  private formVacio(): PersonaForm {
    return {
      cedula: null,
      nombre: '',
      ap: '',
      am: '',
      genero: '',
      tipoper: '',
      telefonos: ['']
    };
  }

  //carga el formulario segun el modo
  //copia la persona recibida o prepara un formulario vacio
  private cargarFormulario() {
    this.errorLocal = '';
    this.fotoSeleccionada = null;

    if (this.modo === 'modificar' && this.persona) {
      this.form = {
        cedula: this.persona.cedula,
        nombre: this.persona.nombre,
        ap: this.persona.ap ?? '',
        am: this.persona.am ?? '',
        genero: this.persona.genero,
        tipoper: this.persona.tipoper,
        telefonos:
          this.persona.telefonos.length > 0
            ? [...this.persona.telefonos]
            : ['']
      };

      return;
    }

    this.form = this.formVacio();
  }

  //agrega una casilla de telefono
  //agrega una casilla de telefono en el formulario
  agregarTelefono() {
    this.form.telefonos.push('');
  }

  //quita una casilla de telefono
  //quita una casilla y conserva al menos una disponible
  quitarTelefono(indice: number) {
    this.form.telefonos.splice(indice, 1);

    if (this.form.telefonos.length === 0) {
      this.form.telefonos.push('');
    }
  }

  //mantiene la posicion de los telefonos
  //identifica cada casilla de telefono por su posicion
  porIndice(indice: number): number {
    return indice;
  }

  //valida la foto elegida
  //valida el tipo y tamano de la imagen seleccionada
  elegirFoto(evento: Event) {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];

    input.value = '';

    if (!archivo) {
      return;
    }

    if (
      archivo.type !== 'image/jpeg' &&
      archivo.type !== 'image/png'
    ) {
      this.errorLocal =
        'La foto debe ser una imagen JPG o PNG.';
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      this.errorLocal =
        'La foto no puede pesar más de 5 MB.';
      return;
    }

    this.errorLocal = '';
    this.fotoSeleccionada = archivo;
  }

  //valida los datos del formulario
  //valida y emite datos y foto a pedirguardarpersona en usuarios.ts
  pedirGuardar() {
    if (this.guardando) {
      return;
    }

    this.errorLocal = '';

    if (!this.form.nombre.trim()) {
      this.errorLocal =
        'El nombre es obligatorio.';
      return;
    }

    if (!this.form.genero) {
      this.errorLocal =
        'Seleccione el género.';
      return;
    }

    if (!this.form.tipoper) {
      this.errorLocal =
        'Seleccione el tipo de personal.';
      return;
    }

    if (
      this.form.cedula !== null &&
      (
        !Number.isInteger(this.form.cedula) ||
        this.form.cedula <= 0
      )
    ) {
      this.errorLocal =
        'La cédula debe ser un número entero positivo.';
      return;
    }

    const datos: PersonaForm = {
      ...this.form,
      cedula:
        this.form.cedula === null
          ? null
          : Number(this.form.cedula),
      telefonos: this.form.telefonos
        .map(t => t.trim())
        .filter(t => t !== '')
    };

    //envia los datos al padre; este formulario no hace la peticion http
    this.guardar.emit({
      datos,
      foto: this.fotoSeleccionada
    });
  }

  //cancela el formulario
  //emite cancelar a usuarios.ts si no se esta guardando
  cancelarFormulario() {
    if (this.guardando) {
      return;
    }

    this.cancelar.emit();
  }
}
