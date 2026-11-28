//flujo: estos tipos describen los datos entre componentes y servicios de angular
//datos de menus
//describe los datos de menuadmindatos usados por componentes y servicios
export interface MenuAdminDatos { nombre:string;  }
//describe los datos de menuadmin usados por componentes y servicios
export interface MenuAdmin extends MenuAdminDatos { codm:number; estado:number; }
//describe los datos de paginamenuadmin usados por componentes y servicios
export interface PaginaMenuAdmin { contenido:MenuAdmin[]; pagina:number; totalPaginas:number; totalElementos:number; }
