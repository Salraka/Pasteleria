import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MetodoPago } from '../core/models/pedido';
import { entero, fechaDesdeHoy, fechaIso, hoyIso } from '../core/forms/validators';

/** Una línea del pedido: qué producto y cuántas piezas. */
export type LineaForm = FormGroup<{
  producto_id: FormControl<number | null>;
  cantidad: FormControl<number | null>;
}>;

export function crearLinea(fb: FormBuilder, productoId: number | null = null, cantidad = 1): LineaForm {
  return fb.group({
    producto_id: fb.control<number | null>(productoId, Validators.required),
    cantidad: fb.control<number | null>(cantidad, [Validators.required, entero, Validators.min(1), Validators.max(500)]),
  });
}

/**
 * Formulario de pedidos con las reglas del backend:
 * cliente obligatorio, promoción opcional, fecha de entrega de hoy en adelante,
 * método de pago, observaciones de máximo 255 y al menos un producto con cantidad mayor a cero.
 * Los precios no se capturan: los pone el servidor.
 */
export function crearFormPedido(fb: FormBuilder) {
  return fb.group({
    cliente_id: fb.control<number | null>(null, Validators.required),
    promocion_id: fb.control<number | null>(null),
    fecha_entrega: fb.nonNullable.control(hoyIso(1), [Validators.required, fechaIso, fechaDesdeHoy]),
    metodo_pago: fb.nonNullable.control<MetodoPago>('efectivo', Validators.required),
    observaciones: fb.nonNullable.control('', Validators.maxLength(255)),
    productos: fb.array<LineaForm>([crearLinea(fb)], Validators.required),
  });
}
