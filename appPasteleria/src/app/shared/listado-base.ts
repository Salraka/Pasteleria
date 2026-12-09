import { Directive, inject, signal } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { Observable } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { Page, Pagination } from '../core/api/api.models';

/**
 * Lógica común de las pantallas de listado del manual (avisos, alumnos, equipos y préstamos),
 * escrita una sola vez: carga paginada, anterior/siguiente, confirmación de borrado y mensajes.
 * Cada listado hereda de esta clase y solo implementa `listar(pagina)`.
 */
@Directive()
export abstract class ListadoBase<T> {
  protected readonly alertas = inject(AlertController);
  protected readonly toasts = inject(ToastController);

  readonly items = signal<T[]>([]);
  readonly pagination = signal<Pagination | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  protected pagina = 1;

  /** Pide una página al servicio, con los filtros que tenga la pantalla. */
  protected abstract listar(pagina: number): Observable<Page<T>>;

  // Ionic conserva la pantalla al navegar; recargamos cada vez que se vuelve a mostrar.
  ionViewWillEnter() {
    this.cargar(this.pagina);
  }

  cargar(pagina: number) {
    this.cargando.set(true);
    this.error.set(null);
    this.listar(pagina).subscribe({
      next: (page) => {
        // Si la página pedida ya no existe (por ejemplo, tras borrar), se pide la última.
        if (page.items.length === 0 && page.pagination.current_page > page.pagination.last_page && page.pagination.last_page > 0) {
          this.cargar(page.pagination.last_page);
          return;
        }
        this.pagina = page.pagination.current_page;
        this.items.set(page.items);
        this.pagination.set(page.pagination);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }

  /** Vuelve a la primera página (al cambiar un filtro o la búsqueda). */
  filtrar() {
    this.cargar(1);
  }

  anterior() {
    this.cargar(this.pagina - 1);
  }

  siguiente() {
    this.cargar(this.pagina + 1);
  }

  /** Alerta de confirmación. Detiene el evento para que el botón no abra también la tarjeta. */
  protected async confirmar(evento: Event | null, header: string, message: string, textoBoton: string, accion: () => void) {
    evento?.preventDefault();
    evento?.stopPropagation();
    const alerta = await this.alertas.create({
      header,
      message,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: textoBoton, role: 'destructive', handler: accion },
      ],
    });
    await alerta.present();
  }

  /** Ejecuta un borrado y recarga. Los 409 (tiene historial) muestran el mensaje del servidor tal cual. */
  protected ejecutarBorrado(peticion: Observable<void>, exito: string, yaNoExiste: string) {
    peticion.subscribe({
      next: () => {
        this.mostrarToast(exito, 'success');
        this.cargar(this.pagina);
      },
      error: (e: ApiError) => {
        this.mostrarToast(e.status === 404 ? yaNoExiste : e.message, 'danger');
        this.cargar(this.pagina);
      },
    });
  }

  protected async mostrarToast(message: string, color: 'success' | 'danger') {
    // Los errores salen arriba para no tapar el botón flotante de alta.
    const position = color === 'danger' ? 'top' : 'bottom';
    const toast = await this.toasts.create({ message, color, duration: 3500, position });
    await toast.present();
  }
}
