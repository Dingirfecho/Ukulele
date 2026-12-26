import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APRENDER, DIAS, PRIMERO, elegir, otra, ejercicio, racha, regionDe } from '../apps/web/js/plan.js';
import { CANCIONES } from '../apps/web/js/musica.js';
import { TABS } from '../apps/web/js/tabs.js';

const lista = JSON.parse(fs.readFileSync(new URL('../apps/web/datos/indice.json', import.meta.url))).map(([id, titulo, , lengua, estilo, nivel, a, , , fama, q]) => ({ id, titulo, lengua, estilo, nivel, acordes: a.split(' '), fama, melodia: !!(q & 1), letra: !!(q & 2) })), por = Object.fromEntries(lista.map(x => [x.id, x]));

test('120 días, cada uno con algo distinto para aprender', () => { assert.equal(APRENDER.length, DIAS); assert.equal(new Set(APRENDER.map(x => x.id)).size, DIAS); });
test('el camino elige una canción del nivel de la región cada día, sin repetir, para cualquier respuesta', () => {
  for (const nivel of ['cero', 'algo', 'toco']) for (const meta of ['casa', 'cantar', 'melodias']) for (const lengua of ['', 'es', 'en', 'hi']) for (const estilo of ['', 'tango', 'himnos']) {
    const desde = PRIMERO[nivel], c = elegir(lista, { meta, lengua, estilo, desde }), ids = Object.values(c);
    assert.equal(ids.length, DIAS - desde + 1); assert.ok(ids.length >= 90); assert.equal(new Set(ids).size, ids.length);
    for (const d in c) if (!CANCIONES[c[d]]) assert.equal(por[c[d]].nivel, regionDe(+d));
  }
});
test('en castellano, la mayoría de los primeros tres meses se canta en castellano', () => { const c = elegir(lista, { meta: 'cantar', lengua: 'es', estilo: '', desde: 1 }); assert.ok(Object.entries(c).filter(([d, k]) => d <= 90 && por[k]?.lengua === 'es').length > 60); });
test('se puede cambiar la canción del día por otra del mismo nivel', () => { const p = { meta: 'casa', lengua: 'es', estilo: '', desde: 1 }; p.canciones = elegir(lista, p); const n = otra(lista, p, 30, new Set(['C'])); assert.equal(por[n].nivel, 3); assert.ok(!Object.values(p.canciones).includes(n)); });
test('todos los ejercicios existen', () => { for (let d = 1; d <= DIAS; d++) { const e = ejercicio({}, d); if (e.tipo === 'tab') assert.ok(TABS[e.x][e.n - 1]); if (e.tipo === 'cambio') assert.notEqual(e.a, e.b); } });
test('los días seguidos se cuentan hasta hoy o hasta ayer', () => { const h = new Date(2026, 11, 26); assert.equal(racha({ 1: '2026-12-24', 2: '2026-12-25' }, h), 2); assert.equal(racha({ 1: '2026-12-24', 2: '2026-12-26' }, h), 1); assert.equal(racha({ 1: '2026-12-20' }, h), 0); });
