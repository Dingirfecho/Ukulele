// Acordes, familias y escalas: todo sale de fórmulas, sin tablas escritas a mano (salvo las posiciones de siempre, en musica.js).
import { ACORDES, AFINACION, clases, partes, midi } from './musica.js';

export const RAICES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
export const TIPOS = ['', 'm', '7', 'm7', 'maj7', '6', 'm6', 'sus2', 'sus4', '7sus4', 'dim', 'dim7', 'm7b5', 'aug', '9', 'add9'];
const FACIL = Object.keys(ACORDES);                                              // las que ya estaban, con dedos elegidos a mano

// Dedos para una posición [G C E A]: si el traste más bajo se repite y no hay cuerdas al aire en el medio, el índice hace cejilla.
export function digitar(t) {
  const p = t.map((f, i) => ({ f, i })).filter(x => x.f), min = Math.min(...p.map(x => x.f)), bajos = p.filter(x => x.f === min);
  const d = [0, 0, 0, 0]; if (!p.length) return { d, dedos: 0, cejilla: false };
  const a = bajos[0].i, z = bajos.at(-1).i, cejilla = bajos.length > 1 && t.slice(a, z + 1).every(f => f >= min) && (p.length > 3 || bajos.length > 2 || min > 2);
  let n = 1;
  if (cejilla) { bajos.forEach(x => { d[x.i] = 1; }); n = 2; }
  const resto = p.filter(x => !cejilla || x.f > min).sort((x, y) => x.f - y.f || x.i - y.i);
  let ant = cejilla ? min : resto[0].f;
  for (const x of resto) { if (x.f - ant > 1 && n + resto.length - resto.indexOf(x) <= 4) n++; d[x.i] = n++; ant = x.f; }
  return { d, dedos: n - 1, cejilla };
}
// Todas las posiciones tocables de un acorde, de la más cómoda a la más difícil.
export function posiciones(nombre, cuantas = 4) {
  const pcs = clases(nombre), abiertas = AFINACION.alta, r = [];
  const pide = pcs.length > 4 ? pcs.filter((_, i) => i !== 0 && i !== 2) : pcs;    // en los de cinco notas se dejan la raíz o la quinta
  const op = abiertas.map(a => [...Array(12).keys()].filter(f => pcs.includes((a + f) % 12)));
  for (const g of op[0]) for (const c of op[1]) for (const e of op[2]) for (const a of op[3]) {
    const t = [g, c, e, a], pis = t.filter(Boolean), max = Math.max(0, ...pis), min = pis.length ? Math.min(...pis) : 0; if (max - min > 3) continue;
    const suenan = new Set(t.map((f, i) => (abiertas[i] + f) % 12)); if (!pide.every(x => suenan.has(x))) continue;
    if (pcs.length > 4 && !suenan.has(pcs[0]) && !suenan.has(pcs[2])) continue;
    const { d, dedos, cejilla } = digitar(t); if (dedos > 4) continue;
    r.push({ t, d, cejilla, base: max > 4 ? min : 1, costo: dedos + (max - min) * 0.9 + max * 0.55 + (cejilla ? 1.3 : 0) + (min > 3 && pis.length < 4 ? 2 : 0) - (suenan.has(pcs[0]) ? 0.6 : 0) });
  }
  return r.sort((x, y) => x.costo - y.costo).slice(0, cuantas);
}
for (const r of RAICES) for (const k of TIPOS) if (!ACORDES[r + k]) { const p = posiciones(r + k, 1)[0]; if (p) ACORDES[r + k] = { t: p.t, d: p.d, base: p.base }; }
export const otras = a => posiciones(a, 6).filter(p => p.t.join() !== ACORDES[a].t.join()).slice(0, 3);
export const esFacil = a => FACIL.includes(a);

// Familia de una tonalidad: los siete acordes que salen de su escala.
const GRADOS = { mayor: [[0, '', 'I'], [2, 'm', 'ii'], [4, 'm', 'iii'], [5, '', 'IV'], [7, '', 'V'], [9, 'm', 'vi'], [11, 'dim', 'vii°']], menor: [[0, 'm', 'i'], [2, 'dim', 'ii°'], [3, '', 'III'], [5, 'm', 'iv'], [7, 'm', 'v'], [8, '', 'VI'], [10, '', 'VII']] };
export const FUNCION = { mayor: 'tstsdtd', menor: 'tsTsdsd'.toLowerCase() };        // t reposo, s salida, d tensión
const raizDe = pc => RAICES[((pc % 12) + 12) % 12], pcDe = r => midi(r + '4') % 12;
export const familia = (raiz, modo) => GRADOS[modo].map(([s, k, g], i) => ({ acorde: raizDe(pcDe(raiz) + s) + k, grado: g, funcion: FUNCION[modo][i] }));
export const VUELTAS = {
  mayor: [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 4, 4], [1, 4, 0, 0], [5, 3, 0, 4], [0, 4, 5, 2, 3, 0, 3, 4]],
  menor: [[0, 5, 2, 6], [0, 3, 4, 0], [0, 6, 5, 4], [0, 3, 6, 2]],
};
export const vueltaDe = (raiz, modo, i) => { const f = familia(raiz, modo); return VUELTAS[modo][i].map(g => f[g].acorde + (g === 4 ? '7' : '')).map(a => a.replace('m7', modo === 'menor' ? '7' : 'm7')); };
export const relativa = (raiz, modo) => modo === 'mayor' ? raizDe(pcDe(raiz) + 9) : raizDe(pcDe(raiz) + 3);
export const transponer = (acorde, n) => { const p = partes(acorde); return raizDe(p.raiz + n) + p.tipo; };

