import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { deAhora } from '../apps/web/js/cancionero.js';
import { APRENDER, VERSION, renovar, DIAS, PRIMERO, elegir, otra, ejercicio, racha, regionDe } from '../apps/web/js/plan.js';
import { CANCIONES } from '../apps/web/js/musica.js';
import { TABS } from '../apps/web/js/tabs.js';

const ahora = JSON.parse(fs.readFileSync(new URL('../apps/web/datos/ahora.json', import.meta.url))).map(deAhora);
const lista = JSON.parse(fs.readFileSync(new URL('../apps/web/datos/indice.json', import.meta.url))).map(([id, titulo, , lengua, estilo, nivel, a, , , fama, q]) => ({ id, titulo, lengua, estilo, nivel, acordes: a.split(' '), fama, melodia: !!(q & 1), letra: !!(q & 2) })).concat(ahora), por = Object.fromEntries(lista.map(x => [x.id, x]));

test('120 días, cada uno con algo distinto para aprender', () => { assert.equal(APRENDER.length, DIAS); assert.equal(new Set(APRENDER.map(x => x.id)).size, DIAS); });
test('el camino elige una canción del nivel de la región cada día, sin repetir, para cualquier respuesta', () => {
  for (const nivel of ['cero', 'algo', 'toco']) for (const meta of ['casa', 'cantar', 'melodias']) for (const lengua of ['', 'es', 'en', 'hi']) for (const estilo of ['', 'tango', 'himnos']) {
    const desde = PRIMERO[nivel], c = elegir(lista, { meta, lengua, estilo, desde }), ids = Object.values(c);
    assert.equal(ids.length, DIAS - desde + 1); assert.ok(ids.length >= 90); assert.equal(new Set(ids).size, ids.length);
    for (const d in c) if (!CANCIONES[c[d]]) assert.equal(por[c[d]].nivel, regionDe(+d));
  }
});
test('el camino se arma con temas de ahora, y en castellano entran casi todos los que hay', () => {
  for (const lengua of ['', 'es', 'en', 'hi']) { const c = Object.values(elegir(lista, { meta: 'casa', lengua, estilo: '', desde: 1 })); assert.ok(c.every(k => por[k].ahora), lengua); assert.ok(c.slice(0, 3).every(k => por[k].acordes.length === 1)); if (lengua === 'es') assert.ok(c.filter(k => por[k].lengua === 'es').length > 55); }
});
test('quien pide un estilo tradicional lo recibe', () => { const c = Object.values(elegir(lista, { meta: 'casa', lengua: '', estilo: 'folk', desde: 1 })); assert.ok(c.every(k => !por[k].ahora || por[k].estilo === 'folk')); assert.ok(c.filter(k => por[k].estilo === 'folk').length > 80); });
test('un camino viejo conserva los días hechos y renueva el resto, una sola vez', () => {
  const p = { meta: 'casa', lengua: 'es', estilo: '', desde: 1, canciones: Object.fromEntries([...Array(DIAS)].map((_, i) => [i + 1, 'row'])) }, n = renovar(lista, p, d => d < 4);
  assert.equal(n.canciones[3], 'row'); assert.ok(por[n.canciones[4]].ahora); assert.equal(n.v, VERSION); assert.equal(renovar(lista, n, () => false), null);
});
test('se puede cambiar la canción del día por otra del mismo nivel', () => { const p = { meta: 'casa', lengua: 'es', estilo: '', desde: 1 }; p.canciones = elegir(lista, p); const n = otra(lista, p, 30, new Set(['C'])); assert.equal(por[n].nivel, 3); assert.ok(!Object.values(p.canciones).includes(n)); });
test('todos los ejercicios existen', () => { for (let d = 1; d <= DIAS; d++) { const e = ejercicio({}, d); if (e.tipo === 'tab') assert.ok(TABS[e.x][e.n - 1]); if (e.tipo === 'cambio') assert.notEqual(e.a, e.b); } });
test('los días seguidos se cuentan hasta hoy o hasta ayer', () => { const h = new Date(2026, 11, 26); assert.equal(racha({ 1: '2026-12-24', 2: '2026-12-25' }, h), 2); assert.equal(racha({ 1: '2026-12-24', 2: '2026-12-26' }, h), 1); assert.equal(racha({ 1: '2026-12-20' }, h), 0); });
