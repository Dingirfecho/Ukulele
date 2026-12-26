import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as M from '../apps/web/js/musica.js';
import * as H from '../apps/web/js/armonia.js';

test('la biblioteca tiene los 192 acordes, con sus notas y con dedos posibles', () => {
  for (const r of H.RAICES) for (const k of H.TIPOS) {
    const a = r + k, { t, d } = M.ACORDES[a], pcs = M.clases(a), suenan = new Set(M.notasDe(a).map(n => n % 12));
    for (const x of suenan) assert.ok(pcs.includes(x), `${a}: nota ajena`);
    if (!H.esFacil(a)) assert.ok(pcs.length > 4 ? suenan.size >= 4 : suenan.size === pcs.length, `${a}: faltan notas ${t}`);
    const p = t.filter(Boolean); assert.ok(!p.length || Math.max(...p) - Math.min(...p) <= 3, a); assert.ok(Math.max(...d) <= 4, a);
    t.forEach((f, i) => assert.equal(!!f, !!d[i], a));
    t.forEach((f, i) => t.forEach((g, j) => { if (f && g && d[i] === d[j]) assert.equal(f, g, `${a}: un dedo en dos trastes`); if (f && g && d[i] < d[j]) assert.ok(f <= g, `${a}: dedos cruzados ${t} ${d}`); }));
  }
});
test('el micrófono reconoce cada acorde de la biblioteca y no lo confunde con su vecino', () => {
  const fs = 44100, suena = ns => { const x = new Float32Array(16384); ns.forEach((n, k) => { const y = M.cuerda(n, fs); for (let i = 0; i < x.length; i++) x[i] += 0.3 * y[i + 4000 - k * 700]; }); return M.croma(x, fs); };
  let mal = [];
  for (const r of H.RAICES) for (const k of H.TIPOS) { const c = suena(M.notasDe(r + k)); if (!M.coincide(c, r + k)) mal.push(r + k); if (!['6', 'm7', 'm7b5', 'm6', 'sus2', 'sus4', 'aug', 'dim7'].includes(k)) assert.ok(!M.coincide(c, H.transponer(r + k, 1)), r + k); }
  assert.deepEqual(mal, []);
});
test('familias y escalas', () => {
  assert.deepEqual(H.familia('C', 'mayor').map(x => x.acorde), ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim']);
  assert.deepEqual(H.familia('A', 'menor').map(x => x.acorde), ['Am', 'Bdim', 'C', 'Dm', 'Em', 'F', 'G']);
  assert.deepEqual(H.nombres('D', H.ESCALAS.mayor), ['D', 'E', 'F#', 'G', 'A', 'B', 'C#']); assert.deepEqual(H.nombres('F', H.ESCALAS.mayor), ['F', 'G', 'A', 'Bb', 'C', 'D', 'E']);
  for (const r of H.RAICES) for (const e in H.ESCALAS) for (const n of H.subida(r, e)) { assert.equal(M.AFINACION.alta[n.cuerda] + n.traste, n.nota); assert.ok(n.traste >= 0 && n.traste <= 14); }
  for (const r of H.RAICES) for (const m of ['mayor', 'menor']) H.VUELTAS[m].forEach((_, i) => H.vueltaDe(r, m, i).forEach(a => assert.ok(M.ACORDES[a], a)));
});
test('cancionero: más de 3.000 canciones, todas completas y con acordes que existen', () => {
  const D = new URL('../apps/web/datos/', import.meta.url), idx = JSON.parse(readFileSync(new URL('indice.json', D))), todo = {};
  for (const f of readdirSync(D)) if (/^c\d+/.test(f)) Object.assign(todo, JSON.parse(readFileSync(new URL(f, D))));
  assert.ok(idx.length >= 3000); assert.equal(new Set(idx.map(x => x[0])).size, idx.length);
  for (const [id, titulo, , , , nivel, acordes, compas] of idx) {
    const c = todo[id]; assert.ok(c && titulo && /^[a-z0-9-]{1,32}$/.test(id), id); assert.ok(nivel >= 1 && nivel <= 12); assert.equal(c[0], compas);
    for (const a of acordes.split(' ')) assert.ok(M.ACORDES[a], `${id}: ${a}`);
    const { largo } = M.COMPAS[compas]; for (const [ac, , mel] of c[2]) { assert.ok(ac.split(' ').every(a => acordes.split(' ').includes(a)), id); if (mel) assert.ok(M.leerMelodia(mel, 1).largo <= largo + 0.06, `${id}: ${mel}`); }
  }
});