// ---------- Escalas ----------
export const ESCALAS = {
  mayor: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10], pentaMayor: [0, 2, 4, 7, 9], pentaMenor: [0, 3, 5, 7, 10], blues: [0, 3, 5, 6, 7, 10],
  armonica: [0, 2, 3, 5, 7, 8, 11], melodica: [0, 2, 3, 5, 7, 9, 11], espanola: [0, 1, 4, 5, 7, 8, 10], dorica: [0, 2, 3, 5, 7, 9, 10], frigia: [0, 1, 3, 5, 7, 8, 10],
  lidia: [0, 2, 4, 6, 7, 9, 11], mixolidia: [0, 2, 4, 5, 7, 9, 10], locria: [0, 1, 3, 5, 6, 8, 10], tonos: [0, 2, 4, 6, 8, 10], japonesa: [0, 2, 3, 7, 8], cromatica: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};
// Una octava desde la raíz más grave que cabe en las cuerdas Do, Mi y La: [{ nota, cuerda, traste }]
export function subida(raiz, escala) {
  const r = 60 + pcDe(raiz);
  return [...ESCALAS[escala], 12].map(s => { const n = r + s, c = n >= 69 ? 3 : n >= 64 ? 2 : 1; return { nota: n, cuerda: c, traste: n - AFINACION.alta[c], raiz: s % 12 === 0 }; });
}
// Todos los lugares del mástil donde está la escala, hasta el traste 12.
export const enMastil = (raiz, pcs) => AFINACION.alta.flatMap((a, c) => [...Array(13).keys()].map(f => ({ cuerda: c, traste: f, pc: (a + f) % 12 })).filter(x => pcs.includes((x.pc - pcDe(raiz) + 12) % 12)).map(x => ({ ...x, raiz: x.pc === pcDe(raiz) })));
const BEMOL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'], SOST = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const LETRAS = 'CDEFGAB', NAT = [0, 2, 4, 5, 7, 9, 11];
// Nombres de las notas: en escalas de siete, una letra por grado (Fa# y no Solb en Re mayor).
export function nombres(raiz, semis) {
  const pc = pcDe(raiz);
  if (semis.length === 7) { const i0 = LETRAS.indexOf(raiz[0]); const r = semis.map((s, i) => { const l = (i0 + i) % 7, d = ((pc + s - NAT[l] + 18) % 12) - 6; return LETRAS[l] + (d < 0 ? 'b'.repeat(-d) : '#'.repeat(d)); }); if (r.every(x => x.length < 3)) return r; }
  const b = /b|F$/.test(raiz) || (semis.includes(3) && !/[#EB]/.test(raiz)); return semis.map(s => (b ? BEMOL : SOST)[(pc + s) % 12]);
}
export const GRADO = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♯5', '6', '♭7', '7'];
export const formula = a => { const { raiz } = partes(a); return clases(a).map(x => { const s = (x - raiz + 12) % 12; return s === 2 && /9$/.test(a) ? '9' : /dim7$/.test(a) && s === 9 ? '𝄫7' : s === 8 ? '♯5' : GRADO[s]; }); };
// Cada grado lleva su letra (Si, Re, Fa#, La y no Solb); si diera un doble sostenido o bemol, el nombre simple.
export const notasAcorde = a => {
  const p = partes(a), i0 = LETRAS.indexOf(p.letra[0]), num = formula(a).map(g => +g.replace(/\D/g, ''));
  return clases(a).map((pc, i) => { const l = (i0 + num[i] - 1) % 7, d = ((pc - NAT[l] + 18) % 12) - 6; return Math.abs(d) < 2 ? LETRAS[l] + (d < 0 ? 'b' : d ? '#' : '') : (/b/.test(p.letra) ? BEMOL : SOST)[pc]; });
};
