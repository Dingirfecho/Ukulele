// Piezas para armar los mapas: árboles, faroles, casas, templos. Vienen del mapa de Shambhala.

export const TAU = Math.PI * 2;
export const hash = (x, z, s = 0) => {
  const v = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

// Height of a ring of mountains at a point: one long ridge broken into separate peaks.
function range(x, z, r0, r1, height, peaks, seed) {
  const r = Math.hypot(x, z), t = (r - r0) / (r1 - r0);
  if (t <= 0 || t >= 1) return 0;
  const a = Math.atan2(z, x);
  const crest = Math.pow(Math.sin(Math.PI * t), 0.9);
  const p = 0.42 + 0.58 * Math.abs(Math.sin(a * peaks * 0.5 + Math.sin(a * 3 + seed) * 0.8));
  return height * crest * p * (0.82 + hash(x, z, seed) * 0.36);
}

export function mountain(world, x, z, base, fn, place, terrain = 'snow') {
  const c = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([a, b]) => base + fn(x + a, z + b));
  const avg = (c[0] + c[1] + c[2] + c[3]) / 4 - base;
  const top = avg > 1.5 ? 'snow' : avg > 0.7 ? 'snowRock' : 'rock';
  world.setTile(x, z, { h: base, c, top, side: 'snowRock', ring: true, place, terrain: avg > 0.7 ? terrain : 'rock' });
}

export function tree(w, x, y, z, kind, s = 1) {
  const spin = hash(x, z) * 6;
  if (kind === 'pine') {
    w.box(x, y, z, 0.1 * s, 0.3 * s, 0.1 * s, 'wood');
    for (const [r, h, t] of [[0.36, 0.18, 0.55], [0.28, 0.48, 0.5], [0.18, 0.78, 0.5]]) {
      w.lathe(x, y, z, [[r * 0.72 * s, h * s], [0.02, (h + t) * s]], 'pine', 6, spin);
      for (let i = 0; i < 3; i++) w.card('pineCard', x, y + (h - 0.1) * s, z, r * 2.5 * s, t * 1.25 * s, spin + (i * Math.PI) / 3, 0, 0.98);
    }
    return;
  }
  w.lathe(x, y, z, [[0.1 * s, 0], [0.055 * s, 0.25 * s], [0.06 * s, 0.62 * s]], 'wood', 5, spin);
  w.lathe(x, y, z, [[0.1 * s, 0.5 * s], [0.31 * s, 0.68 * s], [0.34 * s, 0.9 * s], [0.18 * s, 1.14 * s], [0, 1.2 * s]], kind, 7, spin);
  const card = kind === 'jewelLeaf' ? 'jewelCard' : `${kind}Card`;
  for (let i = 0; i < 7; i++) {
    const a = spin + i * 0.9, r = i < 6 ? 0.19 * s : 0;
    w.card(card, x + Math.cos(a) * r, y + (0.42 + (i % 3) * 0.13) * s, z + Math.sin(a) * r, 0.82 * s, 0.74 * s, a + 1.2, 0.12 * ((i % 3) - 1), 0.92 + (i % 3) * 0.07);
  }
}

export const tuft = (w, x, y, z, s = 1) => { for (const a of [0.4, 2.0]) w.card('tuft', x, y - 0.02, z, 0.34 * s, 0.24 * s, a + hash(x, z) * 3); };

export function lantern(w, x, y, z, s = 1) {
  w.box(x, y, z, 0.24 * s, 0.1 * s, 0.24 * s, 'terrace');
  w.box(x, y + 0.1 * s, z, 0.09 * s, 0.42 * s, 0.09 * s, 'red');
  w.box(x, y + 0.52 * s, z, 0.2 * s, 0.2 * s, 0.2 * s, 'facadeGold', 'gold');
  w.roof(x, y + 0.72 * s, z, 0.2 * s, 0.2 * s, 'roofTeal', 0.2 * s, 0.06 * s);
}

