//flujo: eventos del html -> metodos de este componente -> servicios o eventos al componente padre
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

//informa cuando la direccion no corresponde a una pantalla disponible
@Component({
  selector: 'app-pagina-no-encontrada',
  imports: [RouterLink],
  template: '<section role="alert"><h1>Página no encontrada</h1><p>La dirección solicitada no está disponible.</p><a routerLink="/">Volver al inicio</a></section>'
})
export class PaginaNoEncontrada {}
