import { AFINACION, CANCIONES, COMPAS, RASGUIDOS, partes, notasDe, leerMelodia, altura, cuerdaCercana, croma, coincide, ataques, puntuar, alinear, casar, MINIMO, MAXIMO } from './musica.js';
import { TABS, GENEROS, leerTab, notasGolpe } from './tabs.js';
import { audio, pulsar, rasguear, Reproductor, Microfono } from './sonido.js';
import { ukelele, dedos, diagrama, compasTab, yCuerda } from './dibujos.js';
import * as C from './cuenta.js';
import './armonia.js';
import biblioteca from './biblioteca.js';
import viaje from './viaje.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const IDIOMAS = { en: 'English', es: 'Español', pt: 'Português', fr: 'Français', el: 'Ελληνικά', hi: 'हिन्दी' };
const SECCIONES = ['camino', 'canciones', 'acordes', 'teoria', 'afinador'];
const vista = $('#vista');
let T, limpiar = [], recuperando = false;

// Nombre de las notas como se dicen en cada idioma: en inglés e hindi, letras.
const SOLFEO = { es: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], pt: ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'], fr: ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'], el: ['Ντο', 'Ρε', 'Μι', 'Φα', 'Σολ', 'Λα', 'Σι'] };
const decir = letra => { const s = SOLFEO[C.ajustes.idioma]; return s ? s['CDEFGAB'.indexOf(letra[0])] + letra.slice(1).replace('b', '♭').replace('#', '♯') : ''; };
const decirAcorde = a => { const p = partes(a), d = decir(p.letra); return d && d + p.tipo; };
const cuerdaNota = i => AFINACION[C.ajustes.afinacion][i];

// ---------- Lecciones: qué herramienta acompaña a cada texto ----------
const vuelta = (acordes, rasguido = 'abajo', bpm = 70) => ({ compas: 4, bpm, u: 2, rasguido, compases: acordes.map(a => [a, '', '']) });
const LECCIONES = [
  { partes: 1 }, { afinador: 1 }, { acorde: 'C' }, { cancion: 'row' },
  { acorde: 'Am' }, { acorde: 'F' }, { pista: vuelta(['C', 'Am', 'F', 'C']) }, { pista: vuelta(['C', 'C', 'Am', 'Am'], 'vaiven') },
  { acorde: 'G7' }, { cancion: 'oda' }, { cancion: 'estrella', bpm: 66 }, { pista: vuelta(['C', 'Am', 'F', 'G7'], 'vaiven', 76) },
  { pista: vuelta(['C', 'C', 'C', 'C'], 'isla', 72) }, { cancion: 'saints', bpm: 92 }, { cancion: 'grace' }, { cancion: 'aloha' },
];
const hecho = id => C.hechos.has(id);
// Una canción se pasa con 2/3 del puntaje máximo; lo que sigue en el camino queda cerrado hasta entonces.
const pasada = k => (C.puntos[k] ?? 0) >= MINIMO;
const traba = n => C.plan?.desde > 1 ? 0 : LECCIONES.findIndex((L, i) => i < n - 1 && L.cancion && !pasada(L.cancion)) + 1;          // lección que falta para abrir la n
const lista = n => { const c = LECCIONES[n - 1].cancion; return hecho('leccion-' + n) && (!c || pasada(c)); };
const proxima = () => LECCIONES.findIndex((_, i) => !lista(i + 1)) + 1;
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const con = (t, d) => t.replace(/\{(\w)\}/g, (_, k) => d[k] ?? '');

// ---------- Ukelele que se toca ----------
function montarUke(el, acorde) {
  let notas = AFINACION.alta.slice(), y0 = null;
  const poner = a => { $('.dedos', el).innerHTML = a ? dedos(a) : ''; notas = a ? notasDe(a, C.ajustes.afinacion) : AFINACION.alta.slice(); };
  const vibra = i => {
    const p = $(`[data-c="${i}"]`, el), t0 = performance.now(), y = yCuerda(i);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    p.t0 = t0;
    (function paso(t) {
      const s = (t - t0) / 1000; if (p.t0 !== t0) return;
      const d = s > 0.9 ? 0 : 7 * Math.exp(-4.5 * s) * Math.cos(s * 95);
      p.setAttribute('d', `M${i % 3 ? 35 : -21},${y}H90Q480,${y + d * 2} 872,${y}`); if (d) requestAnimationFrame(paso);
    })(t0);
  };
  const toca = (i, vol = 0.55) => { pulsar(notas[i], 0, vol); vibra(i); };
  const z = $('.zona', el), svg = $('svg', el);
  const aY = e => { const m = svg.getScreenCTM(); return (e.clientY - m.f) / m.d; };
  const cruza = (a, b) => { const c = [0, 1, 2, 3].filter(i => (yCuerda(i) - a) * (yCuerda(i) - b) <= 0 && a !== b); if (b < a) return c; return c.reverse(); };
  z.addEventListener('pointerdown', e => { z.setPointerCapture?.(e.pointerId); y0 = aY(e); const i = [0, 1, 2, 3].find(i => Math.abs(yCuerda(i) - y0) < 9); if (i !== undefined) toca(i); });
  z.addEventListener('pointermove', e => { const y = aY(e); if (y0 !== null) cruza(y0, y).forEach(i => toca(i)); y0 = y; });
  for (const ev of ['pointerleave', 'pointerup', 'pointercancel']) z.addEventListener(ev, e => { if (ev !== 'pointerup' || e.pointerType !== 'mouse') y0 = null; });
  poner(acorde);
  return { poner, rasguea() { rasguear(notas); [0, 1, 2, 3].forEach(i => setTimeout(() => vibra(i), i * 28)); } };
}

