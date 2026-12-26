// Recordatorio diario: en el teléfono, una notificación local con lo que toca; en la web, un archivo para el calendario.
const nativo = () => globalThis.Capacitor?.isNativePlatform?.() ? globalThis.Capacitor.Plugins?.LocalNotifications : null;
export const hayAvisos = () => !!nativo();
// textos: qué decir en cada uno de los próximos días. Se reprograman cada vez que se abre la app o se termina un día.
export async function programar(hora, textos, pedir = false) {
  const N = nativo(); if (!N) return false;
  let p = await N.checkPermissions(); if (p.display !== 'granted' && pedir) p = await N.requestPermissions(); if (p.display !== 'granted') return false;
  const viejas = (await N.getPending()).notifications; if (viejas.length) await N.cancel({ notifications: viejas.map(x => ({ id: x.id })) });
  if (!hora) return true;
  const [h, m] = hora.split(':').map(Number), hoy = new Date();
  await N.schedule({ notifications: textos.map(({ titulo, texto, en }, i) => { const at = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + en, h, m); return { id: 100 + i, title: titulo, body: texto, schedule: { at, allowWhileIdle: true } }; }).filter(x => x.schedule.at > hoy) });
  return true;
}
export function calendario(hora, titulo, texto, enlace) {
  const [h, m] = hora.split(':'), d = new Date(), f = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${h}${m}00`, limpio = s => s.replace(/([,;\\])/g, '\\$1').replace(/\n/g, ' ');
  const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AI-Q//Uke Path//EN', 'BEGIN:VEVENT', `UID:uke-path-${Date.now()}`, `DTSTAMP:${f}Z`, `DTSTART:${f}`, 'DURATION:PT20M', 'RRULE:FREQ=DAILY;COUNT=120', `SUMMARY:${limpio(titulo)}`, `DESCRIPTION:${limpio(texto)} ${enlace}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${limpio(titulo)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = 'uke-path.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
