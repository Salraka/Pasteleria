import { Pipe, PipeTransform } from '@angular/core';

/** Textos en español para los valores que guarda la API. */
const TEXTOS: Record<string, string> = {
  // Estados de pedido
  pendiente: 'Pendiente',
  en_preparacion: 'En preparación',
  listo: 'Listo para entregar',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
  // Estados de producto
  disponible: 'Disponible',
  agotado: 'Agotado',
  descontinuado: 'Descontinuado',
  // Métodos de pago
  efectivo: 'Efectivo',
  tarjeta: 'Tarjeta',
  transferencia: 'Transferencia',
};

/** Uso: {{ pedido.estado | textoEstado }} → "En preparación". */
@Pipe({ name: 'textoEstado' })
export class TextoEstadoPipe implements PipeTransform {
  transform(valor: string | null | undefined): string {
    return valor ? (TEXTOS[valor] ?? valor) : '';
  }
}