// ---------- Micrófono compartido por afinador y acordes ----------
async function escuchar(alLeer, alFallar) {
  const mic = new Microfono(); let vivo = true, r;
  const parar = () => { vivo = false; clearInterval(r); mic.cerrar(); };
  limpiar.push(parar);
  try { await mic.abrir(); } catch { parar(); alFallar(); return null; }
  if (!vivo) { mic.cerrar(); return null; }
  r = setInterval(() => alLeer(mic), 70);
  return parar;
}

function montarAfinador(el) {
  const A = T.afinador;
  el.innerHTML = `<div class="panel"><svg class="aguja" viewBox="0 0 400 214" aria-hidden="true"><path class="cen" d="M200,200L184,20A181,181 0 0 1 216,20Z"/><path class="arco" d="M27,150A180,180 0 0 1 373,150"/>
    ${[-50, -25, 0, 25, 50].map(c => `<path class="arco" d="M200,20v14" transform="rotate(${c * 1.4} 200 200)"/>`).join('')}<path id="ag" d="M200,196V40" style="transform:rotate(-70deg)"/><rect x="140" y="112" width="120" height="102" fill="#F2EFE6" stroke="#0A0A0A" stroke-width="2"/><text id="nota" x="200" y="172">–</text><text id="cents" class="s" x="200" y="200"></text></svg>
    <p class="estado" id="est" role="status" style="margin:auto;text-align:center">&nbsp;</p>
    <div class="fila" style="justify-content:center"><button class="b a" id="mic">${A.abrir}</button><select id="afin" aria-label="${T.cuenta.afin}"><option value="alta">${A.alta}</option><option value="baja">${A.grave}</option></select></div><p class="chico" style="margin:auto;text-align:center">${A.privado}</p></div>
    <div><p style="margin-bottom:12px">${A.oido}</p><div class="cuerdas">${[0, 1, 2, 3].map(i => `<button class="b" data-i="${i}">${'GCEA'[i]}<small>${decir('GCEA'[i]) || 4 - i}</small></button>`).join('')}</div></div>`;
  const ag = $('#ag', el), est = $('#est', el), boton = $('#mic', el), afin = $('#afin', el); let parar = null, ult = 0, suave = null, cual = null;
  afin.value = C.ajustes.afinacion; afin.onchange = () => C.ajustar({ afinacion: afin.value });
  $$('[data-i]', el).forEach(b => b.onclick = () => pulsar(cuerdaNota(+b.dataset.i), 0, 0.7));
  const reposo = () => { ag.style.transform = 'rotate(-70deg)'; $('#nota', el).textContent = '–'; $('#cents', el).textContent = ''; $('.cen', el).classList.remove('bien'); $$('[data-i]', el).forEach(b => b.classList.remove('on')); est.className = 'estado'; suave = cual = null; };
  const apagar = () => { parar?.(); parar = null; boton.textContent = A.abrir; reposo(); est.innerHTML = '&nbsp;'; };
  boton.onclick = async () => {
    if (parar) return apagar();
    boton.disabled = true;
    parar = await escuchar(m => {
      const a = altura(m.leer(4096), m.fs), ahora = performance.now();
      if (!a) { if (ahora - ult > 1600) { reposo(); est.textContent = A.espera; } return; }
      const q = cuerdaCercana(a.hz, C.ajustes.afinacion); ult = ahora;
      suave = cual === q.cuerda && suave !== null ? suave * 0.6 + q.cents * 0.4 : q.cents; cual = q.cuerda;
      const c = suave, bien = Math.abs(c) <= 5;
      ag.style.transform = `rotate(${Math.max(-50, Math.min(50, c)) * 1.4}deg)`;
      $('#nota', el).textContent = 'GCEA'[cual]; $('#cents', el).textContent = (c > 0 ? '+' : '') + Math.round(c) + ' ct';
      $('.cen', el).classList.toggle('bien', bien); $$('[data-i]', el).forEach((b, i) => b.classList.toggle('on', i === cual));
      est.className = 'estado ' + (bien ? 'si' : 'mal'); est.textContent = bien ? A.bien : c < 0 ? A.baja : A.sube;
    }, () => { est.className = 'estado mal'; est.textContent = A.nomic; });
    boton.disabled = false; if (parar) { boton.textContent = A.cerrar; est.textContent = A.espera; }
  };
}

function montarAcorde(el, a, alSalir) {
  const A = T.acordes;
  el.innerHTML = `<div class="panel unacorde">${diagrama(a, C.ajustes.zurdo)}<div style="display:grid;gap:14px"><h2>${a} <small>${decirAcorde(a)}</small></h2><div class="fila"><button class="b n" data-q="oir">${A.oir}</button><button class="b" data-q="cu">${A.cuerda}</button><button class="b a" data-q="mic">${A.probar}</button></div><p class="estado" role="status"></p></div></div>`;
  const est = $('.estado', el), bm = $('[data-q=mic]', el), notas = notasDe(a, C.ajustes.afinacion); let parar = null;
  const apagar = () => { parar?.(); parar = null; bm.textContent = A.probar; };
  $('[data-q=oir]', el).onclick = () => { apagar(); est.textContent = ''; rasguear(notas); };
  $('[data-q=cu]', el).onclick = () => { apagar(); est.textContent = ''; notas.forEach((n, i) => setTimeout(() => pulsar(n, 0, 0.6), i * 520)); };
  bm.onclick = async () => {
    if (parar) { est.textContent = ''; return apagar(); }
    let si = 0, no = 0; bm.disabled = true;
    parar = await escuchar(m => {
      const c = croma(m.leer(), m.fs); if (!c) { si = 0; return; }
      if (coincide(c, a)) { si++; no = 0; } else { no++; si = 0; }
      if (si >= 4) { est.className = 'estado si'; est.textContent = A.si; apagar(); alSalir?.(); }
      else if (no >= 22) { est.className = 'estado mal'; est.textContent = A.no; no = 0; }
    }, () => { est.className = 'estado mal'; est.textContent = T.afinador.nomic; });
    bm.disabled = false; if (parar) { bm.textContent = A.parar; est.className = 'estado'; est.textContent = A.tocalo; }
  };
}

