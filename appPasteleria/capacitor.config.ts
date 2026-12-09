import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'mx.dulceencanto.app',
  appName: 'Dulce Encanto',
  webDir: 'www',
  server: {
    // La API local usa http (sin certificado). Con el esquema http y cleartext,
    // Android permite que la aplicación llame a http://IP-DE-TU-PC:8000/api.
    androidScheme: 'http',
    cleartext: true,
  },
};

export default config;
