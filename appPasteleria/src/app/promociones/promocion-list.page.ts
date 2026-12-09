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
  IonMenuButton,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Promocion } from '../core/models/promocion';
import { PromocionService } from '../core/services/promocion.service';
import { ImagenPipe, ImagenRespaldoDirective } from '../shared/imagenes';
import { ListadoBase } from '../shared/listado-base';
import { PaginadorComponent } from '../shared/paginador/paginador.component';

@Component({
  selector: 'app-promocion-list',
  templateUrl: 'promocion-list.page.html',
  imports: [
    FormsModule,
    RouterLink,
    ImagenPipe,
    ImagenRespaldoDirective,
    PaginadorComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonMenuButton,
    IonFab,
    IonFabButton,
    IonSpinner,
    IonSegment,
    IonSegmentButton,
  ],
})
export class PromocionListPage extends ListadoBase<Promocion> {
  private readonly promociones = inject(PromocionService);

  /** Filtro del segmento: todas o solo las vigentes hoy. */
  vista: 'todas' | 'vigentes' = 'todas';

  protected listar(pagina: number) {
    return this.promociones.list(pagina, { vigentes: this.vista === 'vigentes', per_page: 12 });
  }

  confirmarBorrado(promocion: Promocion, evento: Event) {
    this.confirmar(
      evento,
      'Eliminar promoción',
      `¿Eliminar "${promocion.titulo}"? Los pedidos que ya la usaron conservan su descuento.`,
      'Eliminar',
      () =>
        this.ejecutarBorrado(this.promociones.remove(promocion.id), 'Promoción eliminada', 'La promoción ya no existe'),
    );
  }
}
