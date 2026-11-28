//flujo: filtros y formulario -> b-5 -> servicio de prestamos
import {Component,OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute,Router} from '@angular/router';
import {Auth} from '../../core/services/auth';
import {ConfirmDialog} from '../../shared/components/confirm-dialog/confirm-dialog';
import {PrestamoService} from './prestamos.service';
import {Movimiento,PrestamoDatos,SelectoresPrestamo} from './prestamos.model';

@Component({selector:'app-prestamos',imports:[CommonModule,FormsModule,ConfirmDialog],templateUrl:'./prestamos.html',styleUrls:['../usuarios/usuarios.css','../usuarios/components/persona-form-dialog/persona-form-dialog.css','../libros/libros.css']})
export class PrestamoComponent implements OnInit {
 registros:Movimiento[]=[];seleccionado:Movimiento|null=null;vista:Movimiento|null=null;inicio='';fin='';filtro='';estado=1;pagina=0;totalPaginas=0;total=0;
 error='';guardando=false;cargando=false;formulario=false;soloNuevo=false;entradaNuevo=false;comprobandoPermisos=true;
 selectores:SelectoresPrestamo={estudiantes:[],ejemplares:[]};datos:PrestamoDatos=this.vacio();
 confirmacion:{mensaje:string;accion:()=>void}|null=null;
 private consulta=0;
 constructor(private servicio:PrestamoService,private ruta:ActivatedRoute,private router:Router,private auth:Auth) {}
 ngOnInit(){this.entradaNuevo=this.ruta.snapshot.data['nuevo']===true;
  this.auth.obtenerMenu().subscribe({next:roles=>{this.soloNuevo=!roles.some(rol=>rol.menus.some(menu=>menu.procesos.some(p=>p.enlace==='/prestamos')));this.comprobandoPermisos=false;if(!this.soloNuevo)this.cargar();if(this.entradaNuevo)this.abrir();},error:e=>{this.comprobandoPermisos=false;this.soloNuevo=true;this.error=this.mensaje(e);}});
 }
 hoy(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
 vacio():PrestamoDatos {const fecha=this.hoy();return {fecha,fini:fecha,ffin:fecha,tipopres:2,ci:null,ejemplares:[0]};}
 buscar(){this.pagina=0;this.cargar();}
 cargar(){const consulta=++this.consulta;this.error='';this.cargando=true;this.seleccionado=null;this.servicio.listar(this.inicio,this.fin,this.filtro,this.estado,this.pagina).subscribe({next:r=>{if(consulta!==this.consulta)return;this.registros=r.contenido;this.pagina=r.pagina;this.totalPaginas=r.totalPaginas;this.total=r.totalElementos;this.cargando=false;},error:e=>{if(consulta===this.consulta){this.error=this.mensaje(e);this.cargando=false;}}});}
 ir(p:number){if(p>=0&&p<this.totalPaginas){this.pagina=p;this.cargar();}}
 paginas(){const inicio=Math.max(0,Math.min(this.pagina-2,this.totalPaginas-5));return Array.from({length:Math.min(5,this.totalPaginas)},(_,i)=>inicio+i);}
 abrir(){this.error='';this.datos=this.vacio();this.formulario=true;this.selectores={estudiantes:[],ejemplares:[]};this.servicio.selectores().subscribe({next:r=>this.selectores=r,error:e=>this.error=this.mensaje(e)});}
 fila(i:number){return i;}
 guardar(){if(this.guardando)return;this.error='';if(!this.datos.ci||!this.datos.ejemplares.length||this.datos.ejemplares.some(e=>!e)){this.error='Seleccione estudiante y ejemplares.';return;}
  if(new Set(this.datos.ejemplares).size!==this.datos.ejemplares.length){this.error='No repita ejemplares.';return;}
  if(this.datos.fecha>this.datos.fini||this.datos.fini>this.datos.ffin||this.datos.fecha>this.hoy()){this.error='Revise el orden de las fechas.';return;}
  const datos={...this.datos,ejemplares:[...this.datos.ejemplares]};this.confirmacion={mensaje:'¿Seguro de guardar el préstamo?',accion:()=>{this.guardando=true;this.servicio.guardar(datos).subscribe({next:r=>{this.guardando=false;this.formulario=false;this.vista=r;if(!this.soloNuevo)this.cargar();},error:e=>{this.guardando=false;this.error=this.mensaje(e);}});}};
 }
 cerrarFormulario(){if(this.guardando||this.confirmacion)return;this.formulario=false;if(this.entradaNuevo&&!this.soloNuevo)this.router.navigate(['/prestamos'],{replaceUrl:true});}
 cerrarComprobante(){this.vista=null;if(this.entradaNuevo&&!this.soloNuevo)this.router.navigate(['/prestamos'],{replaceUrl:true});}
 anular(r:Movimiento){this.confirmacion={mensaje:'¿Seguro de anular el préstamo?',accion:()=>{this.guardando=true;this.servicio.anular(r.codigo).subscribe({next:()=>{this.guardando=false;this.cargar();},error:e=>{this.guardando=false;this.error=this.mensaje(e);}});}};}
 aceptar(){const accion=this.confirmacion?.accion;this.confirmacion=null;accion?.();}
 imprimir(){window.print();}
 mensaje(e:any){return e.status===0?'No se pudo conectar con el servidor.':e.error?.mensaje??'No se pudo completar la operación.';}
}
