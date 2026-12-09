export interface OpcionMenu {
  titulo: string;
  descripcion: string;
  url: string;
  icono: string;
}

/** Secciones de la aplicación: las usan el menú lateral y los accesos rápidos de inicio. */
export const OPCIONES_MENU: OpcionMenu[] = [
  { titulo: 'Inicio', descripcion: 'Resumen de la pastelería', url: '/home', icono: 'home-outline' },
  { titulo: 'Pedidos', descripcion: 'Registro, preparación y entregas', url: '/pedidos', icono: 'bag-handle-outline' },
  { titulo: 'Productos', descripcion: 'Catálogo y existencias', url: '/productos', icono: 'cafe-outline' },
  { titulo: 'Promociones', descripcion: 'Descuentos y novedades', url: '/promociones', icono: 'pricetags-outline' },
  { titulo: 'Clientes', descripcion: 'Datos e historial de pedidos', url: '/clientes', icono: 'people-outline' },
  { titulo: 'Categorías', descripcion: 'Tipos de producto', url: '/categorias', icono: 'grid-outline' },
  { titulo: 'Ventas', descripcion: 'Historial y productos más vendidos', url: '/ventas', icono: 'bar-chart-outline' },
];
