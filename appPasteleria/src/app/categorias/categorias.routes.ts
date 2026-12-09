import { Routes } from '@angular/router';

export const CATEGORIAS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./categoria-list.page').then((m) => m.CategoriaListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./categoria-form.page').then((m) => m.CategoriaFormPage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./categoria-form.page').then((m) => m.CategoriaFormPage),
  },
];
