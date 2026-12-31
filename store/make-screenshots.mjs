// Rehace las capturas de las tiendas, el ícono y el banner de Google Play, en los seis idiomas.
// Uso: servir apps/web en el puerto 8098 y correr: PLAYWRIGHT=<carpeta con node_modules/playwright> node store/make-screenshots.mjs
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cuerda, notasDe } from '../apps/web/js/musica.js';
import { VERSION } from '../apps/web/js/plan.js';
import { DEFAULT } from '../apps/web/js/mundo/people.js';

const { chromium } = createRequire((process.env.PLAYWRIGHT || process.cwd()) + '/')('playwright');
const URL_WEB = 'http://localhost:8098/index.html', OUT = new URL('screenshots/', import.meta.url).pathname;
const LEMAS = {
  en: ['120 days, one path', 'Create your character', 'Score every song', 'It hears your chords', 'Tabs in 7 genres', '16 scales to explore', 'Tune in seconds'],
  es: ['120 días, un camino', 'Crea tu personaje', 'Puntaje en cada canción', 'Escucha tus acordes', 'Tabs en 7 géneros', '16 escalas por explorar', 'Afina en segundos'],
  pt: ['120 dias, um caminho', 'Crie seu personagem', 'Pontos em cada música', 'Escuta seus acordes', 'Tabs em 7 gêneros', '16 escalas para explorar', 'Afine em segundos'],
  fr: ['120 jours, un parcours', 'Créez votre personnage', 'Un score par chanson', 'Elle écoute vos accords', 'Des tabs en 7 genres', '16 gammes à explorer', 'Accordez en un instant'],
  el: ['120 μέρες, μία διαδρομή', 'Φτιάξε τη μορφή σου', 'Βαθμός σε κάθε τραγούδι', 'Ακούει τις συγχορδίες σου', 'Tabs σε 7 είδη', '16 κλίμακες', 'Κούρδισε αμέσως'],
  hi: ['120 दिन, एक सफ़र', 'अपना पात्र बनाएँ', 'हर गाने पर स्कोर', 'आपके कॉर्ड सुनता है', '7 शैलियों में टैब', '16 स्केल', 'झटपट सुर मिलाएँ'],
};
const NOMBRES = ['1-camino', '2-personaje', '3-cancion', '4-acorde', '5-tabs', '6-escalas', '7-afinador'];
const APARATOS = { iphone: [440, 956, 3], android: [360, 720, 3], ipad: [1032, 1376, 2] };

