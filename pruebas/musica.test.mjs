import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../apps/web/js/musica.js';
import { TABS, leerTab } from '../apps/web/js/tabs.js';

const FS = 48000;
const mezcla = notas => {
  const y = new Float32Array(FS);
  notas.forEach((n, i) => { const c = M.cuerda(n, FS), d = Math.floor(i * 0.012 * FS); for (let k = d; k < y.length; k++) y[k] += c[k - d] * 0.4; });
  return y;
};

test('cada diagrama contiene exactamente notas de su acorde', () => {
  for (const a of Object.keys(M.ACORDES)) {
    const debe = M.clases(a), hay = new Set(M.notasDe(a).map(n => n % 12));
    for (const n of hay) assert.ok(debe.includes(n), `${a} tiene una nota ajena`);
    assert.ok(hay.size >= 3, `${a} está incompleto`);
    M.ACORDES[a].t.forEach((t, i) => assert.equal(t === 0, M.ACORDES[a].d[i] === 0, `${a}: dedo sin traste`));
  }
});

test('las canciones llenan cada compás y usan acordes conocidos', () => {
  for (const [id, c] of Object.entries(M.CANCIONES)) c.compases.forEach(([ac, , mel], i) => {
    for (const a of ac.split(' ')) assert.ok(M.ACORDES[a], `${id}: ${a}`);
    if (mel) assert.equal(M.leerMelodia(mel, c.u).largo, M.COMPAS[c.compas].largo, `${id} compás ${i + 1}`);
  });
});

test('los rasguidos miden lo que mide el compás', () => {
  for (const r of Object.values(M.RASGUIDOS)) for (const [c, p] of Object.entries(r)) assert.equal(p.length, M.COMPAS[c].largo);
});

test('el afinador mide con menos de 3 cents de error, también desafinado', () => {
  for (const f0 of [196, 261.63, 329.63, 392, 440]) for (const cents of [-60, -20, 0, 20, 60]) {
    const f = f0 * 2 ** (cents / 1200), x = new Float32Array(4096);
    for (let i = 0; i < x.length; i++) for (let h = 1; h < 6; h++) x[i] += 0.2 / h * Math.sin(2 * Math.PI * f * h * i / FS + h);
    const r = M.altura(x, FS); assert.ok(r, `sin lectura en ${f}`);
    assert.ok(Math.abs(1200 * Math.log2(r.hz / f)) < 3, `${f} -> ${r.hz}`);
  }
});

test('la cuerda sintetizada suena afinada', () => {
  for (const m of [55, 60, 64, 67, 69, 72]) {
    const r = M.altura(M.cuerda(m, FS).subarray(9600, 9600 + 4096), FS);
    assert.ok(Math.abs(1200 * Math.log2(r.hz / M.hz(m))) < 8, `${m} -> ${r.hz} (${M.hz(m)})`);
  }
});

const oir = (notas) => M.croma(mezcla(notas).subarray(4000, 4000 + 16384), FS);
test('reconoce todos los acordes sintetizados, con las dos afinaciones', () => {
  for (const afin of ['alta', 'baja']) for (const a of Object.keys(M.ACORDES))
    assert.ok(M.coincide(oir(M.notasDe(a, afin)), a), `${a} (${afin})`);
});

test('no da por bueno un acorde del camino cuando suena otro, ni con las cuerdas al aire', () => {
  const camino = ['C', 'Am', 'F', 'G7'];
  for (const a of [...camino, 'Am7', 'G', 'Dm']) for (const b of camino)
    if (a !== b) assert.ok(!M.coincide(oir(M.notasDe(a)), b), `suena ${a} y acepta ${b}`);
});

test('todas las tablaturas miden bien y entran en 12 trastes', () => {
  for (const [g, l] of Object.entries(TABS)) { assert.equal(l.length, 4, g); for (const t of l) for (const c of leerTab(t)) for (const x of c) for (const [, f] of x.puntos) assert.ok(f <= 12); }
});

test('el silencio no da lectura', () => {
  assert.equal(M.altura(new Float32Array(4096), FS), null);
  assert.equal(M.croma(new Float32Array(16384), FS), null);
});
