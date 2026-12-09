import { Injectable } from '@angular/core';
import { WritableApiService } from '../api/writable-api.service';
import { Categoria, CategoriaPayload } from '../models/categoria';

@Injectable({ providedIn: 'root' })
export class CategoriaService extends WritableApiService<Categoria, CategoriaPayload> {
  protected readonly resource = 'categoria';
}
