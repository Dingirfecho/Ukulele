import test from 'node:test';
import assert from 'node:assert/strict';

const forma = v => Array.isArray(v) ? v.map(forma) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, forma(v[k])])) : typeof v === 'string' && v.trim() ? 'x' : assert.fail('texto vacío');
const cargar = async l => (await import(`../apps/web/textos/${l}.js`)).default;

test('los seis idiomas tienen exactamente los mismos textos', async () => {
  const es = forma(await cargar('es'));
  for (const l of ['en', 'pt', 'fr', 'el', 'hi']) assert.deepEqual(forma(await cargar(l)), es, l);
});
