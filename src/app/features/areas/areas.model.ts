//flujo: estos tipos describen los datos entre componentes y servicios de angular
//datos de areas
//describe los datos de areadatos usados por componentes y servicios
export interface AreaDatos { nombre:string;  }
//describe los datos de area usados por componentes y servicios
export interface Area extends AreaDatos { coda:number; estado:number; }
//describe los datos de paginaarea usados por componentes y servicios
export interface PaginaArea { contenido:Area[]; pagina:number; totalPaginas:number; totalElementos:number; }