// ---------- Reproductor de canciones, vueltas y tablaturas ----------
function mandos(bpm, extra) {
  const R = T.rep;
  return `<div class="mandos"><button class="b a play">${R.tocar}</button><label>${R.tempo} <input type="range" id="bpm" min="40" max="180" value="${bpm}"><output id="vb">${bpm}</output></label>${extra}<label><input type="checkbox" id="clic" checked>${R.clic}</label></div>`;
}
function conectar(el, rep, alParar) {
  const play = $('.play', el), bpm = $('#bpm', el), cu = $('.cuenta', el), mover = rep.alMover, { pulso } = rep.compas;
  // 3, 2, 1, ¡Ahora! en pantalla, junto con los clics de entrada.
  rep.alMover = i => {
    if (i < 0) { const n = Math.ceil(-i / pulso); if (cu.dataset.n !== String(n)) { cu.className = 'cuenta num'; cu.dataset.n = cu.textContent = n; } }
    else if (cu.dataset.n) { if (i < pulso && cu.dataset.n !== '0') { cu.dataset.n = '0'; cu.textContent = T.pun.ahora; } else if (i >= pulso) { cu.dataset.n = ''; if (cu.classList.contains('num')) { cu.className = 'cuenta'; cu.textContent = ''; } } }
    mover(i);
  };
  rep.alParar = () => { play.textContent = T.rep.tocar; play.classList.replace('n', 'a'); cu.className = 'cuenta'; cu.dataset.n = cu.textContent = ''; el.classList.remove('sonando'); alParar(); };
  play.onclick = () => { if (rep.sonando) return rep.parar(); el.dispatchEvent(new Event('ensayo')); rep.tocar(); play.textContent = T.rep.parar; play.classList.replace('a', 'n'); el.classList.add('sonando'); aLaVista($('.vivo', el) || cu); };
  bpm.oninput = () => { rep.bpm = +bpm.value; $('#vb', el).textContent = bpm.value; };
  $('#clic', el).onchange = e => { rep.clics = e.target.checked; };
  limpiar.push(() => rep.parar());
}
const aLaVista = e => { const r = e.getBoundingClientRect(); if (r.bottom > innerHeight - 90 || r.top < 80) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); };

function montarPista(el, p, bpm = p.bpm, cancion = null, alPuntuar) {
  const R = T.rep, { largo } = COMPAS[p.compas], hayMel = p.compases.some(c => c[2]), hayLetra = p.compases.some(c => c[1]);
  const acs = p.compases.map(c => c[0].split(' ')), en = i => { const a = acs[Math.floor(i / largo)]; return a[Math.floor((i % largo) / (largo / a.length))]; };
  const total = largo * acs.length, op = Object.keys(RASGUIDOS).filter(r => RASGUIDOS[r][p.compas]);
  let ras = p.rasguido, ver = '';
  el.innerHTML = `<div class="panel rep">${mandos(bpm, `<label>${R.rasguido} <select id="ras">${op.map(o => `<option value="${o}">${R[o]}</option>`).join('')}</select></label>${hayMel ? `<label><input type="checkbox" id="mel" checked>${R.melodia}</label>` : ''}<label><input type="checkbox" id="guia" checked>${R.guia}</label>`)}${cancion ? `<div class="punt"><div class="fila"><button class="b n medir">${T.pun.medir}</button><b class="marca"></b></div><p class="chico">${con(T.pun.como, { m: MAXIMO, n: MINIMO })}</p><div class="res" role="status"></div></div>` : ''}
    <div class="vivo"><div class="ac ahora"><small>${R.ahora}</small><div></div></div><div class="ac sigue"><small>${R.sigue}</small><div></div></div><div class="der2"><div class="cuenta" aria-hidden="true"></div>${cancion ? `<canvas class="carril" aria-hidden="true"></canvas><p class="chico leyenda">${T.pun.leyenda}</p>` : ''}<div class="golpes"></div></div></div>
    <div class="compases">${p.compases.map((c, i) => `<div class="com" data-b="${i}"><b>${acs[i].map(a => `<span>${a}</span>`).join('')}</b>${hayLetra ? esc(c[1]) : ''}</div>`).join('')}</div></div>`;
  const patron = () => RASGUIDOS[ras][p.compas];
  const golpes = () => { $('.golpes', el).innerHTML = [...patron()].map(g => `<span class="${g === '-' ? 'no' : ''}">${{ D: '↓', U: '↑', '-': '·' }[g]}</span>`).join(''); };
  const eventos = () => {
    const ev = [];
    for (let i = 0; i < total; i++) { const g = patron()[i % largo]; if (g !== '-') ev.push({ en: i, tocar: (t, q) => $('#guia', el)?.checked && rasguear(notasDe(en(i)), t, g, 0.3, q * 3) }); }
    p.compases.forEach((c, b) => c[2] && leerMelodia(c[2], p.u).notas.forEach(n => ev.push({ en: b * largo + n.en, tocar: (t, q) => $('#mel', el)?.checked && pulsar(n.nota + (n.nota < 60 ? 12 : 0), t, 0.75, n.largo * q) })));
    return ev;
  };
  const cuadro = i => {
    const a = en(Math.max(0, i)); let j = Math.max(0, i), s = a; for (let k = 1; k < total && s === a; k++) s = en((j + k) % total);
    if (ver !== a + s) { ver = a + s; $('.ahora div', el).innerHTML = `<b>${a}</b>${diagrama(a, C.ajustes.zurdo)}`; $('.sigue', el).style.visibility = s === a ? 'hidden' : ''; $('.sigue div', el).innerHTML = `<b>${s}</b>${diagrama(s, C.ajustes.zurdo)}`; }
  };
  const mover = i => {
    cuadro(i); $$('.golpes span', el).forEach((x, k) => x.classList.toggle('on', i >= 0 && k === i % largo));
    const b = i < 0 ? -1 : Math.floor(i / largo);
    if (i % largo === 0) $$('.com', el).forEach((x, k) => { x.classList.toggle('on', k === b); if (k === b && !el.classList.contains('oyendo')) aLaVista(x); });   // al puntuar, la vista queda en el carril
  };
  const rep = new Reproductor({ compas: p.compas, compases: acs.length, bpm, eventos: eventos(), alMover: mover });
  conectar(el, rep, () => { $$('.on', el).forEach(x => x.classList.remove('on')); cuadro(0); });
  $('#ras', el).value = ras; $('#ras', el).onchange = e => { ras = e.target.value; golpes(); rep.poner(eventos()); };
  golpes(); cuadro(0);
  if (cancion) montarPuntaje(el, rep, { cancion, alPuntuar, acorde: en, golpea: i => patron()[i % largo] !== '-', sentido: i => patron()[i % largo] === 'U' ? '↑' : '↓', pulso: COMPAS[p.compas].pulso, largo, total });
}

