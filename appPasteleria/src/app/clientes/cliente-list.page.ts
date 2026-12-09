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
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Cliente } from '../core/models/cliente';
import { ClienteService } from '../core/services/cliente.service';
import { ListadoBase } from '../shared/listado-base';
import { PaginadorComponent } from '../shared/paginador/paginador.component';

@Component({
  selector: 'app-cliente-list',
  templateUrl: 'cliente-list.page.html',
  imports: [
    FormsModule,
    RouterLink,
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
  ],
})
export class ClienteListPage extends ListadoBase<Cliente> {
  private readonly clientes = inject(ClienteService);

  /** Texto del buscador (nombre o teléfono). */
  buscar = '';

  protected listar(pagina: number) {
    return this.clientes.list(pagina, { buscar: this.buscar.trim() });
  }

  confirmarBorrado(cliente: Cliente, evento: Event) {
    this.confirmar(
      evento,
      'Eliminar cliente',
      `¿Eliminar a "${cliente.nombre}"? Esta acción no se puede deshacer.`,
      'Eliminar',
      // Si tiene pedidos, el servidor responde 409 y se muestra su mensaje.
      () => this.ejecutarBorrado(this.clientes.remove(cliente.id), 'Cliente eliminado', 'El cliente ya no existe'),
    );
  }
}
