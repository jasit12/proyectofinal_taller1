//flujo: eventos del html -> metodos de este componente -> servicios o eventos al componente padre
import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

//componente raiz
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('proyecto1');
}
