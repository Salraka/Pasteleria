import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonMenuButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { hoyIso } from '../core/forms/validators';
import { ReporteVentas } from '../core/models/reporte';
import { ReporteService } from '../core/services/reporte.service';
import { ImagenPipe, ImagenRespaldoDirective } from '../shared/imagenes';

/** /ventas: pedidos entregados y cancelados en un rango de fechas. */
@Component({
  selector: 'app-ventas',
  templateUrl: 'ventas.page.html',
  imports: [
    FormsModule,
    RouterLink,
    CurrencyPipe,
    DatePipe,
    ImagenPipe,
    ImagenRespaldoDirective,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonMenuButton,
    IonContent,
    IonItem,
    IonInput,
    IonButton,
    IonIcon,
    IonSpinner,
  ],
})
export class VentasPage {
  private readonly reportes = inject(ReporteService);

  desde = hoyIso(-29);
  hasta = hoyIso();

  readonly reporte = signal<ReporteVentas | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  /** Valores máximos para dibujar las barras en proporción. */
  readonly maxDia = computed(() => Math.max(1, ...(this.reporte()?.por_fecha ?? []).map((d) => d.total)));
  readonly maxProducto = computed(() => Math.max(1, ...(this.reporte()?.mas_vendidos ?? []).map((p) => p.cantidad)));

  ionViewWillEnter() {
    this.consultar();
  }

  /** Atajos de rango: últimos N días. */
  rango(dias: number) {
    this.desde = hoyIso(-(dias - 1));
    this.hasta = hoyIso();
    this.consultar();
  }

  consultar() {
    if (!this.desde || !this.hasta) {
      this.error.set('Elige las dos fechas del periodo.');
      return;
    }
    if (this.desde > this.hasta) {
      this.error.set('La fecha inicial no puede ser posterior a la final.');
      return;
    }
    this.cargando.set(true);
    this.error.set(null);
    this.reportes.ventas(this.desde, this.hasta).subscribe({
      next: (reporte) => {
        this.reporte.set(reporte);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }

  porcentaje(valor: number, maximo: number): number {
    return Math.round((valor / maximo) * 100);
  }
}
