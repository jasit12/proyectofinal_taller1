//flujo: seleccion del movimiento -> detalle -> b-5 -> servicio
import {Component,OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute} from '@angular/router';
import {ConfirmDialog} from '../../shared/components/confirm-dialog/confirm-dialog';
import {Movimiento} from '../prestamos/prestamos.model';
import {DevolucionService} from './devoluciones.service';

@Component({selector:'app-devoluciones',imports:[CommonModule,FormsModule,ConfirmDialog],templateUrl:'./devoluciones.html',styleUrls:['../usuarios/usuarios.css']})
export class DevolucionComponent implements OnInit {
 anulaciones=false;registros:Movimiento[]=[];seleccionado:Movimiento|null=null;marcados:number[]=[];
 inicio='';fin='';filtro='';inventario:number|null=null;estado=1;pagina=0;totalPaginas=0;total=0;
 error='';aviso='';guardando=false;cargando=false;confirmacion:{mensaje:string;accion:()=>void}|null=null;
 private consulta=0;
 constructor(private servicio:DevolucionService,private ruta:ActivatedRoute) {}
 ngOnInit(){this.anulaciones=this.ruta.snapshot.data['anulaciones']===true;this.cargar();}
 buscar(){this.pagina=0;this.cargar();}
 cargar(){const consulta=++this.consulta;this.error='';this.cargando=true;this.seleccionado=null;this.marcados=[];this.servicio.listar(this.anulaciones,this.inicio,this.fin,this.filtro,this.estado,this.inventario,this.pagina).subscribe({next:r=>{if(consulta!==this.consulta)return;this.registros=r.contenido;this.pagina=r.pagina;this.totalPaginas=r.totalPaginas;this.total=r.totalElementos;this.cargando=false;},error:e=>{if(consulta===this.consulta){this.error=this.mensaje(e);this.cargando=false;}}});}
 ir(p:number){if(p>=0&&p<this.totalPaginas){this.pagina=p;this.cargar();}}
 paginas(){const inicio=Math.max(0,Math.min(this.pagina-2,this.totalPaginas-5));return Array.from({length:Math.min(5,this.totalPaginas)},(_,i)=>inicio+i);}
 seleccionar(r:Movimiento){this.seleccionado=r;this.marcados=[];this.aviso='';}
 marcar(codigo:number,evento:Event){if((evento.target as HTMLInputElement).checked)this.marcados.push(codigo);else this.marcados=this.marcados.filter(c=>c!==codigo);}
 guardar(){if(!this.seleccionado||this.guardando)return;if(!this.marcados.length){this.error='Seleccione ejemplares pendientes para devolver.';return;}
  const codigo=this.seleccionado.codp,ejemplares=[...this.marcados];this.confirmacion={mensaje:'¿Seguro de guardar la devolución de los ejemplares seleccionados?',accion:()=>{this.guardando=true;this.servicio.guardar(codigo,ejemplares).subscribe({next:r=>{this.guardando=false;this.aviso='Devolución '+r.codigo+' registrada.';this.cargar();},error:e=>{this.guardando=false;this.error=this.mensaje(e);}});}};
 }
 anular(r:Movimiento){this.confirmacion={mensaje:'¿Seguro de anular esta devolución y dejar sus ejemplares pendientes?',accion:()=>{this.guardando=true;this.servicio.anular(r.codigo).subscribe({next:()=>{this.guardando=false;this.aviso='Devolución anulada.';this.cargar();},error:e=>{this.guardando=false;this.error=this.mensaje(e);}});}};}
 aceptar(){const accion=this.confirmacion?.accion;this.confirmacion=null;accion?.();}
 mensaje(e:any){return e.status===0?'No se pudo conectar con el servidor.':e.error?.mensaje??'No se pudo completar la operación.';}
}
