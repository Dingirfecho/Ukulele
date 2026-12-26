// Datos musicales y análisis de sonido. Sin dependencias del navegador: se prueba con node.

export const NOTAS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NATURAL = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export const hz = midi => 440 * 2 ** ((midi - 69) / 12);
export const nombreNota = midi => NOTAS[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);

// "C#4", "Bb3" -> número MIDI
export function midi(nombre) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(nombre);
  if (!m) throw new Error('Nota desconocida: ' + nombre);
  return NATURAL[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1);
}

// Cuerdas en el orden en que se leen los diagramas: 4 (G), 3 (C), 2 (E), 1 (A).
export const AFINACION = { alta: [67, 60, 64, 69], baja: [55, 60, 64, 69] };

// Trastes y dedos en el orden G C E A. Dedos: 1 índice, 2 mayor, 3 anular, 4 meñique.
export const ACORDES = {
  C:     { t: [0, 0, 0, 3], d: [0, 0, 0, 3] },
  Cm:    { t: [0, 3, 3, 3], d: [0, 1, 1, 1] },
  C7:    { t: [0, 0, 0, 1], d: [0, 0, 0, 1] },
  Cmaj7: { t: [0, 0, 0, 2], d: [0, 0, 0, 2] },
  D:     { t: [2, 2, 2, 0], d: [1, 2, 3, 0] },
  Dm:    { t: [2, 2, 1, 0], d: [2, 3, 1, 0] },
  D7:    { t: [2, 2, 2, 3], d: [1, 1, 1, 2] },
  E:     { t: [4, 4, 4, 2], d: [2, 3, 4, 1] },
  Em:    { t: [0, 4, 3, 2], d: [0, 3, 2, 1] },
  E7:    { t: [1, 2, 0, 2], d: [1, 2, 0, 3] },
  F:     { t: [2, 0, 1, 0], d: [2, 0, 1, 0] },
  Fm:    { t: [1, 0, 1, 3], d: [1, 0, 2, 4] },
  F7:    { t: [2, 3, 1, 0], d: [2, 3, 1, 0] },
  G:     { t: [0, 2, 3, 2], d: [0, 1, 3, 2] },
  Gm:    { t: [0, 2, 3, 1], d: [0, 2, 3, 1] },
  G7:    { t: [0, 2, 1, 2], d: [0, 2, 1, 3] },
  A:     { t: [2, 1, 0, 0], d: [2, 1, 0, 0] },
  Am:    { t: [2, 0, 0, 0], d: [2, 0, 0, 0] },
  A7:    { t: [0, 1, 0, 0], d: [0, 1, 0, 0] },
  Am7:   { t: [0, 0, 0, 0], d: [0, 0, 0, 0] },
  Bb:    { t: [3, 2, 1, 1], d: [3, 2, 1, 1] },
  Bm:    { t: [4, 2, 2, 2], d: [3, 1, 1, 1] },
  B7:    { t: [2, 3, 2, 2], d: [1, 2, 1, 1] },
};

const FORMULA = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10] };

