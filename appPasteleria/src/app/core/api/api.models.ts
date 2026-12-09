/** Sobre de todas las respuestas de la API: { message, statusCode, error, data }. */
export interface ApiResponse<T> {
  message: string;
  statusCode: number;
  error: boolean;
  data: T;
}

export interface Pagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface Page<T> {
  items: T[];
  pagination: Pagination;
}

/** Filtros opcionales de un listado, por ejemplo { buscar: 'pastel', categoria_id: 2 }. */
export type Filtros = Record<string, string | number | boolean | null | undefined>;

/** Campo → mensajes, en `data` de una respuesta 422. */
export type ValidationErrors = Record<string, string[]>;
