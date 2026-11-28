//flujo: seleccion unica del origen -> casillas de destinos -> guardado inmediato
import {Component,OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute} from '@angular/router';
import {Asignacion,AsignacionService} from './asignaciones.service';

@Component({selector:'app-asignaciones',imports:[CommonModule,FormsModule],templateUrl:'./asignaciones.html',styleUrls:['../usuarios/usuarios.css','./asignaciones.css']})
export class AsignacionComponent implements OnInit {
 tipo='procesos';nombreOrigen='Menús';nombreDestino='Procesos';titulo='Asignar procesos a un menú';
 origenes:Asignacion[]=[];destinos:Asignacion[]=[];seleccionado:Asignacion|null=null;
 filtroOrigen='';filtroDestino='';asignado=-1;paginaOrigen=0;paginaDestino=0;paginasOrigen=0;paginasDestino=0;totalOrigen=0;totalDestino=0;
 cargandoOrigen=false;cargandoDestino=false;guardando=false;error='';aviso='';
 private consultaOrigen=0;private consultaDestino=0;
 constructor(private servicio:AsignacionService,private ruta:ActivatedRoute) {}
 ngOnInit(){this.tipo=this.ruta.snapshot.data['tipo'];if(this.tipo==='menus'){this.nombreOrigen='Roles';this.nombreDestino='Menús';this.titulo='Asignar menús a un rol';}if(this.tipo==='roles'){this.nombreOrigen='Usuarios';this.nombreDestino='Roles';this.titulo='Asignar roles a un usuario';}this.cargarOrigen();}
 buscarOrigen(){if(this.guardando)return;this.paginaOrigen=0;this.limpiarSeleccion();this.cargarOrigen();}
 limpiarSeleccion(){this.seleccionado=null;this.destinos=[];this.totalDestino=0;this.paginasDestino=0;this.paginaDestino=0;this.consultaDestino++;this.cargandoDestino=false;}
 cargarOrigen(){const consulta=++this.consultaOrigen;this.cargandoOrigen=true;this.error='';this.servicio.origenes(this.tipo,this.filtroOrigen,this.paginaOrigen).subscribe({next:r=>{if(consulta!==this.consultaOrigen)return;this.origenes=r.contenido;this.paginaOrigen=r.pagina;this.paginasOrigen=r.totalPaginas;this.totalOrigen=r.totalElementos;this.cargandoOrigen=false;},error:e=>{if(consulta===this.consultaOrigen){this.error=this.mensaje(e);this.cargandoOrigen=false;}}});}
 seleccionar(r:Asignacion){if(this.guardando)return;this.seleccionado=r;this.paginaDestino=0;this.aviso='';this.cargarDestino();}
 buscarDestino(){if(this.guardando)return;this.paginaDestino=0;this.cargarDestino();}
 cargarDestino(){if(!this.seleccionado)return;const consulta=++this.consultaDestino;this.cargandoDestino=true;this.error='';this.servicio.destinos(this.tipo,this.seleccionado.codigo,this.filtroDestino,this.asignado,this.paginaDestino).subscribe({next:r=>{if(consulta!==this.consultaDestino)return;this.destinos=r.contenido;this.paginaDestino=r.pagina;this.paginasDestino=r.totalPaginas;this.totalDestino=r.totalElementos;this.cargandoDestino=false;},error:e=>{if(consulta===this.consultaDestino){this.error=this.mensaje(e);this.cargandoDestino=false;}}});}
 marcar(r:Asignacion,evento:Event){const casilla=evento.target as HTMLInputElement;if(!this.seleccionado||this.guardando){casilla.checked=r.asignado;return;}
  const valor=casilla.checked;this.guardando=true;this.error='';this.aviso='';this.servicio.guardar(this.tipo,this.seleccionado.codigo,r.codigo,valor).subscribe({next:()=>{r.asignado=valor;this.guardando=false;this.aviso='Asignación guardada.';this.cargarDestino();window.dispatchEvent(new Event('menu-actualizado'));},error:e=>{casilla.checked=r.asignado;this.guardando=false;this.error=this.mensaje(e);}});
 }
 ir(origen:boolean,p:number){if(this.guardando)return;const total=origen?this.paginasOrigen:this.paginasDestino;if(p<0||p>=total)return;if(origen){this.paginaOrigen=p;this.limpiarSeleccion();this.cargarOrigen();}else{this.paginaDestino=p;this.cargarDestino();}}
 paginas(origen:boolean){const pagina=origen?this.paginaOrigen:this.paginaDestino,total=origen?this.paginasOrigen:this.paginasDestino,inicio=Math.max(0,Math.min(pagina-2,total-5));return Array.from({length:Math.min(5,total)},(_,i)=>inicio+i);}
 mensaje(e:any){return e.status===0?'No se pudo conectar con el servidor.':e.error?.mensaje??'No se pudo completar la operación.';}
}
