import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonSearchbar,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { todasLasPaginas } from '../core/api/todas-las-paginas';
import { Categoria } from '../core/models/categoria';
import { EstadoProducto, Producto } from '../core/models/producto';
import { CategoriaService } from '../core/services/categoria.service';
import { ProductoService } from '../core/services/producto.service';
import { ImagenPipe, ImagenRespaldoDirective } from '../shared/imagenes';
import { ListadoBase } from '../shared/listado-base';
import { PaginadorComponent } from '../shared/paginador/paginador.component';
import { TextoEstadoPipe } from '../shared/texto-estado.pipe';

@Component({
  selector: 'app-producto-list',
  templateUrl: 'producto-list.page.html',
  imports: [
    FormsModule,
    RouterLink,
    CurrencyPipe,
    ImagenPipe,
    ImagenRespaldoDirective,
    TextoEstadoPipe,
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
    IonSearchbar,
  ],
})
export class ProductoListPage extends ListadoBase<Producto> {
  private readonly productos = inject(ProductoService);
  private readonly categoriasService = inject(CategoriaService);
  private readonly router = inject(Router);

  readonly categorias = signal<Categoria[]>([]);
  readonly estados: EstadoProducto[] = ['disponible', 'agotado', 'descontinuado'];

  buscar = '';
  categoriaId: number | null = null;
  estado: EstadoProducto | null = null;

  constructor() {
    super();
    // Las categorías llenan la fila de filtros.
    todasLasPaginas((p) => this.categoriasService.list(p, { per_page: 100 })).subscribe({
      next: (lista) => this.categorias.set(lista),
      error: () => this.categorias.set([]),
    });
  }

  protected listar(pagina: number) {
    return this.productos.list(pagina, {
      buscar: this.buscar.trim(),
      categoria_id: this.categoriaId,
      estado: this.estado,
      per_page: 12,
    });
  }

  elegirCategoria(id: number | null) {
    this.categoriaId = id;
    this.filtrar();
  }

  elegirEstado(estado: EstadoProducto | null) {
    this.estado = this.estado === estado ? null : estado;
    this.filtrar();
  }

  editar(producto: Producto) {
    this.router.navigate(['/productos', producto.id, 'editar']);
  }

  /** Actualiza solo las existencias, sin abrir el formulario completo. */
  async ajustarExistencias(producto: Producto, evento: Event) {
    evento.stopPropagation();
    const alerta = await this.alertas.create({
      header: 'Actualizar existencias',
      subHeader: producto.nombre,
      inputs: [{ name: 'existencias', type: 'number', min: 0, max: 9999, value: producto.existencias }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (datos: { existencias: string }) => {
            const cantidad = Number(datos.existencias);
            if (!Number.isInteger(cantidad) || cantidad < 0 || cantidad > 9999) {
              this.mostrarToast('Escribe un número entero entre 0 y 9,999.', 'danger');
              return false;
            }
            this.productos.update(producto.id, { existencias: cantidad }).subscribe({
              next: (p) => {
                this.mostrarToast(`Existencias de "${p.nombre}": ${p.existencias}`, 'success');
                this.cargar(this.pagina);
              },
              error: (e: ApiError) => this.mostrarToast(e.message, 'danger'),
            });
            return true;
          },
        },
      ],
    });
    await alerta.present();
  }

  confirmarBorrado(producto: Producto, evento: Event) {
    this.confirmar(
      evento,
      'Eliminar producto',
      `¿Eliminar "${producto.nombre}" (${producto.codigo})?`,
      'Eliminar',
      // Si ya está en algún pedido, el servidor responde 409 y se muestra su mensaje.
      () => this.ejecutarBorrado(this.productos.remove(producto.id), 'Producto eliminado', 'El producto ya no existe'),
    );
  }
}
