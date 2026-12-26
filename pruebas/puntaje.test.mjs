import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../apps/web/js/musica.js';

const FS = 48000, cuerdas = new Map();
const cuerda = n => cuerdas.get(n) || cuerdas.set(n, M.cuerda(n, FS)).get(n);

// Toca una canción entera con sonido sintetizado y la escucha igual que la app.
function tocar(id, { cambio = a => a, atraso = 0, temblor = 0, solo = () => true, bpm, callado, extra } = {}) {
  const c = M.CANCIONES[id], { largo, pulso } = M.COMPAS[c.compas], q = 60 / (bpm || c.bpm) / pulso, pat = M.RASGUIDOS[c.rasguido][c.compas], T0 = 0.5;
  const golpes = [], pulsos = [], x = new Float32Array(Math.ceil((T0 + c.compases.length * largo * q + 1) * FS)); let s = 7;
  const azar = () => (s = s * 16807 % 2147483647) / 2147483647 * 2 - 1;
  let ult = null;
  const sonar = (a, t) => { // cada cuerda se corta cuando se vuelve a tocar
    M.notasDe(a).forEach((n, i) => {
      const y = cuerda(n), k0 = Math.round((t + i * 0.011) * FS);
      if (ult) { const v = ult[i]; for (let k = 0; k < v.y.length; k++) { const p = v.k0 + k; if (p >= k0 && p < x.length) x[p] -= v.y[k] * 0.2; } }
      for (let k = 0; k < y.length && k0 + k < x.length; k++) x[k0 + k] += y[k] * 0.2;
      (ult2 ||= [])[i] = { y, k0 };
    }); ult = ult2; ult2 = null;
  }; let ult2 = null;
  for (let i = 0; i < c.compases.length * largo; i++) {
    const acs = c.compases[Math.floor(i / largo)][0].split(' '), a = acs[Math.floor((i % largo) / (largo / acs.length))], t = T0 + i * q;
    if (i % pulso === 0) pulsos.push({ t, fin: t + pulso * q, acorde: a });
    if (pat[i % largo] !== '-') { golpes.push(t); if (!callado && solo(i, largo)) sonar(cambio(a), t + atraso + temblor * azar()); }
    if (extra && !callado) sonar(cambio(a), t + q / 2);
  }
  for (let i = 0; i < x.length; i++) x[i] += 0.0008 * azar();                    // ruido de una pieza
  const vol = [], lecturas = [], h = M.PASO * FS;
  for (let k = 0; (k + 1) * h <= x.length; k++) vol.push({ t: (k + 1) * M.PASO, v: M.brillo(x, k * h, (k + 1) * h) });
  for (let k = 16384; k < x.length; k += 3360) lecturas.push({ t: k / FS, c: M.croma(x.subarray(k - 16384, k), FS) });
  return M.puntuar({ golpes, pulsos, ataques: M.ataques(vol), lecturas });
}

test('el mínimo es dos tercios del máximo', () => { assert.equal(M.MINIMO, 67); assert.ok(M.MINIMO >= M.MAXIMO * 2 / 3); });

test('tocar bien da casi el máximo en todas las canciones', () => {
  for (const id of Object.keys(M.CANCIONES)) { const r = tocar(id, { temblor: 0.03 }); assert.ok(r.total >= 88, `${id}: ${JSON.stringify([r.total, r.acordes, r.ritmo])}`); }
});
test('un atraso parejo del aparato no resta', () => {
  for (const atraso of [0.08, 0.18]) for (const id of ['row', 'saints']) { const r = tocar(id, { atraso }); assert.ok(r.total >= 88, `${id} ${atraso}: ${r.total}`); }
});
test('no se pasa con otro acorde, sin ritmo, con un rasguido por compás ni rasgueando de más', () => {
  const casos = {
    'todo con otro acorde': ['row', { cambio: () => 'F' }], 'siempre Do en Aloha': ['aloha', { cambio: () => 'C' }],
    'siempre Do en Saints': ['saints', { cambio: () => 'C' }],
    'un rasguido por compás': ['oda', { solo: (i, l) => i % l === 0 }], 'a destiempo': ['estrella', { temblor: 0.34 }], 'sin parar': ['frere', { extra: true }],
  };
  for (const [n, [id, op]] of Object.entries(casos)) { const r = tocar(id, op); assert.ok(r.total < M.MINIMO, `${n}: ${JSON.stringify([r.total, r.acordes, r.ritmo])}`); }
});
test('el silencio da cero', () => { const r = tocar('row', { callado: true }); assert.equal(r.total, 0); assert.equal(r.oido, false); });
