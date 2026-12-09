export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string | null;
  /** Solo en el listado y en el detalle. */
  productos_count?: number;
  created_at: string;
  updated_at: string;
}

export interface CategoriaPayload {
  /** 3-80 caracteres, único */
  nombre: string;
  /** máximo 255 caracteres */
  descripcion?: string | null;
}