export function partes(acorde) {
  const m = /^([A-G])([#b]?)(maj7|m7|m|7|)$/.exec(acorde);
  return { raiz: (midi(m[1] + m[2] + '4')) % 12, letra: m[1] + m[2], tipo: m[3] };
}
export function clases(acorde) {
  const { raiz, tipo } = partes(acorde);
  return FORMULA[tipo].map(n => (raiz + n) % 12);
}
export const notasDe = (acorde, afin = 'alta') => ACORDES[acorde].t.map((t, i) => AFINACION[afin][i] + t);

// ---------- Rasguidos ----------
// Cada carácter es una corchea: D abajo, U arriba, - la mano pasa sin tocar.
export const RASGUIDOS = {
  abajo:  { 4: 'D-D-D-D-', 3: 'D-D-D-', 6: 'D--D--' },
  vaiven: { 4: 'D-D-DUDU', 3: 'D-DUDU', 6: 'D-UD-U' },
  isla:   { 4: 'D-DU-UDU' },
};
// compás -> corcheas por compás y corcheas por pulso
export const COMPAS = { 4: { largo: 8, pulso: 2 }, 3: { largo: 6, pulso: 2 }, 6: { largo: 6, pulso: 3 } };

// ---------- Canciones (todas de dominio público) ----------
// Cada compás: [acordes, letra, melodía]. La melodía va en "nota:duración"; u = corcheas por unidad.
export const CANCIONES = {
  row: {
    titulo: 'Row, Row, Row Your Boat', origen: 'Trad.', compas: 6, bpm: 66, u: 1, rasguido: 'abajo',
    compases: [
      ['C', 'Row, row,', 'C4:3 C4:3'], ['C', 'row your boat', 'C4:2 D4:1 E4:3'],
      ['C', 'gently down the', 'E4:2 D4:1 E4:2 F4:1'], ['C', 'stream.', 'G4:6'],
      ['C', 'Merrily, merrily,', 'C5:1 C5:1 C5:1 G4:1 G4:1 G4:1'], ['C', 'merrily, merrily,', 'E4:1 E4:1 E4:1 C4:1 C4:1 C4:1'],
      ['C', 'life is but a', 'G4:2 F4:1 E4:2 D4:1'], ['C', 'dream.', 'C4:6'],
    ],
  },
  frere: {
    titulo: 'Frère Jacques', origen: 'Trad.', compas: 4, bpm: 84, u: 2, rasguido: 'abajo',
    compases: [
      ['C', 'Frère Jacques,', 'C4:1 D4:1 E4:1 C4:1'], ['C', 'frère Jacques,', 'C4:1 D4:1 E4:1 C4:1'],
      ['C', 'dormez-vous ?', 'E4:1 F4:1 G4:2'], ['C', 'Dormez-vous ?', 'E4:1 F4:1 G4:2'],
      ['C', 'Sonnez les matines,', 'G4:.5 A4:.5 G4:.5 F4:.5 E4:1 C4:1'], ['C', 'sonnez les matines,', 'G4:.5 A4:.5 G4:.5 F4:.5 E4:1 C4:1'],
      ['C', 'din, din, don.', 'C4:1 G3:1 C4:2'], ['C', 'Din, din, don.', 'C4:1 G3:1 C4:2'],
    ],
  },
  oda: {
    titulo: 'Ode an die Freude', origen: 'L. van Beethoven, 1824', compas: 4, bpm: 88, u: 2, rasguido: 'abajo',
    compases: [
      ['C', '', 'E4:1 E4:1 F4:1 G4:1'], ['G7', '', 'G4:1 F4:1 E4:1 D4:1'], ['C', '', 'C4:1 C4:1 D4:1 E4:1'], ['G7', '', 'E4:1.5 D4:.5 D4:2'],
      ['C', '', 'E4:1 E4:1 F4:1 G4:1'], ['G7', '', 'G4:1 F4:1 E4:1 D4:1'], ['C', '', 'C4:1 C4:1 D4:1 E4:1'], ['G7 C', '', 'D4:1.5 C4:.5 C4:2'],
    ],
  },
  estrella: {
    titulo: 'Twinkle, Twinkle, Little Star', origen: 'Trad.', compas: 4, bpm: 88, u: 2, rasguido: 'abajo',
    compases: [
      ['C', 'Twinkle, twinkle,', 'C4:1 C4:1 G4:1 G4:1'], ['F C', 'little star,', 'A4:1 A4:1 G4:2'],
      ['F C', 'how I wonder', 'F4:1 F4:1 E4:1 E4:1'], ['G7 C', 'what you are!', 'D4:1 D4:1 C4:2'],
      ['C F', 'Up above the', 'G4:1 G4:1 F4:1 F4:1'], ['C G7', 'world so high,', 'E4:1 E4:1 D4:2'],
      ['C F', 'like a diamond', 'G4:1 G4:1 F4:1 F4:1'], ['C G7', 'in the sky.', 'E4:1 E4:1 D4:2'],
      ['C', 'Twinkle, twinkle,', 'C4:1 C4:1 G4:1 G4:1'], ['F C', 'little star,', 'A4:1 A4:1 G4:2'],
      ['F C', 'how I wonder', 'F4:1 F4:1 E4:1 E4:1'], ['G7 C', 'what you are!', 'D4:1 D4:1 C4:2'],
    ],
  },
  saints: {
    titulo: 'When the Saints Go Marching In', origen: 'Trad.', compas: 4, bpm: 104, u: 2, rasguido: 'isla',
    compases: [
      ['C', 'Oh, when the', 'r:1 C4:1 E4:1 F4:1'], ['C', 'saints', 'G4:4'], ['C', 'go marching', 'r:1 C4:1 E4:1 F4:1'], ['C', 'in,', 'G4:4'],
      ['C', 'oh, when the', 'r:1 C4:1 E4:1 F4:1'], ['C', 'saints go', 'G4:2 E4:2'], ['C', 'marching', 'C4:2 E4:2'], ['G7', 'in,', 'D4:4'],
      ['G7', 'oh Lord, I', 'r:1 E4:1 E4:1 D4:1'], ['C', 'want to', 'C4:3 C4:1'], ['C', 'be in that', 'E4:2 G4:1 G4:1'], ['F', 'number,', 'G4:1 F4:3'],
      ['F', 'when the', 'r:2 E4:1 F4:1'], ['C', 'saints go', 'G4:2 E4:2'], ['G7', 'marching', 'C4:2 D4:2'], ['C', 'in.', 'C4:4'],
    ],
  },
  grace: {
    titulo: 'Amazing Grace', origen: 'J. Newton, 1779', compas: 3, bpm: 80, u: 2, rasguido: 'abajo',
    compases: [
      ['C', 'A-', 'r:2 G3:1'], ['C', 'mazing', 'C4:2 E4:.5 C4:.5'], ['C', 'grace, how', 'E4:2 D4:1'], ['F', 'sweet the', 'C4:2 A3:1'], ['C', 'sound that', 'G3:2 G3:1'],
      ['C', 'saved a', 'C4:2 E4:.5 C4:.5'], ['Am', 'wretch like', 'E4:2 D4:1'], ['G7', 'me.', 'G4:3'], ['G7', 'I', 'r:2 E4:1'],
      ['C', 'once was', 'G4:2 E4:.5 C4:.5'], ['C', 'lost, but', 'E4:2 D4:1'], ['F', 'now am', 'C4:2 A3:1'], ['C', 'found, was', 'G3:2 G3:1'],
      ['Am', 'blind, but', 'C4:2 E4:.5 C4:.5'], ['G7', 'now I', 'E4:2 D4:1'], ['C', 'see.', 'C4:3'],
    ],
  },
  aloha: {
    titulo: 'Aloha ʻOe', origen: 'Liliʻuokalani, 1878', compas: 4, bpm: 84, u: 2, rasguido: 'isla',
    compases: [
      ['F', 'Aloha', ''], ['F', 'ʻoe,', ''], ['C', 'aloha', ''], ['C', 'ʻoe,', ''],
      ['G7', 'e ke onaona noho', ''], ['G7', 'i ka lipo.', ''], ['C', '', ''], ['C7', '', ''],
      ['F', 'One fond em-', ''], ['F', 'brace,', ''], ['C', 'a hoʻi aʻe', ''], ['C', 'au,', ''],
      ['G7', 'until we', ''], ['G7', 'meet a-', ''], ['C', 'gain.', ''], ['C', '', ''],
    ],
  },
};

export function leerMelodia(txt, u) {
  let p = 0; const r = [];
  for (const x of txt.split(' ').filter(Boolean)) {
    const [n, d] = x.split(':'); const largo = +d * u;
    if (n !== 'r') r.push({ en: p, nota: midi(n), largo });
    p += largo;
  }
  return { notas: r, largo: p };
}
export const acordesDe = c => [...new Set(c.compases.flatMap(b => b[0].split(' ')))];

// ---------- Afinador: altura de una nota (método de McLeod) ----------
export function altura(x, fs, min = 150, max = 1000) {
  const n = x.length; let e = 0;
  for (let i = 0; i < n; i++) e += x[i] * x[i];
  if (Math.sqrt(e / n) < 0.004) return null;
  const a = Math.floor(fs / max), b = Math.ceil(fs / min), W = n - b - 2;
  const v = new Float32Array(b + 2);
  for (let t = 1; t < b + 2; t++) {
    let ac = 0, m = 0;
    for (let i = 0; i < W; i++) { const p = x[i], q = x[i + t]; ac += p * q; m += p * p + q * q; }
    v[t] = m ? 2 * ac / m : 0;
  }
  let t = 1; while (t < b && v[t] > 0) t++;      // salir del pico inicial
  const picos = []; let mejor = 0;
  for (t = Math.max(t, a); t <= b; t++)
    if (v[t] > 0 && v[t] >= v[t - 1] && v[t] > v[t + 1]) { picos.push(t); mejor = Math.max(mejor, v[t]); }
  if (mejor < 0.85) return null;
  const k = picos.find(p => v[p] >= 0.93 * mejor);
  const d = (v[k - 1] - v[k + 1]) / (2 * (v[k - 1] - 2 * v[k] + v[k + 1]) || 1);
  return { hz: fs / (k + d), claridad: mejor };
}

export function cuerdaCercana(f, afin = 'alta') {
  const m = 69 + 12 * Math.log2(f / 440); let mejor = null;
  AFINACION[afin].forEach((s, i) => {
    const cents = (m - s) * 100;
    if (!mejor || Math.abs(cents) < Math.abs(mejor.cents)) mejor = { cuerda: i, cents, nota: s };
  });
  return mejor;
}

// ---------- Reconocer un acorde ----------
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let l = 2; l <= n; l <<= 1) {
    const an = -2 * Math.PI / l, cr = Math.cos(an), ci = Math.sin(an), h = l >> 1;
    for (let i = 0; i < n; i += l) {
      let wr = 1, wi = 0;
      for (let k = 0; k < h; k++) {
        const p = i + k, q = p + h, tr = re[q] * wr - im[q] * wi, ti = re[q] * wi + im[q] * wr;
        re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
        const w = wr * cr - wi * ci; wi = wr * ci + wi * cr; wr = w;
      }
    }
  }
}

