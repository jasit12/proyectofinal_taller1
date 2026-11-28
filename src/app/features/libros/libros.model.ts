//datos que intercambian los componentes de textos con el backend
export interface Catalogo {nombre:string;estado:number;coda?:number;code?:number;codtipo?:number;sw?:number;ap?:string;am?:string;}
export interface Texto {codt:number;titulo:string;resumen:string;isbn:string;edicion:number|null;fechapub:string;estado:number;area:Catalogo;editorial:Catalogo;tipo:Catalogo|null;documento:string|null;autores:Catalogo[];}
export interface TextoDatos {titulo:string;resumen:string;isbn:string;edicion:number|null;fechapub:string|null;coda:number|null;code:number|null;codtipo:number|null;autores:number[];}
export interface Pagina<T> {contenido:T[];pagina:number;totalPaginas:number;totalElementos:number;}
export interface Catalogos {areas:Catalogo[];editoriales:Catalogo[];tipos:Catalogo[];autores:Catalogo[];}
