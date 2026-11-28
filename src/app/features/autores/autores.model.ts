//flujo: estos tipos describen los datos entre componentes y servicios de angular
//datos de autores
//describe los datos de autordatos usados por componentes y servicios
export interface AutorDatos { nombre:string; ap:string|null; am:string|null; genero:string|null; }
//describe los datos de autor usados por componentes y servicios
export interface Autor extends AutorDatos { coda:number; estado:number; }
//describe los datos de paginaautor usados por componentes y servicios
export interface PaginaAutor { contenido:Autor[]; pagina:number; totalPaginas:number; totalElementos:number; }
