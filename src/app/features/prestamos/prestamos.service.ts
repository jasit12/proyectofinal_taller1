//flujo: componentes -> httpclient -> controller de prestamos
import {Injectable} from '@angular/core';
import {HttpClient,HttpParams} from '@angular/common/http';
import {Pagina} from '../libros/libros.model';
import {Movimiento,PrestamoDatos,SelectoresPrestamo} from './prestamos.model';
@Injectable({providedIn:'root'})
export class PrestamoService {
 private url='http://localhost:8081/prestamos';
 constructor(private http:HttpClient) {}
 listar(inicio:string,fin:string,filtro:string,estado:number,pagina:number){let params=new HttpParams().set('filtro',filtro).set('estado',estado).set('pagina',pagina);if(inicio)params=params.set('inicio',inicio);if(fin)params=params.set('fin',fin);return this.http.get<Pagina<Movimiento>>(this.url,{params});}
 obtener(codigo:number){return this.http.get<Movimiento>(this.url+'/'+codigo);}
 selectores(){return this.http.get<SelectoresPrestamo>(this.url+'/selectores');}
 guardar(datos:PrestamoDatos){return this.http.post<Movimiento>(this.url,datos);}
 anular(codigo:number){return this.http.delete<void>(this.url+'/'+codigo);}
}
