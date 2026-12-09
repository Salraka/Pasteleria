import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { Resumen } from '../core/models/reporte';
import { ReporteService } from '../core/services/reporte.service';
import { ImagenPipe, ImagenRespaldoDirective } from '../shared/imagenes';
import { OPCIONES_MENU } from '../shared/menu';
import { TextoEstadoPipe } from '../shared/texto-estado.pipe';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  imports: [
    RouterLink,
    CurrencyPipe,
    ImagenPipe,
    ImagenRespaldoDirective,
    TextoEstadoPipe,
    IonButtons,
    IonButton,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonMenuButton,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class HomePage {
  private readonly reportes = inject(ReporteService);

  readonly accesos = OPCIONES_MENU.filter((o) => o.url !== '/home');
  readonly resumen = signal<Resumen | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  // Se recarga cada vez que se vuelve a la pantalla, para ver los totales al día.
  ionViewWillEnter() {
    this.cargar();
  }

  cargar(alTerminar?: () => void) {
    this.cargando.set(true);
    this.error.set(null);
    this.reportes.resumen().subscribe({
      next: (resumen) => {
        this.resumen.set(resumen);
        this.cargando.set(false);
        alTerminar?.();
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
        alTerminar?.();
      },
    });
  }

  /** Deslizar hacia abajo para actualizar (ion-refresher). */
  refrescar(evento: CustomEvent) {
    this.cargar(() => (evento.target as HTMLIonRefresherElement).complete());
  }
}
