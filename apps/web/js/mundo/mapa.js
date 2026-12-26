// El camino como mapa: doce regiones isométricas con diez paradas cada una. El personaje camina de una a otra.
import { CanvasTexture, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, OrthographicCamera, PCFShadowMap, PlaneGeometry, Scene, Vector3, WebGLRenderer } from '../../vendor/three.min.js';
import { World } from './world.js';
import { rng, cloud } from './textures.js';
import { route } from './walk.js';
import { animate, deer, elephant, person } from './people.js';
import { startOf } from './beings.js';
import * as P from './piezas.js';

const R = 9;                                                                         // media región, en baldosas
const PARADAS = [[-6, 7], [-1, 7], [4, 6], [7, 3], [2, 2], [-3, 3], [-7, 0], [-3, -3], [3, -3], [5, -6]], META = [0, -7];
const cana = (w, x, y, z, v) => { for (let i = 0; i < 4; i++) { const a = v * 9 + i * 1.7, r = 0.12 + i * 0.07, h = 1.5 + ((v * 7 + i * 0.37) % 1) * 1.1; for (let k = 0; k < 4; k++) w.lathe(x + Math.cos(a) * r, y + (k * h) / 4, z + Math.sin(a) * r, [[0.05, 0], [0.042, 0.03], [0.042, h / 4 - 0.02], [0.05, h / 4]], 'emerald', 5); w.card('pineCard', x + Math.cos(a) * r, y + h * 0.62, z + Math.sin(a) * r, 0.7, 0.6, a, 0.2); } };
const roca = (w, x, y, z, v, tex = 'rock', s = 1) => w.lathe(x, y, z, [[0.42 * s, 0], [0.36 * s, 0.26 * s], [0.18 * s, 0.5 * s], [0, 0.56 * s]], tex, 6, v * 9);
const gema = (w, x, y, z, v, tex) => { for (let i = 0; i < 3; i++) { const a = v * 9 + i * 2.1, h = 0.45 + ((v * 5 + i * 0.4) % 1) * 0.6; w.lathe(x + Math.cos(a) * 0.16, y, z + Math.sin(a) * 0.16, [[0.1, 0], [0.12, h * 0.7], [0, h]], tex, 5, i); } };
const pilar = (tex = 'red') => (w, x, y, z) => { w.box(x, y, z, 0.42, 0.14, 0.42, 'terrace'); w.lathe(x, y + 0.14, z, [[0.15, 0], [0.12, 0.2], [0.12, 1.4], [0.18, 1.55]], tex, 8); w.box(x, y + 1.69, z, 0.44, 0.12, 0.44, 'gold'); };
const farol = (w, x, y, z) => P.lantern(w, x, y, z, 1.5);
const arbol = k => (w, x, y, z, v) => P.tree(w, x, y, z, k, 0.9 + v * 0.5);
const loto = (w, x, y, z, v) => { for (let i = 0; i < 7; i++) { const a = (i / 7) * P.TAU + v; w.lathe(x + Math.cos(a) * 0.13, y + 0.04, z + Math.sin(a) * 0.13, [[0.02, 0], [0.09, 0.12], [0, 0.3]], 'coral', 5, i); } w.lathe(x, y + 0.05, z, [[0.07, 0], [0.07, 0.12], [0, 0.14]], 'yellow', 6); };
const nube = (w, x, y, z, v) => { for (let i = 0; i < 4; i++) w.lathe(x + (i - 1.5) * 0.22, y - 0.05, z + ((v * 3 + i * 0.7) % 1 - 0.5) * 0.4, [[0, 0], [0.27, 0.1], [0.24, 0.3], [0, 0.42]], 'white', 7, i); };
const casa = t => (w, x, y, z, v) => P.house(w, x, y, z, 0.85 + v * 0.25, t, v > 0.5);
function ukeGigante(w, x, y, z) {   // el templo guarda un ukelele del tamaño de una torre
  w.box(x, y, z, 3.4, 0.25, 2, 'terrace', 'gold'); y += 0.25;
  const disco = (cy, r) => { for (let i = -8; i < 8; i++) { const a = (i + 0.5) / 8 * r, h = r / 8; w.box(x, cy + a - h / 2, z, 2 * Math.sqrt(r * r - a * a), h + 0.005, 0.55, 'wood', 'wood'); } };
  disco(y + 0.95, 0.95); disco(y + 2.1, 0.72); w.box(x, y + 1.7, z + 0.285, 0.42, 0.42, 0.02, 'black'); w.box(x, y + 0.62, z + 0.3, 0.6, 0.1, 0.06, 'black'); w.box(x, y + 2.5, z + 0.12, 0.34, 2.3, 0.34, 'black', 'gold'); w.box(x, y + 4.8, z + 0.12, 0.52, 0.6, 0.3, 'black', 'gold');
  for (let i = 0; i < 4; i++) w.box(x - 0.12 + i * 0.08, y + 0.68, z + 0.32, 0.015, 4.3, 0.015, 'silver');
}
const cosa = (n, s) => (w, x, y, z) => P.THINGS[n](w, x, y, z, s);

