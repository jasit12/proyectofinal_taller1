//flujo: eventos del html -> metodos de este componente -> servicios o eventos al componente padre
import {Component,OnInit,OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {ConfirmDialog} from '../../shared/components/confirm-dialog/confirm-dialog';
import {MenuAdminForm} from './menus-form';
import {MenuAdminService} from './menus.service';
import {MenuAdmin,MenuAdminDatos} from './menus.model';

//gestion de menus
@Component({selector:'app-menus',imports:[CommonModule,FormsModule,ConfirmDialog,MenuAdminForm],templateUrl:'./menus.html',styleUrls:['../usuarios/usuarios.css']})
export class MenuAdminComponent implements OnInit,OnDestroy {
 registros:MenuAdmin[]=[];filtro='';estado=1;pagina=0;totalPaginas=0;total=0;paginas:number[]=[];
 cargando=false;errorLista='';errorFormulario='';aviso='';avisoError=false;
 formulario=false;editando:MenuAdmin|null=null;guardando=false;
 confirmacion:{mensaje:string;accion:()=>void}|null=null;
 
 private temporizador?:ReturnType<typeof setTimeout>;
 private consulta=0;
 //recibe los servicios que usara este componente
 constructor(private servicio:MenuAdminService) {}
 //inicia la carga de datos al abrir el componente
 ngOnInit(){this.cargar();}
 //libera los recursos del componente al salir
 ngOnDestroy(){clearTimeout(this.temporizador);this.consulta++;}
 //aplica los filtros desde la primera pagina
 buscar(){this.pagina=0;this.cargar();}
 //llama a menus.service.ts y actualiza la tabla con la respuesta
 cargar(){
  const consulta=++this.consulta;this.cargando=true;this.errorLista='';
  //envia filtros al servicio; subscribe recibe la respuesta o el error
  this.servicio.listar(this.filtro,this.estado,this.pagina).subscribe({next:res=>{
   //ignora respuestas anteriores cuando ya existe otra consulta
   if(consulta!==this.consulta)return;
   //copia la respuesta del backend para actualizar la tabla del html
   this.registros=res.contenido;this.pagina=res.pagina;this.totalPaginas=res.totalPaginas;this.total=res.totalElementos;
   const inicio=Math.max(0,Math.min(this.pagina-2,this.totalPaginas-5));this.paginas=Array.from({length:Math.min(5,this.totalPaginas)},(_,i)=>inicio+i);this.cargando=false;
  },error:err=>{if(consulta!==this.consulta)return;this.errorLista=this.textoError(err);this.registros=[];this.cargando=false;}});
 }
 //cambia de pagina y vuelve a cargar los registros
 ir(pagina:number){if(pagina<0||pagina>=this.totalPaginas||pagina===this.pagina)return;this.pagina=pagina;this.cargar();}
 //abre el formulario vacio o con el registro seleccionado
 abrir(registro:MenuAdmin|null=null){if(this.guardando)return;this.editando=registro;this.errorFormulario='';this.formulario=true;}
 //cierra el formulario si no se esta guardando
 cerrar(){if(!this.guardando)this.formulario=false;}
 //pide confirmacion y llama a guardar en menus.service.ts
 pedirGuardar(datos:MenuAdminDatos){
  if(this.guardando||this.confirmacion||!this.formulario)return;
  //usa codigo para modificar y null para adicionar
  const codigo=this.editando?.codm??null;
  this.confirmacion={mensaje:codigo===null?'¿Seguro de guardar los datos de menú?':'¿Seguro de modificar los datos de menú?',accion:()=>{
   if(this.guardando)return;this.guardando=true;this.errorFormulario='';
   //al confirmar envia los datos; al recibir exito cierra y recarga
   this.servicio.guardar(codigo,datos).subscribe({next:()=>{this.guardando=false;this.formulario=false;window.dispatchEvent(new Event('menu-actualizado'));this.mostrarAviso(codigo===null?'Registro guardado.':'Datos modificados.');this.cargar();},error:err=>{this.guardando=false;this.errorFormulario=this.textoError(err);}});
  }};
 }
 //pide confirmacion y llama a baja o habilitar en menus.service.ts
 pedirEstado(registro:MenuAdmin,habilitar:boolean){
  if(this.guardando||this.confirmacion)return;
  this.confirmacion={mensaje:habilitar?'¿Seguro de habilitar menú?':'¿Seguro de dar de baja menú?',accion:()=>{
   if(this.guardando)return;this.guardando=true;
   //elige la peticion de habilitacion o baja logica del servicio
   const peticion=habilitar?this.servicio.habilitar(registro.codm):this.servicio.baja(registro.codm);
   //al recibir exito recarga la tabla; ante error muestra el mensaje
   peticion.subscribe({next:()=>{this.guardando=false;window.dispatchEvent(new Event('menu-actualizado'));this.mostrarAviso(habilitar?'Registro habilitado.':'Registro dado de baja.');this.cargar();},error:err=>{this.guardando=false;this.mostrarAviso(this.textoError(err),true);}});
  }};
 }
 //ejecuta la accion elegida en shared/components/confirm-dialog
 aceptar(){const accion=this.confirmacion?.accion;this.confirmacion=null;accion?.();}
 //muestra un mensaje temporal de exito o error
 private mostrarAviso(texto:string,error=false){clearTimeout(this.temporizador);this.aviso=texto;this.avisoError=error;this.temporizador=setTimeout(()=>this.aviso='',4500);}
 //convierte el error http en el mensaje que muestra la pantalla
 private textoError(err:HttpErrorResponse){return err.status===0?'No se pudo conectar con el servidor.':err.status===401?'La sesión ya no es válida. Inicie sesión nuevamente.':err.status===403?'No tiene permiso para esta opción.':err.error?.mensaje??'Ocurrió un error inesperado.';}
}
