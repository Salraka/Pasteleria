import type { Pedido } from './pedido';
import type { Producto } from './producto';
import type { Promocion } from './promocion';

/** GET /resumen: datos de la pantalla de inicio. */
export interface Resumen {
  totales: {
    productos: number;
    clientes: number;
    pedidos_pendientes: number;
    pedidos_entregados: number;
    ventas_mes: number;
  };
  destacados: Producto[];
  promociones: Promocion[];
  proximas_entregas: Pedido[];
}

export interface ProductoVendido {
  producto_id: number;
  codigo: string;
  nombre: string;
  imagen: string | null;
  cantidad: number;
  importe: number;
}

/** GET /venta?desde=&hasta=: historial de ventas. */
export interface ReporteVentas {
  desde: string;
  hasta: string;
  resumen: {
    pedidos_entregados: number;
    pedidos_cancelados: number;
    total_ventas: number;
    total_descuentos: number;
    productos_vendidos: number;
    ticket_promedio: number;
  };
  por_fecha: { fecha: string; pedidos: number; total: number }[];
  mas_vendidos: ProductoVendido[];
  entregados: Pedido[];
  cancelados: Pedido[];
}