// Energía de cada una de las 12 notas entre 180 y 1100 Hz, o null si hay silencio.
export function croma(x, fs) {
  const n = 1 << Math.floor(Math.log2(x.length)), re = new Float64Array(n), im = new Float64Array(n);
  let e = 0;
  for (let i = 0; i < n; i++) { e += x[i] * x[i]; re[i] = x[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n)); }
  if (Math.sqrt(e / n) < 0.004) return null;
  fft(re, im);
  const c = new Float64Array(12), paso = fs / n;
  for (let i = Math.ceil(180 / paso); i * paso < 1100; i++) {
    const m = Math.hypot(re[i], im[i]);
    if (m < Math.hypot(re[i - 1], im[i - 1]) || m < Math.hypot(re[i + 1], im[i + 1])) continue; // sólo picos
    const f = i * paso, p = 69 + 12 * Math.log2(f / 440);
    c[((Math.round(p) % 12) + 12) % 12] += Math.sqrt(m) * (f > 560 ? 0.45 : 1);
  }
  const s = Math.hypot(...c); return s ? c.map(v => v / s) : null;
}

function plantilla(acorde) {
  const c = new Float64Array(12);
  for (const n of notasDe(acorde)) { c[n % 12] += 1; c[(n + 7) % 12] += 0.12; }
  for (let i = 0; i < 12; i++) c[i] = Math.sqrt(c[i]);
  const s = Math.hypot(...c); return c.map(v => v / s);
}
const PLANTILLAS = Object.fromEntries(Object.keys(ACORDES).map(a => [a, plantilla(a)]));

