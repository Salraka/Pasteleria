import { Component, inject } from '@angular/core';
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
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Categoria } from '../core/models/categoria';
import { CategoriaService } from '../core/services/categoria.service';
import { ListadoBase } from '../shared/listado-base';
import { PaginadorComponent } from '../shared/paginador/paginador.component';

@Component({
  selector: 'app-categoria-list',
  templateUrl: 'categoria-list.page.html',
  imports: [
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
  ],
})
export class CategoriaListPage extends ListadoBase<Categoria> {
  private readonly categorias = inject(CategoriaService);

  protected listar(pagina: number) {
    return this.categorias.list(pagina);
  }

  confirmarBorrado(categoria: Categoria, evento: Event) {
    this.confirmar(
      evento,
      'Eliminar categoría',
      `¿Eliminar "${categoria.nombre}"?`,
      'Eliminar',
      () => this.ejecutarBorrado(this.categorias.remove(categoria.id), 'Categoría eliminada', 'La categoría ya no existe'),
    );
  }
}
