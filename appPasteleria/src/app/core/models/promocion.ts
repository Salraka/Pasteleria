export interface Promocion {
  id: number;
  titulo: string;
  descripcion: string;
  /** porcentaje de descuento, de 1 a 100 */
  descuento: number;
  imagen: string | null;
  /** YYYY-MM-DD */
  fecha_inicio: string;
  /** YYYY-MM-DD */
  fecha_fin: string;
  activa: boolean;
  /** activa y con hoy dentro del periodo: se puede aplicar a un pedido */
  vigente: boolean;
  created_at: string;
  updated_at: string;
}

export interface PromocionPayload {
  titulo: string;
  descripcion: string;
  descuento: number;
  imagen?: string | null;
  fecha_inicio: string;
  /** igual o posterior a fecha_inicio */
  fecha_fin: string;
  activa: boolean;
}
