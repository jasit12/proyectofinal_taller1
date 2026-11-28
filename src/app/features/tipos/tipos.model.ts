//flujo: estos tipos describen los datos entre componentes y servicios de angular
//datos de tipos
//describe los datos de tipodatos usados por componentes y servicios
export interface TipoDatos { nombre:string; sw:number; }
//describe los datos de tipo usados por componentes y servicios
export interface Tipo extends TipoDatos { codtipo:number; estado:number; }
//describe los datos de paginatipo usados por componentes y servicios
export interface PaginaTipo { contenido:Tipo[]; pagina:number; totalPaginas:number; totalElementos:number; }
