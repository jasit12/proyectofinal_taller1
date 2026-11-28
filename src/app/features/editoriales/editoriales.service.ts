//flujo: componente -> servicio -> httpclient -> interceptor -> backend -> respuesta al componente
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Editorial, EditorialDatos, PaginaEditorial } from './editoriales.model';
//peticiones de editoriales
@Injectable({providedIn:'root'})
export class EditorialService {
 private url='http://localhost:8081/editoriales';
 //recibe httpclient para comunicarse con el backend
 constructor(private http:HttpClient) {}
 //envia get con filtros a controller de editoriales y devuelve la pagina
 listar(filtro:string,estado:number,pagina:number) {return this.http.get<PaginaEditorial>(this.url,{params:new HttpParams().set('filtro',filtro).set('estado',estado).set('pagina',pagina)});}
 //envia post para crear o put para modificar a controller de editoriales
 guardar(codigo:number|null,datos:EditorialDatos) {return codigo===null?this.http.post<Editorial>(this.url,datos):this.http.put<Editorial>(this.url+'/'+codigo,datos);}
 //envia delete a controller de editoriales para la baja logica
 baja(codigo:number) {return this.http.delete<void>(this.url+'/'+codigo);}
 //envia put a controller de editoriales para habilitar el registro
 habilitar(codigo:number) {return this.http.put<void>(this.url+'/'+codigo+'/habilitar',{});}
}
