// El camino: doce regiones de diez días. Con lo que la persona contesta al empezar se arma qué aprende y qué canción toca cada día.
import { GENEROS } from './tabs.js';

export const DIAS = 120, POR = 10, REGIONES = 12;
export const LECCION_CANCION = { 4: 'row', 10: 'oda', 11: 'estrella', 14: 'saints', 15: 'grace', 16: 'aloha' };
export const TEORIA = ['nota', 'limpio', 'cambios', 'pulso', 'acorde', 'mayormenor', 'tablatura', 'doce', 'mastil', 'figuras', 'intervalos', 'escala', 'familias', 'funciones', 'vueltas', 'septimas', 'cifrado', 'relativa', 'penta', 'cejilla', 'posiciones', 'modos', 'oido'];
export const ESCALA_RAIZ = { mayor: 'C', pentaMenor: 'A', pentaMayor: 'C', menor: 'A', blues: 'A', armonica: 'A', mixolidia: 'G', dorica: 'D', espanola: 'E', melodica: 'A', lidia: 'F', frigia: 'E', japonesa: 'A', tonos: 'C', locria: 'B', cromatica: 'C' };
export const NUEVOS = 'G D Em A D7 A7 Dm C7 E7 Gm Bb F7 Bm B7 Cm E Fm Bb7 Eb F#m Cmaj7 Fmaj7 Gmaj7 Am7 Dm7 Em7 Gsus4 Dsus4 Asus2 Cadd9 C6 Am6 Ab Db Bdim Edim7 F#m7b5 Gaug G9 F#'.split(' ');
export const itemAcorde = a => 'acorde-' + a.toLowerCase().replace('#', 's');
export const itemEscala = e => 'escala-' + e.toLowerCase();

// Qué se aprende cada día. Las dos primeras regiones son las 16 lecciones; después se turnan acordes, teoría, tablaturas y escalas.
export const APRENDER = (() => {
  const L = n => ({ tipo: 'leccion', id: 'leccion-' + n, n, ir: '#leccion-' + n }), t = [...TEORIA], Te = () => { const x = t.shift(); return x && { tipo: 'teoria', id: 'teoria-' + x, x, ir: '#teoria-' + x }; };
  const r = [L(1), L(2), L(3), Te(), L(4), Te(), L(5), L(6), L(7), L(8), L(9), Te(), L(10), Te(), L(11), L(12), L(13), L(14), L(15), L(16)];
  const ac = [...NUEVOS], es = Object.keys(ESCALA_RAIZ), tb = [1, 2, 3, 4].flatMap(n => GENEROS.map(g => [g, n]));
  const Ac = () => { const a = ac.shift(); return a && { tipo: 'acorde', id: itemAcorde(a), x: a, ir: '#acorde-' + a }; }, Es = () => { const e = es.shift(); return e && { tipo: 'escala', id: itemEscala(e), x: e, ir: `#escala-${ESCALA_RAIZ[e]}-${e}` }; };
  const Tb = () => { const x = tb.shift(); return x && { tipo: 'tab', id: `tab-${x[0]}-${x[1]}`, x: x[0], n: x[1], ir: `#tab-${x[0]}-${x[1]}` }; };
  const cola = { A: Ac, T: Te, B: Tb, E: Es };
  while (r.length < DIAS) r.push(cola['ATBAETABEA'[r.length % 10]]() || Tb() || Ac());
  return r;
})();

export const VERSION = 3;   // al subirla, los caminos ya armados vuelven a elegir las canciones de los días que faltan
export const regionDe = d => Math.ceil(d / POR), PRIMERO = { cero: 1, algo: 11, toco: 31 };
const ESTILOS_AHORA = ['rocknac', 'cumbia', 'urbano', 'latino', 'rock', 'pop', 'reggae', 'acustico', 'brasil', 'bolero', 'soul', 'country', 'blues'];
// Los temas de ahora van primero, salvo que la persona haya elegido un estilo tradicional.
const puntaje = (x, p, saben) => (!x.ahora ? 0 : !p.estilo || ESTILOS_AHORA.includes(p.estilo) || x.estilo === p.estilo ? 300 : -300) + 12 * (x.ahora ? 5 + 4 * x.conocida : Math.log10(x.fama + 1)) + (p.lengua && x.lengua === p.lengua ? 90 : 0) + (p.estilo && x.estilo === p.estilo ? (x.ahora ? 60 : 25) : 0) + (p.meta === 'cantar' && x.letra ? 25 : 0) + (p.meta === 'melodias' && x.melodia ? 15 : 0) - 32 * x.acordes.filter(a => !saben.has(a)).length;

