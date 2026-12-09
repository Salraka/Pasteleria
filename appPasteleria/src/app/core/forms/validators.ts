import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** Falla con `required` si el texto está vacío o solo tiene espacios. */
export function textoRequerido(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  return typeof valor === 'string' && valor.trim() === '' ? { required: true } : null;
}

/** Acepta solo fechas reales con formato YYYY-MM-DD (igual que `date_format:Y-m-d` del backend). */
export function fechaIso(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  if (!valor) {
    return null; // lo cubre Validators.required
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  if (!m) {
    return { fechaIso: true };
  }
  const [anio, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const fecha = new Date(anio, mes - 1, dia);
  const esReal = fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
  return esReal ? null : { fechaIso: true };
}

/**
 * La fecha del control no puede ser anterior a la de otro control del mismo grupo
 * (igual que `after_or_equal` del backend: la misma fecha es válida).
 */
export function fechaNoAnterior(otroControl: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const mia = control.value;
    const otra = control.parent?.get(otroControl)?.value;
    if (!FORMATO_FECHA.test(mia ?? '') || !FORMATO_FECHA.test(otra ?? '')) {
      return null; // los formatos inválidos los reporta fechaIso
    }
    // YYYY-MM-DD se ordena igual como texto que como fecha.
    return mia < otra ? { fechaAnterior: true } : null;
  };
}

/** La fecha no puede ser anterior a hoy (fecha de entrega de un pedido). */
export function fechaDesdeHoy(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  if (!FORMATO_FECHA.test(valor ?? '')) {
    return null;
  }
  return valor < hoyIso() ? { fechaPasada: true } : null;
}

/** Teléfono de 10 dígitos, sin espacios ni guiones (igual que la regla del backend). */
export function telefono(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  if (!valor) {
    return null;
  }
  return /^\d{10}$/.test(valor) ? null : { telefono: true };
}

/** Solo números enteros (cantidades y existencias). */
export function entero(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  if (valor === null || valor === undefined || valor === '') {
    return null;
  }
  return Number.isInteger(Number(valor)) ? null : { entero: true };
}

/** Fecha de hoy en hora local, como YYYY-MM-DD. Con `dias` se suma ese número de días. */
export function hoyIso(dias = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}