// piso, camino, borde; cuánta agua; qué crece; qué se ve al final; quiénes andan por ahí
const REGIONES = [
  { piso: ['meadow', 'sand'], lado: 'cliff', via: 'path', agua: 'river', orilla: 0.42, crece: [arbol('leaf'), (w, x, y, z, v) => roca(w, x, y, z, v), casa('roofBlue')], meta: cosa('arch'), cielo: ['#9cc7dd', '#f3e3c8'], gente: ['naga', 'human', 'kinnari'] },
  { piso: ['forest', 'grass'], lado: 'lotusCliff', via: 'path', agua: 'river', orilla: 0.1, crece: [cana, cana, cana, arbol('leaf')], meta: cosa('stupa'), cielo: ['#8cbf9f', '#eef0cf'], gente: ['vanara', 'faun', 'elf'], bicho: 'deer' },
  { piso: ['terrace', 'path'], lado: 'cliff', via: 'road', orilla: 0, crece: [casa('roofRed'), casa('roofTeal'), farol, arbol('sandal')], meta: cosa('bell'), cielo: ['#3b3f77', '#f0a36b'], gente: ['halfling', 'gnome', 'phitakhon'] },
  { piso: ['meadow', 'lotus'], lado: 'lotusCliff', via: 'path', agua: 'lotusLake', orilla: 0.5, crece: [arbol('blossom'), cosa('flags'), arbol('leaf')], meta: cosa('spring'), cielo: ['#8fc6d6', '#f7d9e0'], gente: ['naga', 'nariphon', 'human'], bicho: 'elephant' },
  { piso: ['meadow', 'grass'], lado: 'lotusCliff', via: 'pearl', orilla: 0.05, crece: [arbol('blossom'), arbol('blossom'), arbol('jewelLeaf'), cosa('lamps')], meta: cosa('stupa'), cielo: ['#a7b9ee', '#ffdfe6'], gente: ['apsara', 'gandharva', 'kinnari'], bicho: 'deer' },
  { piso: ['rock', 'under'], lado: 'under', via: 'path', orilla: 0, crece: [roca, (w, x, y, z, v) => gema(w, x, y, z, v, 'ruby'), (w, x, y, z, v) => gema(w, x, y, z, v, 'turquoise'), roca], meta: cosa('cave'), cielo: ['#221a3c', '#7a3f55'], gente: ['druk', 'dwarf', 'goblin'] },
  { piso: ['sand', 'sand'], lado: 'cliff', via: 'terrace', orilla: 0, crece: [roca, cosa('bell'), (w, x, y, z, v) => roca(w, x, y, z, v, 'cliff', 1.5), cosa('flags')], meta: cosa('bell'), cielo: ['#e9b45c', '#fbe7b8'], gente: ['windhorse', 'garuda', 'orc'], bicho: 'elephant' },
  { piso: ['pearl', 'white'], lado: 'white', via: 'terrace', orilla: 0, crece: [nube, nube, casa('roofTeal'), pilar()], meta: cosa('arch'), cielo: ['#6d9fe0', '#ffffff'], gente: ['garuda', 'apsara', 'elf'] },
  { piso: ['terrace', 'road'], lado: 'cliff', via: 'pearl', orilla: 0, crece: [pilar(), farol, pilar(), arbol('sandal')], meta: ukeGigante, cielo: ['#7b3b52', '#f5c07a'], gente: ['singha', 'yaksha', 'gandharva'] },
  { piso: ['snow', 'snowRock'], lado: 'snowRock', via: 'path', orilla: 0, crece: [arbol('pine'), arbol('pine'), (w, x, y, z, v) => roca(w, x, y, z, v, 'snowRock', 1.4), cosa('flags')], meta: cosa('stupa'), cielo: ['#5f86bf', '#e8f0fb'], gente: ['snowlion', 'migo', 'stag'] },
  { piso: ['turquoise', 'pearl'], lado: 'lapis', via: 'pearl', agua: 'river', orilla: 0.45, crece: [(w, x, y, z, v) => gema(w, x, y, z, v, 'coral'), pilar('lapis'), (w, x, y, z, v) => gema(w, x, y, z, v, 'emerald')], meta: cosa('spring'), cielo: ['#0f3f63', '#6fd0c4'], gente: ['naga', 'druk', 'naga'] },
  { piso: ['pearl', 'lotus'], lado: 'gold', via: 'gold', agua: 'lotusLake', orilla: 0.3, crece: [arbol('jewelLeaf'), arbol('blossom'), cosa('lamps'), arbol('jewelLeaf')], meta: (w, x, y, z) => P.mandala(w, x, y, z, 0.45, 'meta'), cielo: ['#f0a94e', '#ffeec2'], gente: ['apsara', 'gandharva', 'snowlion'], bicho: 'elephant' },
];

