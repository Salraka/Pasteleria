import { InjectionToken } from '@angular/core';
import { Capacitor } from '@capacitor/core';

/**
 * IP de la computadora donde corre la API, para la aplicación instalada en Android (APK).
 * Consúltala en PowerShell con `ipconfig` (Dirección IPv4), por ejemplo '192.168.1.70',
 * e inicia la API con: php artisan serve --host 0.0.0.0 --port 8000
 * Si la dejas vacía, el APK usa 10.0.2.2, que es tu computadora vista desde el emulador de Android Studio.
 */
export const IP_COMPUTADORA = '';

const PUERTO_API = 8000;

/** Dirección base de la API. Es el único lugar que hay que cambiar si cambia el servidor. */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => {
    if (Capacitor.isNativePlatform()) {
      return `http://${IP_COMPUTADORA || '10.0.2.2'}:${PUERTO_API}/api`;
    }
    // En el navegador se usa el mismo equipo que sirve la aplicación:
    // en la PC es 127.0.0.1 y desde un celular en la misma red es la IP de la PC.
    const host = window.location.hostname;
    const servidor = !host || host === 'localhost' ? '127.0.0.1' : host;
    return `http://${servidor}:${PUERTO_API}/api`;
  },
});
