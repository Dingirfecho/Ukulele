// Dibujos en SVG: el ukelele, los diagramas de acordes y las tablaturas.
import { ACORDES, COMPAS } from './musica.js';

const NUT = 90, LARGO = 780, CY = 200;
const traste = n => NUT + LARGO * (1 - 2 ** (-n / 12));
export const yCuerda = i => CY + 30 - i * 20;          // i: 0 = G (abajo) ... 3 = A (arriba)
const lado = s => `C480,${CY - s * 110} 520,${CY - s * 142} 575,${CY - s * 142} C630,${CY - s * 142} 645,${CY - s * 112} 695,${CY - s * 112} C750,${CY - s * 112} 765,${CY - s * 184} 850,${CY - s * 184} C935,${CY - s * 184} 985,${CY - s * 100} 985,${CY}`;

export function ukelele(partes) {
  const cu = [0, 1, 2, 3].map(i => `<path class="cu" data-c="${i}" d="M${i % 3 ? 35 : -21},${yCuerda(i)}H872" stroke-width="${[2.6, 3.4, 3, 2.4][i]}"/>`).join('');
  const tr = Array.from({ length: 15 }, (_, n) => n + 1).map(n => `<path d="M${traste(n)},${CY - 44}V${CY + 44}"/>`).join('');
  const marcas = [5, 7, 10].map(n => `<circle cx="${(traste(n) + traste(n - 1)) / 2}" cy="${CY}" r="5"/>`).join('');
  const L = partes && [
    [partes.clavijas, 35, 118, 70, 'middle'], [partes.cejuela, NUT, 156, 300, 'middle'], [partes.trastes, traste(3), 244, 330, 'middle'], [partes.mastil, 330, 156, 80, 'middle'],
    [partes.boca, 632, 200, 24, 'middle'], [partes.caja, 790, 330, 330, 'middle'], [partes.puente, 872, 200, 90, 'middle'],
  ];
  const et = L ? L.map(([t, x, y, y2, a, tx]) => `<g class="et">${y === y2 ? '' : `<path d="M${x},${y}V${y2}"/><circle cx="${x}" cy="${y}" r="4"/>`}<text x="${tx ?? x}" y="${y2 + (y2 > CY ? 22 : -8)}" text-anchor="${a}">${t}</text></g>`).join('') : '';
  return `<svg class="uke" viewBox="-70 0 1080 400" aria-hidden="true">
    <g class="caja"><path d="M480,${CY} ${lado(1)}"/><path d="M480,${CY} ${lado(-1)}"/></g>
    <g class="lineas"><path d="M480,${CY}H1010M632,40V360M850,16V384"/><circle cx="632" cy="${CY}" r="74"/></g>
    <circle class="boca" cx="632" cy="${CY}" r="60"/>
    <path class="mastil" d="M${NUT},${CY - 44}H565V${CY + 44}H${NUT}Z"/>
    <path class="pala" d="M-62,${CY - 50}L-48,${CY - 62}H62L${NUT},${CY - 44}V${CY + 44}L62,${CY + 62}H-48L-62,${CY + 50}Z"/>
    <g class="clavijas">${[-34, 22].map(x => `<rect x="${x}" y="${CY - 84}" width="26" height="22"/><rect x="${x}" y="${CY + 62}" width="26" height="22"/>`).join('')}</g>
    <g class="trastes">${tr}</g><g class="marcas">${marcas}</g>
    <rect class="cejuela" x="${NUT - 5}" y="${CY - 46}" width="10" height="92"/>
    <rect class="puente" x="862" y="${CY - 54}" width="24" height="108"/>
    ${cu}<g class="dedos"></g>${et}
    <rect class="zona" x="${traste(12)}" y="${CY - 95}" width="${880 - traste(12)}" height="190"/></svg>`;
}

export function dedos(acorde) {
  const { t, d } = ACORDES[acorde];
  return t.map((f, i) => f ? `<circle cx="${(traste(f) + traste(f - 1)) / 2 + 2}" cy="${yCuerda(i)}" r="16"/><text x="${(traste(f) + traste(f - 1)) / 2 + 2}" y="${yCuerda(i) + 6}">${d[i]}</text>` : '').join('');
}

