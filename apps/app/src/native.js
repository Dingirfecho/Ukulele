// Lo que en el teléfono resuelve la app y no el navegador.
import { App } from '@capacitor/app';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import '@capacitor/local-notifications';   // queda en Capacitor.Plugins, lo usa js/avisos.js

document.documentElement.classList.add('app');
App.addListener('backButton', () => {
  if (['', '#camino'].includes(location.hash) && !/privacidad/.test(location.pathname)) App.exitApp(); else history.back();
});
// El navegador embebido no baja archivos: la grabación se escribe en la caché y se abre el menú de compartir.
globalThis.compartirArchivo = async (blob, nombre) => {
  const data = await new Promise((si, no) => { const l = new FileReader(); l.onload = () => si(l.result.split(',')[1]); l.onerror = no; l.readAsDataURL(blob); });
  const { uri } = await Filesystem.writeFile({ path: nombre, data, directory: Directory.Cache });
  await Share.share({ files: [uri] });
};
