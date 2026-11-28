//flujo: componente -> httpclient -> backend de ejemplares
import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Pagina} from '../libros/libros.model';
export interface Ejemplar {codinv:number;codt:number;estado:number;disponible:string;perResp:string;perAnula:string|null;}
@Injectable({providedIn:'root'})
export class EjemplarService {
 private url='http://localhost:8081/ejemplares';
 constructor(private http:HttpClient) {}
 listar(texto:number,estado:number,pagina:number){return this.http.get<Pagina<Ejemplar>>(this.url,{params:{texto,estado,pagina}});}
 guardar(anterior:number|null,codinv:number,codt:number){return anterior===null?this.http.post<Ejemplar>(this.url,{codinv,codt}):this.http.put<Ejemplar>(this.url+'/'+anterior,{codinv,codt});}
 estado(codigo:number,texto:number,habilitar:boolean){return habilitar?this.http.put<void>(this.url+'/'+codigo+'/habilitar',{}, {params:{texto}}):this.http.delete<void>(this.url+'/'+codigo,{params:{texto}});}
}
