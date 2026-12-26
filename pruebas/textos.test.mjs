import test from 'node:test';
import assert from 'node:assert/strict';
import { TEORIA } from '../apps/web/js/plan.js';
import { TIPOS, ESCALAS } from '../apps/web/js/armonia.js';

const llaves = s => [...s.matchAll(/\{\w\}/g)].map(m => m[0]).sort().join('');
const forma = v => Array.isArray(v) ? v.map(forma) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, forma(v[k])])) : typeof v === 'string' && v.trim() ? 'x' + llaves(v) : assert.fail('texto vacío');
const cargar = async l => (await import(`../apps/web/textos/${l}.js`)).default;

for (const carpeta of ['', 'mas/', 'teoria/', 'personaje/']) test(`los seis idiomas tienen exactamente los mismos textos: ${carpeta || 'base'}`, async () => {
  const es = forma(await cargar(carpeta + 'es'));
  for (const l of ['en', 'pt', 'fr', 'el', 'hi']) {
    const v = await cargar(carpeta + l);
    if (carpeta === 'personaje/') { assert.deepEqual(Object.keys(v.beings).sort(), Object.keys((await cargar('personaje/es')).beings).sort(), l); assert.deepEqual(forma(v.look), es.look, l); } else assert.deepEqual(forma(v), es, l);
  }
});
test('hay texto para cada lectura, tipo de acorde, escala y región', async () => {
  const m = await cargar('mas/es'), t = await cargar('teoria/es');
  assert.deepEqual(Object.keys(t).sort(), [...TEORIA].sort());
  assert.deepEqual(Object.keys(m.aco.tipos).sort(), TIPOS.map(k => k || 'M').sort());
  assert.deepEqual(Object.keys(m.esc.n).sort(), Object.keys(ESCALAS).sort());
  assert.equal(m.regiones.length, 12);
});
