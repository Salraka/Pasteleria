import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { Observable } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { EstadoPedido, Pedido } from '../core/models/pedido';
import { PedidoService } from '../core/services/pedido.service';
import { ImagenPipe, ImagenRespaldoDirective } from '../shared/imagenes';
import { TextoEstadoPipe } from '../shared/texto-estado.pipe';

type EstadoIntermedio = Extract<EstadoPedido, 'pendiente' | 'en_preparacion' | 'listo'>;

/**
 * /pedidos/:id. Adapta la pantalla de devolución del manual: aquí se avanza el estado,
 * se confirma la entrega o se cancela el pedido (lo que regresa las piezas al inventario).
 */
@Component({
  selector: 'app-pedido-detalle',
  templateUrl: 'pedido-detalle.page.html',
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    ImagenPipe,
    ImagenRespaldoDirective,
    TextoEstadoPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonContent,
    IonIcon,
    IonSpinner,
  ],
})
export class PedidoDetallePage {
  private readonly pedidos = inject(PedidoService);
  private readonly router = inject(Router);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);

  readonly id = input.required<string>();
  readonly pedido = signal<Pedido | null>(null);
  readonly cargando = signal(false);
  readonly procesando = signal(false);
  readonly error = signal<string | null>(null);

  readonly pasos: { valor: EstadoIntermedio; texto: string }[] = [
    { valor: 'pendiente', texto: 'Pendiente' },
    { valor: 'en_preparacion', texto: 'En preparación' },
    { valor: 'listo', texto: 'Listo' },
  ];

  /** Entregado y cancelado son estados finales: ya no se modifica nada. */
  readonly abierto = computed(() => {
    const estado = this.pedido()?.estado;
    return estado === 'pendiente' || estado === 'en_preparacion' || estado === 'listo';
  });

  ionViewWillEnter() {
    this.cargar();
  }

  cargar() {
    const numero = Number(this.id());
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }
    this.cargando.set(true);
    this.error.set(null);
    this.pedidos.get(numero).subscribe({
      next: (pedido) => {
        this.pedido.set(pedido);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.cargando.set(false);
        if (e.status === 404) {
          this.irANoEncontrado();
        } else {
          this.error.set(e.message);
        }
      },
    });
  }

  cambiarEstado(estado: EstadoIntermedio) {
    const p = this.pedido();
    if (!p || p.estado === estado) return;
    this.ejecutar(this.pedidos.cambiarEstado(p.id, estado), 'Estado actualizado');
  }

  async confirmarEntrega() {
    const p = this.pedido();
    if (!p) return;
    const alerta = await this.alertas.create({
      header: 'Confirmar entrega',
      message: `¿El cliente recibió el pedido ${p.folio}? Después de entregarlo ya no se puede modificar.`,
      inputs: [{ name: 'nota', type: 'text', placeholder: 'Nota de entrega (opcional)', attributes: { maxlength: 150 } }],
      buttons: [
        { text: 'Todavía no', role: 'cancel' },
        {
          text: 'Sí, entregado',
          handler: (datos: { nota: string }) => this.ejecutar(this.pedidos.entregar(p.id, datos.nota?.trim()), 'Entrega registrada'),
        },
      ],
    });
    await alerta.present();
  }

  async confirmarCancelacion() {
    const p = this.pedido();
    if (!p) return;
    const alerta = await this.alertas.create({
      header: 'Cancelar pedido',
      message: `Las piezas del pedido ${p.folio} regresarán al inventario. Esta acción no se puede deshacer.`,
      inputs: [{ name: 'motivo', type: 'text', placeholder: 'Motivo (opcional)', attributes: { maxlength: 150 } }],
      buttons: [
        { text: 'No cancelar', role: 'cancel' },
        {
          text: 'Cancelar pedido',
          role: 'destructive',
          handler: (datos: { motivo: string }) =>
            this.ejecutar(this.pedidos.cancelar(p.id, datos.motivo?.trim()), 'Pedido cancelado; las existencias se restauraron'),
        },
      ],
    });
    await alerta.present();
  }

  async confirmarBorrado() {
    const p = this.pedido();
    if (!p) return;
    const alerta = await this.alertas.create({
      header: 'Eliminar pedido',
      message: `¿Eliminar el pedido ${p.folio}? Si no estaba cancelado, sus piezas regresan al inventario.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.procesando.set(true);
            this.pedidos.remove(p.id).subscribe({
              next: async () => {
                this.procesando.set(false);
                await this.mostrarToast('Pedido eliminado', 'success');
                await this.router.navigateByUrl('/pedidos');
              },
              error: (e: ApiError) => {
                this.procesando.set(false);
                this.mostrarToast(e.message, 'danger');
              },
            });
          },
        },
      ],
    });
    await alerta.present();
  }

  /** Ejecuta una acción del pedido y muestra el pedido actualizado que devuelve el servidor. */
  private ejecutar(peticion: Observable<Pedido>, exito: string) {
    this.procesando.set(true);
    peticion.subscribe({
      next: (pedido) => {
        this.pedido.set(pedido);
        this.procesando.set(false);
        this.mostrarToast(exito, 'success');
      },
      error: (e: ApiError) => {
        this.procesando.set(false);
        // 409: el pedido ya fue entregado o cancelado (por ejemplo, desde otro dispositivo).
        this.mostrarToast(e.message, 'danger');
        this.cargar();
      },
    });
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/pedidos' }, replaceUrl: true });
  }

  private async mostrarToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toasts.create({ message, color, duration: 3000, position: color === 'danger' ? 'top' : 'bottom' });
    await toast.present();
  }
}
