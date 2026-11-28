//flujo: componente -> servicio -> httpclient -> interceptor -> backend -> respuesta al componente
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Tipo, TipoDatos, PaginaTipo } from './tipos.model';
//peticiones de tipos
@Injectable({providedIn:'root'})
export class TipoService {
 private url='http://localhost:8081/tipos';
 //recibe httpclient para comunicarse con el backend
 constructor(private http:HttpClient) {}
 //envia get con filtros a controller de tipos y devuelve la pagina
 listar(filtro:string,estado:number,pagina:number) {return this.http.get<PaginaTipo>(this.url,{params:new HttpParams().set('filtro',filtro).set('estado',estado).set('pagina',pagina)});}
 //envia post para crear o put para modificar a controller de tipos
 guardar(codigo:number|null,datos:TipoDatos) {return codigo===null?this.http.post<Tipo>(this.url,datos):this.http.put<Tipo>(this.url+'/'+codigo,datos);}
 //envia delete a controller de tipos para la baja logica
 baja(codigo:number) {return this.http.delete<void>(this.url+'/'+codigo);}
 //envia put a controller de tipos para habilitar el registro
 habilitar(codigo:number) {return this.http.put<void>(this.url+'/'+codigo+'/habilitar',{});}
}
