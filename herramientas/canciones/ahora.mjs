// Pasa datos-fuente/ahora.txt (hechas a mano) y datos-fuente/choco.txt (hojas de ChoCo, ver choco.py) a apps/web/datos/ahora.json: busca el tono más cómodo en ukelele y reparte los temas en los doce niveles.
import fs from 'node:fs';
import { ACORDES } from '../../apps/web/js/musica.js';
import { digitar, transponer } from '../../apps/web/js/armonia.js';

const raiz = new URL('../../', import.meta.url), costo = a => { const x = ACORDES[a]; if (!x) throw new Error('No existe el acorde ' + a); const d = digitar(x.t); return d.dedos + (d.cejilla ? 2 : 0) + (Math.max(...x.t) > 3 ? 1.5 : 0); };
const tradicionales = new Set(JSON.parse(fs.readFileSync(new URL('apps/web/datos/indice.json', raiz))).map(x => x[0])), vistos = new Set();
const id = (t, a, mia) => { const s = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’ʻ.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); let k = s(t).slice(0, 30).replace(/-$/, ''); if (tradicionales.has(k) || vistos.has(k)) k = (k.slice(0, 18) + '-' + s(a).slice(0, mia ? 11 : 20)).replace(/--/, '-').replace(/-$/, ''); if (tradicionales.has(k) || vistos.has(k)) { let n = 2; while (tradicionales.has(k + '-' + n) || vistos.has(k + '-' + n)) n++; k += '-' + n; } vistos.add(k); return k; };
const leer = f => fs.readFileSync(new URL('datos-fuente/' + f, raiz), 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#'));
const temas = [...leer('ahora.txt').map(l => l + ' | M | 1000'), ...leer('choco.txt')].map(l => {
  const c = l.split(' | ').map(x => x.trim()); if (c.length !== 11) throw new Error('Mal escrita: ' + l);
  const [titulo, artista, anio, lengua, estilo, compas, bpm, rasguido, partes, fuente, difusion] = c, usa = [];
  for (const p of partes.split(' / ')) { const m = /^([IEPCUTa-d]) (.+?)(?: x(\d+))?$/.exec(p); if (!m) throw new Error('Parte mal escrita: ' + p); for (let i = 0; i < +(m[3] || 1); i++) m[2].split(' ').forEach(b => usa.push(b.split('+'))); }
  const planos = usa.flat(), distintos = [...new Set(planos)], peso = k => planos.reduce((s, a) => s + costo(transponer(a, k)), 0) / planos.length + 0.6 * Math.max(...distintos.map(a => costo(transponer(a, k)))) + Math.abs(k) * 0.02;
  const tono = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6].sort((a, b) => peso(a) - peso(b))[0];
  return { x: [id(titulo, artista, fuente === 'M'), titulo, artista, +anio, lengua, estilo, 0, +compas, +bpm, rasguido, tono, partes, fuente, +difusion], dif: distintos.length * 3 + peso(tono) * 1.6 + (planos.length / usa.length - 1) * 5 + bpm / 60 };
}).sort((a, b) => a.dif - b.dif);
temas.forEach((t, i) => { t.x[6] = 1 + Math.floor(i * 12 / temas.length); });
fs.writeFileSync(new URL('apps/web/datos/ahora.json', raiz), JSON.stringify(temas.map(t => t.x)));
const n = k => Object.entries(temas.reduce((m, t) => { m[t.x[k]] = (m[t.x[k]] || 0) + 1; return m; }, {})).map(e => e.join(' ')).join(', ');
console.log(temas.length, 'temas |', n(4), '|', n(5), '\nfáciles:', temas.slice(0, 10).map(t => t.x[1]).join(', '));
