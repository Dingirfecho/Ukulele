import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ACORDES, RASGUIDOS } from '../apps/web/js/musica.js';
import { leerAcorde, leerCancion, buscar, enlacesLetra, deAhora, enTono } from '../apps/web/js/cancionero.js';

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
test('los temas de ahora: sólo acordes, todos existen en cualquier tono y los números de los textos son ciertos', async () => {
  const filas = JSON.parse(fs.readFileSync(new URL('../apps/web/datos/ahora.json', import.meta.url))), l = filas.map(deAhora);
  assert.equal(new Set(l.map(x => x.id)).size, l.length);
  for (const f of l) { const e = enlacesLetra(f); assert.equal(new URL(e.sitio).searchParams.get('q'), `${f.titulo} ${f.artista}`); assert.ok(new URL(e.buscador).searchParams.get('q').startsWith(f.titulo)); }
  assert.equal(enlacesLetra({ letra: true, lengua: 'es', titulo: 'x', origen: 'Trad.' }), null);
  for (const f of l) {
    assert.match(f.id, /^[a-z0-9-]{1,40}$/); assert.ok(RASGUIDOS[f.rasguido][f.compas], f.titulo); assert.ok(f.bpm >= 40 && f.bpm <= 200, f.titulo); assert.ok(f.nivel >= 1 && f.nivel <= 12);
    for (let k = -6; k <= 6; k++) for (const [a, parte, mel] of enTono(f, k).compases) { a.split(' ').forEach(x => assert.ok(ACORDES[x], f.titulo + ' ' + x)); assert.match(parte, /^[IEPCUTa-d]?$/); assert.equal(mel, ''); }
  }
  for (const i of ['es', 'en', 'pt', 'fr', 'el', 'hi']) { const t = fs.readFileSync(new URL(`../apps/web/textos/mas/${i}.js`, import.meta.url), 'utf8'); assert.ok(t.includes(l.length.toLocaleString('en')) || t.replace(/(\d)[.\s](?=\d{3})/g, '$1').includes(String(l.length)), i); for (const f of l) assert.ok('MIB'.includes(f.fuente)); for (const f of l) assert.ok(t.includes(f.estilo + ':')); }
});
