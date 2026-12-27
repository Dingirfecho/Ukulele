// El cancionero: un índice liviano y las canciones en tandas que se bajan cuando hacen falta.
import { CANCIONES, acordesDe } from './musica.js';
import { transponer } from './armonia.js';

const TANDA = 60; let indice = null, por = null; const tandas = {};
const bajar = async f => { const r = await fetch(new URL('../datos/' + f, import.meta.url)); if (!r.ok) throw new Error(f); return r.json(); };
export const llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export async function cargar() {
  return indice ??= Promise.all([bajar('indice.json'), bajar('ahora.json')]).then(([v, h]) => {
    const l = h.map(deAhora).concat(v.map(([id, titulo, origen, lengua, estilo, nivel, acordes, compas, bpm, fama, que], i) => ({ id, titulo, origen, lengua, estilo, nivel, acordes: acordes.split(' '), compas, bpm, fama, melodia: !!(que & 1), letra: !!(que & 2), i, busca: llano(titulo + ' ' + origen) })));
    por = Object.fromEntries(l.map(x => [x.id, x])); return l;
  }, e => { indice = null; throw e; });
}
// Los temas de ahora tienen dueño: sólo llevan acordes, compás y partes (nunca letra ni melodía), en el tono más cómodo.
export const compasesDe = partes => partes.split(' / ').flatMap(p => { const [, parte, acs, n] = /^([IEPCUTa-d]) (.+?)(?: x(\d+))?$/.exec(p); return Array(+(n || 1)).fill(acs.split(' ')).flat().map((a, i) => [a.replace('+', ' '), i ? '' : parte, '']); });
export const deAhora = ([id, titulo, artista, anio, lengua, estilo, nivel, compas, bpm, rasguido, tono, partes, fuente, difusion]) => ({ id, titulo, origen: anio ? `${artista}, ${anio}` : artista, fuente, conocida: difusion >= 1000 ? 2 : difusion >= 5 ? 1 : 0, artista, lengua, estilo, nivel, compas, bpm, rasguido, tono, partes, ahora: true, fama: difusion * 1000, melodia: false, letra: false, acordes: [...new Set(compasesDe(partes).flatMap(c => c[0].split(' ')))].map(a => transponer(a, tono)), busca: llano(titulo + ' ' + artista) });
// La letra de un tema con dueño no se copia: se abre en un sitio de letras, y si ahí no está, en un buscador.
export const enlacesLetra = f => {
  if (f.letra || !(f.ahora || f.lengua)) return null;
  const quien = f.ahora ? f.artista : /^trad/i.test(f.origen) ? '' : f.origen.replace(/,? \d{4}.*$/, ''), q = `${f.titulo} ${quien}`.trim(), palabra = { es: 'letra', pt: 'letra', ca: 'lletra', fr: 'paroles', it: 'testo' }[f.lengua] || 'lyrics';
  return { sitio: 'https://www.letras.com/?q=' + encodeURIComponent(q), buscador: 'https://www.google.com/search?q=' + encodeURIComponent(`${q} ${palabra}`) };
};
export const ficha = id => por?.[id];
export async function abrir(id) {
  if (CANCIONES[id]) return CANCIONES[id];
  const mia = mias()[id]; if (mia) return mia;
  await cargar(); const f = por[id]; if (!f) return null;
  if (f.ahora) return enTono(f, f.tono);
  const n = Math.floor(f.i / TANDA), t = await (tandas[n] ??= bajar(`c${n}.json`).catch(e => { delete tandas[n]; throw e; })), [compas, bpm, compases] = t[id];
  return { titulo: f.titulo, origen: f.origen, compas, bpm, u: 1, rasguido: 'abajo', compases: compases.map(([a, l, m]) => [a, l, m || '']), ficha: f };
}
export const enTono = (f, k) => ({ titulo: f.titulo, origen: f.origen, compas: f.compas, bpm: f.bpm, u: 1, rasguido: f.rasguido, ficha: f, compases: compasesDe(f.partes).map(([a, l, m]) => [a.split(' ').map(x => transponer(x, k)).join(' '), l, m]) });

// Dificultad: primero la cantidad de acordes; después, lo incómodos que son y la velocidad (ver herramientas/canciones).
export function buscar(lista, { q = '', epoca = '', lengua = '', estilo = '', max = 0, nivel = 0, letra = false, orden = 'facil', saben = null, mia = '' }) {
  const p = llano(q).split(/\s+/).filter(Boolean);
  const r = lista.filter(x => (!epoca || !!x.ahora === (epoca === 'ahora')) && (!lengua || x.lengua === lengua) && (!estilo || x.estilo === estilo) && (!max || x.acordes.length <= max) && (!nivel || x.nivel === nivel) && (!letra || x.letra) && (!saben || x.acordes.every(a => saben.has(a))) && p.every(w => x.busca.includes(w)));
  const nuevas = (a, b) => !!b.ahora - !!a.ahora, sabidas = (a, b) => (b.conocida || 0) - (a.conocida || 0);
  const cerca = (a, b) => (b.lengua === mia) - (a.lengua === mia);   // a igual dificultad, primero las del idioma de la persona
  const por = { facil: (a, b) => nuevas(a, b) || (a.ahora ? cerca(a, b) || sabidas(a, b) : 0) || a.acordes.length - b.acordes.length || a.nivel - b.nivel || cerca(a, b) || b.fama - a.fama, dificil: (a, b) => nuevas(a, b) || (a.ahora ? cerca(a, b) || sabidas(a, b) : 0) || b.acordes.length - a.acordes.length || b.nivel - a.nivel || cerca(a, b) || b.fama - a.fama, fama: (a, b) => nuevas(a, b) || b.fama - a.fama || cerca(a, b), titulo: (a, b) => a.titulo.localeCompare(b.titulo) }[orden];
  return r.sort(por);
}

