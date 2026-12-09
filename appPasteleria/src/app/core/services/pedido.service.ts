import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiResponse } from '../api/api.models';
import { WritableApiService } from '../api/writable-api.service';
import { EstadoPedido, Pedido, PedidoPayload } from '../models/pedido';

@Injectable({ providedIn: 'root' })
export class PedidoService extends WritableApiService<Pedido, PedidoPayload, PedidoPayload> {
  protected readonly resource = 'pedido';

  /** PATCH /pedido/{id}/estado: pendiente, en preparación o listo para entregar. */
  cambiarEstado(id: number, estado: Extract<EstadoPedido, 'pendiente' | 'en_preparacion' | 'listo'>): Observable<Pedido> {
    return this.http.patch<ApiResponse<Pedido>>(`${this.url}/${id}/estado`, { estado }).pipe(map((r) => r.data));
  }

  /** POST /pedido/{id}/entrega: confirma la entrega (equivale a la devolución del manual). */
  entregar(id: number, motivo?: string): Observable<Pedido> {
    return this.http
      .post<ApiResponse<Pedido>>(`${this.url}/${id}/entrega`, motivo ? { motivo } : {})
      .pipe(map((r) => r.data));
  }

  /** POST /pedido/{id}/cancelacion: cancela y regresa las piezas al inventario. */
  cancelar(id: number, motivo?: string): Observable<Pedido> {
    return this.http
      .post<ApiResponse<Pedido>>(`${this.url}/${id}/cancelacion`, motivo ? { motivo } : {})
      .pipe(map((r) => r.data));
  }
}
