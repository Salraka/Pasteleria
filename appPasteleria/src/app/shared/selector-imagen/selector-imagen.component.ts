import { Component, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';
import { IMAGENES_POSTRES, ImagenPipe } from '../imagenes';

/** Rejilla de ilustraciones: al tocar una, se guarda su nombre de archivo en el control. */
@Component({
  selector: 'app-selector-imagen',
  imports: [ImagenPipe],
  template: `
    <span class="etiqueta-campo">Imagen</span>
    <div class="selector-imagen" role="radiogroup" aria-label="Imagen">
      @for (img of imagenes; track img.archivo) {
        <button
          type="button"
          role="radio"
          [attr.aria-checked]="valor() === img.archivo"
          [attr.aria-label]="img.nombre"
          [class.activo]="valor() === img.archivo"
          (click)="elegir(img.archivo)"
        >
          <img [src]="img.archivo | imagen" [alt]="img.nombre" />
        </button>
      }
    </div>
  `,
})
export class SelectorImagenComponent {
  readonly control = input.required<FormControl<string>>();
  readonly imagenes = IMAGENES_POSTRES;

  readonly valor = toSignal(
    toObservable(this.control).pipe(switchMap((c) => c.valueChanges.pipe(startWith(c.value)))),
  );

  elegir(archivo: string) {
    this.control().setValue(archivo);
    this.control().markAsDirty();
  }
}
