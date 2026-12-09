import { Routes } from '@angular/router';

export const PRODUCTOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./producto-list.page').then((m) => m.ProductoListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./producto-form.page').then((m) => m.ProductoFormPage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./producto-form.page').then((m) => m.ProductoFormPage),
  },
];
