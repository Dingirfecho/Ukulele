// Progreso en el aparato y, si la persona tiene cuenta, copia en Supabase.
// La clave es la pública: lo que protege los datos son las políticas de cada tabla (supabase/uku.sql).
const URL_BASE = 'https://ybjquedtwkalgtrhovml.supabase.co';
const SITIO = 'https://dingirfecho.github.io/Ukulele/apps/web/';   // adonde vuelven los enlaces de correo
const CLAVE = 'sb_publishable_UJtiMmqutYpKaQ0w-MyezQ_RPg1yKlZ';

import { fecha } from './plan.js';

const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const guardar = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

export const ajustes = { idioma: null, zurdo: false, afinacion: 'alta', ...leer('uku-ajustes', {}) };
export let hechos = new Set(leer('uku-hechos', []));
export let puntos = leer('uku-puntos', {});   // mejor puntaje de cada canción
export let plan = leer('uku-plan', null);          // lo que contestó al empezar y la canción de cada día (plan.js)
export let personaje = leer('uku-personaje', null);
export let dias = leer('uku-dias', {});            // día del camino terminado -> fecha
let sesion = leer('uku-sesion', null);

export const usuario = () => sesion?.user ?? null;

async function pedir(ruta, { metodo = 'POST', cuerpo, token, cabeceras } = {}) {
  let r;
  try {
    r = await fetch(URL_BASE + ruta, {
      method: metodo, body: cuerpo && JSON.stringify(cuerpo),
      headers: { apikey: CLAVE, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }), ...cabeceras },
    });
  } catch { throw Object.assign(new Error('red'), { codigo: 'red' }); }
  const d = await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(d?.msg || d?.message || r.status), { codigo: d?.error_code || String(r.status), estado: r.status });
  return d;
}

function abrir(d) {
  sesion = { access_token: d.access_token, refresh_token: d.refresh_token, vence: Date.now() + (d.expires_in || 3600) * 1000, user: { id: d.user.id, email: d.user.email } };
  guardar('uku-sesion', sesion);
}
function cerrar() { sesion = null; guardar('uku-sesion', null); }

let renovando = null;
async function token() {
  if (!sesion) return null;
  if (sesion.vence - Date.now() < 60000) {
    renovando ??= pedir('/auth/v1/token?grant_type=refresh_token', { cuerpo: { refresh_token: sesion.refresh_token } })
      .then(abrir, e => { if (e.codigo !== 'red') cerrar(); throw e; }).finally(() => { renovando = null; });
    await renovando;
  }
  return sesion.access_token;
}
const tabla = async (ruta, op = {}) => pedir('/rest/v1/' + ruta, { ...op, token: await token() });
const unir = { cabeceras: { Prefer: 'resolution=merge-duplicates,return=minimal' } };

// Devuelve 'dentro' o 'confirmar' (si el proyecto pide confirmar el correo).
export async function crear(email, password) {
  const d = await pedir('/auth/v1/signup', { cuerpo: { email, password, data: { app: 'ukulele', idioma: ajustes.idioma } } });
  if (!d.access_token) return 'confirmar';
  abrir(d); await sincronizar(true); return 'dentro';
}
export async function entrar(email, password) {
  abrir(await pedir('/auth/v1/token?grant_type=password', { cuerpo: { email, password } }));
  await sincronizar(); return 'dentro';
}
export const recuperar = email => pedir('/auth/v1/recover?redirect_to=' + encodeURIComponent(SITIO), { cuerpo: { email } });
export async function cambiarClave(password) { await pedir('/auth/v1/user', { metodo: 'PUT', cuerpo: { password }, token: await token() }); }
export async function salir() {
  const t = await token().catch(() => null); cerrar(); limpiar();
  if (t) await pedir('/auth/v1/logout?scope=local', { token: t }).catch(() => {});
}
export async function borrarCuenta() { await tabla('rpc/uku_borrar_cuenta', { cuerpo: {} }); cerrar(); limpiar(); }
function limpiar() { hechos = new Set(); puntos = {}; plan = personaje = null; dias = {}; for (const k of ['hechos', 'puntos', 'plan', 'personaje', 'dias']) guardar('uku-' + k, null); }