// Cuatro trastes. Si la posición va más arriba, el número de la derecha dice en qué traste empieza el dibujo.
export function diagrama(acorde, zurdo, pos = ACORDES[acorde]) {
  const { t, d } = pos, x = i => 18 + (zurdo ? 3 - i : i) * 22, pis = t.filter(Boolean), base = Math.max(0, ...pis) > 4 ? Math.min(...pis) : 1, y = f => 24 + (f - base + 1) * 25;
  const cej = d.map((n, i) => n === 1 && t[i] ? i : -1).filter(i => i >= 0), barra = cej.length > 1 && new Set(cej.map(i => t[i])).size === 1 ? `<path class="cej" d="M${x(cej[0])},${y(t[cej[0]]) - 12.5}H${x(cej.at(-1))}"/>` : '';
  return `<svg class="dia" viewBox="0 0 102 134" role="img" aria-label="${acorde}: ${t.join(' ')}">
    ${base > 1 ? `<text class="base" x="96" y="41">${base}</text>` : '<path class="nut" d="M18,24H84"/>'}<path class="rej" d="${base > 1 ? 'M18,24H84' : ''}${[0, 1, 2, 3].map(i => `M${18 + i * 22},24V124`).join('')}${[1, 2, 3, 4].map(n => `M18,${24 + n * 25}H84`).join('')}"/>${barra}
    ${t.map((f, i) => f ? `<circle class="p" cx="${x(i)}" cy="${y(f) - 12.5}" r="10"/><text x="${x(i)}" y="${y(f) - 8}">${d[i]}</text>` : `<circle class="aire" cx="${x(i)}" cy="13" r="4.5"/>`).join('')}</svg>`;
}

// Mástil con los lugares de una escala: [{ cuerda, traste, raiz, texto }]
export function mastil(puntos, zurdo) {
  const X = f => { const x = f ? 34 + (f - 0.5) * 46 : 14; return zurdo ? 600 - x : x; }, Y = c => 22 + (3 - c) * 30;
  return `<svg class="mastil2" viewBox="0 0 600 142"><path class="rej" d="${[0, 1, 2, 3].map(c => `M${zurdo ? 14 : 34},${Y(c)}h552`).join('')}${[...Array(13).keys()].slice(1).map(f => `M${zurdo ? 600 - 34 - f * 46 : 34 + f * 46},22v90`).join('')}"/><path class="nut" d="M${zurdo ? 566 : 34},20v94"/>
    ${[3, 5, 7, 10, 12].map(f => `<text class="n" x="${X(f)}" y="137">${f}</text>`).join('')}${puntos.map(p => `<g class="${p.raiz ? 'raiz' : ''}" data-c="${p.cuerda}" data-t="${p.traste}"><circle cx="${X(p.traste)}" cy="${Y(p.cuerda)}" r="13"/><text x="${X(p.traste)}" y="${Y(p.cuerda) + 4.5}">${p.texto}</text></g>`).join('')}</svg>`;
}

export function compasTab(golpes, compas, n) {
  const { largo, pulso } = COMPAS[compas], W = 300, x = en => 26 + en * (W - 34) / largo, y = s => 22 + (3 - s) * 20;
  return `<svg class="tab" viewBox="0 0 ${W} 104" data-b="${n}"><text class="n" x="4" y="12">${n + 1}</text>
    <path class="rej" d="${[0, 1, 2, 3].map(s => `M0,${y(s)}H${W}`).join('')}"/><path class="barra" d="M${W - 1},22V82"/>
    ${Array.from({ length: largo / pulso }, (_, i) => `<path class="pul" d="M${x(i * pulso)},92v6"/>`).join('')}
    ${golpes.map(g => `<g data-en="${g.en}">${g.acorde ? `<text class="ac" x="${x(g.en)}" y="12">${g.acorde}</text>` : ''}${g.puntos.map(([s, f]) => `<rect x="${x(g.en) - (f > 9 ? 10 : 7)}" y="${y(s) - 9}" width="${f > 9 ? 20 : 14}" height="18"/><text x="${x(g.en)}" y="${y(s) + 5}">${f}</text>`).join('')}</g>`).join('')}</svg>`;
}
