//flujo: estos tipos describen los datos entre componentes y servicios de angular
//datos de editoriales
//describe los datos de editorialdatos usados por componentes y servicios
export interface EditorialDatos { nombre:string;  }
//describe los datos de editorial usados por componentes y servicios
export interface Editorial extends EditorialDatos { code:number; estado:number; }
//describe los datos de paginaeditorial usados por componentes y servicios
export interface PaginaEditorial { contenido:Editorial[]; pagina:number; totalPaginas:number; totalElementos:number; }
