// Tablaturas por género, del nivel 1 al 4.
// Cada golpe es cuerda+traste (g c e a) y ":duración" en corcheas; [C] es el acorde entero, r un silencio.
// Los ejercicios sin "origen" son propios de esta app; los demás son obras de dominio público.
import { ACORDES, AFINACION, COMPAS } from './musica.js';

const boogie = {
  C: 'c0 c0 e0 e0 g0 g0 a0 g0',
  F: 'e1 e1 a0 a0 a3 a3 a5 a3',
  G: 'g0 g0 a2 a2 a5 a5 a7 a5',
};
const ska = a => `r [${a}] r [${a}] r [${a}] r [${a}]`;
const cumbia = a => `[${a}]:2 r [${a}] [${a}]:2 r [${a}]`;

export const TABS = {
  folk: [
    { compas: 4, bpm: 70, t: 'g0 c0 e0 a3 g0 c0 e0 a3|g2 c0 e0 a0 g2 c0 e0 a0|g2 c0 e1 a0 g2 c0 e1 a0|g0 c2 e1 a2 g0 c2 e1 a2|[C]:8' },
    { compas: 4, bpm: 84, t: 'e0:2 e1:2 e3:2 a3:2|a0:2 a3:2 e3:4|e1:2 e3:2 a0:2 e1:2|e0:2 c2:2 c0:4|e0:2 e1:2 e3:2 a3:2|a0:2 a3:2 e3:4|e1:2 a0:2 e3:2 c2:2|[C]:8' },
    { compas: 4, bpm: 76, t: 'c0a3 g0 e0 g0 c0a2 g0 e0 g0|c0a0 g2 e0 g2 c0a3 g2 e0 g2|c0a0 g2 e1 g2 c0a3 g2 e1 g2|c2a2 g0 e1 g0 c2a5 g0 e1 g0|c0a3 g0 e0 g0 c0a7 g0 e0 g0|[C]:8' },
    { compas: 6, bpm: 56, origen: 'Greensleeves, trad.', t: 'r:5 a0|a3:2 a5 a7:1.5 a8:.5 a7|a5:2 a2 g0:1.5 a0:.5 a2|a3:2 a0 a0:1.5 e4:.5 a0|a2:2 e4 e0:2 a0|a3:2 a5 a7:1.5 a8:.5 a7|a5:2 a2 g0:1.5 a0:.5 a2|a3:1.5 a2:.5 a0 e4:1.5 e2:.5 e4|[Am]:6' },
  ],
  blues: [
    { compas: 4, bpm: 80, swing: 1, t: 'c0:2 e0:2 g0:2 a0:2|a1:2 a0:2 g0:2 e0:2|c0:2 e0:2 g0:2 a0:2|a1:2 a0:2 g0:2 e0:2|[C7]:8' },
    { compas: 4, bpm: 84, swing: 1, t: 'c0 c3 e1 e2 e3:2 a1:2|a3:2 a1 e3 e2 e1 c3 c0|c0 c3 e1 e2 e3:2 a1:2|a3 a1 e3 e1 c3:2 c0:2|[C7]:8' },
    { compas: 4, bpm: 76, swing: 1, t: `${boogie.C}|${boogie.C}|e3a3:2 e2a2:2 e1a1:2 e0a0:2|[C7]:2 r:2 [G7]:4|${boogie.C}|e3a3:2 e2a2:2 e1a1:2 e0a0:2|[C7]:8` },
    { compas: 4, bpm: 96, swing: 1, t: ['C', 'C', 'C', 'C', 'F', 'F', 'C', 'C', 'G', 'F', 'C'].map(k => boogie[k]).join('|') + '|[C7]:4 [G7]:2 [C7]:2' },
  ],
  rock: [
    { compas: 4, bpm: 92, t: 'c0 c0 r c3 r c0 c5:2|c0 c0 r c3 r c5 c3:2|c0 c0 r c3 r c0 c5:2|c7:2 c5:2 c3:2 c0:2|[C]:8' },
    { compas: 4, bpm: 100, t: '[Am]:2 [Am] [Am] r [Am] [Am]:2|[F]:2 [F] [F] r [F] [F]:2|[C]:2 [C] [C] r [C] [C]:2|[G]:2 [G] [G] r [G] [G]:2|[Am]:8' },
    { compas: 4, bpm: 88, t: 'a0 e0 c0 e0 a3 e0 a2 e0|a0 e1 c0 e1 a3 e1 a2 e1|a3 g0 e0 g0 a7 g0 a5 g0|a2 g0 e3 g0 a5 g0 a2 g0|a0 e0 c0 e0 a3 e0 a2 e0|[Am]:8' },
    { compas: 4, bpm: 104, t: 'a7 a5 a3 a0 e3 e0 c2 c0|e0 e3 a0 a3 a5:2 a7:2|a7 a5 a7 a3 a5 a3 a0:2|e3 a0 a3 a0 e3 e0 c2 c0|a7 a5 a3 a0 a5 a3 a0 e3|a0:2 e3:2 [Am]:4' },
  ],
  reggae: [
    { compas: 4, bpm: 72, t: 'r:2 [Am]:2 r:2 [Am]:2|r:2 [Am]:2 r:2 [Am]:2|r:2 [Dm]:2 r:2 [Dm]:2|r:2 [Am]:2 r:2 [Am]:2' },
    { compas: 4, bpm: 76, t: [ska('C'), ska('G'), ska('Am'), ska('F')].join('|') },
    { compas: 4, bpm: 76, t: 'c0 [C] r [C] e0 [C] r [C]|c0 [Am] r [Am] e0 [Am] r [Am]|c0 [F] r [F] e1 [F] r [F]|c2 [G] r [G] e3 [G] r [G]|[C]:8' },
    { compas: 4, bpm: 80, t: 'a0:2 [Am] a3 a2 a0 [Am]:2|a0:2 [Dm] a5 a3 a0 [Dm]:2|a0:2 [Am] a3 a2 a0 [Am]:2|e4:2 [E7] a2 a0 e4 [E7]:2|r:2 [Am]:2 r:2 [Am]:2|[Am]:8' },
  ],
  hawaii: [
    { compas: 4, bpm: 84, t: '[D7]:2 [D7]:2 [G7]:2 [G7]:2|[C]:2 [C]:2 [C]:4|[D7]:2 [D7]:2 [G7]:2 [G7]:2|[C]:2 [C]:2 [C]:4' },
    { compas: 4, bpm: 76, t: 'e0a3:4 e1a0:4|e3a2:4 e5a3:4|e8a7:4 e7a5:4|e5a3:4 e3a2:4|e1a0:4 e0a3:4|[C]:8' },
    { compas: 4, bpm: 80, t: 'e3a2 e5a3:3 e3a2:2 e1a0:2|e5a3:4 e8a7:4|e7a5 e8a7:3 e7a5:2 e5a3:2|e3a2:4 e7a5:4|e5a3 e3a2 e1a0:2 e3a2:4|[C]:8' },
    { compas: 4, bpm: 92, t: '[D7]:2 [D7] [D7] [G7]:2 [G7] [G7]|[C]:2 g0 a3 a7 a3 g0:2|e5a3:2 e3a2:2 e1a0:4|[C]:2 g0 a3 a7:4|[D7]:2 [D7] [D7] [G7]:2 [G7] [G7]|e7a5:2 e8a7:2 [C]:4' },
  ],
  latino: [
    { compas: 4, bpm: 88, t: [cumbia('Am'), cumbia('Am'), cumbia('E7'), cumbia('Am')].join('|') },
    { compas: 4, bpm: 96, t: '[Cmaj7]:3 [Cmaj7]:3 [Cmaj7]:2|r [Cmaj7]:3 [Cmaj7]:4|[Dm]:3 [Dm]:3 [Dm]:2|r [G7]:3 [G7]:4|[Cmaj7]:8' },
    { compas: 6, bpm: 88, t: '[Am]:2 [Am] [Am] [Am]:2|[E7]:2 [E7] [E7] [E7]:2|[E7]:2 [E7] [E7] [E7]:2|[Am]:2 [Am] [Am] [Am]:2|[Dm]:2 [Dm] [Dm] [Dm]:2|[Am]:2 [Am] [Am] [Am]:2|[E7]:2 [E7] [E7] [E7]:2|[Am]:3 [Am]:3' },
    { compas: 4, bpm: 84, t: 'g2 c0 e0 a0 e0 c0 a3 a2|a0 c0 e0 a0 e0 c0 e4 a0|a2 e0 e4 a2 e4 e0 a5 a3|a2 e0 e4 a2 e4 e0 a3 a2|g2 c0 e0 a0 e0 c0 a3 a2|a0:3 e4:3 a0:2|[Am]:8' },
  ],
  clasica: [
    { compas: 4, bpm: 88, origen: 'L. van Beethoven', t: 'e0:2 e0:2 e1:2 e3:2|e3:2 e1:2 e0:2 c2:2|c0:2 c0:2 c2:2 e0:2|e0:3 c2 c2:4|e0:2 e0:2 e1:2 e3:2|e3:2 e1:2 e0:2 c2:2|c0:2 c0:2 c2:2 e0:2|c2:3 c0 c0:4' },
    { compas: 3, bpm: 96, origen: 'C. Petzold', t: 'a5:2 g0 a0 a2 a3|a5:2 g0:2 g0:2|a7:2 a3 a5 a7 a9|a10:2 g0:2 g0:2|a3:2 a5 a3 a2 a0|a2:2 a3 a2 a0 g0|e2:2 g0 a0 a2 g0|a0:6' },
    { compas: 6, bpm: 44, origen: 'L. van Beethoven', t: 'r:4 a7 a6|a7 a6 a7 a2 a5 a3|a0:3 c0 e0 a0|a2:3 e0 e4 a2|a3:3 e0 a7 a6|a7 a6 a7 a2 a5 a3|a0:3 c0 e0 a0|a2:3 e0 a3 a2|[Am]:6' },
    { compas: 4, bpm: 72, origen: 'J. Pachelbel', t: 'a7 g0 e0 g0 a5 g0 c2 g0|a3 e0 c0 e0 a2 g0 e0 g0|a0 e1 c0 e1 g0 e0 c0 e0|a0 e1 c0 e1 a2 g0 c2 g0|a7 g0 a3 g0 a5 g0 a2 g0|a3 e0 a0 e0 a2 g0 e3 g0|a0 e1 c0 e1 g0 e0 c0 e0|a0 e1 c0 e1 a2 g0 c2 g0|[C]:8' },
  ],
};
export const GENEROS = Object.keys(TABS);

// Texto -> compases con golpes { en, largo, puntos: [[cuerda, traste]], acorde }
export function leerTab(tab) {
  const largo = COMPAS[tab.compas].largo;
  return tab.t.split('|').map((linea, i) => {
    let p = 0; const golpes = [];
    for (const x of linea.trim().split(/\s+/)) {
      const [q, d = 1] = x.split(':'), dur = +d;
      if (q !== 'r') {
        const ac = /^\[(.+)\]$/.exec(q)?.[1];
        const puntos = ac ? ACORDES[ac].t.map((t, s) => [s, t])
          : [...q.matchAll(/([gcea])(\d+)/g)].map(m => ['gcea'.indexOf(m[1]), +m[2]]);
        if (!puntos.length) throw new Error('No entiendo ' + x);
        golpes.push({ en: p, largo: dur, puntos, acorde: ac });
      }
      p += dur;
    }
    if (Math.abs(p - largo) > 1e-6) throw new Error(`Compás ${i + 1}: mide ${p}, debe medir ${largo}`);
    return golpes;
  });
}
export const notasGolpe = g => g.puntos.map(([s, t]) => AFINACION.alta[s] + t);
