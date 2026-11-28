//flujo: dos listas -> httpclient -> backend de asignaciones
import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Pagina} from '../libros/libros.model';
export interface Asignacion {codigo:string;nombre:string;asignado:boolean;}
@Injectable({providedIn:'root'})
export class AsignacionService {
 private url='http://localhost:8081/asignaciones';
 constructor(private http:HttpClient) {}
 origenes(tipo:string,filtro:string,pagina:number){return this.http.get<Pagina<Asignacion>>(this.url+'/'+tipo+'/origenes',{params:{filtro,pagina}});}
 destinos(tipo:string,origen:string,filtro:string,asignado:number,pagina:number){return this.http.get<Pagina<Asignacion>>(this.url+'/'+tipo+'/'+encodeURIComponent(origen)+'/destinos',{params:{filtro,asignado,pagina}});}
 guardar(tipo:string,origen:string,destino:string,asignado:boolean){return this.http.put<void>(this.url+'/'+tipo+'/'+encodeURIComponent(origen)+'/'+destino,{asignado});}
}
