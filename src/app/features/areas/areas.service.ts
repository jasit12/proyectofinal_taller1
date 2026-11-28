//flujo: componente -> servicio -> httpclient -> interceptor -> backend -> respuesta al componente
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Area, AreaDatos, PaginaArea } from './areas.model';
//peticiones de areas
@Injectable({providedIn:'root'})
export class AreaService {
 private url='http://localhost:8081/areas';
 //recibe httpclient para comunicarse con el backend
 constructor(private http:HttpClient) {}
 //envia get con filtros a controller de areas y devuelve la pagina
 listar(filtro:string,estado:number,pagina:number) {return this.http.get<PaginaArea>(this.url,{params:new HttpParams().set('filtro',filtro).set('estado',estado).set('pagina',pagina)});}
 //envia post para crear o put para modificar a controller de areas
 guardar(codigo:number|null,datos:AreaDatos) {return codigo===null?this.http.post<Area>(this.url,datos):this.http.put<Area>(this.url+'/'+codigo,datos);}
 //envia delete a controller de areas para la baja logica
 baja(codigo:number) {return this.http.delete<void>(this.url+'/'+codigo);}
 //envia put a controller de areas para habilitar el registro
 habilitar(codigo:number) {return this.http.put<void>(this.url+'/'+codigo+'/habilitar',{});}
}
