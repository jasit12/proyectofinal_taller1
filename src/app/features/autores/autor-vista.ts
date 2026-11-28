//flujo: eventos del html -> metodos de este componente -> servicios o eventos al componente padre
import {Component,Input,Output,EventEmitter} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Autor} from './autores.model';
//ficha imprimible del autor
@Component({selector:'app-autor-vista',imports:[CommonModule],templateUrl:'./autor-vista.html',styleUrls:['../usuarios/components/persona-view-dialog/persona-view-dialog.css']})
export class AutorVista { @Input() autor:Autor|null=null; @Output() cerrar=new EventEmitter<void>(); 
//abre la impresion del navegador con la ficha actual
imprimir(){window.print();} }
