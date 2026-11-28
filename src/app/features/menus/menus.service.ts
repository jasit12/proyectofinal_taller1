//flujo: componente -> servicio -> httpclient -> interceptor -> backend -> respuesta al componente
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { MenuAdmin, MenuAdminDatos, PaginaMenuAdmin } from './menus.model';
//peticiones de menus
@Injectable({providedIn:'root'})
export class MenuAdminService {
 private url='http://localhost:8081/menus';
 //recibe httpclient para comunicarse con el backend
 constructor(private http:HttpClient) {}
 //envia get con filtros a controller de menus y devuelve la pagina
 listar(filtro:string,estado:number,pagina:number) {return this.http.get<PaginaMenuAdmin>(this.url,{params:new HttpParams().set('filtro',filtro).set('estado',estado).set('pagina',pagina)});}
 //envia post para crear o put para modificar a controller de menus
 guardar(codigo:number|null,datos:MenuAdminDatos) {return codigo===null?this.http.post<MenuAdmin>(this.url,datos):this.http.put<MenuAdmin>(this.url+'/'+codigo,datos);}
 //envia delete a controller de menus para la baja logica
 baja(codigo:number) {return this.http.delete<void>(this.url+'/'+codigo);}
 //envia put a controller de menus para habilitar el registro
 habilitar(codigo:number) {return this.http.put<void>(this.url+'/'+codigo+'/habilitar',{});}
}
