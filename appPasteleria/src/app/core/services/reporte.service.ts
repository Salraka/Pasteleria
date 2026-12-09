import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from '../api/api-config';
import { ApiResponse } from '../api/api.models';
import { ReporteVentas, Resumen } from '../models/reporte';

/** Consultas de solo lectura que no son un CRUD: resumen de inicio e historial de ventas. */
@Injectable({ providedIn: 'root' })
export class ReporteService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  resumen(): Observable<Resumen> {
    return this.http.get<ApiResponse<Resumen>>(`${this.baseUrl}/resumen`).pipe(map((r) => r.data));
  }

  ventas(desde: string, hasta: string): Observable<ReporteVentas> {
    const params = new HttpParams().set('desde', desde).set('hasta', hasta);
    return this.http.get<ApiResponse<ReporteVentas>>(`${this.baseUrl}/venta`, { params }).pipe(map((r) => r.data));
  }
}
