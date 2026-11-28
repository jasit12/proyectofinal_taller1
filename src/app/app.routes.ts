//flujo: url -> authguard en rutas protegidas -> componente de features dentro de main-layout
import { Routes } from '@angular/router';

import { MainLayout } from './layout/main-layout/main-layout';
import { authGuard } from './core/guards/auth.guard';

//rutas de la aplicacion
export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {path:'',pathMatch:'full',loadComponent:()=>import('./features/busquedas/busquedas').then(m=>m.BusquedaComponent)},
      {path:'busquedas',loadComponent:()=>import('./features/busquedas/busquedas').then(m=>m.BusquedaComponent)},
      {path:'busquedas/:codigo',loadComponent:()=>import('./features/busquedas/visor').then(m=>m.VisorComponent)},
      {
        path: 'usuarios',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/usuarios/usuarios')
            .then(modulo => modulo.Usuarios)
      },
      {path:'asignaciones/procesos',canActivate:[authGuard],data:{tipo:'procesos'},loadComponent:()=>import('./features/asignaciones/asignaciones').then(m=>m.AsignacionComponent)},
      {path:'asignaciones/menus',canActivate:[authGuard],data:{tipo:'menus'},loadComponent:()=>import('./features/asignaciones/asignaciones').then(m=>m.AsignacionComponent)},
      {path:'asignaciones/roles',canActivate:[authGuard],data:{tipo:'roles'},loadComponent:()=>import('./features/asignaciones/asignaciones').then(m=>m.AsignacionComponent)},
      {path:'roles',canActivate:[authGuard],loadComponent:()=>import('./features/roles/roles').then(m=>m.RolComponent)},
      {path:'menus',canActivate:[authGuard],loadComponent:()=>import('./features/menus/menus').then(m=>m.MenuAdminComponent)},
      {path:'devoluciones/anulaciones',canActivate:[authGuard],data:{anulaciones:true},loadComponent:()=>import('./features/devoluciones/devoluciones').then(m=>m.DevolucionComponent)},
      {path:'devoluciones',canActivate:[authGuard],loadComponent:()=>import('./features/devoluciones/devoluciones').then(m=>m.DevolucionComponent)},
      {path:'prestamos/nuevo',canActivate:[authGuard],data:{nuevo:true},loadComponent:()=>import('./features/prestamos/prestamos').then(m=>m.PrestamoComponent)},
      {path:'prestamos',canActivate:[authGuard],loadComponent:()=>import('./features/prestamos/prestamos').then(m=>m.PrestamoComponent)},
      {path:'libros',canActivate:[authGuard],loadComponent:()=>import('./features/libros/libros').then(m=>m.LibroComponent)},
      {path:'ejemplares',canActivate:[authGuard],loadComponent:()=>import('./features/ejemplares/ejemplares').then(m=>m.EjemplarComponent)},
      {path:'areas',canActivate:[authGuard],loadComponent:()=>import('./features/areas/areas').then(m=>m.AreaComponent)},
      {path:'editoriales',canActivate:[authGuard],loadComponent:()=>import('./features/editoriales/editoriales').then(m=>m.EditorialComponent)},
      {path:'tipos',canActivate:[authGuard],loadComponent:()=>import('./features/tipos/tipos').then(m=>m.TipoComponent)},
      {path:'autores',canActivate:[authGuard],loadComponent:()=>import('./features/autores/autores').then(m=>m.AutorComponent)},
      {
        path: '**',
        canMatch: [(_ruta, segmentos) => segmentos.length > 0],
        loadComponent: () => import('./layout/pagina-no-encontrada/pagina-no-encontrada')
          .then(modulo => modulo.PaginaNoEncontrada)
      }
    ]
  }
];
