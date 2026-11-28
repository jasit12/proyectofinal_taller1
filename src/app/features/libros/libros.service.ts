//flujo: componente -> httpclient -> backend de textos
import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Texto,TextoDatos,Pagina,Catalogos} from './libros.model';

@Injectable({providedIn:'root'})
export class LibroService {
 private url='http://localhost:8081/libros';
 constructor(private http:HttpClient) {}
 listar(filtro:string,area:number,editorial:number,tipo:number,estado:number,pagina:number){return this.http.get<Pagina<Texto>>(this.url,{params:{filtro,area,editorial,tipo,estado,pagina}});}
 catalogos(){return this.http.get<Catalogos>(this.url+'/catalogos');}
 guardar(codigo:number|null,datos:TextoDatos,documento:File|null){
  const cuerpo=new FormData();cuerpo.append('datos',new Blob([JSON.stringify(datos)],{type:'application/json'}));
  if(documento)cuerpo.append('documento',documento);
  return codigo===null?this.http.post<Texto>(this.url,cuerpo):this.http.put<Texto>(this.url+'/'+codigo,cuerpo);
 }
 baja(codigo:number){return this.http.delete<void>(this.url+'/'+codigo);}
 habilitar(codigo:number){return this.http.put<void>(this.url+'/'+codigo+'/habilitar',{});}
}
