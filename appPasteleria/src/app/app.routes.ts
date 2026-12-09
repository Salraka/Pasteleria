import { Routes } from '@angular/router';

/** Cada módulo tiene su archivo de rutas y se carga de forma diferida (solo al abrirlo). */
export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'promociones',
    loadChildren: () => import('./promociones/promociones.routes').then((m) => m.PROMOCIONES_ROUTES),
  },
  {
    path: 'clientes',
    loadChildren: () => import('./clientes/clientes.routes').then((m) => m.CLIENTES_ROUTES),
  },
  {
    path: 'categorias',
    loadChildren: () => import('./categorias/categorias.routes').then((m) => m.CATEGORIAS_ROUTES),
  },
  {
    path: 'productos',
    loadChildren: () => import('./productos/productos.routes').then((m) => m.PRODUCTOS_ROUTES),
  },
  {
    path: 'pedidos',
    loadChildren: () => import('./pedidos/pedidos.routes').then((m) => m.PEDIDOS_ROUTES),
  },
  {
    path: 'ventas',
    loadComponent: () => import('./ventas/ventas.page').then((m) => m.VentasPage),
  },
  {
    path: 'no-encontrado',
    loadComponent: () => import('./shared/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: '**',
    loadComponent: () => import('./shared/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
];
