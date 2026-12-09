import { FormBuilder, Validators } from '@angular/forms';
import { telefono, textoRequerido } from '../core/forms/validators';

/**
 * Formulario de clientes con las reglas del backend:
 * nombre 3-150, teléfono de 10 dígitos (único), correo válido opcional (único) y dirección opcional.
 */
export function crearFormCliente(fb: FormBuilder) {
  return fb.nonNullable.group({
    nombre: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]],
    telefono: ['', [Validators.required, telefono]],
    email: ['', [Validators.email, Validators.maxLength(150)]],
    direccion: ['', [Validators.maxLength(255)]],
  });
}
