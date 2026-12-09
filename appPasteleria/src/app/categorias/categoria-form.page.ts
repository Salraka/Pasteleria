import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { textoRequerido } from '../core/forms/validators';
import { CategoriaService } from '../core/services/categoria.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';

/** Sirve para /categorias/nuevo (sin id) y /categorias/:id/editar (con id). */
@Component({
  selector: 'app-categoria-form',
  templateUrl: 'categoria-form.page.html',
  imports: [
    ReactiveFormsModule,
    FieldErrorComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonItem,
    IonInput,
    IonButton,
    IonSpinner,
  ],
})
export class CategoriaFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly categorias = inject(CategoriaService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  // Reglas del backend: nombre 3-80 (único) y descripción opcional de máximo 255.
  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(80)]],
    descripcion: ['', [Validators.maxLength(255)]],
  });

  ngOnInit() {
    const id = this.id();
    if (id === undefined) {
      return;
    }
    const numero = Number(id);
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }
    this.cargando.set(true);
    this.categorias.get(numero).subscribe({
      next: (c) => {
        this.form.setValue({ nombre: c.nombre, descripcion: c.descripcion ?? '' });
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { nombre, descripcion } = this.form.getRawValue();
    const payload = { nombre: nombre.trim(), descripcion: descripcion.trim() || null };
    const id = this.id();
    const peticion = id === undefined ? this.categorias.create(payload) : this.categorias.update(Number(id), payload);

    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        const toast = await this.toasts.create({
          message: id === undefined ? 'Categoría creada' : 'Categoría actualizada',
          color: 'success',
          duration: 2500,
          position: 'bottom',
        });
        await toast.present();
        await this.router.navigateByUrl('/categorias');
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
    });
  }

  private alFallar(e: ApiError) {
    this.cargando.set(false);
    if (e.status === 404) {
      this.irANoEncontrado();
    } else if (e.status === 422 && e.fieldErrors) {
      const sueltos = applyServerErrors(this.form, e.fieldErrors);
      this.errorGeneral.set(sueltos.length > 0 ? sueltos.join(' ') : null);
    } else {
      this.errorGeneral.set(e.message);
    }
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/categorias' }, replaceUrl: true });
  }
}
