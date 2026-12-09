import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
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
import { Cliente } from '../core/models/cliente';
import { Pedido, PedidoPayload } from '../core/models/pedido';
import { Producto } from '../core/models/producto';
import { Promocion } from '../core/models/promocion';
import { ClienteService } from '../core/services/cliente.service';
import { PedidoService } from '../core/services/pedido.service';
import { ProductoService } from '../core/services/producto.service';
import { PromocionService } from '../core/services/promocion.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { crearFormPedido, crearLinea } from './pedido-form';

/** Sirve para /pedidos/nuevo (sin id) y /pedidos/:id/editar (con id, solo pedidos pendientes). */
@Component({
  selector: 'app-pedido-form',
  templateUrl: 'pedido-form.page.html',
  imports: [
    ReactiveFormsModule,
    CurrencyPipe,
    FieldErrorComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonItem,
    IonIcon,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonButton,
    IonSpinner,
  ],
})
export class PedidoFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly pedidos = inject(PedidoService);
  private readonly clientesService = inject(ClienteService);
  private readonly productosService = inject(ProductoService);
  private readonly promocionesService = inject(PromocionService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input<string>();
  /** Query param ?cliente=N (al crear un pedido desde el detalle de un cliente). */
  readonly cliente = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  readonly clientes = signal<Cliente[]>([]);
  readonly productos = signal<Producto[]>([]);
  readonly promociones = signal<Promocion[]>([]);
  /** En edición: piezas que este pedido ya tiene apartadas, por producto. Cuentan como disponibles. */
  private readonly apartadas = signal<Record<number, number>>({});

  readonly form = crearFormPedido(this.fb);
  readonly lineas = this.form.controls.productos;

  /** Valor del formulario como señal, para recalcular los importes en vivo. */
  private readonly valor = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  /** Productos que se pueden elegir: los que se pueden vender y los que ya estaban en el pedido. */
  readonly opcionesProducto = computed(() =>
    this.productos().filter((p) => (p.estado === 'disponible' && p.existencias > 0) || this.apartadas()[p.id] !== undefined),
  );

  /** Vista previa de los importes. El total definitivo lo calcula el servidor con sus precios. */
  readonly importes = computed(() => {
    const v = this.valor();
    let subtotal = 0;
    for (const linea of v.productos ?? []) {
      const producto = this.productos().find((p) => p.id === linea?.producto_id);
      subtotal += producto ? producto.precio * Number(linea?.cantidad ?? 0) : 0;
    }
    const promo = this.promociones().find((p) => p.id === v.promocion_id);
    const porcentaje = promo?.descuento ?? 0;
    const descuento = Math.round(subtotal * porcentaje) / 100;
    return { subtotal, porcentaje, descuento, total: subtotal - descuento };
  });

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
      clientes: todasLasPaginas((p) => this.clientesService.list(p, { per_page: 100 })),
      productos: todasLasPaginas((p) => this.productosService.list(p, { per_page: 100 })),
      promociones: todasLasPaginas((p) => this.promocionesService.list(p, { vigentes: true, per_page: 100 })),
      pedido: id === undefined ? of(null) : this.pedidos.get(numero),
    }).subscribe({
      next: ({ clientes, productos, promociones, pedido }) => {
        this.clientes.set(clientes);
        this.productos.set(productos);
        this.promociones.set(promociones);
        if (pedido) {
          this.llenar(pedido);
        } else if (this.cliente()) {
          this.form.controls.cliente_id.setValue(Number(this.cliente()));
        }
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  private llenar(pedido: Pedido) {
    if (pedido.estado !== 'pendiente') {
      this.errorGeneral.set('Solo se pueden modificar pedidos pendientes.');
    }
    const apartadas: Record<number, number> = {};
    this.lineas.clear();
    for (const d of pedido.detalles ?? []) {
      apartadas[d.producto_id] = d.cantidad;
      this.lineas.push(crearLinea(this.fb, d.producto_id, d.cantidad));
    }
    this.apartadas.set(apartadas);
    this.form.patchValue({
      cliente_id: pedido.cliente_id,
      // Si la promoción ya no está vigente no aparece en la lista y el pedido se guarda sin ella.
      promocion_id: this.promociones().some((p) => p.id === pedido.promocion_id) ? pedido.promocion_id : null,
      fecha_entrega: pedido.fecha_entrega,
      metodo_pago: pedido.metodo_pago,
      observaciones: pedido.observaciones ?? '',
    });
  }

  agregarLinea() {
    this.lineas.push(crearLinea(this.fb));
  }

  quitarLinea(indice: number) {
    if (this.lineas.length > 1) {
      this.lineas.removeAt(indice);
    }
  }

  productoDe(productoId: number | null | undefined): Producto | undefined {
    return this.productos().find((p) => p.id === productoId);
  }

  /** Piezas que se pueden pedir de un producto (en edición se suman las que el pedido ya tenía). */
  disponibles(productoId: number | null | undefined): number {
    const producto = this.productoDe(productoId);
    if (!producto) return 0;
    return producto.existencias + (this.apartadas()[producto.id] ?? 0);
  }

  /** Revisión previa de existencias; el servidor la vuelve a hacer con bloqueo de registros. */
  private revisarExistencias(): boolean {
    let correcto = true;
    const usados = new Set<number>();
    this.lineas.controls.forEach((linea) => {
      const { producto_id, cantidad } = linea.getRawValue();
      if (producto_id === null) return;
      if (usados.has(producto_id)) {
        linea.controls.producto_id.setErrors({ server: 'Este producto ya está en otra línea; cambia la cantidad allá.' });
        linea.controls.producto_id.markAsTouched();
        correcto = false;
      }
      usados.add(producto_id);
      const maximo = this.disponibles(producto_id);
      if (Number(cantidad) > maximo) {
        linea.controls.cantidad.setErrors({ server: `Solo hay ${maximo} disponibles.` });
        linea.controls.cantidad.markAsTouched();
        correcto = false;
      }
    });
    return correcto;
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid || !this.revisarExistencias()) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    if (v.cliente_id === null) {
      return;
    }
    const payload: PedidoPayload = {
      cliente_id: v.cliente_id,
      promocion_id: v.promocion_id,
      fecha_entrega: v.fecha_entrega,
      metodo_pago: v.metodo_pago,
      observaciones: v.observaciones.trim() || null,
      productos: v.productos.map((l) => ({ producto_id: Number(l.producto_id), cantidad: Number(l.cantidad) })),
    };
    const id = this.id();
    const peticion = id === undefined ? this.pedidos.create(payload) : this.pedidos.update(Number(id), payload);

    this.guardando.set(true);
    peticion.subscribe({
      next: async (pedido) => {
        this.guardando.set(false);
        await this.avisarExito(id === undefined ? `Pedido ${pedido.folio} registrado` : `Pedido ${pedido.folio} actualizado`);
        await this.router.navigate(['/pedidos', pedido.id], { replaceUrl: true });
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
      // 409 (ya no está pendiente) y 422 sin campos (sin existencias suficientes): mensaje del servidor.
      this.errorGeneral.set(e.message);
    }
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/pedidos' }, replaceUrl: true });
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