// ---------- Canciones propias: la persona pega letra con acordes y queda sólo en su aparato ----------
const CLAVE = 'uku-mias';
export const mias = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
const guardar = m => localStorage.setItem(CLAVE, JSON.stringify(m));
const ES = { DO: 'C', RE: 'D', MI: 'E', FA: 'F', SOL: 'G', LA: 'A', SI: 'B' }, IGUAL = { 'C#': 'Db', 'D#': 'Eb', Gb: 'F#', 'G#': 'Ab', 'A#': 'Bb', Cb: 'B', 'E#': 'F', Fb: 'E', 'B#': 'C' };
// "Lam", "F#m7", "Sol7", "C/E" -> nombre de la biblioteca, o null si no es un acorde.
export function leerAcorde(x) {
  let s = x.trim().replace(/♭/g, 'b').replace(/♯/g, '#').replace(/\/.*$/, '');
  const m = /^(DO|RE|MI|FA|SOL|LA|SI)(?![a-z]*[aeiou])(.*)$/i.exec(s); if (m && !/^[A-G](?:[#b]|m|maj|sus|dim|aug|add|\d|$)/.test(s)) s = ES[m[1].toUpperCase()] + m[2];
  const y = /^([A-G])([#b]?)(.*)$/.exec(s); if (!y) return null;
  const r = IGUAL[y[1] + y[2]] || y[1] + y[2], k = y[3].replace(/^(maj7|Maj7|M7|Δ7?)$/, 'maj7').replace(/^(-|min|mi)(?=\d|$)/, 'm').replace(/^(°7|o7)$/, 'dim7').replace(/^(°|o)$/, 'dim').replace(/^\+$/, 'aug').replace(/^(ø7?|m7\(?b5\)?|m7-5)$/, 'm7b5').replace(/^sus$/, 'sus4').replace(/^(M|maj)$/, '').replace(/^(11|13)$/, '9').replace(/^m9$/, 'm7').replace(/^maj9$/, 'maj7').replace(/^add2$/, 'add9');
  return /^(m|7|m7|maj7|6|m6|sus2|sus4|7sus4|dim|dim7|m7b5|aug|9|add9|)$/.test(k) ? r + k : null;
}
// Entiende "[C]letra [G]así" y también una línea de acordes arriba de la letra. Cada acorde es un compás.
export function leerCancion(txt) {
  const r = [], lineas = txt.replace(/\r/g, '').split('\n').filter(l => !/^\s*(\{.*\}|\[(intro|verse|chorus|bridge|verso|coro|estribillo|puente|refr[aã]o|refrain)[^\]]*\])\s*$/i.test(l));
  for (let i = 0; i < lineas.length; i++) {
    let l = lineas[i]; const w = l.trim().split(/\s+/).filter(x => x && !/^[|/%x\d-]+$/.test(x));
    if (!/\[/.test(l) && w.length && w.every(leerAcorde)) {
      const sig = lineas[i + 1] ?? '', letra = sig.trim() && !/\[/.test(sig) && !sig.trim().split(/\s+/).every(leerAcorde) ? sig : ''; if (letra) i++;
      const pos = [...l.matchAll(/\S+/g)].filter(m => leerAcorde(m[0])); l = pos.map((m, k) => `[${m[0]}]${letra.slice(k ? m.index : 0, pos[k + 1]?.index ?? undefined)}`).join('');
    }
    const t = [...l.matchAll(/\[([^\]]+)\]([^[]*)/g)].map(m => [leerAcorde(m[1]), m[2].trim(), '']).filter(x => x[0]);
    const antes = l.split('[')[0].trim(); if (antes && r.length) r.at(-1)[1] = (r.at(-1)[1] + ' ' + antes).trim();
    r.push(...t);
  }
  return r;
}
export function guardarMia({ id, titulo, texto, compas, bpm }) {
  const m = mias(); id ||= 'mia-' + Date.now().toString(36);
  m[id] = { titulo: titulo.trim().slice(0, 80) || '?', origen: '', compas: +compas, bpm: +bpm, u: 1, rasguido: 'abajo', compases: leerCancion(texto), texto }; guardar(m); return id;
}
export function borrarMia(id) { const m = mias(); delete m[id]; guardar(m); }
export { acordesDe };
