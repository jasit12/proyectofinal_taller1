//flujo: eventos del html -> metodos de este componente -> servicios o eventos al componente padre
import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Auth } from '../../../core/services/auth';

//modal para modificar la foto b-3.2
@Component({
  selector: 'app-modificar-foto',
  imports: [CommonModule],
  templateUrl: './modificar-foto.html',
  styleUrl: './modificar-foto.css'
})
export class ModificarFoto {

  @Output() fotoModificada = new EventEmitter<void>();
  @Output() cancelar = new EventEmitter<void>();

  archivoFotoSeleccionado: File | null = null;
  errorFoto = '';
  guardandoFoto = false;

  //recibe los servicios que usara este componente
  constructor(private authService: Auth) {}

  //valida la imagen seleccionada
  //valida tipo y tamano de la nueva foto del usuario
  seleccionarArchivoFoto(evento: Event) {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];

    input.value = '';

    if (!archivo) {
      return;
    }

    this.errorFoto = '';
    this.archivoFotoSeleccionado = null;

    if (
      archivo.type !== 'image/jpeg' &&
      archivo.type !== 'image/png'
    ) {
      this.errorFoto =
        'Seleccione una imagen JPG o PNG.';
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      this.errorFoto =
        'La imagen no puede pesar más de 5 MB.';
      return;
    }

    this.archivoFotoSeleccionado = archivo;
  }

  //sube la nueva foto
  //sube la imagen mediante core/services/auth.ts y avisa a main-layout
  guardarModificarFoto() {
    if (this.guardandoFoto) {
      return;
    }

    this.errorFoto = '';

    if (!this.archivoFotoSeleccionado) {
      this.errorFoto =
        'Primero seleccione una imagen.';
      return;
    }

    this.guardandoFoto = true;

    this.authService
      .subirFoto(this.archivoFotoSeleccionado)
      .subscribe({
        next: () => {
          this.guardandoFoto = false;
          this.fotoModificada.emit();
        },
        error: () => {
          this.guardandoFoto = false;
          this.errorFoto =
            'No se pudo guardar la foto. Compruebe la conexión y use una imagen JPG o PNG de hasta 5 MB.';
        }
      });
  }

  //cancela la modificacion
  //cierra la ventana de foto o emite cancelar al componente padre
  cancelarModificarFoto() {
    if (this.guardandoFoto) {
      return;
    }

    this.cancelar.emit();
  }
}