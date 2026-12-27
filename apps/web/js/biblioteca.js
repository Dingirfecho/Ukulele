// Pantallas de consulta: buscador de canciones, acordes por familia, escalas y teoría.
import { ACORDES, AFINACION, partes, acordesDe, altura, hz, MAXIMO, MINIMO } from './musica.js';
import * as A from './armonia.js';
import * as K from './cancionero.js';
import { TABS } from './tabs.js';
import { pulsar, rasguear, audio } from './sonido.js';
import { diagrama, mastil } from './dibujos.js';
import { TEORIA, itemAcorde, itemEscala, ESCALA_RAIZ } from './plan.js';

export default function biblioteca(X) {
  const { $, $$, C, vista, esc, con, ir, cabeza, montarAcorde, montarPista, montarTab, escuchar, decir, decirAcorde, botonHecho, pasada, hecho, vuelta } = X;
  const T = () => X.T, M = () => X.T.m, raices = v => A.RAICES.map(r => `<option value="${r}" ${r === v ? 'selected' : ''}>${r}${decir(r) ? ' · ' + decir(r) : ''}</option>`).join('');
  const lengua = l => { try { const n = new Intl.DisplayNames([C.ajustes.idioma], { type: 'language' }).of(l); return n[0].toLocaleUpperCase() + n.slice(1); } catch { return l; } };
  const cargando = el => { el.innerHTML = `<p class="chico" role="status">${M().cargando}</p>`; };
  const falla = (el, otra) => { el.innerHTML = `<p class="estado mal">${M().sinRed}</p><button class="b">${M().reintentar}</button>`; $('button', el).onclick = otra; };
  const pestanas = act => `<div class="gen">${[['canciones', M().can.todas], ['mias', M().can.mias], ['tabs', T().nav.tabs], ['grabar', M().can.grabar]].map(([h, t]) => `<a href="#${h}" ${h === act ? 'aria-current="true"' : ''}>${t}</a>`).join('')}</div>`;
  const sabidos = () => new Set([...Object.keys(ACORDES).filter(a => hecho(itemAcorde(a))), ...Object.entries({ 3: 'C', 5: 'Am', 6: 'F', 9: 'G7' }).filter(([n]) => hecho('leccion-' + n)).map(x => x[1]), ...Object.keys(C.puntos).filter(pasada).flatMap(k => K.ficha(k)?.acordes || [])]);
  const tarjeta = x => `<a class="item ${pasada(x.id) ? 'hecho' : ''}" href="#cancion-${x.id}"><h3>${esc(x.titulo)}</h3><b>${x.acordes.slice(0, 8).join(' · ')}${x.acordes.length > 8 ? ' …' : ''}</b><span class="chico">${esc(x.origen)}</span><span class="nivel" title="${M().can.nivel} ${x.nivel} / 12"><i style="--n:${x.nivel}"></i>${M().can.nivel} ${x.nivel} · ${x.acordes.length === 1 ? M().can.uno : con(M().can.nacordes, { n: x.acordes.length })}</span>${x.id in C.puntos ? `<span class="pts">${C.puntos[x.id]} / ${MAXIMO}</span>` : ''}</a>`;

  // Lo elegido en el buscador se conserva al volver.
  const F = { q: '', epoca: 'ahora', lengua: '', estilo: '', max: 0, nivel: 0, letra: false, saben: false, orden: 'facil', ver: 40 };
  function canciones(arg) {
    const S = M().can, nv = /^nivel-(\d+)$/.exec(arg)?.[1], ac = /^acorde-(.+)$/.exec(arg)?.[1]; if (nv) Object.assign(F, { q: '', epoca: '', lengua: '', estilo: '', max: 0, letra: false, saben: false, orden: 'facil', ver: 40, nivel: +nv });
    vista.innerHTML = `<section><h1>${T().canciones.t}</h1>${pestanas('canciones')}<p>${S.p}</p><div class="fila artistas" id="artistas" role="group" aria-label="${S.artistas}"></div><details id="todosa"><summary>${S.todosA} <span id="cuantosa"></span></summary><div class="fila letras" id="letras"></div><div class="fila" id="dela"></div></details><div class="panel filtros"><label class="buscar">${S.buscar}<input id="q" type="search" autocomplete="off" placeholder="${S.ejemplo}"></label>
      <label>${S.epoca}<select id="epoca"><option value="ahora">${S.ahora}</option><option value="antes">${S.antes}</option><option value="">${S.ambas}</option></select></label><details id="masf" ${F.lengua || F.estilo || F.max || F.nivel || F.letra || F.saben ? 'open' : ''}><summary>${S.filtros}</summary><div class="filtros"><label>${S.orden}<select id="orden">${['facil', 'dificil', 'fama', 'titulo'].map(o => `<option value="${o}">${S.ordenes[o]}</option>`).join('')}</select></label><label>${S.lengua}<select id="lengua"></select></label><label>${S.estilo}<select id="estilo"></select></label>
      <label>${S.max}<select id="max"><option value="0">${S.cual}</option>${[1, 2, 3, 4, 5, 6, 8].map(n => `<option value="${n}">${n === 1 ? S.uno : con(S.hasta, { n })}</option>`).join('')}</select></label><label>${S.nivel}<select id="nivel"><option value="0">${S.cual}</option>${[...Array(12)].map((_, i) => `<option value="${i + 1}">${i + 1} · ${M().regiones[i][0]}</option>`).join('')}</select></label>
      <div class="fila"><label class="chk"><input type="checkbox" id="letra">${S.letra}</label><label class="chk"><input type="checkbox" id="saben">${S.saben}</label></div></div></details>
      <div class="fila"><b id="cuantas" role="status"></b><button class="b" id="azar">${S.azar}</button><button class="enlace" id="limpia">${S.limpia}</button></div></div><div id="res" class="lista"></div><div id="mas"></div><p>${S.falta} <a href="#mias">${S.mias}</a>.</p><p class="chico">${S.fuentes}</p></section>`;
    const res = $('#res'), arranca = async () => {
      cargando(res); let l; try { l = await K.cargar(); } catch { return falla(res, arranca); } if (!$('#cuantas')) return;
      const cuenta = k => Object.entries(l.reduce((m, x) => { m[x[k]] = (m[x[k]] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]);
      $('#lengua').innerHTML = `<option value="">${S.todasL}</option>` + cuenta('lengua').filter(([k, n]) => k && n > 9).map(([k, n]) => `<option value="${k}">${lengua(k)} (${n})</option>`).join('');
      $('#estilo').innerHTML = `<option value="">${S.todosE}</option>` + cuenta('estilo').sort(([a], [b]) => (Object.keys(S.estilos).indexOf(a) > 12) - (Object.keys(S.estilos).indexOf(b) > 12)).map(([k, n]) => `<option value="${k}">${S.estilos[k]} (${n})</option>`).join('');
      const veces = {}, peso = {}; l.forEach(x => { if (x.ahora) (x.fuente === 'M' ? x.artista.replace(/^Patricio Rey y sus /, '').split(/, | y (?!los )| ft\. /) : [x.artista]).forEach(a => { veces[a] = (veces[a] || 0) + 1; peso[a] = (peso[a] || 0) + 1 + 3 * x.conocida + (x.lengua === C.ajustes.idioma ? 12 : 0); }); });
      const boton = a => `<button class="b" data-a="${esc(a)}">${esc(a)} <small>${veces[a]}</small></button>`, letra1 = a => { const c = K.llano(a.replace(/^(The|Los|Las|La|El|Os|As) (?=\S)/, ''))[0]?.toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; }, porLetra = {}; Object.keys(veces).sort((a, b) => a.localeCompare(b)).forEach(a => (porLetra[letra1(a)] ??= []).push(a));
      $('#artistas').innerHTML = Object.keys(veces).filter(a => veces[a] > 1).sort((a, b) => peso[b] - peso[a]).slice(0, 40).map(boton).join('');
      $('#cuantosa').textContent = `(${Object.keys(veces).length.toLocaleString(C.ajustes.idioma)})`; $('#letras').innerHTML = Object.keys(porLetra).sort().map(c => `<button class="b" data-l="${c}">${c}</button>`).join('');
      const campos = ['q', 'epoca', 'orden', 'lengua', 'estilo', 'max', 'nivel'], poner = () => { campos.forEach(k => { $('#' + k).value = F[k]; }); $('#letra').checked = F.letra; $('#saben').checked = F.saben; }; let r = [];
      const pinta = () => {
        const base = ac && !F.q ? l.filter(x => x.acordes.includes(ac)) : l, o = { ...F, mia: C.ajustes.idioma, saben: F.saben ? sabidos() : null }; r = K.buscar(base, ac ? { ...o, epoca: '' } : o);
        if (!r.length && F.epoca) r = K.buscar(base, { ...o, epoca: '' });   // si no hay entre las de ahora, se buscan en todas
        $$('[data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === F.q));
        $('#cuantas').textContent = con(S.hay, { n: r.length.toLocaleString(C.ajustes.idioma) }) + (ac && !F.q ? ` · ${ac}` : '');
        res.innerHTML = r.slice(0, F.ver).map(tarjeta).join('') || `<p>${F.saben ? S.nadaSabe : S.nada}</p>`; $('#mas').innerHTML = r.length > F.ver ? `<button class="b">${S.mas}</button>` : ''; const m = $('#mas button'); if (m) m.onclick = () => { F.ver += 40; pinta(); };
      };
      let espera; const cambia = e => { const k = e.target.id; F[k] = e.target.type === 'checkbox' ? e.target.checked : ['max', 'nivel'].includes(k) ? +e.target.value : e.target.value; F.ver = 40; clearTimeout(espera); espera = setTimeout(pinta, k === 'q' ? 160 : 0); };
      [...campos, 'letra', 'saben'].forEach(k => { $('#' + k).addEventListener(k === 'q' ? 'input' : 'change', cambia); });
      $('#azar').onclick = () => { if (r.length) ir('#cancion-' + r[Math.floor(Math.random() * r.length)].id); };
      $('#limpia').onclick = () => { Object.assign(F, { q: '', epoca: 'ahora', lengua: '', estilo: '', max: 0, nivel: 0, letra: false, saben: false, orden: 'facil', ver: 40 }); if (ac) return ir('#canciones'); poner(); pinta(); };
      const elige = b => b.onclick = () => { const q = F.q === b.dataset.a ? '' : b.dataset.a; Object.assign(F, { q, epoca: 'ahora', lengua: '', estilo: '', max: 0, nivel: 0, letra: false, saben: false, ver: 40 }); poner(); pinta(); }; $$('#artistas button').forEach(elige);
      $$('#letras button').forEach(b => b.onclick = () => { $$('#letras button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#dela').innerHTML = porLetra[b.dataset.l].map(boton).join(''); $$('#dela button').forEach(x => { x.setAttribute('aria-pressed', x.dataset.a === F.q); elige(x); }); });
      poner(); pinta();
    }; arranca();
  }

  const leerTonos = () => { try { return JSON.parse(localStorage.getItem('uku-tonos')) || {}; } catch { return {}; } };   // el tono que la persona eligió para cada tema
  function cancion(k) {
    vista.innerHTML = `<section>${cabeza('#canciones', T().canciones.t)}<div id="cuerpo"></div></section>`; const cu = $('#cuerpo');
    const arranca = async () => {
      cargando(cu); let c; try { c = await K.abrir(k); } catch { return falla(cu, arranca); } if (!cu.isConnected) return; if (!c) return ir('#canciones');
      const f = c.ficha?.ahora && c.ficha, letra = c.ficha && K.enlacesLetra(c.ficha), tonos = leerTonos(); let tono = f ? tonos[k] ?? f.tono : 0;
      const preparar = () => { if (f) { c = K.enTono(f, tono); c.compases.forEach(x => { if (x[1]) x[1] = M().can.partes[x[1]]; }); } }; preparar();
      let acs = acordesDe(c); const hoy = X.volverAlDia(k), mia = k.startsWith('mia-');
      const pie = () => pasada(k) ? `<a class="b n" href="${hoy || '#canciones'}">${hoy ? M().dia.volver : T().siguiente}</a>` : `<span class="chico">${hoy ? con(T().pun.pide, { n: MINIMO }) : ''}</span>`;
      const mini = () => acs.map(a => `<a class="ac" href="#acorde-${a}"><b>${a}</b>${diagrama(a, C.ajustes.zurdo)}</a>`).join(''), S = M().can;
      cu.innerHTML = `<div class="titulo"><h1>${esc(c.titulo)}</h1><p class="chico">${esc(c.origen)}${c.ficha ? ` · ${M().can.nivel} ${c.ficha.nivel} / 12` : ''}</p></div>${f ? `<div class="panel tono"><div class="fila"><b>${S.tono}</b><button class="b" id="baja" aria-label="${S.bajar}">−</button><span id="cual" role="status"></span><button class="b" id="sube" aria-label="${S.subir}">+</button><button class="b" id="comodo">${S.comodo}</button><button class="b" id="disco">${S.disco}</button><a class="b n" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(c.titulo + ' ' + f.artista)}">${S.oir} ↗</a></div><p class="chico">${S.tonoP} ${S.fuente[f.fuente]}</p></div>` : ''}${letra ? `<div class="fila" id="verletra"><a class="b n" target="_blank" rel="noopener" href="${letra.sitio}">${S.verLetra} ↗</a><a class="chico" target="_blank" rel="noopener" href="${letra.buscador}">${S.otraLetra}</a></div>` : ''}<div class="mini">${mini()}</div><div id="util"></div><div class="pasos">${mia ? `<div class="fila"><a class="b" href="#mias-${k}">${M().mia.editar}</a></div>` : '<span></span>'}<div id="paso">${pie()}</div></div>`;
      const pista = () => montarPista($('#util'), c, c.bpm, k, () => { $('#paso').innerHTML = pie(); }); pista();
      if (f) {
        const marca = () => { const n = tono - f.tono; $('#cual').textContent = `${acs[0]}${n ? ` (${n > 0 ? '+' : '−'}${Math.abs(n)})` : ''}`; $('#comodo').disabled = tono === f.tono; $('#disco').disabled = tono === 0; };
        const poner = n => { tono = n > 6 ? n - 12 : n < -6 ? n + 12 : n; tonos[k] = tono; if (tono === f.tono) delete tonos[k]; try { localStorage.setItem('uku-tonos', JSON.stringify(tonos)); } catch { /* sin lugar: vale igual para esta vez */ } X.limpiar.splice(0).forEach(x => x()); preparar(); acs = acordesDe(c); $('.mini', cu).innerHTML = mini(); pista(); marca(); };
        $('#baja').onclick = () => poner(tono - 1); $('#sube').onclick = () => poner(tono + 1); $('#comodo').onclick = () => poner(f.tono); $('#disco').onclick = () => poner(0); marca();
      }
    }; arranca();
  }

  // Letras con acordes que pega la persona: quedan sólo en su aparato.
  function mias(id) {
    const S = M().mia, m = K.mias(), e = m[id], nueva = id === 'nueva';
    if (!e && !nueva) {
      vista.innerHTML = `<section><h1>${T().canciones.t}</h1>${pestanas('mias')}<p>${S.p}</p><div><a class="b n" href="#mias-nueva">${S.agregar}</a></div><div class="lista">${Object.entries(m).map(([k, c]) => `<a class="item" href="#cancion-${k}"><h3>${esc(c.titulo)}</h3><b>${acordesDe(c).join(' · ')}</b>${k in C.puntos ? `<span class="pts">${C.puntos[k]} / ${MAXIMO}</span>` : ''}</a>`).join('')}</div></section>`; return;
    }
    vista.innerHTML = `<section>${cabeza('#mias', M().can.mias)}<h1>${nueva ? S.agregar : S.editar}</h1><div class="dos"><form class="ancha"><label>${S.titulo}<input id="ti" type="text" maxlength="80" required></label><label>${S.texto}<textarea id="tx" rows="12" required spellcheck="false" placeholder="[C]… [G7]…"></textarea></label><div class="fila"><label>${S.compas}<select id="co">${[['4', '4/4'], ['3', '3/4'], ['2', '2/4'], ['6', '6/8']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label><label>${T().rep.tempo}<input id="bp" type="number" min="40" max="200" value="80" required></label></div><div class="fila"><button class="b n">${S.guardar}</button>${nueva ? '' : `<button type="button" class="enlace" id="bo">${S.borrar}</button>`}</div><p class="estado" role="status"></p></form><div class="panel"><p>${S.como}</p><pre>[C]… [Am]…\n[F]… [G7]…</pre><p class="chico">${S.privado}</p><p id="lee"></p></div></div></section>`;
    if (e) { $('#ti').value = e.titulo; $('#tx').value = e.texto; $('#co').value = e.compas; $('#bp').value = e.bpm; }
    const lee = () => { const c = K.leerCancion($('#tx').value); $('#lee').innerHTML = c.length ? `<b>${[...new Set(c.flatMap(x => x[0].split(' ')))].join(' · ')}</b><br>${con(S.compases, { n: c.length })}` : ''; return c.length; }; $('#tx').oninput = lee; lee();
    $('form').onsubmit = ev => { ev.preventDefault(); const es = $('.estado'); if (!lee()) { es.className = 'estado mal'; es.textContent = S.sin; return; } try { ir('#cancion-' + K.guardarMia({ id: nueva ? '' : id, titulo: $('#ti').value, texto: $('#tx').value, compas: $('#co').value, bpm: $('#bp').value })); } catch { es.className = 'estado mal'; es.textContent = S.lleno; } };
    if (!nueva) $('#bo').onclick = () => { K.borrarMia(id); ir('#mias'); };
  }

  // ---------- Acordes ----------
  const chico = (a, extra = '') => `<a class="ac ${hecho(itemAcorde(a)) ? 'hecho' : ''} ${extra}" href="#acorde-${a}"><b>${a}</b><small>${decirAcorde(a) || '&nbsp;'}</small>${diagrama(a, C.ajustes.zurdo)}</a>`;
  const E = { raiz: 'C', modo: 'mayor', tipo: '' };
  function acordes(arg) {
    const S = M().aco, modo = ['familia', 'tipo', 'raiz'].includes(arg) ? arg : 'familia';
    vista.innerHTML = `<section><h1>${T().acordes.t}</h1><p>${S.que}</p><div class="panel dosp"><div><h3>${S.leer}</h3><p>${T().acordes.p} ${S.barra}</p></div><div class="ejemplo">${['C', 'F', 'Bb'].map(a => chico(a)).join('')}</div></div>
      <div class="gen">${['familia', 'tipo', 'raiz'].map(m => `<a href="#acordes-${m}" ${m === modo ? 'aria-current="true"' : ''}>${S.por[m]}</a>`).join('')}</div><div id="cu" class="bloque"></div></section>`;
    const cu = $('#cu');
    if (modo === 'familia') {
      const pinta = () => {
        const f = A.familia(E.raiz, E.modo);
        cu.innerHTML = `<p>${S.familia}</p><div class="fila"><label>${S.ton}<select id="ra">${raices(E.raiz)}</select></label><label>${S.modo}<select id="mo"><option value="mayor">${S.mayor}</option><option value="menor">${S.menor}</option></select></label></div>
          <div class="grilla fam">${f.map(x => `<div class="fn-${x.funcion}"><span class="gr">${x.grado}</span>${chico(x.acorde)}<span class="chico">${S.fun[x.funcion]}</span></div>`).join('')}</div><p class="chico">${S.funp}</p>
          <h2>${S.vueltas}</h2><p>${S.vueltasP}</p><div class="lista">${A.VUELTAS[E.modo].map((_, i) => { const v = A.vueltaDe(E.raiz, E.modo, i); return `<a class="item" href="#vuelta-${E.raiz}-${E.modo}-${i}"><h3>${v.join(' ')}</h3><span class="chico">${A.VUELTAS[E.modo][i].map(g => f[g].grado).join(' · ')}</span></a>`; }).join('')}</div>
          <p>${con(S.rel, { a: E.modo === 'mayor' ? A.relativa(E.raiz, 'mayor') + 'm' : A.relativa(E.raiz, 'menor') })}</p>`;
        $('#mo').value = E.modo; $('#ra').onchange = e => { E.raiz = e.target.value; pinta(); }; $('#mo').onchange = e => { E.modo = e.target.value; pinta(); };
      }; pinta();
    } else if (modo === 'tipo') cu.innerHTML = A.TIPOS.map(k => `<section class="tipo"><h2>${S.tipos[k || 'M'][0]} <small>C${k}</small></h2><p>${S.tipos[k || 'M'][1]} <span class="chico">${A.formula('C' + k).join(' · ')}</span></p><div class="grilla">${A.RAICES.map(r => chico(r + k)).join('')}</div></section>`).join('');
    else cu.innerHTML = A.RAICES.map(r => `<section class="tipo"><h2>${r} ${decir(r) ? `<small>${decir(r)}</small>` : ''}</h2><div class="grilla">${A.TIPOS.map(k => chico(r + k)).join('')}</div></section>`).join('');
  }
  function acorde(a) {
    if (!ACORDES[a]) return ir('#acordes');
    const S = M().aco, { t, d } = ACORDES[a], p = partes(a), hoy = X.volverAlDia(itemAcorde(a)), notas = A.notasAcorde(a), cu = ['G', 'C', 'E', 'A'], cej = d.map((n, i) => n === 1 && t[i] ? i : -1).filter(i => i >= 0), hayC = cej.length > 1;
    const lineas = [1, 2, 3, 4].flatMap(n => { const is = d.map((x, i) => x === n && t[i] ? i : -1).filter(i => i >= 0); return is.length > 1 ? [con(S.cejilla, { d: S.dedos[n - 1], t: t[is[0]], c: is.map(i => cu[i]).join(', ') })] : is.map(i => con(S.pisa, { d: S.dedos[n - 1], t: t[i], c: cu[i] })); }), aire = t.map((f, i) => f ? '' : cu[i]).filter(Boolean);
    if (aire.length) lineas.push(con(S.aire, { c: aire.join(', ') })); lineas.push(S.final);
    const fam = [...A.RAICES.flatMap(r => ['mayor', 'menor'].filter(m => A.familia(r, m).some(x => x.acorde === a)).map(m => [r, m]))];
    vista.innerHTML = `<section>${cabeza('#acordes', T().acordes.t)}<div id="util"></div><div class="dos"><div class="panel"><h3>${S.como}</h3><ol class="como">${lineas.map(x => `<li>${x}</li>`).join('')}</ol>${hayC ? `<p class="chico">${S.cejp}</p>` : ''}</div>
      <div class="panel"><h3>${S.tipos[p.tipo || 'M'][0]}</h3><p>${S.tipos[p.tipo || 'M'][1]}</p><p>${S.notas}: <b>${notas.map(n => n.replace('b', '♭').replace('#', '♯') + (decir(n) ? ` (${decir(n)})` : '')).join(' · ')}</b><br>${S.formula}: <b>${A.formula(a).join(' · ')}</b></p>${fam.length ? `<p>${S.vive}: ${fam.map(([r, m]) => `<button class="enlace" data-r="${r}" data-m="${m}">${r}${m === 'menor' ? 'm' : ''}</button>`).join(' · ')}</p>` : ''}</div></div>
      <h2>${S.otras}</h2><div class="grilla">${A.otras(a).map((x, i) => `<button class="ac" data-o="${i}"><b>${a}</b><small>${x.t.join(' ')}</small>${diagrama(a, C.ajustes.zurdo, x)}</button>`).join('')}</div>
      <div class="fila"><a class="b" href="#canciones-acorde-${a}">${con(S.canciones, { a })}</a><a class="b" href="#cambio-${a}-${a === 'C' ? 'F' : 'C'}">${con(S.practica, { a, b: a === 'C' ? 'F' : 'C' })}</a></div><div class="pasos"><span></span>${botonHecho(itemAcorde(a), hoy || '#acorde-' + a, S.yaSale, hoy)}</div></section>`;
    montarAcorde($('#util'), a, () => { if (!hecho(itemAcorde(a))) C.marcar(itemAcorde(a)); });
    A.otras(a).forEach((x, i) => { $(`[data-o="${i}"]`).onclick = () => rasguear(x.t.map((f, c) => AFINACION[C.ajustes.afinacion][c] + f)); });
    $$('[data-r]').forEach(b => b.onclick = () => { E.raiz = b.dataset.r; E.modo = b.dataset.m; ir('#acordes-familia'); });
  }
  const pistaSola = (titulo, texto, acs, volver, rasguido = 'abajo') => { vista.innerHTML = `<section>${cabeza(volver, T().acordes.t)}<h1>${titulo}</h1><p>${texto}</p><div id="util"></div></section>`; montarPista($('#util'), vuelta(acs, rasguido, 66)); };
  const cambio = x => { const [a, b] = x.split('-'); if (!ACORDES[a] || !ACORDES[b]) return ir('#acordes'); pistaSola(`${a} ↔ ${b}`, M().aco.cambio, [a, a, b, b, a, b, a, b], X.volverAlDia('') || '#acordes'); };
  const vueltaP = x => { const [r, m, i] = x.split('-'); if (!A.RAICES.includes(r) || !A.VUELTAS[m]?.[i]) return ir('#acordes'); const v = A.vueltaDe(r, m, +i); pistaSola(v.join(' '), M().aco.vueltasP, v, '#acordes-familia', 'vaiven'); };

  // ---------- Escalas ----------
  const semi = e => A.ESCALAS[e], nom = n => n.replace('b', '♭').replace('#', '♯');
  function montarEscala(el, raiz, e, alSalir) {
    const S = M().esc, sub = A.subida(raiz, e), ns = A.nombres(raiz, semi(e)), pc = Object.fromEntries(semi(e).map((s, i) => [s, ns[i]])), r0 = sub[0].nota % 12, puntos = A.enMastil(raiz, semi(e)).map(p => ({ ...p, texto: nom(pc[(p.pc - r0 + 12) % 12]) }));
    const seq = [...sub, ...sub.slice(0, -1).reverse()], com = []; seq.forEach((n, i) => { const b = Math.floor(i / 4); (com[b] ??= []).push({ en: (i % 4) * 2, largo: 2, puntos: [[n.cuerda, n.traste]] }); });
    el.innerHTML = `<div class="panel"><p><b>${ns.map(nom).join(' · ')}</b>${decir('C') ? `<br><span class="chico">${ns.map(decir).join(' · ')}</span>` : ''}</p><div class="corre">${mastil(puntos, C.ajustes.zurdo)}</div><p class="chico">${S.mastil}</p><div class="fila"><button class="b a" id="sigue">${S.seguime}</button><b id="va" role="status"></b></div><p class="chico">${S.seguimeP}</p></div><div id="tab"></div>`;
    montarTab($('#tab', el), { com, compas: 4, bpm: 72 });
    const marca = (c, t, k) => $(`.mastil2 [data-c="${c}"][data-t="${t}"]`, el)?.classList[k]('on');
    $$('.mastil2 g', el).forEach(g => { g.onclick = () => pulsar(AFINACION[C.ajustes.afinacion][+g.dataset.c] + +g.dataset.t, 0, 0.7); });
    const b = $('#sigue', el), va = $('#va', el); let parar = null, i = 0, si = 0;
    const apagar = () => { parar?.(); parar = null; b.textContent = S.seguime; $$('.mastil2 .on', el).forEach(x => x.classList.remove('on')); };
    const pide = () => { $$('.mastil2 .on', el).forEach(x => x.classList.remove('on')); if (i >= seq.length) { va.textContent = S.bien; apagar(); alSalir?.(); return; } marca(seq[i].cuerda, seq[i].traste, 'add'); va.textContent = `${i + 1} / ${seq.length} · ${nom(pc[(seq[i].nota - r0 + 120) % 12])}`; };
    b.onclick = async () => {
      if (parar) { va.textContent = ''; return apagar(); } i = si = 0; b.disabled = true;
      parar = await escuchar(m => { const a = altura(m.leer(4096), m.fs); if (!a || i >= seq.length) return; if (Math.abs(1200 * Math.log2(a.hz / hz(seq[i].nota))) < 45) { if (++si >= 2) { si = 0; i++; pide(); } } else si = 0; }, () => { va.textContent = T().afinador.nomic; });
      b.disabled = false; if (parar) { b.textContent = T().rep.parar; pide(); }
    };
  }
  function escala(x) {
    const i = x.indexOf('-'), S = M().esc; let raiz = x.slice(0, i), e = x.slice(i + 1); if (!A.RAICES.includes(raiz)) raiz = 'C'; if (!A.ESCALAS[e]) e = 'mayor'; const hoy = X.volverAlDia(itemEscala(e));
    vista.innerHTML = `<section>${cabeza('#escalas', S.t)}<h1>${S.n[e][0]} <small>${raiz}</small></h1><p>${S.n[e][1]}</p><div class="fila"><label>${M().aco.raiz}<select id="ra">${raices(raiz)}</select></label><label>${S.una}<select id="es">${Object.keys(A.ESCALAS).map(k => `<option value="${k}" ${k === e ? 'selected' : ''}>${S.n[k][0]}</option>`).join('')}</select></label></div><div id="util" style="display:grid;gap:22px"></div><div class="pasos"><span></span><div id="paso"></div></div></section>`;
    const pie = () => { $('#paso').innerHTML = botonHecho(itemEscala(e), hoy || '#escalas', M().aco.yaSale, hoy); }; pie();
    $('#ra').onchange = $('#es').onchange = () => ir(`#escala-${$('#ra').value}-${$('#es').value}`);
    montarEscala($('#util'), raiz, e, () => { if (!hecho(itemEscala(e))) { C.marcar(itemEscala(e)); pie(); } });
  }
  const subnav = act => `<div class="gen">${[['teoria', M().teo.lecturas], ['escalas', M().esc.t], ['lecciones', T().camino.leccion + ' 1–16']].map(([h, t]) => `<a href="#${h}" ${h === act ? 'aria-current="true"' : ''}>${t}</a>`).join('')}</div>`;
  function escalas() {
    const S = M().esc;
    vista.innerHTML = `<section><h1>${T().nav.teoria}</h1>${subnav('escalas')}<p>${S.p}</p><div class="lista">${Object.keys(A.ESCALAS).map(e => `<a class="item ${hecho(itemEscala(e)) ? 'hecho' : ''}" href="#escala-${ESCALA_RAIZ[e]}-${e}"><h3>${S.n[e][0]}</h3><b>${A.nombres(ESCALA_RAIZ[e], semi(e)).map(nom).join(' ')}</b><span class="chico">${S.n[e][1]}</span></a>`).join('')}</div></section>`;
  }

  // ---------- Teoría ----------
  const oir = (...g) => ({ oir: g }), DEMO = { nota: { cuerdas: 1 }, limpio: oir('C', 'F'), cambios: { pista: ['C', 'C', 'Am', 'Am', 'C', 'Am', 'C', 'Am'] }, pulso: { pista: ['C', 'C', 'C', 'C'] }, acorde: oir('C', 'Am', 'F', 'G7'), mayormenor: oir('C', 'Cm', 'A', 'Am'), tablatura: { tab: 'folk' }, doce: { escala: ['C', 'cromatica'] }, mastil: { escala: ['C', 'mayor'] }, figuras: { pista: ['C', 'C', 'C', 'C'], rasguido: 'vaiven' }, intervalos: { inter: 1 }, escala: { escala: ['C', 'mayor'] }, familias: oir('C', 'Dm', 'Em', 'F', 'G', 'Am'), funciones: oir('C', 'F', 'G7', 'C'), vueltas: { pista: ['C', 'G', 'Am', 'F'] }, septimas: oir('C', 'Cmaj7', 'C7', 'Am7'), cifrado: oir('G', 'Gsus4', 'G7', 'Gmaj7'), relativa: oir('C', 'Am', 'G', 'Em'), penta: { escala: ['A', 'pentaMenor'] }, cejilla: oir('Bb', 'Bm', 'F'), posiciones: { otras: 'C' }, modos: { escala: ['G', 'mixolidia'] }, oido: oir('C', 'F', 'G7', 'Am') };
  function teoria(id) {
    const S = M().teo, Q = T().teoria;
    if (!Q[id]) { const n = TEORIA.filter(x => hecho('teoria-' + x)).length; vista.innerHTML = `<section><h1>${T().nav.teoria}</h1>${subnav('teoria')}<p>${S.p}</p><p class="chico">${n} / ${TEORIA.length}</p><div class="lista">${TEORIA.map((x, i) => `<a class="item ${hecho('teoria-' + x) ? 'hecho' : ''}" href="#teoria-${x}"><span class="chico">${i + 1}</span><h3>${Q[x][0]}</h3></a>`).join('')}</div></section>`; return; }
    const i = TEORIA.indexOf(id), D = DEMO[id], hoy = X.volverAlDia('teoria-' + id), sig = TEORIA[i + 1];
    vista.innerHTML = `<section class="leccion">${cabeza('#teoria', T().nav.teoria)}<p class="chico">${i + 1} / ${TEORIA.length}</p><h1>${Q[id][0]}</h1>${Q[id].slice(1).map(p => `<p class="cuerpo">${p}</p>`).join('')}<div id="util" style="display:grid;gap:22px"></div><div class="pasos">${i ? `<a class="b" href="#teoria-${TEORIA[i - 1]}">${T().anterior}</a>` : '<span></span>'}${botonHecho('teoria-' + id, hoy || (sig ? '#teoria-' + sig : '#teoria'), S.listo, hoy)}</div></section>`;
    const u = $('#util');
    if (D.oir || D.otras) { const l = D.oir || [D.otras, ...A.otras(D.otras)]; u.innerHTML = `<div class="panel"><p>${S.toca}</p><div class="grilla">${l.map((a, j) => { const pos = typeof a === 'string' ? ACORDES[a] : a, n = D.otras || a; return `<button class="ac" data-j="${j}"><b>${n}</b><small>${D.otras ? pos.t.join(' ') : decirAcorde(n) || '&nbsp;'}</small>${diagrama(n, C.ajustes.zurdo, pos)}</button>`; }).join('')}</div></div>`; $$('[data-j]', u).forEach(b => b.onclick = () => { const a = l[b.dataset.j], pos = typeof a === 'string' ? ACORDES[a] : a; rasguear(pos.t.map((f, c) => AFINACION[C.ajustes.afinacion][c] + f)); }); }
    if (D.cuerdas) { u.innerHTML = `<div class="panel"><p>${S.toca}</p><div class="cuerdas">${[1, 2, 0, 3].map(c => `<button class="b" data-c="${c}">${'GCEA'[c]}<small>${decir('GCEA'[c]) || 4 - c}</small></button>`).join('')}</div></div>`; $$('[data-c]', u).forEach(b => b.onclick = () => pulsar(AFINACION[C.ajustes.afinacion][b.dataset.c], 0, 0.7)); }
    if (D.inter) { u.innerHTML = `<div class="panel"><p>${S.toca}</p><div class="inter">${S.inter.map((n, k) => `<button class="b" data-k="${k + 1}">${k + 1} · ${n}</button>`).join('')}</div></div>`; $$('[data-k]', u).forEach(b => b.onclick = () => { const t = audio().currentTime + 0.05; pulsar(60, t, 0.7); pulsar(60 + +b.dataset.k, t + 0.6, 0.7); }); }
    if (D.pista) montarPista(u, vuelta(D.pista, D.rasguido || 'abajo', 66));
    if (D.escala) montarEscala(u, ...D.escala);
    if (D.tab) montarTab(u, TABS[D.tab][1]);
  }
  return { canciones, cancion, mias, acordes, acorde, cambio, vuelta: vueltaP, escala, escalas, teoria, util: { pestanas, subnav, lengua, sabidos } };
}
