import type { Pedido } from './pedido';

export interface Cliente {
  id: number;
  nombre: string;
  telefono: string;
  email: string | null;
  direccion: string | null;
  /** YYYY-MM-DD */
  fecha_registro: string;
  pedidos_count?: number;
  /** Historial: solo viene en el detalle (GET /cliente/{id}). */
  pedidos?: Pedido[];
  created_at: string;
  updated_at: string;
}

export interface ClientePayload {
  /** 3-150 caracteres */
  nombre: string;
  /** 10 dígitos, único */
  telefono: string;
  /** correo válido, único (opcional) */
  email?: string | null;
  /** máximo 255 caracteres (opcional) */
  direccion?: string | null;
}
