import { Routes } from '@angular/router';

export const PEDIDOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pedido-list.page').then((m) => m.PedidoListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./pedido-form.page').then((m) => m.PedidoFormPage),
  },
  {
    // Detalle, cambio de estado, confirmación de entrega y cancelación.
    path: ':id',
    loadComponent: () => import('./pedido-detalle.page').then((m) => m.PedidoDetallePage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./pedido-form.page').then((m) => m.PedidoFormPage),
  },
];
