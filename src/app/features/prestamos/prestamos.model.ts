//datos de prestamos y devoluciones enviados por el backend
export interface DetalleMovimiento {codinv:number;titulo:string;estado:number;}
export interface Movimiento {codigo:number;codp:number;fecha:string;fini:string;ffin:string;tipopres:number;estado:number;ci:number;estudiante:string;login:string;detalles:DetalleMovimiento[];}
export interface PrestamoDatos {fecha:string;fini:string;ffin:string;tipopres:number;ci:number|null;ejemplares:number[];}
export interface SelectoresPrestamo {estudiantes:{ci:number;nombre:string}[];ejemplares:{codinv:number;titulo:string}[];}
