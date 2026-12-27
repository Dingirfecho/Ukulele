// El viaje: preguntas de entrada, mapa, día por día, personaje y grabador.
import { CANCIONES, MAXIMO, MINIMO, acordesDe } from './musica.js';
import * as P from './plan.js';
import * as K from './cancionero.js';
import { audio } from './sonido.js';
import { hayAvisos, programar, calendario } from './avisos.js';

export default function viaje(X) {
  const { $, $$, C, vista, esc, con, ir, limpiar, pasada, hecho, nota, formCuenta } = X, T = () => X.T, M = () => X.T.m;
  const diaHecho = n => hecho('dia-' + n), actual = () => { for (let d = C.plan.desde; d <= P.DIAS; d++) if (!diaHecho(d)) return d; return 0; };
  const nombre = () => C.personaje?.name || M().sinNombre, hola = t => con(t, { n: esc(nombre()) });
  const titulo = id => CANCIONES[id]?.titulo || K.ficha(id)?.titulo || id;
  const traer = () => K.cargar().then(l => { const n = C.plan && P.renovar(l, C.plan, diaHecho); if (n) C.ponerPlan(n); return l; });
  const nomAprende = a => a.tipo === 'leccion' ? T().l[a.n - 1][0] : a.tipo === 'teoria' ? T().teoria[a.x][0] : a.tipo === 'acorde' ? con(M().dia.acorde, { a: a.x }) : a.tipo === 'escala' ? M().esc.n[a.x][0] : a.tipo === 'cambio' ? `${a.a} ↔ ${a.b}` : `${T().tabs.g[a.x]}: ${T().tabs.d[a.x][a.n - 1]}`;
  const aprendido = a => hecho(a.id) && !(a.tipo === 'leccion' && P.LECCION_CANCION[a.n] && !pasada(P.LECCION_CANCION[a.n]));
  function tareas(d) {
    const a = P.APRENDER[d - 1], c = C.plan.canciones[d], mismo = a.tipo === 'leccion' && P.LECCION_CANCION[a.n] === c, e = P.ejercicio(C.plan, d), repaso = Object.values(C.plan.canciones).slice(0, Math.max(0, d - C.plan.desde)).filter(pasada).sort((x, y) => nota(x) - nota(y))[0];
    const r = [{ que: M().dia.aprende, nom: nomAprende(a), ir: a.ir, ok: aprendido(a) }];
    if (!mismo) r.push({ que: M().dia.cancion, nom: titulo(c), ir: '#cancion-' + c, ok: pasada(c), cancion: c }); else r[0].cancion = c;
    const x = []; if (C.plan.minutos >= 20 && d > 2) x.push({ que: M().dia.ejercicio, nom: nomAprende(e), ir: e.ir });
    if (C.plan.minutos >= 30 && repaso) x.push({ que: M().dia.repaso, nom: `${titulo(repaso)} · ${nota(repaso)}`, ir: (CANCIONES[repaso] || K.ficha(repaso)) ? '#cancion-' + repaso : '#canciones' });
    if (C.plan.meta === 'grabar' && d % 5 === 0) x.push({ que: M().can.grabar, nom: M().dia.graba, ir: '#grabar' });
    if (C.plan.meta === 'componer' && d % 5 === 0) x.push({ que: M().dia.componer, nom: M().dia.componeP, ir: '#mias-nueva' });
    return [r, x];
  }
  // Adónde vuelve una pantalla abierta desde el día de hoy. '' = cualquiera del día.
  function volverAlDia(item) {
    if (!C.plan) return null; const d = actual(); if (!d) return null; if (item === '') return '#dia-' + d;
    return P.APRENDER[d - 1].id === item || C.plan.canciones[d] === item ? '#dia-' + d : null;
  }
  const mensaje = d => { const L = M().avisos; return con(L[d % L.length], { n: nombre(), c: titulo(C.plan.canciones[d]), a: nomAprende(P.APRENDER[d - 1]), d }); };
  async function avisar(pedir) {
    if (!C.plan || !hayAvisos()) return false; const d = actual(); if (!d) return programar('', [], false);
    const hoyListo = Object.values(C.dias).includes(P.fecha());
    return programar(C.plan.hora, [...Array(14)].map((_, i) => ({ en: i + (hoyListo ? 1 : 0), titulo: `Uke Path · ${M().dia.dia} ${d}`, texto: i < 3 ? mensaje(d + 0) : con(M().vuelve[i % M().vuelve.length], { n: nombre(), c: titulo(C.plan.canciones[d]) }) })), pedir);
  }

  // ---------- Portada ----------
  let ultima = null;
  function camino(arg, region) {
    if (!C.plan) return portada();
    const S = M().mapa, hoy = actual(), d = hoy || P.DIAS, rHoy = P.regionDe(d), r = Math.min(12, Math.max(1, region || rHoy)), [rn, rt] = M().regiones[r - 1], racha = P.racha(C.dias), n = Object.keys(C.dias).length, puestos = [...C.hechos].filter(x => /^dia-\d+$/.test(x)).length;
    const hoyListo = Object.values(C.dias).includes(P.fecha());
    vista.innerHTML = `<div class="mapa" id="mapa"><p class="carga chico">${S.cargando}</p><div class="cartel"><b>${r}. ${rn}</b><span>${con(S.dias, { a: (r - 1) * 10 + 1, b: r * 10 })}</span></div><div class="mandosm">${r > 1 ? `<a class="b" href="#region-${r - 1}" aria-label="${S.anterior}">←</a>` : ''}<button class="b" id="girar" aria-label="${S.girar}">⟳</button>${r < 12 ? `<a class="b" href="#region-${r + 1}" aria-label="${S.siguiente}">→</a>` : ''}</div>
        ${[...Array(10)].map((_, i) => { const q = (r - 1) * 10 + i + 1, st = q < C.plan.desde ? 'libre' : diaHecho(q) ? 'hecho' : q === hoy ? 'toca' : 'cerrado'; return `<button class="par ${st}" data-d="${q}" aria-label="${M().dia.dia} ${q}${st === 'hecho' ? ', ' + T().yaHecho : ''}">${st === 'hecho' ? '✓' : q}</button>`; }).join('')}<p class="globo" id="globo" role="status" hidden></p></div>
      <section class="hoy"><div class="dos"><div class="panel">${hoy ? `<p class="chico">${S.aqui} ${M().regiones[rHoy - 1][0]} · ${M().dia.dia} ${hoy} / 120</p><h2>${hoyListo ? hola(S.listoHoy) : esc(mensaje(hoy))}</h2><ul class="tareas">${tareas(hoy)[0].map(filaT).join('')}</ul><a class="b n" href="#dia-${hoy}">${hoyListo ? S.adelantar : S.ir}</a>` : `<h2>${hola(S.fin)}</h2><a class="b n" href="#canciones">${T().nav.canciones}</a>`}</div>
        <div class="panel"><div class="fichaj"><canvas id="cara" width="132" height="132" aria-hidden="true"></canvas><div><h3>${esc(nombre())}</h3><a class="chico" href="#personaje">${S.cambiarPj}</a></div></div><div class="cifras"><div><b>${racha}</b><span>${S.racha}</span></div><div><b>${puestos}</b><span>${S.hechos}</span></div><div><b>${Object.keys(C.puntos).filter(pasada).length}</b><span>${S.canciones}</span></div></div>
        <div class="semana" aria-label="${S.semana}">${[...Array(14)].map((_, i) => { const t = new Date(); t.setDate(t.getDate() - 13 + i); return `<i class="${Object.values(C.dias).includes(P.fecha(t)) ? 'si' : ''}" title="${t.toLocaleDateString(C.ajustes.idioma)}"></i>`; }).join('')}</div><p class="chico">${S.semana}</p><a class="chico" href="#empezar">${S.cambiarPlan}</a></div></div>
      ${C.usuario() ? '' : `<div class="panel aviso"><p>${S.sinCuenta}</p><a class="b" href="#cuenta">${T().cuenta.crear}</a></div>`}
      <h2>${rn}</h2><p>${rt}</p><div class="fila"><a class="b" href="#canciones-nivel-${r}" id="deregion">${S.deRegion}</a><a class="b" href="#lecciones">${S.lecciones}</a><a class="b" href="#tabs">${T().nav.tabs}</a></div>
      <h2>${S.todas}</h2><ol class="regiones">${M().regiones.map(([nn], i) => `<li class="${i + 1 < rHoy ? 'hecho' : i + 1 === rHoy ? 'toca' : ''}"><a href="#region-${i + 1}" ${i + 1 === r ? 'aria-current="true"' : ''}><span class="pt">${i + 1}</span>${nn}</a></li>`).join('')}</ol></section>`;
    traer().then(l => { const b = $('#deregion'); if (b) b.textContent = con(S.nRegion, { n: l.filter(x => x.nivel === r).length.toLocaleString(C.ajustes.idioma) }); if (hoy && !hoyListo && $('.hoy h2')) { $('.hoy h2').textContent = mensaje(hoy); $('.tareas').innerHTML = tareas(hoy)[0].map(filaT).join(''); } avisar(false).catch(() => {}); }).catch(() => {});
    const globo = t => { const g = $('#globo'); g.hidden = !t; g.textContent = t || ''; };
    $$('.par').forEach(b => b.onclick = () => { const q = +b.dataset.d; b.classList.contains('cerrado') ? globo(con(S.cerrado, { d: hoy })) : b.classList.contains('libre') ? globo(S.salteado) : ir('#dia-' + q); });
    const caja = $('#mapa'); let viva = true, mapa = null; limpiar.push(() => { viva = false; mapa?.cerrar(); });
    import('./mundo/mapa.js').then(({ montarMapa }) => {
      if (!viva) return; $('.carga', caja)?.remove(); const aca = r === rHoy, stop = aca ? (d - 1) % 10 : r < rHoy ? 9 : 0, desde = aca && ultima && P.regionDe(ultima) === r ? (ultima - 1) % 10 : undefined; ultima = null;
      mapa = montarMapa(caja, { region: r - 1, parada: stop, desde, look: C.personaje || {}, botones: $$('.par', caja), esta: aca, alLlegar: () => globo(con(S.llegaste, { d })) });
      $('#girar').onclick = () => mapa.girar(1);
      import('./creador.js').then(m => { const f = $('#cara'); if (f && viva) m.retrato(f, C.personaje || {}); });
    }).catch(() => { $('.carga', caja).textContent = M().sinRed; });
  }
  const filaT = t => `<li class="${t.ok ? 'ok' : ''}"><a href="${t.ir}"><span class="pt">${t.ok ? '✓' : ''}</span><span><small>${t.que}</small>${esc(t.nom)}</span></a></li>`;
  const portada = () => X.portada();

  // ---------- Un día ----------
  async function dia(x) {
    if (!C.plan) return ir('#empezar'); const d = +x, S = M().dia, hoy = actual(); if (!(d >= 1 && d <= P.DIAS) || d < C.plan.desde || (hoy && d > hoy)) return ir('#camino');
    vista.innerHTML = `<section><p class="chico" role="status">${M().cargando}</p></section>`; try { await traer(); } catch { /* sin red: se muestra igual */ } if (location.hash !== '#dia-' + d) return;
    const [oblig, extra] = tareas(d), c = C.plan.canciones[d], ya = diaHecho(d), listo = oblig.every(t => t.ok), acs = CANCIONES[c] ? acordesDe(CANCIONES[c]) : K.ficha(c)?.acordes || [], sabe = X.sabidos(), nuevos = acs.filter(a => !sabe.has(a));
    vista.innerHTML = `<section>${X.cabeza('#camino', M().regiones[P.regionDe(d) - 1][0])}<h1>${S.dia} ${d}</h1><p>${ya ? S.repite : S.p}</p><ul class="tareas grandes">${oblig.map(filaT).join('')}</ul>
      ${nuevos.length && !pasada(c) ? `<div class="panel"><h3>${S.nuevos}</h3><div class="mini">${nuevos.map(a => `<a class="ac" href="#acorde-${a}"><b>${a}</b>${X.diagrama(a)}</a>`).join('')}</div></div>` : ''}
      ${extra.length ? `<h2>${S.mas}</h2><p class="chico">${S.masP}</p><ul class="tareas">${extra.map(filaT).join('')}</ul>` : ''}
      <div class="pasos">${!pasada(c) && K.ficha(c) ? `<button class="enlace" id="otra">${S.otra}</button>` : '<span></span>'}${ya ? `<a class="b n" href="#camino">${S.mapa}</a>` : `<div class="fila"><span class="chico">${listo ? '' : con(S.falta, { n: MINIMO })}</span><button class="b n" id="fin" ${listo ? '' : 'disabled'}>${S.terminar}</button></div>`}</div></section>`;
    if ($('#fin')) $('#fin').onclick = () => { C.marcar('dia-' + d); ultima = d; avisar(false).catch(() => {}); ir('#camino'); };
    if ($('#otra')) $('#otra').onclick = async () => { const l = await K.cargar(), n = P.otra(l, C.plan, d, sabe); if (n) { C.ponerPlan({ ...C.plan, saltadas: [...(C.plan.saltadas || []), c], canciones: { ...C.plan.canciones, [d]: n } }); dia(x); } };
  }

  // ---------- Preguntas de entrada ----------
  let R = null, paso = 0;
  function empezar() {
    const S = M().emp; R ??= { meta: 'casa', lengua: C.ajustes.idioma, estilo: '', nivel: 'cero', minutos: 20, hora: '19:00', ...(C.plan || {}) }; let soltar = null;
    const op = (k, l) => `<div class="opciones" role="radiogroup">${l.map(([v, t, p]) => `<label><input type="radio" name="${k}" value="${v}" ${String(R[k]) === String(v) ? 'checked' : ''}><span><b>${t}</b>${p ? `<small>${p}</small>` : ''}</span></label>`).join('')}</div>`;
    const pasos = [
      () => `<h1>${S.meta}</h1>${op('meta', Object.entries(S.metas).map(([k, v]) => [k, ...v]))}`,
      () => `<h1>${S.gusto}</h1><label class="sel">${S.idioma}<select data-k="lengua"><option value="">${S.cualquiera}</option>${['es', 'en', 'pt', 'fr', 'it', 'de', 'la'].map(l => `<option value="${l}">${X.lengua(l)}</option>`).join('')}</select></label><p>${S.estilo}</p>${op('estilo', [['', S.todo], ...Object.entries(M().can.estilos)])}`,
      () => `<h1>${S.nivel}</h1>${op('nivel', Object.entries(S.niveles).map(([k, v]) => [k, ...v]))}`,
      () => `<h1>${S.tiempo}</h1>${op('minutos', [10, 20, 30].map(n => [n, con(S.min, { n }), S.mins[n / 10 - 1]]))}<label class="sel">${S.hora}<input type="time" data-k="hora" value="${R.hora}"></label><p class="chico">${hayAvisos() ? S.avisa : S.avisaWeb}</p>${hayAvisos() ? '' : `<div><button class="b" id="ics">${S.calendario}</button></div>`}`,
      () => `<h1>${S.pj}</h1><p>${S.pjP}</p><div id="crea"><p class="chico">${M().cargando}</p></div>`,
      () => `<h1>${S.cuenta}</h1><p>${S.cuentaP}</p><div class="panel" id="cta"></div>`,
    ]; if (C.usuario()) pasos.pop();
    const pinta = () => {
      soltar?.(); soltar = null; const fin = paso === pasos.length - 1;
      vista.innerHTML = `<section class="empezar"><div class="avance" aria-label="${paso + 1} / ${pasos.length}">${pasos.map((_, i) => `<i class="${i <= paso ? 'on' : ''}"></i>`).join('')}</div>${pasos[paso]()}<div class="pasos">${paso ? `<button class="b" id="atras">${T().anterior}</button>` : `<a class="b" href="#camino">${T().volver}</a>`}${paso === 5 ? `<button class="enlace" id="sigue">${S.ahoraNo}</button>` : `<button class="b n" id="sigue">${fin ? S.armar : T().siguiente}</button>`}</div><p class="estado" id="ee" role="status"></p></section>`;
      $$('.empezar input[type=radio]').forEach(i => { if (Object.hasOwn(R, i.name) || i.name === 'nivel') i.onchange = () => { R[i.name] = i.name === 'minutos' ? +i.value : i.value; }; });
      $$('[data-k]').forEach(e => { e.value = R[e.dataset.k] || ''; e.onchange = () => { R[e.dataset.k] = e.value; }; });
      if ($('#ics')) $('#ics').onclick = () => calendario(R.hora || '19:00', S.icsT, S.icsP, 'https://dingirfecho.github.io/Ukulele/apps/web/');
      if ($('#atras')) $('#atras').onclick = () => { paso--; pinta(); scrollTo(0, 0); };
      $('#sigue').onclick = () => { if (fin) return armar(); paso++; pinta(); scrollTo(0, 0); };
      if ($('#crea')) creador($('#crea')).then(f => { soltar = f; }, () => { $('#crea').innerHTML = `<p class="estado mal">${M().sinRed}</p>`; });
      if (paso === 5) formCuenta($('#cta'), armar, true);
    };
    const armar = async modo => {
      const e = $('#ee'), b = $('#sigue'); if (b) b.disabled = true; e.className = 'estado'; e.textContent = S.armando;
      try {
        const l = await K.cargar(); if (C.plan?.canciones && modo === 'entrar') { ir('#camino'); return; }   // entró a una cuenta que ya tenía su camino
        const desde = P.PRIMERO[R.nivel] || 1, p = { meta: R.meta, lengua: R.lengua, estilo: R.estilo, nivel: R.nivel, minutos: +R.minutos, hora: R.hora, desde, v: P.VERSION }, viejo = C.plan, cs = P.elegir(l, p);
        if (viejo) for (const d in viejo.canciones) if (diaHecho(d)) cs[d] = viejo.canciones[d];
        soltar?.(); C.ponerPlan({ ...p, canciones: cs }); R = null; paso = 0; avisar(true).catch(() => {}); ir('#camino');
      } catch { if (b) b.disabled = false; e.className = 'estado mal'; e.textContent = M().sinRed; }
    };
    limpiar.push(() => soltar?.()); pinta();
  }
  async function creador(caja) {
    const m = await import('./creador.js'); if (!C.personaje) C.ponerPersonaje(m.nuevo(), false);
    let espera; const f = await m.montarCreador(caja, C.personaje, l => { C.ponerPersonaje(l, false); clearTimeout(espera); espera = setTimeout(() => C.ponerPersonaje(l), 1500); }, C.ajustes.idioma); return f;
  }
  function personaje() {
    vista.innerHTML = `<section>${X.cabeza('#camino', T().nav.camino)}<h1>${M().emp.pj}</h1><div id="crea"><p class="chico">${M().cargando}</p></div><div class="pasos"><span></span><a class="b n" href="#camino">${M().dia.mapa}</a></div></section>`;
    let f = null, viva = true; limpiar.push(() => { viva = false; f?.(); }); creador($('#crea')).then(x => { f = x; if (!viva) x(); }, () => { if (viva) $('#crea').innerHTML = `<p class="estado mal">${M().sinRed}</p>`; });
  }

  // ---------- Grabador: el audio queda en el aparato ----------
  const tomas = [];
  function grabar() {
    const S = M().gra;
    vista.innerHTML = `<section><h1>${T().canciones.t}</h1>${X.pestanas('grabar')}<p>${S.p}</p><div class="panel"><div class="fila"><button class="b a" id="rec">${S.grabar}</button><b id="seg" role="status"></b></div><p class="chico">${S.privado}</p></div><div id="tomas" class="bloque"></div></section>`;
    let rec = null, flujo = null, reloj; const b = $('#rec'), s = $('#seg');
    const pinta = () => { $('#tomas').innerHTML = tomas.map((t, i) => `<div class="panel toma"><b>${S.toma} ${i + 1}</b><audio controls src="${t.url}"></audio><button class="b" data-g="${i}">${S.guardar}</button></div>`).reverse().join(''); $$('[data-g]').forEach(q => q.onclick = async () => { const t = tomas[q.dataset.g], f = new File([t.blob], `uke-${+q.dataset.g + 1}.${/mp4/.test(t.blob.type) ? 'm4a' : 'webm'}`, { type: t.blob.type }); if (globalThis.compartirArchivo) return globalThis.compartirArchivo(t.blob, f.name).catch(() => {}); if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {}); const a = document.createElement('a'); a.href = t.url; a.download = f.name; a.click(); }); };
    const cortar = () => { clearInterval(reloj); if (rec?.state === 'recording') rec.stop(); flujo?.getTracks().forEach(t => t.stop()); rec = flujo = null; b.textContent = S.grabar; b.classList.replace('n', 'a'); s.textContent = ''; }; limpiar.push(cortar);
    b.onclick = async () => {
      if (rec) return cortar(); b.disabled = true;
      try {
        audio(); flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); if (!b.isConnected) return cortar();
        const partes = [], r = rec = new MediaRecorder(flujo); r.ondataavailable = e => partes.push(e.data); r.onstop = () => { const blob = new Blob(partes, { type: r.mimeType }); tomas.push({ blob, url: URL.createObjectURL(blob) }); if ($('#tomas')) pinta(); }; r.start();
        const t0 = Date.now(); reloj = setInterval(() => { const q = Math.floor((Date.now() - t0) / 1000); s.textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; }, 250); b.textContent = S.parar; b.classList.replace('a', 'n');
      } catch { s.textContent = T().afinador.nomic; } b.disabled = false;
    }; pinta();
  }
  // Barra con lo que toca, en todas las pantallas del día.
  const barra = () => { if (!C.plan) return ''; const d = actual(); if (!d) return ''; const [o] = tareas(d); return `<a class="barrad" href="#dia-${d}"><b>${M().dia.dia} ${d}</b> <span>${o.filter(t => t.ok).length} / ${o.length}</span> <span class="nx">${esc(o.find(t => !t.ok)?.nom || M().dia.todo)}</span></a>`; };
  return { camino, region: x => camino('', +x), dia, empezar, personaje, grabar, util: { volverAlDia, barra, avisar } };
}