function armar(n) {
  const w = new World(), g = REGIONES[n], h0 = (x, z, s) => P.hash(x + n * 31, z - n * 17, s), via = new Map(), k = (x, z) => x + ',' + z;
  // El camino une las paradas por baldosas y sube de a poco.
  const pts = [...PARADAS, META]; let paso = 0; const pasos = [];
  pts.forEach(([x, z], i) => {
    if (!i) { pasos.push([x, z]); return; }
    let [a, b] = pts[i - 1]; const primero = i % 2;
    while (a !== x || b !== z) { if ((primero && a !== x) || b === z) a += Math.sign(x - a); else b += Math.sign(z - b); pasos.push([a, b]); }
  });
  pasos.forEach(([x, z]) => { if (!via.has(k(x, z))) via.set(k(x, z), 0.5 + Math.floor(paso++ / pasos.length * 9) * 0.25); });
  const cerca = (x, z) => { let d = 99, h = 0.5; for (const [q, a] of via) { const [u, v] = q.split(',').map(Number), e = Math.hypot(u - x, v - z); if (e < d) { d = e; h = a; } } return [d, h]; };
  for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
    if (Math.hypot(x * 0.93, z * 0.93) > R + 0.9 + h0(x, z, 3) * 0.9) continue;
    if (via.has(k(x, z))) { w.setTile(x, z, { h: via.get(k(x, z)), top: g.via, side: g.lado, terrain: 'path' }); continue; }
    const [d, h] = cerca(x, z), v = h0(x, z, 1), agua = g.agua && d > 1.2 && P.hash(Math.round(x / 3) + n, Math.round(z / 3), 8) < g.orilla;
    if (agua) w.setTile(x, z, { h: 0.2, top: g.agua, side: g.lado, terrain: g.agua === 'lotusLake' ? 'lake' : 'river' });
    else w.setTile(x, z, { h: Math.max(0.25, h + (d < 1.5 ? 0 : Math.round((v - 0.42) * 4) * 0.25)), top: g.piso[v > 0.62 ? 1 : 0], side: g.lado, terrain: 'meadow' });
  }
  const [mx, mz] = META, th = w.tile(mx, mz).h;
  for (const [q, t] of w.tiles) {
    const [x, z] = q.split(',').map(Number), v = h0(x, z, 4), [d] = cerca(x, z), alMeta = Math.hypot(x - mx, z - mz) < (n === 11 ? 3.2 : 2);
    if (t.terrain === 'path' || alMeta) continue;
    if (t.terrain === 'lake') { if (v > 0.6) loto(w, x, t.h, z, v); continue; }
    if (t.terrain === 'river') continue;
    const detras = d < 1.5 && (via.has(k(x - 1, z)) || via.has(k(x, z - 1)));             // no tapar el camino visto desde el sur
    if (v > (detras ? 0.93 : 0.66)) { t.block = true; g.crece[Math.floor(h0(x, z, 6) * g.crece.length)](w, x, t.h, z, h0(x, z, 7)); }
    else if (v > 0.5 && /grass|meadow|forest/.test(t.top)) P.tuft(w, x, t.h, z);
  }
  w.tile(mx, mz).block = true; g.meta(w, mx, th, mz);
  for (const [x, z] of PARADAS) { const y = w.tile(x, z).h; w.lathe(x, y, z, [[0.47, 0], [0.47, 0.05], [0.4, 0.07], [0, 0.07]], 'gold', 14); w.lathe(x, y + 0.07, z, [[0.33, 0], [0.3, 0.02], [0, 0.02]], 'white', 14); }
  w.finish(); return w;
}

const disco = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), f = g.createRadialGradient(32, 32, 4, 32, 32, 31); f.addColorStop(0, '#fff'); f.addColorStop(0.6, '#ffffffcc'); f.addColorStop(1, '#fff0'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); return new CanvasTexture(c); };