// Elige la canción de cada día: del nivel de la región, conocida, en el idioma y estilo pedidos y con pocos acordes nuevos.
export function elegir(lista, p) {
  const r = {}, usadas = new Set(), saben = new Set(['C']), niveles = {}; for (const x of lista) (niveles[x.nivel] ??= []).push(x);
  if (p.desde > 1) ['Am', 'F', 'G7'].forEach(a => saben.add(a)); if (p.desde > 20) ['G', 'D', 'Em', 'Dm'].forEach(a => saben.add(a));
  for (let d = p.desde; d <= DIAS; d++) {
    const a = APRENDER[d - 1]; if (a.tipo === 'acorde') saben.add(a.x);
    const libres = niveles[regionDe(d)].filter(x => !usadas.has(x.id)); let mejor = null, m = -1e9;
    for (const x of libres) { const v = puntaje(x, p, saben) + (d < 4 && x.acordes.length === 1 ? 200 : 0); if (v > m) { m = v; mejor = x; } }
    r[d] = mejor.id; usadas.add(mejor.id); mejor.acordes.forEach(q => saben.add(q));
  }
  return r;
}
// Un camino armado con una versión anterior conserva los días hechos y cambia el resto.
export function renovar(lista, p, hecho) {
  if (p.v >= VERSION) return null;
  const cs = elegir(lista, p); for (const d in p.canciones) if (hecho(+d)) cs[d] = p.canciones[d];
  return { ...p, v: VERSION, canciones: cs };
}
// Otra canción del mismo nivel para ese día, con los acordes que más se parecen a los que ya sabe.
export function otra(lista, p, d, saben) {
  const usadas = new Set([...Object.values(p.canciones), ...(p.saltadas || [])]), l = lista.filter(x => x.nivel === regionDe(d) && !usadas.has(x.id));
  return l.sort((x, y) => puntaje(y, p, saben) - puntaje(x, p, saben))[0]?.id;
}
// Ejercicio de cada día, para quien tiene más tiempo.
export function ejercicio(p, d) {
  const sabidos = ['C', 'Am', 'F', 'G7', ...APRENDER.slice(20, d).filter(x => x.tipo === 'acorde').map(x => x.x)], n = Math.min(sabidos.length, 4 + Math.max(0, d - 20)), a = sabidos[(d * 7) % n], b = sabidos[(d * 7 + 1 + (d % (n - 1))) % n];
  if (d > 6 && d % 3 === 1) { const g = GENEROS[(d * 5) % 7]; return { tipo: 'tab', x: g, n: Math.min(4, 1 + Math.floor(d / 31)), ir: `#tab-${g}-${Math.min(4, 1 + Math.floor(d / 31))}` }; }
  if (d > 6 && d % 3 === 2) { const es = Object.keys(ESCALA_RAIZ), e = es[Math.floor(d / 3) % Math.min(es.length, 2 + Math.floor(d / 12))]; return { tipo: 'escala', x: e, ir: `#escala-${ESCALA_RAIZ[e]}-${e}` }; }
  return { tipo: 'cambio', a, b: b === a ? 'C' : b, ir: `#cambio-${a}-${b === a ? 'C' : b}` };
}
const fecha = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
export { fecha };
// Días seguidos, contando hoy o hasta ayer.
export function racha(dias, hoy = new Date()) {
  const s = new Set(Object.values(dias)), t = new Date(hoy); if (!s.has(fecha(t))) t.setDate(t.getDate() - 1);
  let n = 0; while (s.has(fecha(t))) { n++; t.setDate(t.getDate() - 1); } return n;
}
