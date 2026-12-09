import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuToggle,
  IonRouterOutlet,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  add,
  addCircleOutline,
  bagHandleOutline,
  barChartOutline,
  cafeOutline,
  calendarOutline,
  callOutline,
  cashOutline,
  checkmarkCircle,
  closeCircle,
  createOutline,
  cubeOutline,
  gridOutline,
  homeOutline,
  locationOutline,
  mailOutline,
  peopleOutline,
  pricetagsOutline,
  receiptOutline,
  refreshOutline,
  removeCircleOutline,
  sparklesOutline,
  timeOutline,
  trash,
} from 'ionicons/icons';
import { OPCIONES_MENU } from './shared/menu';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [
    RouterLink,
    RouterLinkActive,
    IonApp,
    IonContent,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonMenu,
    IonMenuToggle,
    IonRouterOutlet,
  ],
})
export class AppComponent {
  readonly opciones = OPCIONES_MENU;

  constructor() {
    // Todos los iconos de Ionicons que usa la aplicación se registran aquí, una sola vez.
    addIcons({
      add,
      addCircleOutline,
      bagHandleOutline,
      barChartOutline,
      cafeOutline,
      calendarOutline,
      callOutline,
      cashOutline,
      checkmarkCircle,
      closeCircle,
      createOutline,
      cubeOutline,
      gridOutline,
      homeOutline,
      locationOutline,
      mailOutline,
      peopleOutline,
      pricetagsOutline,
      receiptOutline,
      refreshOutline,
      removeCircleOutline,
      sparklesOutline,
      timeOutline,
      trash,
    });
  }
}