// Prayer flags between two poles.
export function flags(w, x0, z0, x1, z1, y, tall = 1.5) {
  for (const [x, z] of [[x0, z0], [x1, z1]]) { w.box(x, y, z, 0.07, tall, 0.07, 'wood'); w.lathe(x, y + tall, z, [[0.07, 0], [0, 0.14]], 'gold', 6); }
  const n = 4, dir = Math.atan2(z1 - z0, x1 - x0), len = Math.hypot(x1 - x0, z1 - z0) / n;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, sag = Math.sin(t * Math.PI) * 0.22;
    w.card('flags', x0 + (x1 - x0) * t, y + tall - 0.36 - sag, z0 + (z1 - z0) * t, len, 0.3, dir, 0.12);
  }
}

// Small landmarks the walker can stop at.
export const THINGS = {
  wheel(w, x, y, z) {
    w.box(x, y, z, 0.8, 0.14, 0.8, 'terrace');
    for (const s of [-1, 1]) w.box(x + s * 0.34, y + 0.14, z, 0.08, 1.05, 0.08, 'red');
    w.lathe(x, y + 0.26, z, [[0.05, 0], [0.24, 0.05], [0.24, 0.62], [0.05, 0.68], [0.03, 0.9]], 'gold', 12);
    w.roof(x, y + 1.18, z, 0.8, 0.5, 'roofRed', 0.4, 0.12);
  },
  stupa(w, x, y, z) { stupa(w, x, y, z, 0.8); },
  spring(w, x, y, z) {
    w.lathe(x, y, z, [[0.5, 0], [0.52, 0.16], [0.42, 0.17], [0.4, 0.1]], 'terrace', 10);
    w.lathe(x, y, z, [[0.42, 0.11], [0, 0.12]], 'river', 10);
    w.lathe(x - 0.1, y, z - 0.42, [[0.3, 0], [0.26, 0.4], [0.12, 0.7], [0, 0.75]], 'rock', 6);
    w.box(x - 0.05, y + 0.42, z - 0.14, 0.1, 0.06, 0.22, 'emerald');
  },
  cave(w, x, y, z) {
    w.frustum(x, y, z - 0.1, 1.5, 1.2, 1, 0.8, 0.8, 'rock', null); w.frustum(x, y + 0.8, z - 0.1, 1, 0.8, 0.2, 0.2, 0.55, 'snowRock', null);
    w.box(x, y, z + 0.42, 0.5, 0.58, 0.16, 'black'); w.box(x, y + 0.58, z + 0.44, 0.7, 0.1, 0.2, 'wood');
  },
  bed(w, x, y, z) {
    w.box(x, y, z, 1.1, 0.12, 1.7, 'pearl'); w.box(x, y + 0.12, z, 0.72, 0.14, 1.45, 'red', 'coral'); w.box(x, y + 0.26, z - 0.56, 0.5, 0.09, 0.26, 'white');
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { w.box(x + a * 0.52, y + 0.12, z + b * 0.8, 0.07, b < 0 ? 1 : 0.55, 0.07, 'gold'); w.lathe(x + a * 0.52, y + (b < 0 ? 1.12 : 0.67), z + b * 0.8, [[0.07, 0], [0.08, 0.06], [0, 0.18]], 'turquoise', 8); }
    w.box(x, y + 0.35, z - 0.8, 1, 0.55, 0.05, 'lapis', 'gold');
  },
  nap(w, x, y, z) {
    w.box(x, y, z, 0.9, 0.16, 1.2, 'wood'); w.box(x, y + 0.16, z, 0.74, 0.1, 1.05, 'turquoise', 'yellow'); w.box(x, y + 0.26, z - 0.38, 0.5, 0.08, 0.22, 'white');
    for (const s of [-1, 1]) w.box(x + s * 0.44, y, z - 0.55, 0.07, 1.4, 0.07, 'wood');
    w.frustum(x, y + 1.36, z - 0.1, 1.1, 1.2, 0.9, 0.2, 0.3, 'roofBlue', 'roofBlue');
  },
  moon(w, x, y, z) {
    w.lathe(x, y, z, [[0.42, 0], [0.38, 0.12], [0.2, 0.18]], 'terrace', 8);
    for (let i = 0; i < 9; i++) { const a = 0.6 + (i / 8) * 4.2, r = 0.34, k = Math.sin((i / 8) * Math.PI); w.box(x + Math.cos(a) * r, y + 0.64 + Math.sin(a) * r, z, 0.09 + k * 0.1, 0.09 + k * 0.1, 0.1, 'silver'); }
  },
  flags(w, x, y, z) { w.lathe(x, y, z, [[0.4, 0], [0.32, 0.2], [0.14, 0.36], [0, 0.4]], 'rock', 7); flags(w, x - 1.1, z - 0.7, x + 1.1, z + 0.5, y, 1.5); },
  arch(w, x, y, z) {
    for (const s of [-1, 1]) { w.box(x + s * 0.7, y, z, 0.26, 1.7, 0.26, 'red'); w.box(x + s * 0.7, y, z, 0.36, 0.2, 0.36, 'terrace'); }
    w.box(x, y + 1.7, z, 1.9, 0.2, 0.34, 'gold'); w.roof(x, y + 1.9, z, 1.7, 0.4, 'roofTeal', 0.5, 0.2); wheel(w, x, y + 2.36, z, 0.55, false);
  },
  bell(w, x, y, z) {
    w.box(x, y, z, 1, 0.14, 1, 'terrace');
    for (const s of [-1, 1]) w.box(x + s * 0.4, y + 0.14, z, 0.1, 1.3, 0.1, 'red');
    w.box(x, y + 1.4, z, 1.1, 0.12, 0.16, 'red'); w.roof(x, y + 1.52, z, 1, 0.5, 'roofGold', 0.4, 0.14);
    w.lathe(x, y + 0.5, z, [[0.3, 0], [0.26, 0.1], [0.22, 0.55], [0.1, 0.74], [0, 0.78]], 'emerald', 12);
  },
  lamps(w, x, y, z) {
    w.box(x, y, z, 1, 0.5, 0.6, 'red', 'gold');
    for (let i = 0; i < 6; i++) { const a = x - 0.35 + (i % 3) * 0.35, b = z - 0.14 + Math.floor(i / 3) * 0.28; w.lathe(a, y + 0.5, b, [[0.07, 0], [0.03, 0.05], [0.09, 0.14]], 'gold', 7); }
  },
  statue(w, x, y, z) { stupa(w, x, y, z, 0.6); },
};

