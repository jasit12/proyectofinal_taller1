//flujo: estos tipos describen los datos entre componentes y servicios de angular
//pagina del sistema
//describe los datos de proceso usados por componentes y servicios
export interface Proceso {
  codp: number;
  nombre: string;
  enlace: string;
  estado: number;
}

//grupo de procesos
//describe los datos de menuitem usados por componentes y servicios
export interface MenuItem {
  codm: number;
  nombre: string;
  estado: number;
  procesos: Proceso[];
}

//rol con sus menus
//describe los datos de rol usados por componentes y servicios
export interface Rol {
  codr: number;
  nombre: string;
  estado: number;
  menus: MenuItem[];
}
