import { Injectable } from '@angular/core';
import { WritableApiService } from '../api/writable-api.service';
import { Producto, ProductoPayload } from '../models/producto';

@Injectable({ providedIn: 'root' })
export class ProductoService extends WritableApiService<Producto, ProductoPayload> {
  protected readonly resource = 'producto';
}
