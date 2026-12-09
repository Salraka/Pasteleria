import { FormBuilder, Validators } from '@angular/forms';
import { entero, textoRequerido } from '../core/forms/validators';

/** Estados que el usuario puede elegir. "agotado" lo asigna el servidor cuando no hay existencias. */
export type EstadoEditable = 'disponible' | 'descontinuado';

/**
 * Formulario de productos con las reglas del backend:
 * código obligatorio (máx. 30, único), nombre 3-150, categoría obligatoria,
 * precio de 0.01 a 99,999.99 y existencias enteras de 0 a 9,999.
 */
export function crearFormProducto(fb: FormBuilder) {
  return fb.nonNullable.group({
    codigo: ['', [Validators.required, textoRequerido, Validators.maxLength(30)]],
    nombre: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]],
    descripcion: ['', [Validators.maxLength(1000)]],
    categoria_id: fb.control<number | null>(null, Validators.required),
    precio: fb.control<number | null>(null, [Validators.required, Validators.min(0.01), Validators.max(99999.99)]),
    existencias: fb.control<number | null>(0, [Validators.required, entero, Validators.min(0), Validators.max(9999)]),
    imagen: ['pastel-chocolate.svg'],
    estado: fb.nonNullable.control<EstadoEditable>('disponible', Validators.required),
  });
}
