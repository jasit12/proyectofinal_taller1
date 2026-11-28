//flujo: componente -> servicio -> httpclient -> interceptor -> backend -> respuesta al componente
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Autor, AutorDatos, PaginaAutor } from './autores.model';
//peticiones de autores
@Injectable({providedIn:'root'})
export class AutorService {
 private url='http://localhost:8081/autores';
 //recibe httpclient para comunicarse con el backend
 constructor(private http:HttpClient) {}
 //envia get con filtros a controller de autores y devuelve la pagina
 listar(filtro:string,estado:number,pagina:number) {return this.http.get<PaginaAutor>(this.url,{params:new HttpParams().set('filtro',filtro).set('estado',estado).set('pagina',pagina)});}
 //envia post para crear o put para modificar a controller de autores
 guardar(codigo:number|null,datos:AutorDatos) {return codigo===null?this.http.post<Autor>(this.url,datos):this.http.put<Autor>(this.url+'/'+codigo,datos);}
 //envia delete a controller de autores para la baja logica
 baja(codigo:number) {return this.http.delete<void>(this.url+'/'+codigo);}
 //envia put a controller de autores para habilitar el registro
 habilitar(codigo:number) {return this.http.put<void>(this.url+'/'+codigo+'/habilitar',{});}
}
