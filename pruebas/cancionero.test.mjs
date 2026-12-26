import test from 'node:test';
import assert from 'node:assert/strict';
import { leerAcorde, leerCancion, buscar } from '../apps/web/js/cancionero.js';

test('entiende acordes escritos de muchas maneras', () => {
  for (const [a, b] of [['C', 'C'], ['Lam', 'Am'], ['Sol7', 'G7'], ['F#m7', 'F#m7'], ['G#', 'Ab'], ['Sib', 'Bb'], ['C/E', 'C'], ['Bm7b5', 'Bm7b5'], ['CM7', 'Cmaj7'], ['Re#m', 'Ebm'], ['Dsus', 'Dsus4'], ['Mi', 'E'], ['Fa', 'F'], ['B°', 'Bdim'], ['hola', null], ['Dame', null], ['Solo', null], ['Amor', null], ['A', 'A']]) assert.equal(leerAcorde(a), b, a);
});
test('lee letra con acordes entre corchetes o en la línea de arriba', () => {
  assert.deepEqual(leerCancion('[C]Hola [Am]mundo\n[G7]chau'), [['C', 'Hola', ''], ['Am', 'mundo', ''], ['G7', 'chau', '']]);
  assert.deepEqual(leerCancion('Do      Lam\nHola    mundo\n\nF G\n'), [['C', 'Hola', ''], ['Am', 'mundo', ''], ['F', '', ''], ['G', '', '']]);
});
test('el buscador ordena por cantidad de acordes', () => {
  const x = (id, a, lengua, fama) => ({ id, titulo: id, busca: id, acordes: a.split(' '), nivel: 1, fama, lengua, estilo: 'folk', letra: true }), l = [x('tres', 'C F G', 'es', 9), x('uno', 'C', 'es', 1), x('dos', 'C G', 'en', 5)];
  assert.deepEqual(buscar(l, {}).map(c => c.id), ['uno', 'dos', 'tres']); assert.deepEqual(buscar(l, { orden: 'dificil' }).map(c => c.id), ['tres', 'dos', 'uno']);
  assert.deepEqual(buscar(l, { lengua: 'es', max: 1 }).map(c => c.id), ['uno']); assert.deepEqual(buscar(l, { saben: new Set(['C', 'G']) }).map(c => c.id), ['uno', 'dos']);
});