// Carril que corre hacia la línea "ahora": arriba lo que hay que tocar, abajo cada rasguido donde cayó.
function carril(cv, { t, golpea, acorde, sentido, total, rasguidos }) {
  const g = cv.getContext('2d'), r = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight, css = getComputedStyle(document.documentElement), col = n => css.getPropertyValue(n).trim();
  const tinta = col('--tinta'), naranja = col('--naranja'), bien = col('--bien'), gris = col('--tinta2'), suave = col('--suave'), mal = '#C8102E', fuente = getComputedStyle(cv).fontFamily;
  cv.width = W * r; cv.height = H * r; g.scale(r, r);
  const ahora = Math.round(W * 0.42), pps = Math.max(110, Math.min(170, W / 3.2)), medio = Math.round(H * 0.6); let id;
  (function cuadro() {
    const T0 = audio().currentTime, x = s => ahora + (s - T0) * pps, { marcas, da } = rasguidos();
    g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeStyle = suave; g.lineWidth = 2; g.beginPath(); g.moveTo(0, medio); g.lineTo(W, medio); g.stroke();
    let k = -1;
    for (let i = 0; i < total; i++) {
      if (golpea(i)) k++; const px = x(t(i)); if (px < -30 || px > W + 30) continue;
      if (i === 0 || acorde(i) !== acorde(i - 1)) { g.fillStyle = tinta; g.font = `700 17px ${fuente}`; g.fillText(acorde(i), px, 13); }
      if (!golpea(i)) continue;
      const paso = da[k] === true, perdido = da[k] === false;
      g.fillStyle = paso ? bien : perdido ? '#fff' : naranja; g.strokeStyle = perdido ? mal : tinta; g.lineWidth = 2; g.beginPath(); g.arc(px, medio - 24, 14, 0, 7); g.fill(); g.stroke();
      g.fillStyle = paso ? '#fff' : perdido ? mal : tinta; g.font = `700 18px ${fuente}`; g.fillText(sentido(i), px, medio - 23);
    }
    for (const m of marcas) { const px = x(m.t); if (px < -20) continue; g.fillStyle = m.ok ? bien : mal; g.fillRect(px - 4, medio + 4, 8, H - medio - 8); }
    const cerca = marcas.at(-1), pega = cerca && T0 - cerca.t < 0.3;
    g.strokeStyle = pega ? (cerca.ok ? bien : mal) : gris; g.lineWidth = pega ? 5 : 2; g.beginPath(); g.moveTo(ahora, 24); g.lineTo(ahora, H); g.stroke();
    id = requestAnimationFrame(cuadro);
  })();
  return () => { cancelAnimationFrame(id); };
}

