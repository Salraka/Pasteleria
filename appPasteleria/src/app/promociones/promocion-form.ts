import { FormBuilder, Validators } from '@angular/forms';
import { fechaIso, fechaNoAnterior, hoyIso, textoRequerido } from '../core/forms/validators';

/**
 * Formulario de promociones con las reglas del backend:
 * título 3-150, descripción 3-1000, descuento de 1 a 100 %, fechas AAAA-MM-DD
 * (la final no puede ser anterior a la inicial) y estado activa/inactiva.
 */
export function crearFormPromocion(fb: FormBuilder) {
  const form = fb.nonNullable.group({
    titulo: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]],
    descripcion: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(1000)]],
    descuento: fb.control<number | null>(10, [Validators.required, Validators.min(1), Validators.max(100)]),
    imagen: ['cupcake.svg'],
    fecha_inicio: [hoyIso(), [Validators.required, fechaIso]],
    fecha_fin: [hoyIso(30), [Validators.required, fechaIso, fechaNoAnterior('fecha_inicio')]],
    activa: [true],
  });
  // Al cambiar el inicio se vuelve a comprobar que el fin no sea anterior.
  form.controls.fecha_inicio.valueChanges.subscribe(() => form.controls.fecha_fin.updateValueAndValidity());
  return form;
}
