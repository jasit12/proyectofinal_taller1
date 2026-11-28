//flujo: componente -> servicio -> httpclient -> interceptor -> backend -> respuesta al componente
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Pagina, Persona, PersonaForm } from '../models/persona';

//servicio de personas
@Injectable({
  providedIn: 'root'
})
export class PersonasService {

  //direccion del backend
  private url = 'http://localhost:8081/personas';

  //recibe httpclient para comunicarse con controller del backend
  constructor(private http: HttpClient) {}

  //lista personas con filtros
  //envia get con filtros a personascontroller y devuelve la pagina
  listar(filtro: string, tipo: string, estado: number, pagina: number): Observable<Pagina<Persona>> {
    const params = new HttpParams()
      .set('filtro', filtro)
      .set('tipo', tipo)
      .set('estado', estado)
      .set('pagina', pagina);
    return this.http.get<Pagina<Persona>>(
      this.url,
      { params }
    );
  }

  //registra una persona
  //envia post con el formulario a personascontroller
  crear(datos: PersonaForm): Observable<Persona> {
    return this.http.post<Persona>(
      this.url,
      datos
    );
  }

  //modifica una persona
  //envia put con codigo y formulario a personascontroller
  modificar(codper: number, datos: PersonaForm): Observable<Persona> {
    return this.http.put<Persona>(
      `${this.url}/${codper}`,
      datos
    );
  }

  //da de baja a una persona
  //envia delete a personascontroller para desactivar la persona
  darDeBaja(codper: number): Observable<void> {
    return this.http.delete<void>(
      `${this.url}/${codper}`
    );
  }

  //habilita a una persona
  //envia put a personascontroller para habilitar la persona
  habilitar(codper: number): Observable<void> {
    return this.http.put<void>(
      `${this.url}/${codper}/habilitar`,
      {}
    );
  }

  //asigna usuario y clave
  //envia post con login y clave a accesocontroller
  crearAcceso(codper: number, login: string, passwd: string): Observable<void> {
    return this.http.post<void>(
      `${this.url}/${codper}/acceso`,
      { login, passwd }
    );
  }

  //cambia la clave
  //envia put con la nueva clave a accesocontroller
  cambiarClave(codper: number, passwd: string): Observable<void> {
    return this.http.put<void>(
      `${this.url}/${codper}/acceso`,
      { passwd }
    );
  }

  //obtiene la foto de una persona
  //envia get a fotocontroller y devuelve la imagen de la persona
  obtenerFoto(codper: number): Observable<Blob> {
    return this.http.get(
      `${this.url}/${codper}/foto`,
      { responseType: 'blob' }
    );
  }

  //sube la foto de una persona
  //envia formdata por post a fotocontroller para guardar la imagen
  subirFoto(codper: number, archivo: File): Observable<void> {
    const datos = new FormData();
    datos.append('archivo', archivo);
    return this.http.post<void>(
      `${this.url}/${codper}/foto`,
      datos
    );
  }
}