// Escucha una vuelta entera y le pone puntaje.
let atraso = (() => { try { return +localStorage.getItem('uku-atraso') || 0.08; } catch { return 0.08; } })();   // lo que tarda este aparato en oír, medido en la última vuelta buena
function montarPuntaje(el, rep, { cancion, alPuntuar, acorde, golpea, sentido, pulso, largo, total }) {
  const ent = rep.entrada, cu = $('.cuenta', el);
  const P = T.pun, b = $('.medir', el), res = $('.res', el), marca = $('.marca', el), coms = $$('.com', el), pc = largo / pulso; let parar = null;
  const mejor = () => { marca.textContent = cancion in C.puntos ? `${P.mejor}: ${C.puntos[cancion]} / ${MAXIMO}` : ''; };
  const borrar = () => { res.innerHTML = ''; coms.forEach(c => c.classList.remove('bien', 'mal')); mejor(); };
  const antes = rep.alParar;
  rep.alParar = () => { antes(); parar?.(); parar = null; b.textContent = P.medir; el.classList.remove('oyendo'); mejor(); };
  el.addEventListener('ensayo', borrar); mejor();
  const pinta = r => coms.forEach((c, k) => {
    const d = r.detalle.slice(k * pc, (k + 1) * pc), suma = f => d.reduce((s, x) => s + f(x), 0); if (!d.length) return;
    const ok = suma(x => x.acorde) >= pc / 2 && suma(x => x.bien) >= suma(x => x.golpes) / 2; c.classList.toggle('bien', ok); c.classList.toggle('mal', !ok);
  });
  b.onclick = async () => {
    if (parar) return rep.parar();
    rep.parar(); borrar(); b.disabled = true;
    const oido = { vol: [], lecturas: [] }, tiempos = [];
    let vivo = { marcas: [], da: [] }, visto = 0;
    const t = i => tiempos[i + ent] ?? (tiempos.at(-1) ?? 0) + (i + ent - tiempos.length + 1) * rep.corchea;
    // Cada rasguido se muestra corrido lo que tarda el aparato, para que caiga donde lo tocó la persona.
    const mirar = () => {
      const ya = audio().currentTime, ts = [...Array(total).keys()].filter(golpea).map(t), hasta = ts.filter(x => x < ya + 0.15), oidos = ataques(oido.vol).filter(x => x > ts[0] - 0.2);
      let m = casar(hasta, oidos, atraso); const mejor = alinear(hasta, oidos); if (mejor.n >= 6 && mejor.n > m.n) { atraso = mejor.d; m = mejor; }
      vivo = { marcas: oidos.map((x, i) => ({ t: x - atraso, ok: m.de[i] >= 0 })), da: hasta.map((x, i) => m.da[i] || (ya > x + atraso + m.tol + 0.12 ? false : null)) };
      if (oidos.length > visto) {
        const i = oidos.length - 1, e = m.de[i] < 0 ? null : oidos[i] - atraso - hasta[m.de[i]]; visto = oidos.length;
        cu.dataset.n = ''; cu.className = 'cuenta ' + (e === null ? 'mal' : 'si'); cu.textContent = e === null ? P.fuera : Math.abs(e) <= 0.055 ? P.justo : e < 0 ? P.antes : P.despues;
      }
    };
    const cierra = await escuchar(m => { if (tiempos.length > ent) { m.anotar(oido); mirar(); } }, () => { res.innerHTML = `<p class="estado mal">${P.nomic}</p>`; });
    b.disabled = false; if (!cierra) return;
    b.textContent = T.rep.parar; el.classList.add('oyendo');
    const cuenta = hasta => {   // puntaje de las primeras "hasta" corcheas
      const is = [...Array(hasta).keys()];
      return puntuar({ golpes: is.filter(golpea).map(t), pulsos: is.filter(i => i % pulso === 0).map(i => ({ t: t(i), fin: t(i + pulso), acorde: acorde(i) })), ataques: ataques(oido.vol), lecturas: oido.lecturas });
    };
    rep.tocar({
      alAgendar(i, t) { tiempos.push(t); if (i > largo && i % largo === largo - 1) { const r = cuenta(i + 1 - largo); pinta(r); marca.textContent = `${P.vas} ${r.total}`; } },
      alFin() {
        const r = cuenta(total), si = r.total >= MINIMO;
        if (!r.oido) { res.innerHTML = `<p class="estado mal">${P.nada}</p>`; return; }
        pinta(r); C.puntuar(cancion, r.total); if (r.ritmo >= 60) { atraso = r.atraso; try { localStorage.setItem('uku-atraso', atraso); } catch { /* sin almacenamiento */ } }
        res.innerHTML = `<div class="nota ${si ? 'si' : ''}"><b>${r.total}</b><span>/ ${MAXIMO}</span></div><div class="det"><p class="estado ${si ? 'si' : 'mal'}">${si ? P.pasa : con(P.falta, { n: MINIMO - r.total })}</p>
          ${[['acordes', T.nav.acordes], ['ritmo', P.ritmo]].map(([k, n]) => `<div class="barra"><span>${n}</span><i><u style="width:${r[k]}%"></u></i><span>${r[k]}%</span></div>`).join('')}${r.total < 90 ? `<p class="chico">${r.acordes <= r.ritmo ? P.masAcordes : P.masRitmo}</p>` : ''}</div>`;
        aLaVista(res); alPuntuar();
      },
    });
    const quieto = carril($('.carril', el), { t, golpea, acorde, sentido, total, rasguidos: () => vivo }); parar = () => { quieto(); cierra(); };
    $('.vivo', el).scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
}

function montarTab(el, tab) {
  const com = tab.com || leerTab(tab), { largo } = COMPAS[tab.compas];
  el.innerHTML = `<div class="panel rep">${mandos(tab.bpm, `<label><input type="checkbox" id="guia" checked>${T.rep.guia}</label>`)}<div class="cuenta" aria-hidden="true"></div><div class="tablas">${com.map((g, i) => compasTab(g, tab.compas, i)).join('')}</div><p class="chico">${T.tabs.leer}</p></div>`;
  const eventos = com.flatMap((c, b) => c.map(g => ({ en: b * largo + g.en, tocar: (t, q) => {
    if (!$('#guia', el)?.checked) return; const n = notasGolpe(g);
    n.length > 2 ? rasguear(n, t, 'D', 0.4, g.largo * q) : n.forEach(x => pulsar(x, t, 0.65, Math.max(0.35, g.largo * q)));
  } })));
  const svgs = $$('.tab', el);
  const mover = i => {
    const b = Math.floor(i / largo), k = i % largo; if (i < 0) return;
    if (k === 0) svgs.forEach((s, j) => { s.classList.toggle('on', j === b); if (j === b) aLaVista(s); });
    const g = $$('[data-en]', svgs[b]).filter(x => Math.floor(+x.dataset.en) === k);
    if (g.length || k === 0) { $$('g.on', el).forEach(x => x.classList.remove('on')); g.forEach(x => x.classList.add('on')); }
  };
  conectar(el, new Reproductor({ compas: tab.compas, compases: com.length, bpm: tab.bpm, swing: tab.swing, eventos, alMover: mover }), () => $$('.on', el).forEach(x => x.classList.remove('on')));
}

// ---------- Pantallas ----------
const botonHecho = (id, sigue, texto = T.hecho, hoy = null) => hecho(id)
  ? `<div class="fila"><a class="b n" href="${sigue}">${hoy ? T.m.dia.volver : T.siguiente}</a><button class="enlace" data-des="${id}">${T.desmarcar}</button></div>`
  : `<button class="b n" data-hecho="${id}" data-ir="${sigue}">${texto}</button>`;
const cabeza = (volver, texto) => `<a class="chico" href="${volver}">← ${texto}</a>`;

const CANDADO = '<svg class="cand" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 9V6a4 4 0 0 1 8 0v3"/><rect x="4" y="9" width="12" height="8"/></svg>';
const cerrada = (volver, seccion, h, texto) => { vista.innerHTML = `<section>${cabeza(volver, seccion)}<h1>${T.pun.cerrada}</h1><p>${con(T.pun.abre, { n: MINIMO, c: texto })}</p><div><a class="b n" href="${h}">${texto}</a></div></section>`; };
// Al pie de una canción: se sigue sólo con el puntaje mínimo.
const paso = (id, k, sigue) => !pasada(k) ? `<div class="fila"><span class="chico">${con(T.pun.pide, { n: MINIMO })}</span><button class="b n" disabled>${T.siguiente}</button></div>`
  : id && !hecho(id) ? `<button class="b n" data-hecho="${id}" data-ir="${sigue}">${T.hecho}</button>` : `<a class="b n" href="${sigue}">${T.siguiente}</a>`;

function estados(p) {
  const Q = T.cuenta, decirEst = (t, k = 'mal') => { const e = $('.estado', p); if (e) { e.className = 'estado ' + k; e.textContent = t; } };
  return { decirEst, intentar: async (f, b) => { b.disabled = true; decirEst('', ''); try { await f(); } catch (e) { decirEst(Q.err[e.codigo] || Q.err.otro); } finally { b.disabled = false; } } };
}
// Entrar o crear cuenta: lo usan la pantalla de cuenta y el final de las preguntas de entrada.
function formCuenta(p, alEntrar, corto = false) {
  const Q = T.cuenta, { decirEst, intentar } = estados(p);
  p.innerHTML = `${corto ? '' : `<p>${Q.p}</p>`}<form><label>${Q.mail}<input id="ml" type="email" required autocomplete="email"></label><label>${Q.clave}<input id="cl" type="password" minlength="8" required autocomplete="current-password"></label><div class="fila">${corto ? `<button class="b n" value="crear">${Q.crear}</button><button class="b" value="entrar">${Q.entrar}</button>` : `<button class="b n" value="entrar">${Q.entrar}</button><button class="b" value="crear">${Q.crear}</button>`}</div><button type="button" class="enlace" style="justify-self:start" id="olv">${Q.olvide}</button><p class="estado" role="status"></p></form>`;
  $('form', p).onsubmit = e => { e.preventDefault(); const b = e.submitter || $('button', p); intentar(async () => { const r = await C[b.value === 'crear' ? 'crear' : 'entrar']($('#ml').value.trim(), $('#cl').value); if (r === 'confirmar') decirEst(Q.confirmar, 'si'); else { await cargarIdioma(); alEntrar(b.value); } }, b); };
  $('#olv').onclick = e => { if (!$('#ml').reportValidity()) return; intentar(async () => { await C.recuperar($('#ml').value.trim()); decirEst(Q.enviado, 'si'); }, e.target); };
}
const X = {
  $, $$, C, vista, limpiar, esc, con, ir, cabeza, escuchar, decir, decirAcorde, botonHecho, hecho, pasada, vuelta, montarAcorde, montarPista, montarTab, formCuenta,
  get T() { return T; }, nota: k => C.puntos[k] ?? 0, diagrama: a => diagrama(a, C.ajustes.zurdo), portada: () => portada(),
};
function portada() {
    vista.innerHTML = `<section class="hero"><div class="tx"><h1>${T.hero.t}</h1><p>${T.hero.p}</p><div class="fila"><a class="b n" href="#empezar">${T.m.emp.boton}</a><a class="b" href="#canciones">${T.nav.canciones}</a></div></div></section>
      <div class="banda" id="uke">${ukelele()}</div><div class="chips">${['C', 'Am', 'F', 'G7'].map((a, i) => `<button class="b ${i ? '' : 'on'}" data-a="${a}" aria-pressed="${!i}">${a}</button>`).join('')}</div>
      <section><h2>${T.m.emp.que}</h2><div class="etapas">${T.m.emp.trae.map(([t, p]) => `<div class="etapa"><h3>${t}</h3><p>${p}</p></div>`).join('')}</div></section>
      <section><h2>${T.tabs.t}</h2><p>${T.tabs.p}</p><div class="gen">${GENEROS.map(g => `<a href="#tabs-${g}">${T.tabs.g[g]}</a>`).join('')}</div></section>`;
    const u = montarUke($('#uke'), 'C');
    $$('[data-a]').forEach(b => b.onclick = () => { $$('[data-a]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); u.poner(b.dataset.a); u.rasguea(); });
}
const PANTALLAS = {
  lecciones() {
    const n = proxima();
    vista.innerHTML = `<section><h1>${T.nav.teoria}</h1>${B.util.subnav('lecciones')}<div class="etapas">${T.camino.etapas.map((e, k) => `<div class="etapa"><h3>${e}</h3>${[0, 1, 2, 3].map(j => { const i = k * 4 + j + 1; return `<a class="lec ${traba(i) ? 'cerrado' : lista(i) ? 'hecho' : i === n ? 'toca' : ''}" href="#leccion-${i}"><span class="pt">${traba(i) ? CANDADO : lista(i) ? '✓' : i}</span>${T.l[i - 1][0]}</a>`; }).join('')}</div>`).join('')}</div></section>`;
  },
  leccion(n) {
    n = Math.min(16, Math.max(1, +n || 1)); const L = LECCIONES[n - 1], [t, p] = T.l[n - 1], id = 'leccion-' + n, tr = traba(n);
    if (tr) return cerrada('#camino', T.camino.t, '#leccion-' + tr, T.l[tr - 1][0]);
    const hoy = V.util.volverAlDia(id), sigue = hoy || (n < 16 ? '#leccion-' + (n + 1) : '#tabs'), pie = () => L.cancion ? paso(id, L.cancion, sigue) : botonHecho(id, sigue, T.hecho, hoy);
    vista.innerHTML = `<section class="leccion">${cabeza('#lecciones', T.nav.teoria)}<div style="display:grid;gap:14px"><p class="chico">${T.camino.leccion} ${n} / 16 · ${T.camino.etapas[Math.floor((n - 1) / 4)]}</p><h1>${t}</h1><p class="cuerpo">${p}</p></div><div id="util" style="display:grid;gap:22px"></div>
      <div class="pasos">${n > 1 ? `<a class="b" href="#leccion-${n - 1}">${T.anterior}</a>` : '<span></span>'}<div id="paso">${pie()}</div></div></section>`;
    const u = $('#util');
    if (L.partes) { u.innerHTML = `<div class="panel partes">${ukelele(T.partes)}</div>`; montarUke(u); }
    if (L.afinador) montarAfinador(u);
    if (L.acorde) montarAcorde(u, L.acorde);
    if (L.cancion) montarPista(u, CANCIONES[L.cancion], L.bpm, L.cancion, () => { $('#paso').innerHTML = pie(); });
    if (L.pista) montarPista(u, L.pista);
  },
  afinador() { vista.innerHTML = `<section><h1>${T.afinador.t}</h1><p>${T.afinador.p}</p><div id="util" style="display:grid;gap:22px"></div></section>`; montarAfinador($('#util')); },
  tabs(g) {
    g = TABS[g] ? g : GENEROS[0]; const sig = TABS[g].findIndex((_, i) => !hecho(`tab-${g}-${i + 1}`));
    vista.innerHTML = `<section><h1>${T.canciones.t}</h1>${B.util.pestanas('tabs')}<p>${T.tabs.p}</p><div class="gen">${GENEROS.map(x => `<a href="#tabs-${x}" ${x === g ? 'aria-current="true"' : ''}>${T.tabs.g[x]}</a>`).join('')}</div>
      <div class="lista">${TABS[g].map((t, i) => { const ok = hecho(`tab-${g}-${i + 1}`); return `<a class="item ${ok ? 'hecho' : i === sig ? 'toca' : ''}" href="#tab-${g}-${i + 1}"><span class="chico">${T.tabs.nivel} ${i + 1}${ok ? ' · ' + T.yaHecho : ''}</span><h3>${T.tabs.d[g][i]}</h3>${compasTab(leerTab(t)[t.compas === 6 && g !== 'latino' ? 1 : 0], t.compas, 0)}<span class="chico">${t.origen || T.tabs.propio} · ${t.bpm} bpm</span></a>`; }).join('')}</div></section>`;
    const act = $$('.gen [aria-current]')[1]; act.parentElement.scrollLeft = act.offsetLeft - act.parentElement.offsetLeft - 40;
  },
  tab(x) {
    const [g, n] = x.split('-'), t = TABS[g]?.[n - 1]; if (!t) return ir('#tabs');
    vista.innerHTML = `<section>${cabeza('#tabs-' + g, T.tabs.g[g])}<div style="display:grid;gap:10px"><p class="chico">${T.tabs.nivel} ${n} / 4 · ${t.origen || T.tabs.propio}</p><h1>${T.tabs.d[g][n - 1]}</h1></div><div id="util"></div><div class="pasos"><span></span>${botonHecho(`tab-${g}-${n}`, V.util.volverAlDia(`tab-${g}-${n}`) || (n < 4 ? `#tab-${g}-${+n + 1}` : '#tabs-' + g), T.hecho, V.util.volverAlDia(`tab-${g}-${n}`))}</div></section>`;
    montarTab($('#util'), t);
  },
  cuenta() {
    const Q = T.cuenta, u = C.usuario();
    vista.innerHTML = `<section><h1>${Q.t}</h1><div class="dos"><div class="panel" id="cta"></div><div class="panel aj"><h2>${Q.ajustes}</h2><label>${Q.idioma}<select id="aj-id">${Object.entries(IDIOMAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label><label>${Q.afin}<select id="aj-af"><option value="alta">${T.afinador.alta}</option><option value="baja">${T.afinador.grave}</option></select></label><label class="chk"><input type="checkbox" id="aj-z">${Q.zurdo}</label></div></div></section>`;
    $('#aj-id').value = C.ajustes.idioma; $('#aj-id').onchange = e => idioma(e.target.value);
    $('#aj-af').value = C.ajustes.afinacion; $('#aj-af').onchange = e => C.ajustar({ afinacion: e.target.value });
    $('#aj-z').checked = C.ajustes.zurdo; $('#aj-z').onchange = e => C.ajustar({ zurdo: e.target.checked });
    const p = $('#cta'), { decirEst, intentar } = estados(p);
    if (u && recuperando) {
      p.innerHTML = `<form><h2>${Q.nueva}</h2><label>${Q.clave}<input id="cl" type="password" minlength="8" required autocomplete="new-password"></label><button class="b n">${Q.cambiar}</button><p class="estado" role="status"></p></form>`;
      $('form', p).onsubmit = e => { e.preventDefault(); intentar(async () => { await C.cambiarClave($('#cl').value); recuperando = false; decirEst(Q.cambiada, 'si'); }, $('button', p)); };
    } else if (u) {
      p.innerHTML = `<p>${Q.dentro} <b id="yo"></b></p><p>${Q.sincro}</p><div class="fila"><button class="b" id="salir">${Q.salir}</button><button class="enlace" id="bor">${Q.borrar}</button></div><div id="conf" hidden style="display:none"><p>${Q.seguro}</p><div class="fila"><button class="b a" id="si">${Q.siBorrar}</button><button class="b" id="no">${Q.no}</button></div></div><p class="estado" role="status"></p>`;
      $('#yo').textContent = u.email; const cf = $('#conf'), abre = s => { cf.hidden = !s; cf.style.cssText = s ? 'display:grid;gap:12px' : 'display:none'; };
      $('#salir').onclick = e => intentar(async () => { await C.salir(); pintar(); }, e.target);
      $('#bor').onclick = () => abre(true); $('#no').onclick = () => abre(false);
      $('#si').onclick = e => intentar(async () => { await C.borrarCuenta(); pintar(); }, e.target);
    } else {
      formCuenta(p, () => pintar());
    }
  },
};
const B = biblioteca(Object.assign(X, { volverAlDia: x => V.util.volverAlDia(x) })), V = viaje(Object.assign(X, B.util));
{ const { util: _, ...b } = B, { util: __, ...v } = V; Object.assign(PANTALLAS, b, v); }
const MADRE = { leccion: 'teoria', lecciones: 'teoria', escala: 'teoria', escalas: 'teoria', acorde: 'acordes', cambio: 'acordes', vuelta: 'acordes', cancion: 'canciones', tab: 'canciones', tabs: 'canciones', mias: 'canciones', grabar: 'canciones', region: 'camino', dia: 'camino', empezar: 'camino', personaje: 'camino' };

function ir(h) { if (location.hash === h) pintar(); else location.hash = h; }
function pintar() {
  limpiar.splice(0).forEach(f => f());
  const h = decodeURIComponent(location.hash.slice(1)), i = h.indexOf('-'), n = i < 0 ? h : h.slice(0, i), nombre = Object.hasOwn(PANTALLAS, n) ? n : 'camino';
  const act = MADRE[nombre] || nombre;
  $('#nav').innerHTML = SECCIONES.map(s => `<a href="#${s}" ${s === act ? 'aria-current="page"' : ''}>${T.nav[s]}</a>`).join('');
  $('#ircuenta').textContent = T.nav.cuenta; $('#ircuenta').classList.toggle('on', !!C.usuario());
  $('#pie').innerHTML = `<span>${T.pie}</span> <a href="privacidad.html#${C.ajustes.idioma}">${T.privacidad}</a>`; $('#idioma').value = C.ajustes.idioma;
  $('#hoy').innerHTML = ['camino', 'region', 'dia', 'empezar'].includes(nombre) ? '' : V.util.barra();
  PANTALLAS[nombre](i < 0 ? '' : h.slice(i + 1));
}
async function cargarIdioma() {
  if (!IDIOMAS[C.ajustes.idioma]) C.ajustes.idioma = (navigator.languages || []).map(l => l.slice(0, 2)).find(l => IDIOMAS[l]) || 'en';
  const l = C.ajustes.idioma, [base, m, teoria] = (await Promise.all([import(`../textos/${l}.js`), import(`../textos/mas/${l}.js`), import(`../textos/teoria/${l}.js`)])).map(x => x.default);
  T = { ...base, m, teoria, nav: { ...base.nav, teoria: m.nav } }; document.documentElement.lang = C.ajustes.idioma;
}
async function idioma(l) { C.ajustar({ idioma: l }); await cargarIdioma(); pintar(); }

vista.addEventListener('click', e => {
  const b = e.target.closest('[data-hecho],[data-des]'); if (!b) return;
  if (b.dataset.des) { C.marcar(b.dataset.des, false); pintar(); } else { C.marcar(b.dataset.hecho); ir(b.dataset.ir); }
});
$('#idioma').innerHTML = Object.entries(IDIOMAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
$('#idioma').onchange = e => idioma(e.target.value);
addEventListener('hashchange', () => { if (!T) return; pintar(); scrollTo(0, 0); vista.focus({ preventScroll: true }); });
document.addEventListener('visibilitychange', () => { if (document.hidden) limpiar.splice(0).forEach(f => f()); else if ($('#util, #mapa, #crea')) pintar(); });

const tipo = await C.enlaceDeCorreo();
await cargarIdioma();
if (tipo === 'recovery') { recuperando = true; history.replaceState(null, '', '#cuenta'); }
pintar();
if (!tipo) C.sincronizar().then(async () => { if (C.usuario()) { await cargarIdioma(); if (!$('#util, form, .empezar, #crea')) pintar(); } }).catch(() => {});
