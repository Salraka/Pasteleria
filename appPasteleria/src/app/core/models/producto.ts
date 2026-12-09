import type { Categoria } from './categoria';

/** "agotado" lo asigna el servidor cuando las existencias llegan a cero. */
export type EstadoProducto = 'disponible' | 'agotado' | 'descontinuado';

export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  categoria_id: number;
  categoria?: Categoria;
  /** pesos mexicanos */
  precio: number;
  existencias: number;
  /** nombre de un archivo de assets/images/postres o una URL */
  imagen: string | null;
  estado: EstadoProducto;
  created_at: string;
  updated_at: string;
}

export interface ProductoPayload {
  /** máximo 30 caracteres, único */
  codigo: string;
  /** 3-150 caracteres */
  nombre: string;
  descripcion?: string | null;
  categoria_id: number;
  /** de 0.01 a 99,999.99 */
  precio: number;
  /** entero de 0 a 9,999 */
  existencias: number;
  imagen?: string | null;
  /** "agotado" no se envía */
  estado?: Exclude<EstadoProducto, 'agotado'>;
}
