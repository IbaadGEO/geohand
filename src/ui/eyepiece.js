// The microscope eyepiece around the model: a field stop, a reticle, a stage ring that turns with the Earth
// and a scale bar in km. Drawn once in SVG; tick() only moves it.
const NS = 'http://www.w3.org/2000/svg';
const EARTH_KM = 6371;
const STEPS = [250, 500, 1000, 2000, 3000, 5000];

const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  parent?.append(n);
  return n;
};

/** Pick a round length in km whose bar is 56 to 140 px long. */
export function scaleFor(pxPerKm) {
  return STEPS.find((km) => km * pxPerKm >= 56) ?? STEPS[STEPS.length - 1];
}

export function mountEyepiece(scene) {
  const svg = el('svg', { id: 'eyepiece', 'aria-hidden': 'true' });
  document.getElementById('fx').after(svg);
  const outside = el('path', { class: 'outside', 'fill-rule': 'evenodd' }, svg);
  const stop = el('circle', { class: 'stop' }, svg);
  const reticle = el('g', { class: 'reticle' }, svg);
  const h = el('line', {}, reticle), v = el('line', {}, reticle);
  const ticks = el('g', { class: 'ticks' }, svg);
  const scale = el('g', { class: 'scale' }, svg);
  const plate = el('rect', { class: 'plate' }, scale);
  const bar = el('line', {}, scale), endA = el('line', {}, scale), endB = el('line', {}, scale);
  const label = el('text', { 'text-anchor': 'middle' }, scale);

  let last = { x: 0, y: 0, r: 0, km: 0, len: 0 };
  function layout(x, y, r) {
    outside.setAttribute('d', `M-9999-9999H99999V99999H-9999Z M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`);
    for (const [k, val] of Object.entries({ cx: x, cy: y, r })) stop.setAttribute(k, val);
    for (const [k, val] of Object.entries({ x1: x - r, x2: x + r, y1: y, y2: y })) h.setAttribute(k, val);
    for (const [k, val] of Object.entries({ x1: x, x2: x, y1: y - r, y2: y + r })) v.setAttribute(k, val);
    // the stage ring: a tick every 5 degrees, longer every 45, figures every 90
    ticks.replaceChildren();
    ticks.style.transformOrigin = `${x}px ${y}px`;
    for (let d = 0; d < 360; d += 5) {
      const major = d % 45 === 0, a = (d * Math.PI) / 180, l = major ? 10 : 5;
      el('line', { class: major ? 'major' : '', x1: x + r * Math.sin(a), y1: y - r * Math.cos(a), x2: x + (r + l) * Math.sin(a), y2: y - (r + l) * Math.cos(a) }, ticks);
      if (d % 90 === 0) el('text', { x: x + (r + 22) * Math.sin(a), y: y - (r + 22) * Math.cos(a) + 3.5, 'text-anchor': 'middle' }, ticks).textContent = String(d);
    }
  }

  return {
    tick() {
      const e = scene.earthOnScreen();
      const r = Math.max(e.r * 1.15, Math.min(scene.W, scene.H) * 0.44); // a wide field; it grows if you zoom past it
      const moved = Math.abs(e.x - last.x) + Math.abs(e.y - last.y) + Math.abs(r - last.r) > 0.5;
      if (moved) {
        layout(e.x, e.y, r);
        Object.assign(last, { x: e.x, y: e.y, r });
      }
      ticks.style.transform = `rotate(${(scene.rot.y * 180) / Math.PI}deg)`;
      const km = scaleFor(e.r / EARTH_KM), len = (km * e.r) / EARTH_KM;
      if (km !== last.km || Math.abs(len - last.len) > 0.5 || moved) {
        // on a dark plate in the lower right of the field, its far corner just inside the rim and the screen,
        // so the ring and the dots never run through it
        const w = len + 24, hgt = 34;
        const cx = Math.min(e.x + (r - 14) * Math.SQRT1_2, scene.W - 16), cy = Math.min(e.y + (r - 14) * Math.SQRT1_2, scene.H - 16);
        const x1 = cx - 12 - len, y = cy - 11;
        for (const [n, a] of [[plate, { x: cx - w, y: cy - hgt, width: w, height: hgt }], [bar, { x1, x2: x1 + len, y1: y, y2: y }], [endA, { x1, x2: x1, y1: y - 4, y2: y + 4 }], [endB, { x1: x1 + len, x2: x1 + len, y1: y - 4, y2: y + 4 }], [label, { x: x1 + len / 2, y: y - 8 }]])
          for (const [k, val] of Object.entries(a)) n.setAttribute(k, val);
        label.textContent = `${km.toLocaleString('en-GB')} KM`;
        Object.assign(last, { km, len });
      }
    },
  };
}
