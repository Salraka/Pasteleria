import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonButtons, IonContent, IonHeader, IonMenuButton, IonTitle, IonToolbar } from '@ionic/angular';

/** Pantalla para 404. La ruta a la que se vuelve llega por query param `volver`. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonButton],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title>No encontrado</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="app-container">
        <div class="app-state">
          <img src="assets/images/postres/cupcake.svg" alt="" />
          <h2>No encontramos lo que buscabas</h2>
          <p>El registro no existe o ya fue eliminado.</p>
          <ion-button [routerLink]="volver()">Volver</ion-button>
        </div>
      </div>
    </ion-content>
  `,
})
export class NotFoundPage {
  readonly volver = input('/home');
}