export function house(w, x, y, z, s, roof, turn) {
  const a = turn ? [s, s * 0.72] : [s * 0.72, s];
  w.box(x, y, z, a[0], s * 0.55, a[1], 'white');
  w.box(x, y + s * 0.55, z, a[0] * 0.86, s * 0.42, a[1] * 0.86, 'white');
  w.box(x, y + s * 0.55, z, a[0] * 1.06, 0.03, a[1] * 1.06, 'wood');
  w.frustum(x, y + s * 0.97, z, a[0] * 1.12, a[1] * 1.12, a[0] * 0.3, a[1] * 0.3, s * 0.3, roof);
  // two little doors and windows, one per side facing out
  w.box(x, y, z, a[0] + 0.02, s * 0.26, s * 0.16, 'wood');
  w.box(x, y + s * 0.62, z, s * 0.2, s * 0.18, a[1] * 0.86 + 0.02, 'lapis');
}

// Dharma wheel facing the four directions, with the pair of deer.
export function wheel(w, x, y, z, s, deer = true) {
  w.box(x, y, z, 0.5 * s, 0.1 * s, 0.5 * s, 'gold');
  for (const [a, b] of [[1, 0], [0, 1]]) {
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * TAU, u = Math.cos(t) * 0.34 * s, v = Math.sin(t) * 0.34 * s;
      w.box(x + u * a, y + 0.5 * s + v - 0.07 * s, z + u * b, (a ? 0.2 : 0.09) * s, 0.14 * s, (b ? 0.2 : 0.09) * s, 'gold');
    }
    w.box(x, y + 0.12 * s, z, (a ? 0.7 : 0.05) * s, 0.05 * s, (b ? 0.7 : 0.05) * s, 'gold');
  }
  w.box(x, y + 0.1 * s, z, 0.06 * s, 0.75 * s, 0.06 * s, 'gold');
  if (!deer) return;
  for (const d of [-1, 1]) {
    w.box(x + d * 0.75 * s, y, z, 0.34 * s, 0.24 * s, 0.2 * s, 'gold');
    w.box(x + d * 0.62 * s, y + 0.24 * s, z, 0.13 * s, 0.22 * s, 0.13 * s, 'gold');
  }
}

