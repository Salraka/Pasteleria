import { Component, input, output } from '@angular/core';
import { IonButton, IonButtons, IonFooter, IonTitle, IonToolbar } from '@ionic/angular';
import { Pagination } from '../../core/api/api.models';

/** Pie con "Anterior · Página N de M · Siguiente", igual al de los listados del manual. */
@Component({
  selector: 'app-paginador',
  imports: [IonFooter, IonToolbar, IonButtons, IonButton, IonTitle],
  host: { style: 'display: block' },
  template: `
    @if (pagination(); as p) {
      <ion-footer>
        <ion-toolbar>
          <ion-buttons slot="start">
            <ion-button [disabled]="p.current_page <= 1 || cargando()" (click)="anterior.emit()">Anterior</ion-button>
          </ion-buttons>
          <ion-title class="ion-text-center">Página {{ p.current_page }} de {{ p.last_page }} · {{ p.total }} registros</ion-title>
          <ion-buttons slot="end">
            <ion-button [disabled]="p.current_page >= p.last_page || cargando()" (click)="siguiente.emit()">Siguiente</ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-footer>
    }
  `,
})
export class PaginadorComponent {
  readonly pagination = input<Pagination | null>(null);
  readonly cargando = input(false);
  readonly anterior = output<void>();
  readonly siguiente = output<void>();
}
