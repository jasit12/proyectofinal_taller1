//flujo: vista -> confirmacion b-5 -> servicio -> backend
import {Component,OnInit,Input,Output,EventEmitter} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ConfirmDialog} from '../../shared/components/confirm-dialog/confirm-dialog';
import {LibroService} from './libros.service';
import {Texto,TextoDatos,Catalogos,Catalogo} from './libros.model';

@Component({selector:'app-libros',imports:[CommonModule,FormsModule,ConfirmDialog],templateUrl:'./libros.html',styleUrls:['../usuarios/usuarios.css','../usuarios/components/persona-form-dialog/persona-form-dialog.css','./libros.css']})
export class LibroComponent implements OnInit {
 @Input() seleccion=false;
 @Output() elegir=new EventEmitter<Texto|null>();
 registros:Texto[]=[];filtro='';area=0;editorial=0;tipo=0;estado=1;pagina=0;total=0;totalPaginas=0;
 catalogos:Catalogos={areas:[],editoriales:[],tipos:[],autores:[]};
 error='';guardando=false;cargando=false;cargandoCatalogos=false;formulario=false;editando:Texto|null=null;vista:Texto|null=null;
 datos:TextoDatos=this.vacio();documento:File|null=null;autorAgregar=0;seleccionado:number|null=null;
 confirmacion:{mensaje:string;accion:()=>void}|null=null;
 private consulta=0;
 private consultaCatalogos=0;
 constructor(private servicio:LibroService) {}
 ngOnInit(){this.cargarCatalogos();this.cargar();}
 cargarCatalogos(){const consulta=++this.consultaCatalogos;this.cargandoCatalogos=true;this.servicio.catalogos().subscribe({next:r=>{if(consulta!==this.consultaCatalogos)return;this.catalogos=r;this.cargandoCatalogos=false;let cambio=false;if(this.tipo&&!this.tiposActivos().some(t=>t.codtipo===this.tipo)){this.tipo=0;cambio=true;}if(this.area&&!this.areasActivas().some(a=>a.coda===this.area)){this.area=0;cambio=true;}if(this.editorial&&!this.editorialesActivas().some(e=>e.code===this.editorial)){this.editorial=0;cambio=true;}if(cambio)this.buscar();},error:e=>{if(consulta!==this.consultaCatalogos)return;this.cargandoCatalogos=false;this.error=this.mensaje(e);}});}
 areasActivas(){return this.catalogos.areas.filter(a=>a.estado===1);}
 areasFormulario(){return this.catalogos.areas.filter(a=>a.estado===1||a.coda===this.editando?.area?.coda);}
 editorialesActivas(){return this.catalogos.editoriales.filter(e=>e.estado===1);}
 editorialesFormulario(){return this.catalogos.editoriales.filter(e=>e.estado===1||e.code===this.editando?.editorial?.code);}
 autoresActivos(){return this.catalogos.autores.filter(a=>a.estado===1);}
 tiposActivos(){return this.catalogos.tipos.filter(t=>t.estado===1);}
 tiposFormulario(){return this.catalogos.tipos.filter(t=>t.estado===1||t.codtipo===this.editando?.tipo?.codtipo);}
 vacio():TextoDatos{return {titulo:'',isbn:'',resumen:'',edicion:null,fechapub:null,coda:null,code:null,codtipo:null,autores:[]};}
 buscar(){this.pagina=0;this.seleccionado=null;this.elegir.emit(null);this.cargar();}
 cargar(){const consulta=++this.consulta;this.cargando=true;this.error='';this.servicio.listar(this.filtro,this.area,this.editorial,this.tipo,this.estado,this.pagina).subscribe({next:r=>{if(consulta!==this.consulta)return;this.registros=r.contenido;this.pagina=r.pagina;this.total=r.totalElementos;this.totalPaginas=r.totalPaginas;this.cargando=false;},error:e=>{if(consulta!==this.consulta)return;this.error=this.mensaje(e);this.cargando=false;}});}
 ir(p:number){if(p>=0&&p<this.totalPaginas){this.pagina=p;this.seleccionado=null;this.elegir.emit(null);this.cargar();}}
 paginas(){const inicio=Math.max(0,Math.min(this.pagina-2,this.totalPaginas-5));return Array.from({length:Math.min(5,this.totalPaginas)},(_,i)=>inicio+i);}
 seleccionar(r:Texto){this.seleccionado=r.codt;this.elegir.emit(r);}
 abrir(r:Texto|null=null){this.editando=r;this.datos=r?{titulo:r.titulo,isbn:r.isbn??'',resumen:r.resumen??'',edicion:r.edicion,fechapub:r.fechapub,coda:r.area.coda!,code:r.editorial.code!,codtipo:r.tipo?.codtipo??null,autores:r.autores.map(a=>a.coda!)}:this.vacio();this.documento=null;this.autorAgregar=0;this.error='';this.formulario=true;this.cargarCatalogos();}
 nombreAutor(a:Catalogo){return [a.nombre,a.ap,a.am].filter(Boolean).join(' ');}
 autor(codigo:number){return this.catalogos.autores.find(a=>a.coda===codigo);}
 agregarAutor(){if(this.autorAgregar&&!this.datos.autores.includes(+this.autorAgregar))this.datos.autores.push(+this.autorAgregar);this.autorAgregar=0;}
 quitarAutor(codigo:number){this.datos.autores=this.datos.autores.filter(a=>a!==codigo);}
 requiereDocumento(){return this.catalogos.tipos.find(t=>t.codtipo===this.datos.codtipo)?.sw===1;}
 archivo(event:Event){this.documento=(event.target as HTMLInputElement).files?.[0]??null;}
 guardar(){
  if(this.guardando||this.cargandoCatalogos)return;this.error='';
  if(!this.datos.titulo.trim()){this.error='Complete el título del texto.';return;}
  if(!this.datos.coda){this.error='Seleccione un área.';return;}
  if(!this.datos.code){this.error='Seleccione una editorial.';return;}
  if(!this.datos.codtipo){this.error='Seleccione un tipo activo.';return;}
  if(!this.datos.autores.length){this.error='Agregue al menos un autor: selecciónelo y pulse el botón +.';return;}
  if(this.requiereDocumento()&&!this.documento&&!(this.editando?.documento&&this.editando.tipo?.codtipo===this.datos.codtipo)){this.error='Seleccione un documento PDF.';return;}
  if(this.documento&&(!this.documento.name.toLowerCase().endsWith('.pdf')||this.documento.size>20*1024*1024)){this.error='Seleccione un PDF de hasta 20 MB.';return;}
  const datos={...this.datos,autores:[...this.datos.autores]},archivo=this.requiereDocumento()?this.documento:null;
  this.confirmacion={mensaje:'¿Seguro de guardar los datos del texto?',accion:()=>{this.guardando=true;this.servicio.guardar(this.editando?.codt??null,datos,archivo).subscribe({next:()=>{this.guardando=false;this.formulario=false;this.cargar();},error:e=>{this.guardando=false;this.error=this.mensaje(e);}});}};
 }
 pedirEstado(r:Texto,habilitar:boolean){this.confirmacion={mensaje:habilitar?'¿Seguro de habilitar el texto?':'¿Seguro de dar de baja el texto?',accion:()=>{this.guardando=true;(habilitar?this.servicio.habilitar(r.codt):this.servicio.baja(r.codt)).subscribe({next:()=>{this.guardando=false;this.cargar();},error:e=>{this.guardando=false;this.error=this.mensaje(e);}});}};}
 aceptar(){const accion=this.confirmacion?.accion;this.confirmacion=null;accion?.();}
 imprimir(){window.print();}
 mensaje(e:any){return e.status===0?'No se pudo conectar con el servidor.':e.error?.mensaje??'No se pudo completar la operación.';}
}
