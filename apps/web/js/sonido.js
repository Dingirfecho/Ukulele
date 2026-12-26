// Audio: cuerdas, metrónomo, reproductor y micrófono.
import { cuerda, COMPAS, PASO, brillo, croma } from './musica.js';

let ctx, bus; const cache = new Map();
// En iPhone, que suene aunque el interruptor esté en silencio, y que el micrófono pueda convivir.
const sesionAudio = tipo => { try { navigator.audioSession.type = tipo; } catch { /* sólo existe en Safari */ } };

export function audio() {
  if (!ctx) {
    sesionAudio('playback');
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    const caja = ctx.createBiquadFilter(); caja.type = 'peaking'; caja.frequency.value = 420; caja.gain.value = 5; caja.Q.value = 0.9;
    const aire = ctx.createBiquadFilter(); aire.type = 'lowpass'; aire.frequency.value = 5200;
    const freno = ctx.createDynamicsCompressor(); freno.threshold.value = -12;
    bus = ctx.createGain(); bus.gain.value = 0.8;
    bus.connect(caja).connect(aire).connect(freno).connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume();
  return ctx;
}

export function pulsar(nota, cuando = 0, vol = 0.6, seg = 2.2) {
  const c = audio(); cuando = Math.max(cuando, c.currentTime);
  if (!cache.has(nota)) {
    const d = cuerda(nota, c.sampleRate), b = c.createBuffer(1, d.length, c.sampleRate);
    b.getChannelData(0).set(d); cache.set(nota, b);
  }
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = cache.get(nota);
  g.gain.setValueAtTime(vol, cuando);
  if (seg < 2.2) { g.gain.setValueAtTime(vol, cuando + seg); g.gain.linearRampToValueAtTime(0, cuando + seg + 0.06); }
  s.connect(g).connect(bus); s.start(cuando); s.stop(cuando + Math.min(2.2, seg + 0.08));
}

export function rasguear(notas, cuando = 0, sentido = 'D', vol = 0.42, seg = 2.2) {
  const c = audio(), t0 = Math.max(cuando, c.currentTime), orden = sentido === 'U' ? [...notas].reverse() : notas;
  orden.forEach((n, i) => pulsar(n, t0 + i * (cuando ? 0.011 : 0.028), vol * (sentido === 'U' ? 0.75 : 1), seg));
}

function clic(cuando, fuerte) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = fuerte ? 1760 : 1175;
  g.gain.setValueAtTime(fuerte ? 0.22 : 0.12, cuando); g.gain.exponentialRampToValueAtTime(0.001, cuando + 0.06);
  o.connect(g).connect(ctx.destination); o.start(cuando); o.stop(cuando + 0.07);
}

// Toca una pista de corcheas en bucle. eventos: [{ en, tocar(t, seg) }] con "en" en corcheas desde el inicio.
export class Reproductor {
  constructor({ compas, compases, bpm, eventos, swing, alMover, alParar }) {
    Object.assign(this, { compas: COMPAS[compas], bpm, swing, alMover, alParar, clics: true });
    this.total = compases * this.compas.largo; this.sonando = false; this.poner(eventos);
  }
  poner(eventos) {
    this.por = Array.from({ length: this.total }, () => []);
    for (const e of eventos) this.por[Math.floor(e.en)].push(e);
  }
  get entrada() { return 3 * this.compas.pulso; }   // 3, 2, 1 antes de empezar
  get corchea() { return 60 / this.bpm / this.compas.pulso; }
  // una: { alAgendar(corchea, t), alFin() } toca una sola vuelta, muda después de la entrada, para escuchar a la persona.
  tocar(una = null) {
    const c = audio(); this.sonando = true; this.una = una; this.i = -this.entrada; this.t = c.currentTime + 0.12; this.cola = [];
    this.reloj = setInterval(() => this.agendar(), 25); this.agendar();
    const ver = () => {
      if (!this.sonando) return;
      let ult; while (this.cola.length && this.cola[0][1] <= c.currentTime) ult = this.cola.shift();
      if (ult) this.alMover(ult[0]);
      if (una && this.i >= this.total && c.currentTime > this.t + 0.45) { una.alFin(); return this.parar(); }
      this.cuadro = requestAnimationFrame(ver);
    }; ver();
  }
  agendar() {
    while (this.t < ctx.currentTime + 0.15 && !(this.una && this.i >= this.total)) {
      const q = this.corchea, corre = this.swing && this.i % 2 ? q / 3 : 0, t = this.t + corre;
      const enCompas = ((this.i % this.compas.largo) + this.compas.largo) % this.compas.largo;
      if (enCompas % this.compas.pulso === 0 && (this.i < 0 || (this.clics && !this.una))) clic(t, enCompas === 0);
      if (this.una) this.una.alAgendar(this.i, t);
      else if (this.i >= 0) for (const e of this.por[this.i]) e.tocar(t + (e.en % 1) * q, q);
      this.cola.push([this.i, t]); this.t += q; this.i++;
      if (this.i >= this.total && !this.una) this.i = 0;
    }
  }
  parar() {
    if (!this.sonando) return;
    this.sonando = false; clearInterval(this.reloj); cancelAnimationFrame(this.cuadro); this.alParar?.();
  }
}

// ---------- Micrófono: el sonido se analiza en el aparato y no se graba ni se envía ----------
export class Microfono {
  async abrir() {
    const c = audio(); sesionAudio('play-and-record');
    this.flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    this.fuente = c.createMediaStreamSource(this.flujo);
    this.an = c.createAnalyser(); this.an.fftSize = 16384; this.fuente.connect(this.an);
    this.datos = new Float32Array(16384); this.fs = c.sampleRate;
  }
  leer(n = 16384) { this.an.getFloatTimeDomainData(this.datos); return this.datos.subarray(16384 - n); }
  // Agrega a { vol, lecturas } lo que sonó desde la última vez, con la hora de cada dato.
  anotar(a) {
    const x = this.leer(), T = ctx.currentTime, h = PASO * this.fs, n = Math.floor(T / PASO);
    for (let k = Math.max(a.k ?? n - 1, n - 30); k < n; k++) {
      const fin = Math.round(x.length - (T - (k + 1) * PASO) * this.fs); a.vol.push({ t: (k + 1) * PASO, v: brillo(x, Math.max(0, fin - Math.round(h)), fin) });
    }
    a.k = n; a.lecturas.push({ t: T, c: croma(x, this.fs) });
  }
  cerrar() { this.flujo?.getTracks().forEach(t => t.stop()); this.fuente?.disconnect(); this.flujo = null; sesionAudio('playback'); }
}
