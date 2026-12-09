import { Routes } from '@angular/router';

export const CLIENTES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./cliente-list.page').then((m) => m.ClienteListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./cliente-form.page').then((m) => m.ClienteFormPage),
  },
  {
    path: ':id',
    loadComponent: () => import('./cliente-detalle.page').then((m) => m.ClienteDetallePage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./cliente-form.page').then((m) => m.ClienteFormPage),
  },
];