export function spire(w, x, y, z, s, tex = 'gold') {
  w.lathe(x, y, z, [[0.16 * s, 0], [0.2 * s, 0.12 * s], [0.08 * s, 0.24 * s], [0.12 * s, 0.34 * s], [0.03 * s, 0.5 * s], [0, 0.95 * s]], tex, 6);
}

export function stupa(w, x, y, z, s) {
  w.box(x, y, z, 1.2 * s, 0.2 * s, 1.2 * s, 'white');
  w.box(x, y + 0.2 * s, z, 0.95 * s, 0.18 * s, 0.95 * s, 'white');
  w.lathe(x, y + 0.38 * s, z, [[0.32 * s, 0], [0.44 * s, 0.4 * s], [0.34 * s, 0.6 * s], [0.12 * s, 0.68 * s]], 'white', 8);
  w.box(x, y + 1.02 * s, z, 0.24 * s, 0.16 * s, 0.24 * s, 'gold');
  spire(w, x, y + 1.18 * s, z, 0.9 * s);
}

// Three-dimensional Kalachakra mandala palace: stacked squares with four gates.
export function mandala(w, x, y, z, s, place) {
  const tiers = [
    [8, 0.35, 'terrace', 'pearl'], [6.8, 0.75, 'black', 'yellow'], [5, 0.7, 'red', 'white'], [3.4, 0.65, 'yellow', 'emerald'], [2.1, 0.6, 'white', 'lapis'],
  ];
  // The four faces carry the four colours of the directions: east black, south red, west yellow, north white.
  const faces = [[1, 0, 'black'], [0, 1, 'red'], [-1, 0, 'yellow'], [0, -1, 'white']];
  let h = y;
  tiers.forEach(([size, tall, , top], i) => {
    const q = size * s, th = tall * s;
    w.box(x, h, z, q, th, q, i ? 'gold' : 'terrace', top);
    if (i) {
      for (const [dx, dz, col] of faces) {
        w.box(x + dx * (q / 2), h + th * 0.12, z + dz * (q / 2), dx ? 0.06 : q * 0.94, th * 0.7, dz ? 0.06 : q * 0.94, col);
        // gate
        const gx = x + dx * (q / 2 + 0.14 * s), gz = z + dz * (q / 2 + 0.14 * s);
        w.box(gx, h, gz, dx ? 0.34 * s : 0.95 * s, th * 1.1, dz ? 0.34 * s : 0.95 * s, 'gold');
        w.box(gx + dx * 0.05, h, gz + dz * 0.05, dx ? 0.34 * s : 0.45 * s, th * 0.72, dz ? 0.34 * s : 0.45 * s, col === 'white' ? 'lapis' : 'white');
        if (i < 3) w.box(gx, h + th * 1.1, gz, dx ? 0.26 * s : 1.15 * s, 0.09 * s, dz ? 0.26 * s : 1.15 * s, 'coral');
      }
    }
    h += th;
  });
  w.roof(x, h, z, 1.3 * s, 1.3 * s, 'roofGold', 0.9 * s, 0.2 * s);
  spire(w, x, h + 0.75 * s, z, 0.9 * s);
  w.solid(place, x, y, z, 7 * s, h - y + 1, 7 * s);
}

