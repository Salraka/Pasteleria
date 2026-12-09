import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { forkJoin, of } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { todasLasPaginas } from '../core/api/todas-las-paginas';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { Categoria } from '../core/models/categoria';
import { Producto, ProductoPayload } from '../core/models/producto';
import { CategoriaService } from '../core/services/categoria.service';
import { ProductoService } from '../core/services/producto.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { SelectorImagenComponent } from '../shared/selector-imagen/selector-imagen.component';
import { crearFormProducto } from './producto-form';

/** Sirve para /productos/nuevo (sin id) y /productos/:id/editar (con id). */
@Component({
  selector: 'app-producto-form',
  templateUrl: 'producto-form.page.html',
  imports: [
    ReactiveFormsModule,
    FieldErrorComponent,
    SelectorImagenComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonItem,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonSpinner,
  ],
})
export class ProductoFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productos = inject(ProductoService);
  private readonly categoriasService = inject(CategoriaService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);
  readonly categorias = signal<Categoria[]>([]);

  readonly form = crearFormProducto(this.fb);

  ngOnInit() {
    const id = this.id();
    let numero = 0;
    if (id !== undefined) {
      numero = Number(id);
      if (!Number.isInteger(numero) || numero < 1) {
        this.irANoEncontrado();
        return;
      }
    }
    this.cargando.set(true);
    forkJoin({
      categorias: todasLasPaginas((p) => this.categoriasService.list(p, { per_page: 100 })),
      producto: id === undefined ? of(null) : this.productos.get(numero),
    }).subscribe({
      next: ({ categorias, producto }) => {
        this.categorias.set(categorias);
        if (producto) {
          this.llenar(producto);
        }
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  private llenar(p: Producto) {
    this.form.setValue({
      codigo: p.codigo,
      nombre: p.nombre,
      descripcion: p.descripcion ?? '',
      categoria_id: p.categoria_id,
      precio: p.precio,
      existencias: p.existencias,
      imagen: p.imagen ?? '',
      // "agotado" se muestra como disponible: el servidor lo vuelve a calcular con las existencias.
      estado: p.estado === 'descontinuado' ? 'descontinuado' : 'disponible',
    });
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    if (v.categoria_id === null || v.precio === null || v.existencias === null) {
      return;
    }
    const payload: ProductoPayload = {
      codigo: v.codigo.trim(),
      nombre: v.nombre.trim(),
      descripcion: v.descripcion.trim() || null,
      categoria_id: v.categoria_id,
      precio: Number(v.precio),
      existencias: Number(v.existencias),
      imagen: v.imagen || null,
      estado: v.estado,
    };
    const id = this.id();
    const peticion = id === undefined ? this.productos.create(payload) : this.productos.update(Number(id), payload);

    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        await this.avisarExito(id === undefined ? 'Producto registrado' : 'Producto actualizado');
        await this.router.navigateByUrl('/productos');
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
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/productos' }, replaceUrl: true });
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
