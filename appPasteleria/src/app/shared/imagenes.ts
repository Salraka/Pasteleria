import { Directive, ElementRef, HostListener, Pipe, PipeTransform, inject } from '@angular/core';

/** Ilustraciones incluidas en la aplicación (src/assets/images/postres). */
export const IMAGENES_POSTRES: { archivo: string; nombre: string }[] = [
  { archivo: 'pastel-chocolate.svg', nombre: 'Pastel de chocolate' },
  { archivo: 'tres-leches.svg', nombre: 'Tres leches' },
  { archivo: 'personalizado.svg', nombre: 'Pastel personalizado' },
  { archivo: 'cheesecake.svg', nombre: 'Cheesecake' },
  { archivo: 'cupcake.svg', nombre: 'Cupcake' },
  { archivo: 'galletas.svg', nombre: 'Galletas' },
  { archivo: 'brownie.svg', nombre: 'Brownie' },
  { archivo: 'postre.svg', nombre: 'Postre individual' },
];

export const IMAGEN_PREDETERMINADA = 'assets/images/postres/cupcake.svg';

/**
 * La API guarda el nombre del archivo (por ejemplo "cupcake.svg") o una URL completa.
 * Uso: <img [src]="producto.imagen | imagen" />
 */
@Pipe({ name: 'imagen' })
export class ImagenPipe implements PipeTransform {
  transform(valor: string | null | undefined): string {
    if (!valor) return IMAGEN_PREDETERMINADA;
    if (/^https?:\/\//i.test(valor)) return valor;
    return `assets/images/postres/${valor}`;
  }
}

/** Si la imagen no carga (URL rota), muestra la ilustración predeterminada. Uso: <img appRespaldo ...> */
@Directive({ selector: 'img[appRespaldo]' })
export class ImagenRespaldoDirective {
  private readonly elemento = inject<ElementRef<HTMLImageElement>>(ElementRef);

  @HostListener('error')
  alFallar() {
    const img = this.elemento.nativeElement;
    if (!img.src.endsWith(IMAGEN_PREDETERMINADA)) {
      img.src = IMAGEN_PREDETERMINADA;
    }
  }
}
