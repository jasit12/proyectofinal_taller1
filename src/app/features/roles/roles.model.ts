//flujo: estos tipos describen los datos entre componentes y servicios de angular
//datos de roles
//describe los datos de roldatos usados por componentes y servicios
export interface RolDatos { nombre:string;  }
//describe los datos de rol usados por componentes y servicios
export interface Rol extends RolDatos { codr:number; estado:number; }
//describe los datos de paginarol usados por componentes y servicios
export interface PaginaRol { contenido:Rol[]; pagina:number; totalPaginas:number; totalElementos:number; }
