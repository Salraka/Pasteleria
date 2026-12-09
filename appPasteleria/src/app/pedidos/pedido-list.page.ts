import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Pedido } from '../core/models/pedido';
import { PedidoService } from '../core/services/pedido.service';
import { ListadoBase } from '../shared/listado-base';
import { PaginadorComponent } from '../shared/paginador/paginador.component';
import { TextoEstadoPipe } from '../shared/texto-estado.pipe';

@Component({
  selector: 'app-pedido-list',
  templateUrl: 'pedido-list.page.html',
  imports: [
    FormsModule,
    RouterLink,
    CurrencyPipe,
    TextoEstadoPipe,
    PaginadorComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonList,
    IonMenuButton,
    IonItem,
    IonLabel,
    IonFab,
    IonFabButton,
    IonSpinner,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
  ],
})
export class PedidoListPage extends ListadoBase<Pedido> {
  private readonly pedidos = inject(PedidoService);

  /** "abiertos" = pendiente, en preparación y listo para entregar. */
  vista: 'abiertos' | 'entregado' | 'cancelado' | 'todos' = 'abiertos';
  buscar = '';

  protected listar(pagina: number) {
    return this.pedidos.list(pagina, {
      estado: this.vista === 'todos' ? null : this.vista,
      buscar: this.buscar.trim(),
    });
  }

  /** Número total de piezas del pedido. */
  piezas(pedido: Pedido): number {
    return (pedido.detalles ?? []).reduce((suma, d) => suma + d.cantidad, 0);
  }
}
