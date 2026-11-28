//flujo: filtros opcionales -> resultados paginados -> visor en el area de contenido
import {Component,OnInit,OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {BusquedaService} from './busquedas.service';
import {Texto,Catalogos} from '../libros/libros.model';

@Component({selector:'app-busquedas',imports:[CommonModule,FormsModule,RouterLink],templateUrl:'./busquedas.html',styleUrls:['../usuarios/usuarios.css','./busquedas.css']})
export class BusquedaComponent implements OnInit,OnDestroy {
 filtro='';autor='';area=0;editorial=0;tipo=0;pagina=0;total=0;totalPaginas=0;
 registros:Texto[]=[];catalogos:Catalogos={areas:[],editoriales:[],tipos:[],autores:[]};error='';cargando=false;
 private consulta=0;
 constructor(private servicio:BusquedaService) {}
 ngOnInit(){this.servicio.catalogos().subscribe({next:r=>this.catalogos=r,error:()=>this.error='No se pudieron cargar los filtros.'});this.cargar();}
 ngOnDestroy(){this.consulta++;}
 buscar(){this.pagina=0;this.cargar();}
 cargar(){const consulta=++this.consulta;this.cargando=true;this.error='';this.servicio.listar(this.filtro,this.autor,this.area,this.editorial,this.tipo,this.pagina).subscribe({next:r=>{if(consulta!==this.consulta)return;this.registros=r.contenido;this.pagina=r.pagina;this.total=r.totalElementos;this.totalPaginas=r.totalPaginas;this.cargando=false;},error:e=>{if(consulta===this.consulta){this.error=e.status===0?'No se pudo conectar con el servidor.':e.error?.mensaje??'No se pudo realizar la búsqueda.';this.cargando=false;}}});}
 ir(p:number){if(p>=0&&p<this.totalPaginas){this.pagina=p;this.cargar();}}
 paginas(){const inicio=Math.max(0,Math.min(this.pagina-2,this.totalPaginas-5));return Array.from({length:Math.min(5,this.totalPaginas)},(_,i)=>inicio+i);}
 autores(r:Texto){return r.autores.map(a=>[a.nombre,a.ap,a.am].filter(Boolean).join(' ')).join('; ');}
}