// Acordes ordenados del más al menos parecido.
export function parecidos(c) {
  return Object.entries(PLANTILLAS)
    .map(([a, p]) => ({ acorde: a, puntaje: p.reduce((s, v, i) => s + v * c[i], 0) }))
    .sort((x, y) => y.puntaje - x.puntaje);
}

// ---------- Cuerda pulsada (Karplus-Strong) ----------
export function cuerda(m, fs, seg = 2.2) {
  const f = hz(m), n = Math.floor(fs * seg), y = new Float32Array(n);
  const per = fs / f - 0.5, N = Math.floor(per), fr = per - N, buf = new Float32Array(N + 1);
  let s = m * 7919 + 1; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647 * 2 - 1;
  let lp = 0;
  for (let i = 0; i <= N; i++) { lp += 0.55 * (azar() - lp); buf[i] = lp; }      // púa blanda: el dedo
  const pos = Math.floor(N * 0.22), ini = buf.slice();
  for (let i = 0; i <= N; i++) buf[i] = ini[i] - ini[(i + pos) % (N + 1)];
  let med = 0; for (const v of buf) med += v; med /= N + 1;
  for (let i = 0; i <= N; i++) buf[i] -= med;
  const g = 0.001 ** (1 / (f * 1.9));                                            // cae 60 dB en 1,9 s
  let ant = 0, pico = 0;
  for (let i = 0; i < n; i++) {
    let v;
    if (i <= N) v = buf[i];
    else {
      const a = y[i - N], b = i - N - 1 >= 0 ? y[i - N - 1] : 0, x = a * (1 - fr) + b * fr;
      v = g * 0.5 * (x + ant); ant = x;
    }
    y[i] = v; pico = Math.max(pico, Math.abs(v));
  }
  for (let i = 0; i < n; i++) y[i] *= 0.5 / pico * Math.min(1, (n - i) / (fs * 0.1));
  return y;
}

// ¿Lo que suena es este acorde? Tolera un empate con un acorde casi igual (C y C7, por ejemplo).
export function coincide(c, acorde) {
  const p = parecidos(c), yo = p.find(x => x.acorde === acorde);
  return yo.puntaje > 0.8 && p[0].puntaje - yo.puntaje < 0.015;
}
