//flujo: consulta de invitado -> backend publico de documentos activos
import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Pagina,Texto,Catalogos} from '../libros/libros.model';
@Injectable({providedIn:'root'})
export class BusquedaService {
 private url='http://localhost:8081/busquedas';
 constructor(private http:HttpClient) {}
 listar(filtro:string,autor:string,area:number,editorial:number,tipo:number,pagina:number){return this.http.get<Pagina<Texto>>(this.url,{params:{filtro,autor,area,editorial,tipo,pagina}});}
 catalogos(){return this.http.get<Catalogos>(this.url+'/catalogos');}
 documento(codigo:number){return this.http.get(this.url+'/'+codigo+'/documento',{responseType:'blob'});}
}
