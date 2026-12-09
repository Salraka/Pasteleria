import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { Cliente } from '../core/models/cliente';
import { ClienteService } from '../core/services/cliente.service';
import { TextoEstadoPipe } from '../shared/texto-estado.pipe';

/** /clientes/:id: datos del cliente e historial de pedidos. */
@Component({
  selector: 'app-cliente-detalle',
  templateUrl: 'cliente-detalle.page.html',
  imports: [
    RouterLink,
    CurrencyPipe,
    TextoEstadoPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonContent,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonSpinner,
  ],
})
export class ClienteDetallePage {
  private readonly clientes = inject(ClienteService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();
  readonly cliente = signal<Cliente | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  /** Suma de los pedidos entregados del cliente. */
  readonly totalComprado = computed(() =>
    (this.cliente()?.pedidos ?? []).filter((p) => p.estado === 'entregado').reduce((suma, p) => suma + p.total, 0),
  );

  // Se recarga al volver de editar o de registrar un pedido.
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
    this.clientes.get(numero).subscribe({
      next: (cliente) => {
        this.cliente.set(cliente);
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

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/clientes' }, replaceUrl: true });
  }
}
