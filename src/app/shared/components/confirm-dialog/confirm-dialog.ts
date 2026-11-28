//flujo: eventos del html -> metodos de este componente -> servicios o eventos al componente padre
import { Component, EventEmitter, Input, Output } from '@angular/core';

//ventana de confirmacion (b-5)
@Component({
  selector: 'app-confirm-dialog',
  imports: [],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.css'
})
export class ConfirmDialog {
  //recibe la pregunta del componente que abrio la confirmacion
  @Input() mensaje = '';
  //el html emite aceptar para ejecutar la accion en el padre
  @Output() aceptar = new EventEmitter<void>();
  //el html emite cancelar para cerrar la confirmacion en el padre
  @Output() cancelar = new EventEmitter<void>();
}