// caja: el elemento donde vive el mapa. botones: diez elementos que se ubican sobre las paradas.
export function montarMapa(caja, { region, parada, desde, look, botones, alLlegar }) {
  const cv = document.createElement('canvas'); cv.className = 'mapa3d'; cv.setAttribute('aria-hidden', 'true'); caja.prepend(cv);
  let gl; try { gl = new WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch { cv.remove(); caja.classList.add('plano'); return { cerrar() {}, girar() {} }; }
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, reg = REGIONES[region];
  caja.style.background = `linear-gradient(${reg.cielo[0]}, ${reg.cielo[1]})`;
  gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap; gl.shadowMap.autoUpdate = false;
  const scene = new Scene(), cam = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200), sol = new DirectionalLight(new Color('#fff0cf'), 2.7);
  sol.position.set(-9, 20, 8); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.normalBias = 0.04; sol.shadow.bias = -0.0006; Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 });
  scene.add(sol, new HemisphereLight(new Color('#dbe6ff'), new Color('#a07f78'), 1.75));
  const w = armar(region); scene.add(w.group);
  const sombra = new MeshBasicMaterial({ color: 0x1b1030, transparent: true, opacity: 0.32, depthWrite: false, map: disco() }), piso = new PlaneGeometry(0.72, 0.72).rotateX(-Math.PI / 2);
  const parar = (f, x, z, s = 1) => { const m = new Group(), b = new Mesh(piso, sombra); b.position.y = 0.09; f.traverse(o => { o.castShadow = false; }); m.add(f, b); m.scale.setScalar(s); m.position.set(x, w.heightAt(x, z), z); scene.add(m); return m; };
  // Vecinos de la región, cada uno al costado del camino.
  const azar = rng(region * 97 + 5), vivos = [], libres = [...w.tiles.values()].filter(t => t.terrain === 'meadow' && !t.block && PARADAS.some(([x, z]) => Math.hypot(x - t.x, z - t.z) < 2.3) && Math.hypot(t.x, t.z) < R - 1);
  reg.gente.forEach((ser, i) => { const t = libres.splice(Math.floor(azar() * libres.length), 1)[0]; if (!t) return; t.block = true; const f = person({ ...startOf(ser, 'fmn'[Math.floor(azar() * 3)]), robe: ['chuba', 'dress', 'tunic', 'sari', 'kurta', 'thai'][Math.floor(azar() * 6)], color: Math.floor(azar() * 9), trim: 3, mala: false, holds: i === 1 ? 'uke' : null }); vivos.push({ f, m: parar(f, t.x, t.z, 0.95), pose: i === 1 ? 'play' : i === 2 ? 'dance' : 'idle', fase: i * 2 }); });
  if (reg.bicho) { const t = libres.splice(Math.floor(azar() * libres.length), 1)[0]; if (t) { const f = (reg.bicho === 'deer' ? deer : elephant)(); f.rotation.y = 0.8; vivos.push({ f, m: parar(f, t.x, t.z, reg.bicho === 'deer' ? 0.9 : 1.3), pose: 'idle', fase: 1, bicho: 1 }); } }
  const nubes = [...Array(12)].map((_, i) => { const im = cloud(i + region * 5), m = new Mesh(new PlaneGeometry(im.w, im.h), new MeshBasicMaterial({ map: im.tex, transparent: true, depthWrite: false, opacity: 0.9 })); scene.add(m); return { m, a: i / 12 * P.TAU, r: R + 3 + i % 3 * 2, y: -4 - i % 3 }; });

  const pj = person({ ...look, holds: 'uke', mala: false }, { hero: true }), yo = parar(pj, 0, 0); yo.children[1].position.y = 0.1;
  const alto = (x, z) => w.heightAt(x, z) + (PARADAS.some(p => p[0] === Math.round(x) && p[1] === Math.round(z)) ? 0.08 : 0);
  let donde = w.tile(...PARADAS[Math.min(9, desde ?? parada)]), camino = [], t = 0, mira = Math.PI / 4;
  if (desde !== undefined && desde !== parada) camino = quieto ? [] : route(w, donde, w.tile(...PARADAS[parada])) || [];
  if (quieto || !camino.length) donde = w.tile(...PARADAS[parada]);
  const pos = { x: donde.x, z: donde.z, y: alto(donde.x, donde.z) };

  let giro = 0, yaw = Math.PI / 4, W = 1, H = 1, zoom = 40, sigue = true, vivo = true, ult = 0, sucio = true, pan = null; const foco = { x: 0, y: 1, z: 0 }, meta = { ...foco };
  const medir = () => {
    W = caja.clientWidth || 1; H = caja.clientHeight || 1; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(W, H, false);
    const entra = Math.min(W / (R * 2.95), H / (R * 2.45)); zoom = W < 700 ? Math.max(entra, 25) : entra; chico = zoom > entra * 1.05; sucio = true;
  }; let chico = false;
  const ro = new ResizeObserver(medir); ro.observe(caja); medir();
  gl.shadowMap.needsUpdate = true;
  const limite = v => Math.max(-R * 0.75, Math.min(R * 0.75, v));
  const v3 = new Vector3();
  function cuadro(ms) {
    if (!vivo) return; id = requestAnimationFrame(cuadro);
    const dt = Math.min(0.05, (ms - ult) / 1000), s = ms / 1000; if (!sucio && ms - ult < 30) return; ult = ms; if (document.hidden) return;
    let quiso = giro * Math.PI / 2 + Math.PI / 4; yaw += (quiso - yaw) * (quieto ? 1 : Math.min(1, dt * 6));
    // personaje
    if (camino.length) {
      t += dt * 2.6; const a = donde, b = camino[0], ya = alto(a.x, a.z), yb = alto(b.x, b.z), q = Math.min(1, t); mira = Math.atan2(b.x - a.x, b.z - a.z);
      pos.x = a.x + (b.x - a.x) * q; pos.z = a.z + (b.z - a.z) * q; pos.y = ya + (yb - ya) * q + (Math.abs(yb - ya) > 0.1 ? Math.sin(q * Math.PI) * 0.22 : 0);
      if (t >= 1) { donde = b; camino.shift(); t = 0; if (!camino.length) { mira = yaw; alLlegar?.(); } }
    } else mira = yaw - 0.25;
    yo.position.set(pos.x, pos.y, pos.z); yo.rotation.y += ((mira - yo.rotation.y + Math.PI * 3) % P.TAU - Math.PI) * Math.min(1, dt * 10);
    animate(pj, camino.length ? 'walk' : 'play', quieto ? 0 : s);
    for (const v of vivos) { if (!v.bicho) v.m.rotation.y = yaw + 0.3 * Math.sin(v.fase); if (!quieto) animate(v.f, v.pose, s + v.fase); }
    for (const n of nubes) { const a = n.a + (quieto ? 0 : s * 0.008); n.m.position.set(Math.cos(a) * n.r, n.y, Math.sin(a) * n.r); n.m.rotation.y = yaw; }
    if (!quieto) w.flow(s);
    // cámara
    if (chico && sigue) Object.assign(meta, { x: limite(pos.x), y: pos.y, z: limite(pos.z) }); else if (!chico) Object.assign(meta, { x: 0, y: 1.6, z: 0 });
    const q = ult && !quieto ? Math.min(1, dt * 5) : 1; for (const e of 'xyz') foco[e] += (meta[e] - foco[e]) * (sucio ? 1 : q);
    const p = 0.62, D = 60; cam.left = -W / 2 / zoom; cam.right = -cam.left; cam.top = H / 2 / zoom; cam.bottom = -cam.top; cam.position.set(foco.x + Math.sin(yaw) * Math.cos(p) * D, foco.y + Math.sin(p) * D, foco.z + Math.cos(yaw) * Math.cos(p) * D); cam.lookAt(foco.x, foco.y, foco.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    w.uCam.value.set(Math.sin(yaw), Math.cos(yaw)); gl.render(scene, cam); sucio = false;
    botones.forEach((b, i) => { const [x, z] = PARADAS[i]; v3.set(x, w.heightAt(x, z) + 0.05, z).project(cam); const X = (v3.x + 1) / 2 * W, Y = (1 - v3.y) / 2 * H; b.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-10%)`; b.style.visibility = X < 0 || X > W || Y < 0 || Y > H ? 'hidden' : ''; });
  }
  let id = requestAnimationFrame(cuadro);
  // En pantallas chicas el mapa se arrastra con el dedo.
  cv.onpointerdown = e => { if (chico) { pan = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); } };
  cv.onpointermove = e => { if (!pan) return; const dx = (e.clientX - pan[0]) / zoom, dy = (e.clientY - pan[1]) / zoom / Math.sin(0.62); pan = [e.clientX, e.clientY]; sigue = false; meta.x = limite(meta.x - dx * Math.cos(yaw) - dy * Math.sin(yaw)); meta.z = limite(meta.z + dx * Math.sin(yaw) - dy * Math.cos(yaw)); };
  cv.onpointerup = cv.onpointercancel = () => { pan = null; };
  return {
    girar(n) { giro += n; },
    cerrar() { vivo = false; cancelAnimationFrame(id); ro.disconnect(); w.dispose(); scene.traverse(o => o.geometry?.dispose()); gl.dispose(); gl.forceContextLoss(); },
  };
}
