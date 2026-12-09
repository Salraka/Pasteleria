import { HttpClient, HttpParams } from '@angular/common/http';
import { inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { ApiResponse, Filtros, Page } from './api.models';

/** Listado paginado y consulta por id. Cada recurso hereda de esta clase y solo declara su nombre. */
export abstract class ReadOnlyApiService<T> {
  protected readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  protected abstract readonly resource: string;

  protected get url(): string {
    return `${this.baseUrl}/${this.resource}`;
  }

  /** GET /recurso?page=N y los filtros que no estén vacíos. */
  list(page = 1, filtros: Filtros = {}): Observable<Page<T>> {
    let params = new HttpParams().set('page', page);
    for (const [clave, valor] of Object.entries(filtros)) {
      if (valor !== null && valor !== undefined && valor !== '') {
        params = params.set(clave, typeof valor === 'boolean' ? Number(valor) : valor);
      }
    }
    return this.http.get<ApiResponse<Page<T>>>(this.url, { params }).pipe(map((r) => r.data));
  }

  get(id: number): Observable<T> {
    return this.http.get<ApiResponse<T>>(`${this.url}/${id}`).pipe(map((r) => r.data));
  }
}
