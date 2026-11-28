//flujo: eventos del html -> metodos de este componente -> servicios o eventos al componente padre
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SafeUrl } from '@angular/platform-browser';

import { Persona } from '../../models/persona';

//modal para visualizar o imprimir una persona
@Component({
  selector: 'app-persona-view-dialog',
  imports: [CommonModule],
  templateUrl: './persona-view-dialog.html',
  styleUrl: './persona-view-dialog.css'
})
export class PersonaViewDialog {

  @Input() persona: Persona | null = null;
  @Input() foto: SafeUrl | null = null;

  @Output() cerrar = new EventEmitter<void>();

  //devuelve el tipo de personal
  //convierte el codigo de personal en su nombre visible
  etiquetaTipo(codigo: string): string {
    return codigo === 'A'
      ? 'Administrativo'
      : 'Público';
  }

  //cierra la ficha
  //cierra la ficha de persona mediante el estado o el evento del componente
  cerrarVista() {
    this.cerrar.emit();
  }

  //imprime la ficha
  //abre la impresion del navegador con la ficha actual
  imprimir() {
    window.print();
  }
}