// Enlaces de correo (confirmar o recuperar): vuelven con la sesión en el hash.
export async function enlaceDeCorreo() {
  if (!/access_token=/.test(location.hash)) return null;
  const q = new URLSearchParams(location.hash.slice(1)); history.replaceState(null, '', location.pathname);
  try {
    const user = await pedir('/auth/v1/user', { metodo: 'GET', token: q.get('access_token') });
    abrir({ access_token: q.get('access_token'), refresh_token: q.get('refresh_token'), expires_in: +q.get('expires_in'), user });
    await sincronizar().catch(() => {});
    return q.get('type');
  } catch { return null; }
}

const fila = () => ({ idioma: ajustes.idioma || 'en', zurdo: ajustes.zurdo, afinacion: ajustes.afinacion, actualizado_en: new Date().toISOString(), ...(plan && { plan }), ...(personaje && { personaje, nombre: (personaje.name || '').slice(0, 60) }) });
const subirAjustes = () => tabla('uku_perfiles?on_conflict=user_id', { cuerpo: { user_id: sesion.user.id, ...fila() }, ...unir });

// Une lo hecho en este aparato con lo guardado en la cuenta; los ajustes de la cuenta ganan.
export async function sincronizar(nueva = false) {
  if (!sesion) return;
  const yo = sesion.user.id;
  const [perfil, prog] = await Promise.all([
    tabla('uku_perfiles?select=idioma,zurdo,afinacion,plan,personaje', { metodo: 'GET' }), tabla('uku_progreso?select=item,puntaje,hecho_en', { metodo: 'GET' }),
  ]);
  const alla = new Set(prog.filter(p => p.puntaje == null).map(p => p.item)), faltan = [...hechos].filter(i => !alla.has(i));
  const notas = Object.fromEntries(prog.filter(p => p.puntaje != null).map(p => [p.item.replace('cancion-', ''), p.puntaje]));
  const mejores = Object.keys(puntos).filter(k => !(notas[k] >= puntos[k]));
  if (mejores.length) await subirPuntos(mejores);
  for (const k in notas) puntos[k] = Math.max(notas[k], puntos[k] ?? 0);
  guardar('uku-puntos', puntos);
  if (faltan.length) await tabla('uku_progreso?on_conflict=user_id,item', { cuerpo: faltan.map(item => ({ user_id: yo, item })), ...unir });
  alla.forEach(i => hechos.add(i)); guardar('uku-hechos', [...hechos]);
  for (const p of prog) { const d = /^dia-(\d+)$/.exec(p.item)?.[1]; if (d) dias[d] ??= fecha(new Date(p.hecho_en)); } guardar('uku-dias', dias);
  const alla0 = perfil[0]; let falta = !alla0 || nueva;
  if (alla0 && !nueva) {
    const { plan: suPlan, personaje: suPj, ...aj } = alla0; Object.assign(ajustes, aj); guardar('uku-ajustes', ajustes);
    if (suPlan) guardar('uku-plan', plan = suPlan); else falta ||= !!plan;
    if (suPj) guardar('uku-personaje', personaje = suPj); else falta ||= !!personaje;
  }
  if (falta) await subirAjustes();
}

const subirPuntos = ks => tabla('uku_progreso?on_conflict=user_id,item', { cuerpo: ks.map(k => ({ user_id: sesion.user.id, item: 'cancion-' + k, puntaje: puntos[k] })), ...unir });
export function puntuar(k, p) {   // guarda sólo si mejora
  if (p <= (puntos[k] ?? -1)) return;
  puntos[k] = p; guardar('uku-puntos', puntos); if (sesion) subirPuntos([k]).catch(() => {});
}
export function ajustar(cambio) {
  Object.assign(ajustes, cambio); guardar('uku-ajustes', ajustes);
  if (sesion) subirAjustes().catch(() => {});
}
export function ponerPlan(p) { plan = p; guardar('uku-plan', p); if (sesion) subirAjustes().catch(() => {}); }
export function ponerPersonaje(p, subir = true) { personaje = p; guardar('uku-personaje', p); if (sesion && subir) subirAjustes().catch(() => {}); }
export function marcar(item, si = true) {
  const d = /^dia-(\d+)$/.exec(item)?.[1]; if (d) { if (si) dias[d] ??= fecha(); else delete dias[d]; guardar('uku-dias', dias); }
  si ? hechos.add(item) : hechos.delete(item); guardar('uku-hechos', [...hechos]);
  if (!sesion) return;
  (si ? tabla('uku_progreso?on_conflict=user_id,item', { cuerpo: { user_id: sesion.user.id, item }, ...unir })
    : tabla('uku_progreso?item=eq.' + item, { metodo: 'DELETE' })).catch(() => {});   // lo que falte sube en la próxima sincronización
}