// Micrófono simulado: un acorde de Do y una cuerda Mi, para mostrar los aciertos.
function wav(notas, archivo) {
  const fs = 48000, y = new Float32Array(fs * 2), b = Buffer.alloc(44 + y.length * 2);
  notas.forEach((n, i) => cuerda(n, fs).forEach((v, k) => { const p = k + i * 580; if (p < y.length) y[p] += v * 0.5; }));
  b.write('RIFF'); b.writeUInt32LE(36 + y.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(fs, 24); b.writeUInt32LE(fs * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(y.length * 2, 40);
  y.forEach((v, i) => b.writeInt16LE(Math.max(-1, Math.min(1, v)) * 32000 | 0, 44 + i * 2)); writeFileSync(archivo, b); return archivo;
}
const abrir = w => chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required', `--use-file-for-fake-audio-capture=${w}`] });
const conC = await abrir(wav(notasDe('C'), '/tmp/uke-c.wav')), conE = await abrir(wav([64], '/tmp/uke-e.wav'));
const css = readFileSync(new URL('../apps/web/fuentes.css', import.meta.url), 'utf8').replaceAll('url(fuentes/', 'url(http://localhost:8098/fuentes/');

async function idioma(l, aparato) {
  const [W, H, k] = APARATOS[aparato], alto = Math.round(H * (aparato === 'ipad' ? 0.12 : 0.155)), dir = `${OUT}${l}/${aparato}/`; mkdirSync(dir, { recursive: true });
  const op = { viewport: { width: W - (aparato === 'ipad' ? 72 : 32), height: H - alto }, deviceScaleFactor: k, locale: l, permissions: ['microphone'] };
  const [a, e] = await Promise.all([conC.newContext(op), conE.newContext(op)]), pa = await a.newPage(), pe = await e.newPage(), fotos = [];
  // Una persona que va por el día 24, con canciones tradicionales: en las capturas no aparecen títulos ni artistas con dueño.
  const dia = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), pone = (k, v) => [`uku-${k}`, JSON.stringify(v)];
  const tradis = ['row', 'frere', 'oda', 'saints'], datos = [pone('ajustes', { idioma: l }), pone('puntos', { row: 91, frere: 84, oda: 78 }),
    pone('plan', { v: VERSION, meta: 'casa', lengua: '', estilo: '', nivel: 'cero', minutos: 20, hora: '19:00', desde: 1, canciones: Object.fromEntries([...Array(120)].map((_, i) => [i + 1, tradis[i % 4]])) }),
    pone('personaje', { ...DEFAULT, name: 'Maya' }), pone('dias', Object.fromEntries([...Array(23)].map((_, i) => [i + 1, dia(23 - i)]))),
    pone('hechos', [...Array(16)].map((_, i) => `leccion-${i + 1}`).concat([...Array(23)].map((_, i) => `dia-${i + 1}`), 'tab-blues-1'))];
  for (const c of [a, e]) await c.addInitScript(d => d.forEach(([k, v]) => localStorage.setItem(k, v)), datos);
  const foto = async p => fotos.push((await p.screenshot({ type: 'jpeg', quality: 95 })).toString('base64'));
  const ir = async (p, h) => { await p.goto(`${URL_WEB}?${h}#${h}`); await p.waitForSelector('main section'); await p.evaluate(() => document.fonts.ready); };
  await ir(pa, 'camino'); await pa.waitForSelector('.mapa3d'); await pa.waitForTimeout(2500); await foto(pa);
  await ir(pa, 'personaje'); await pa.waitForSelector('canvas'); await pa.waitForTimeout(1500); await foto(pa);
  const ps = await a.newPage(); await ps.addInitScript({ path: new URL('persona.js', import.meta.url).pathname });   // toca Frère Jacques y se saltea algún rasguido
  await ir(ps, 'cancion-frere'); await ps.evaluate(() => { persona.toca = n => n % 7 !== 5; }); await ps.fill('#bpm', '140'); await ps.click('.medir'); await ps.waitForSelector('.nota.si');
  await ps.evaluate(() => { document.querySelector('.punt').scrollIntoView({ block: 'start' }); }); await ps.waitForTimeout(700); await foto(ps); await ps.close();
  await ir(pa, 'acorde-C'); await pa.click('[data-q=mic]'); await pa.waitForSelector('.estado.si'); await foto(pa);
  await ir(pa, 'tab-blues-3'); await pa.click('.play'); await pa.waitForFunction(() => document.querySelectorAll('.tab.on')[0]?.dataset.b === '0' && document.querySelector('.tab g.on:nth-of-type(4)')); await foto(pa);
  await ir(pa, 'escala-A-blues'); await pa.waitForTimeout(400); await foto(pa);
  await ir(pe, 'afinador'); await pe.click('#mic'); await pe.waitForSelector('.estado.si'); await pe.waitForTimeout(250); await foto(pe);
  const p = await a.newPage(); await p.setViewportSize({ width: W, height: H });
  for (const [i, f] of fotos.entries()) {
    const osc = i % 2; await p.goto('http://localhost:8098/privacidad.html');
    await p.setContent(`<html lang="${l}"><style>${css}body{margin:0;height:${H}px;overflow:hidden;background:${osc ? '#0A0A0A' : '#FF3D00'};color:${osc ? '#F2EFE6' : '#0A0A0A'}}h1{height:${alto}px;margin:0;display:grid;place-items:center;text-align:center;font:700 ${aparato === 'ipad' ? 62 : W / 12.5}px/1.1 'Space Grotesk','Commissioner','Noto Sans Devanagari';letter-spacing:${l === 'hi' ? 0 : '-.03em'};padding:0 12px;box-sizing:border-box}img{display:block;margin:auto;width:${op.viewport.width - 4}px;border:2px solid #0A0A0A;border-bottom:0}</style><h1>${LEMAS[l][i]}</h1><img src="data:image/jpeg;base64,${f}">`);
    await p.evaluate(() => Promise.all([document.fonts.ready, document.querySelector('img').decode()])); await p.screenshot({ path: `${dir}${NOMBRES[i]}.jpg`, type: 'jpeg', quality: 88 });
  }
  await a.close(); await e.close();
}
// APARATO=ipad rehace sólo las de ese aparato; IDIOMA=en, sólo las de ese idioma.
for (const ap of process.env.APARATO ? [process.env.APARATO] : Object.keys(APARATOS)) for (const grupo of process.env.IDIOMA ? [[process.env.IDIOMA]] : [['en', 'es', 'pt'], ['fr', 'el', 'hi']]) await Promise.all(grupo.map(l => idioma(l, ap)));

const p = await conC.newPage({ viewport: { width: 1024, height: 500 } }); await p.goto(`${URL_WEB}#camino`); await p.waitForSelector('.uke');
const uke = await p.evaluate(() => document.querySelector('.uke').outerHTML), est = readFileSync(new URL('../apps/web/estilo.css', import.meta.url), 'utf8');
await p.setContent(`<style>${css}${est}body{background-color:#E8E3D4;overflow:hidden;height:500px}h1{font-size:82px;position:absolute;left:52px;top:44px;font-weight:700}h1 i{color:#FF3D00;font-style:normal}.uke{position:absolute;left:-20px;top:118px;height:400px!important;width:1080px!important}</style><h1>uke path<i>/</i></h1>${uke}`);
await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: new URL('play-banner-1024x500.png', import.meta.url).pathname });
await Promise.all([conC.close(), conE.close()]);
