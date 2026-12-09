import type { Cliente } from './cliente';
import type { Producto } from './producto';
import type { Promocion } from './promocion';

export type EstadoPedido = 'pendiente' | 'en_preparacion' | 'listo' | 'entregado' | 'cancelado';
export type MetodoPago = 'efectivo' | 'tarjeta' | 'transferencia';

export interface DetallePedido {
  id: number;
  pedido_id: number;
  producto_id: number;
  producto?: Producto;
  cantidad: number;
  /** precio del producto al momento del pedido */
  precio_unitario: number;
  subtotal: number;
}

export interface Pedido {
  id: number;
  /** número de pedido, por ejemplo PED-0007 */
  folio: string;
  cliente_id: number;
  cliente?: Cliente;
  promocion_id: number | null;
  promocion?: Promocion | null;
  /** YYYY-MM-DD */
  fecha_registro: string;
  /** YYYY-MM-DD, fecha programada de entrega */
  fecha_entrega: string;
  metodo_pago: MetodoPago;
  observaciones: string | null;
  estado: EstadoPedido;
  subtotal: number;
  descuento_porcentaje: number;
  descuento: number;
  total: number;
  detalles?: DetallePedido[];
  entregado_at: string | null;
  cancelado_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface LineaPedidoPayload {
  producto_id: number;
  /** entero mayor que cero */
  cantidad: number;
}

/** Alta y edición (solo pendientes). Los precios y el total los calcula el servidor. */
export interface PedidoPayload {
  cliente_id: number;
  promocion_id: number | null;
  /** YYYY-MM-DD, hoy o después */
  fecha_entrega: string;
  metodo_pago: MetodoPago;
  observaciones?: string | null;
  /** al menos un producto */
  productos: LineaPedidoPayload[];
}
