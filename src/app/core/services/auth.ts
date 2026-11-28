//flujo: componente -> servicio -> httpclient -> interceptor -> backend -> respuesta al componente
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Rol } from '../models/menu';

//datos enviados al iniciar sesion
//describe los datos de loginrequest usados por componentes y servicios
export interface LoginRequest {
  login: string;
  passwd: string;
}

//respuesta del login
//describe los datos de authresponse usados por componentes y servicios
export interface AuthResponse {
  username: string;
  message: string;
  token: string;
  status: boolean;
  fecha: string;
  cedula: number;
  user: string;
}

//servicio de sesion, menu y foto del usuario
@Injectable({
  providedIn: 'root'
})
export class Auth {

  //direccion del backend
  private baseUrl = 'http://localhost:8081';
  private apiUrl = `${this.baseUrl}/auth`;
  private menuUrl = `${this.baseUrl}/menu`;
  private urlFoto = `${this.baseUrl}/foto`;

  //recibe httpclient para enviar las peticiones al backend
  constructor(private http: HttpClient) {}

//servicio del saludo
//envia get a authcontroller y devuelve el saludo en texto
obtenerSaludo(): Observable<string> {
  return this.http.get(`${this.apiUrl}/saludo`, {
    responseType: 'text'
  });
}
//servicio del saludo

  //inicia sesion
  //envia post a authcontroller y devuelve los datos y el jwt
  login(credenciales: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credenciales);
  }

  //cierra la sesion
  //envia post a authcontroller para invalidar sesiones en el backend
  logout(): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/logout`,
      {}
    );
  }

  //obtiene los roles y menus del usuario
  //envia get a menucontroller y devuelve roles menus y procesos
  obtenerMenu(): Observable<Rol[]> {
    return this.http.get<Rol[]>(
      this.menuUrl
    );
  }

  //obtiene la foto del usuario
  //envia get a fotocontroller y devuelve la imagen del usuario
  obtenerFoto(): Observable<Blob> {
    return this.http.get(
      this.urlFoto,
      { responseType: 'blob' }
    );
  }

  //sube la foto del usuario
  //envia formdata por post a fotocontroller para cambiar la imagen
  subirFoto(archivo: File): Observable<void> {
    const datos = new FormData();
    datos.append('archivo', archivo);

    return this.http.post<void>(
      this.urlFoto,
      datos
    );
  }
}