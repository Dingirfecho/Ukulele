// Creador de personaje. Dibuja cada opción con el personaje puesto, de a una por cuadro.
import { BACKS, BEARDS, CLOTHS, COUTURE, DEFAULT, EYES, FACES, FORMS, HAIRS, HAIR_STYLES, HATS, LEGS, NECKS, PATTERNS, randomLook, ROBES, SHOES, SHORT, SKINS } from './mundo/people.js';
import { BEINGS, GROUPS, startOf } from './mundo/beings.js';
import { portrait, preview } from './mundo/studio.js';

const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
let ids = 0;
export const nuevo = () => ({ ...DEFAULT, ...randomLook(), name: '' });
export const retrato = (cv, look) => portrait(cv, look, false);

export async function montarCreador(caja, inicial, alCambiar, idioma) {
  const { look: c, kinds, beings } = (await import(`../textos/personaje/${idioma}.js`)).default;
  const look = { ...DEFAULT, ...inicial }, ver = () => ({ ...look, holds: 'uke', mala: false }); let tanda = 0, tab = 'being', vivo = true;
  const stand = el('div', '', 'pj-ver'), cv = el('canvas'), form = el('div', '', 'pj-form'), tabs = el('div', '', 'gen'), der = el('div', '', 'pj-der'), d = Math.min(devicePixelRatio || 1, 2);
  cv.width = 230 * d; cv.height = 300 * d; cv.setAttribute('aria-hidden', 'true');
  const stage = preview(cv, ver(), matchMedia('(prefers-reduced-motion: reduce)').matches);
  let drag = null; cv.onpointerdown = e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (drag !== null) { stage.turn((e.clientX - drag) * 0.012); drag = e.clientX; } }; cv.onpointerup = cv.onpointercancel = () => { drag = null; };
  const cambia = () => { stage.set(ver()); alCambiar({ ...look }); };

  function elegir(titulo, op, valor, change, color) {
    const f = el('fieldset', '', 'pj-campo'), row = el('div', '', 'pj-op'), name = 'pj' + ++ids; f.append(el('legend', titulo), row);
    for (const [v, label, hex] of op) { const l = el('label'), i = el('input'), s = el('span', hex ? '' : label, hex ? 'color' : ''); Object.assign(i, { type: 'radio', name, checked: v === valor }); if (hex) { s.style.background = hex; i.setAttribute('aria-label', label); } i.onchange = () => change(v); l.append(i, s); row.append(l); }
    return f;
  }
  function galeria(titulo, op, valor, change, lookDe, entero) {
    const f = elegir(titulo, op, valor, change), mia = tanda, cola = []; f.classList.add('dibujos');
    [...f.querySelectorAll('label')].forEach((l, i) => { const k = el('canvas'); k.width = 132; k.height = entero ? 176 : 132; k.setAttribute('aria-hidden', 'true'); l.querySelector('span').prepend(k); cola.push([k, op[i][0]]); });
    f.dibujar = () => { const j = mia === tanda && vivo && cola.shift(); if (!j) return false; portrait(j[0], lookDe(j[1]), entero); return true; };
    return f;
  }
  const poner = k => v => { look[k] = v; cambia(); }, con = (k, n) => k.map((x, i) => [x, n[i]]);
  const una = (k, nombres, valores, t = c[k]) => elegir(t, con(valores, nombres), look[k], poner(k)), tinte = (k, hex, t = c[k]) => elegir(t, hex.map((h, i) => [i, `${t} ${i + 1}`, h]), look[k], poner(k)), foto = (k, nombres, valores, t, e) => galeria(t, con(valores, nombres), look[k], poner(k), v => ({ ...look, [k]: v }), e);
  const nombre = id => { const [n] = beings[id]; return Array.isArray(n) ? n[FORMS.indexOf(look.form)] : n; }, sobre = el('p', '', 'chico');
  const ser = (id, v) => { Object.assign(look, startOf(id, v)); if (BEINGS[id].parts) look.hat = 'none'; cambia(); sobre.textContent = beings[id][1]; };
  const unir = (fs, name) => { fs.forEach(f => f.querySelectorAll('input').forEach(x => { x.name = name; })); return fs; };
  const paginas = {
    being() {
      const n = el('div', '', 'pj-campo'), l = el('label', c.name), i = el('input'); Object.assign(i, { type: 'text', maxLength: 24, value: look.name, id: 'pj-nombre', autocomplete: 'off' }); l.htmlFor = i.id; i.oninput = () => { look.name = i.value.trim(); alCambiar({ ...look }); }; n.append(l, i);
      sobre.textContent = beings[look.being][1];
      return [n, elegir(c.form, con(FORMS, c.forms), look.form, v => { ser(look.being, v); llenar(); }), sobre, ...unir(GROUPS.map((g, k) => galeria(kinds[k], Object.keys(BEINGS).filter(id => BEINGS[id].group === g).map(id => [id, nombre(id)]), look.being, id => ser(id, look.form), id => ({ ...look, ...startOf(id, look.form), hat: 'none' }))), 'pj-ser')];
    },
    body: () => [elegir(c.build, c.builds.map((n, k) => [k, n]), look.build, poner('build')), elegir(c.tall, c.talls.map((n, k) => [k, n]), look.tall, poner('tall')), tinte('skin', SKINS), tinte('eyes', EYES), foto('hair', c.hairs, HAIR_STYLES, c.hair), tinte('hairColor', HAIRS), una('beard', c.beards, BEARDS)],
    clothes() {
      const piernas = [una('legs', c.legsList, LEGS), tinte('low', CLOTHS)], ropa = unir([foto('robe', c.robes, ROBES, c.robe, true), foto('robe', c.coutures, COUTURE, c.couture, true)], 'pj-ropa'), ve = () => piernas.forEach(q => { q.hidden = !SHORT.includes(look.robe); });
      ropa.forEach(f => f.addEventListener('change', ve)); ve();
      return [...ropa, tinte('color', CLOTHS), tinte('trim', CLOTHS), una('pattern', c.patterns, PATTERNS), ...piernas, una('shoes', c.shoesList, SHOES), tinte('shoe', CLOTHS)];
    },
    extras: () => [foto('hat', c.hats, HATS, c.hat), foto('face', c.faces, FACES, c.face), una('neck', c.necks, NECKS), una('back', c.backs, BACKS)],
  };
  function llenar() {
    const mia = ++tanda, campos = paginas[tab](); form.replaceChildren(...campos);
    const cola = campos.filter(f => f.dibujar); (function sigue() { if (mia !== tanda || !vivo) return; while (cola.length && !cola[0].dibujar()) cola.shift(); if (cola.length) requestAnimationFrame(sigue); })();
    tabs.replaceChildren(...['being', 'body', 'clothes', 'extras'].map((k, i) => { const b = el('button', c.tabs[i]); b.type = 'button'; if (k === tab) b.setAttribute('aria-current', 'true'); b.onclick = () => { tab = k; llenar(); tabs.children[i].focus(); }; return b; }));
  }
  const azar = el('button', c.random, 'b'); azar.type = 'button'; azar.onclick = () => { Object.assign(look, randomLook()); cambia(); llenar(); };
  stand.append(cv, azar); der.append(tabs, form); caja.replaceChildren(stand, der); caja.classList.add('pj'); llenar();
  return () => { vivo = false; tanda++; stage.stop(); };
}
