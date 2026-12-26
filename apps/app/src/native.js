// Lo que en el teléfono resuelve la app y no el navegador.
import { App } from '@capacitor/app';

document.documentElement.classList.add('app');
App.addListener('backButton', () => {
  if (['', '#camino'].includes(location.hash) && !/privacidad/.test(location.pathname)) App.exitApp(); else history.back();
});
