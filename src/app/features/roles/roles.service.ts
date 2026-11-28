//flujo: componente -> servicio -> httpclient -> interceptor -> backend -> respuesta al componente
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Rol, RolDatos, PaginaRol } from './roles.model';
//peticiones de roles
@Injectable({providedIn:'root'})
export class RolService {
 private url='http://localhost:8081/roles';
 //recibe httpclient para comunicarse con el backend
 constructor(private http:HttpClient) {}
 //envia get con filtros a controller de roles y devuelve la pagina
 listar(filtro:string,estado:number,pagina:number) {return this.http.get<PaginaRol>(this.url,{params:new HttpParams().set('filtro',filtro).set('estado',estado).set('pagina',pagina)});}
 //envia post para crear o put para modificar a controller de roles
 guardar(codigo:number|null,datos:RolDatos) {return codigo===null?this.http.post<Rol>(this.url,datos):this.http.put<Rol>(this.url+'/'+codigo,datos);}
 //envia delete a controller de roles para la baja logica
 baja(codigo:number) {return this.http.delete<void>(this.url+'/'+codigo);}
 //envia put a controller de roles para habilitar el registro
 habilitar(codigo:number) {return this.http.put<void>(this.url+'/'+codigo+'/habilitar',{});}
}
