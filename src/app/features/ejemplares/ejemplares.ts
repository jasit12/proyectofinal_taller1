//flujo: seleccion del texto -> detalle -> b-5 -> servicio de ejemplares
import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {LibroComponent} from '../libros/libros';
import {Texto} from '../libros/libros.model';
import {ConfirmDialog} from '../../shared/components/confirm-dialog/confirm-dialog';
import {Ejemplar,EjemplarService} from './ejemplares.service';

@Component({selector:'app-ejemplares',imports:[CommonModule,FormsModule,LibroComponent,ConfirmDialog],templateUrl:'./ejemplares.html',styleUrls:['../usuarios/usuarios.css','../usuarios/components/persona-form-dialog/persona-form-dialog.css']})
export class EjemplarComponent {
 texto:Texto|null=null;registros:Ejemplar[]=[];estado=1;pagina=0;totalPaginas=0;total=0;error='';guardando=false;
 formulario=false;editando:Ejemplar|null=null;inventario:number|null=null;
 confirmacion:{mensaje:string;accion:()=>void}|null=null;
 private consulta=0;
 constructor(private servicio:EjemplarService) {}
 elegir(t:Texto|null){this.texto=t;this.pagina=0;this.registros=[];this.totalPaginas=0;this.consulta++;if(t)this.cargar();}
 buscar(){this.pagina=0;this.cargar();}
 cargar(){if(!this.texto)return;const consulta=++this.consulta;this.error='';this.servicio.listar(this.texto.codt,this.estado,this.pagina).subscribe({next:r=>{if(consulta!==this.consulta)return;this.registros=r.contenido;this.pagina=r.pagina;this.totalPaginas=r.totalPaginas;this.total=r.totalElementos;},error:e=>{if(consulta===this.consulta)this.error=e.error?.mensaje??'No se pudo cargar los ejemplares.';}});}
 ir(p:number){if(p>=0&&p<this.totalPaginas){this.pagina=p;this.cargar();}}
 paginas(){const inicio=Math.max(0,Math.min(this.pagina-2,this.totalPaginas-5));return Array.from({length:Math.min(5,this.totalPaginas)},(_,i)=>inicio+i);}
 abrir(r:Ejemplar|null=null){this.editando=r;this.inventario=r?.codinv??null;this.error='';this.formulario=true;}
 guardar(){if(!this.texto||this.guardando)return;if(!Number.isInteger(this.inventario)||this.inventario!<=0){this.error='El inventario debe ser un entero positivo.';return;}
  const codinv=this.inventario!,texto=this.texto.codt,anterior=this.editando?.codinv??null;
  this.confirmacion={mensaje:'¿Seguro de guardar el número de inventario?',accion:()=>{this.guardando=true;this.servicio.guardar(anterior,codinv,texto).subscribe({next:()=>{this.guardando=false;this.formulario=false;this.cargar();},error:e=>{this.guardando=false;this.error=e.error?.mensaje??'No se pudo guardar el ejemplar.';}});}};
 }
 estadoEjemplar(r:Ejemplar,habilitar:boolean){if(!this.texto)return;const texto=this.texto.codt;this.confirmacion={mensaje:habilitar?'¿Seguro de habilitar el ejemplar?':'¿Seguro de dar de baja el ejemplar?',accion:()=>{this.guardando=true;this.servicio.estado(r.codinv,texto,habilitar).subscribe({next:()=>{this.guardando=false;this.cargar();},error:e=>{this.guardando=false;this.error=e.error?.mensaje??'No se pudo cambiar el estado.';}});}};}
 aceptar(){const accion=this.confirmacion?.accion;this.confirmacion=null;accion?.();}
}
