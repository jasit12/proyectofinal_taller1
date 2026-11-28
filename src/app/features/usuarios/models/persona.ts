//flujo: estos tipos describen los datos entre componentes y servicios de angular
//persona devuelta por el backend
//describe los datos de persona usados por componentes y servicios
export interface Persona {
  codper: number;
  cedula: number | null;
  nombre: string;
  ap: string | null;
  am: string | null;
  genero: string;
  estado: number;
  tipoper: string;
  telefonos: string[];
  conAcceso: boolean;
  login: string | null;
}

//datos del formulario de persona
//describe los datos de personaform usados por componentes y servicios
export interface PersonaForm {
  cedula: number | null;
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  tipoper: string;
  telefonos: string[];
}

//pagina de resultados
//describe los datos de pagina usados por componentes y servicios
export interface Pagina<T> {
  contenido: T[];
  pagina: number;
  totalPaginas: number;
  totalElementos: number;
}