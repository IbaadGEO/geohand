// node scripts/core-log.mjs -> the README's core log and depth markers, from the app's own geometry, colours and PREM code
import { writeFileSync } from 'node:fs';
import { GEOMETRY } from '../src/models/earth.js';
import { premAt } from '../src/content/earth/prem.js';

const LAYERS = [
  ['crust', 'Crust', '#d9b38c'], ['lithosphere', 'Lithospheric mantle', '#c98b5a'], ['asthenosphere', 'Asthenosphere', '#ffb347'],
  ['upper-mantle', 'Upper mantle', '#ffa04a'], ['transition-zone', 'Transition zone', '#ff8c42'], ['lower-mantle', 'Lower mantle', '#e8553a'],
  ['outer-core', 'Outer core, liquid', '#ffd23f'], ['inner-core', 'Inner core, solid', '#fff3b0'],
].map(([id, name, color]) => ({ name, color, top: GEOMETRY[id][0], base: GEOMETRY[id][1] }));
const THEMES = {
  dark: { bg: '#141616', ink: '#eceeee', soft: '#a9afaf', line: '#363b3b', density: '#ee93c6', speed: '#8fb4f2' },
  light: { bg: '#f3f4f2', ink: '#1b1e1e', soft: '#5a6060', line: '#cfd3d1', density: '#a82a76', speed: '#2b5fc0' },
};
const FONT = `font-family="-apple-system,'Segoe UI',Helvetica,Arial,sans-serif"`;
const km = (n) => Math.round(n).toLocaleString('en-GB');
const TOP = 120, FULL = 800, ZOOM = 660; // both columns are 800 px tall: 0 to 6,371 km, and the top 660 km again
const y = (d) => TOP + (d / 6371) * FULL;
const yz = (d) => TOP + (d / ZOOM) * FULL;

function log(c) {
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 980" ${FONT} font-size="20"><rect width="1200" height="980" rx="6" fill="${c.bg}"/>`,
    `<g fill="${c.soft}"><text x="30" y="46">Top 660 km, enlarged</text><text x="430" y="46">Whole Earth, true scale</text>`,
    `<text x="800" y="46">Density, g/cm³</text><text x="1010" y="46">S-wave speed, km/s</text></g>`,
    `<path d="M190 ${TOP}L500 ${TOP}V${y(ZOOM)}L190 ${yz(ZOOM)}Z" fill="${c.line}" opacity=".45"/>`];
  for (const l of LAYERS) {
    if (l.top < ZOOM) {
      const h = yz(l.base) - yz(l.top);
      out.push(`<rect x="90" y="${yz(l.top)}" width="100" height="${h}" fill="${l.color}"/><text x="82" y="${yz(l.top) + 16}" text-anchor="end" font-size="17" fill="${c.soft}">${km(l.top)}</text>`,
        `<text x="202" y="${yz(l.top) + h / 2 + 7}" fill="${c.ink}">${l.name}</text>`);
    }
    out.push(`<rect x="500" y="${y(l.top)}" width="100" height="${y(l.base) - y(l.top)}" fill="${l.color}"/>`);
    if (l.base - l.top > 1000) {
      out.push(`<text x="612" y="${(y(l.top) + y(l.base)) / 2 + 7}" fill="${c.ink}">${l.name}</text>`,
        `<text x="492" y="${y(l.top) + 7}" text-anchor="end" font-size="17" fill="${c.soft}">${km(l.top)} km</text>`,
        `<path d="M600 ${y(l.top)}H1160" stroke="${c.line}" stroke-dasharray="4 5"/>`);
    }
  }
  out.push(`<text x="492" y="${y(6371)}" text-anchor="end" font-size="17" fill="${c.soft}">6,371 km</text>`);
  for (const [x0, key, max, ticks, color] of [[800, 'density', 14, [0, 7, 14], c.density], [1010, 'vs', 8, [0, 4, 8], c.speed]]) {
    const x = (v) => x0 + (v / max) * 150;
    for (const t of ticks) out.push(`<text x="${x(t)}" y="92" text-anchor="middle" font-size="17" fill="${c.soft}">${t}</text><path d="M${x(t)} ${TOP}V${TOP + FULL}" stroke="${c.line}"/>`);
    const pts = [];
    for (let d = 3; d <= 6371; d += 8) pts.push(`${x(premAt(d)[key]).toFixed(1)} ${y(d).toFixed(1)}`);
    out.push(`<path d="M${pts.join('L')}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`);
  }
  out.push(`<text x="1022" y="${y(4000)}" font-size="17" fill="${c.soft}">no S waves here</text>`,
    `<text x="30" y="956" font-size="17" fill="${c.soft}">Curves: PREM (Dziewonski and Anderson, 1981)</text></svg>`);
  return out.join('');
}

// One band per README section, going down
const MARKERS = [[0, 0], [20, 0], [150, 2], [500, 4], [1800, 5], [4000, 6], [6371, 7]];
const conditions = (depth, name) => {
  const { density, vs } = premAt(depth);
  return `${name}: ${density.toFixed(1)} g/cm³, ${vs ? `S waves at ${vs.toFixed(1)} km/s` : 'no S waves'}`;
};
const marker = ([depth, i]) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 44" ${FONT} font-size="21"><rect width="1200" height="44" rx="4" fill="${LAYERS[i].color}"/>`
  + `<text x="18" y="29" fill="#1b1e1e" font-weight="600">${km(depth)} km</text><text x="1182" y="29" text-anchor="end" fill="#1b1e1e">${depth ? conditions(depth, LAYERS[i].name) : 'Surface'}</text></svg>`;

const media = new URL('../docs/media/', import.meta.url);
for (const [name, c] of Object.entries(THEMES)) writeFileSync(new URL(`core-log-${name}.svg`, media), log(c));
MARKERS.forEach((m, i) => writeFileSync(new URL(`depth-${i}.svg`, media), marker(m)));
