//flujo: pantalla de devoluciones -> httpclient -> backend
import {Injectable} from '@angular/core';
import {HttpClient,HttpParams} from '@angular/common/http';
import {Pagina} from '../libros/libros.model';
import {Movimiento} from '../prestamos/prestamos.model';

@Injectable({providedIn:'root'})
export class DevolucionService {
 private url='http://localhost:8081/devoluciones';
 constructor(private http:HttpClient) {}
 listar(anulaciones:boolean,inicio:string,fin:string,filtro:string,estado:number,inventario:number|null,pagina:number){
  let params=new HttpParams().set('filtro',filtro).set('pagina',pagina).set(anulaciones?'estado':'pendiente',estado);
  if(inicio)params=params.set('inicio',inicio);if(fin)params=params.set('fin',fin);if(!anulaciones&&inventario)params=params.set('inventario',inventario);
  return this.http.get<Pagina<Movimiento>>(this.url+(anulaciones?'':'/prestamos'),{params});
 }
 guardar(codp:number,ejemplares:number[]){const d=new Date(),fecha=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return this.http.post<Movimiento>(this.url,{codp,fecha,ejemplares});}
 anular(codigo:number){return this.http.delete<void>(this.url+'/'+codigo);}
}
