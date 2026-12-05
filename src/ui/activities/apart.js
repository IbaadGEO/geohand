// Shared staging for the 3D activities: the ring of parts, numbered pins on the model, and clean-up.

import { GEOMETRY, KM } from '../../models/earth.js';

/** The radius every part shows at while apart (model units): small enough that six neighbours on the phone arc never touch. */
export const SIZE = 0.5;
/** A part's outer radius in model units. */
export const outer = (id) => KM(GEOMETRY[id]?.[0] ?? 0);

/** Where n parts sit when apart, in screen-aligned model units: a full ring on wide screens, an arc over the top on narrow ones.
 *  radii[k] is part k's outer radius; its scale makes it show at SIZE, so the inner core grows and the crust shrinks. */
export function ringLayout(n, wide, radii = Array(n).fill(KM(0))) {
  const r = wide ? 2.2 : 2.0;
  const a0 = Math.asin(0.4 / r) + 1e-3; // keeps every point at y >= 0.4, above the bottom sheet
  // more than six on the phone arc: shrink them so neighbours (a chord apart) still do not touch
  const size = wide || n < 2 ? SIZE : Math.min(SIZE, 0.47 * 2 * r * Math.sin((Math.PI - 2 * a0) / (n - 1) / 2));
  const at = (a, k) => ({ x: r * Math.cos(a), y: r * Math.sin(a), z: 0, s: size / radii[k] });
  if (wide) return Array.from({ length: n }, (_, k) => at(Math.PI / 2 - (2 * Math.PI * k) / n, k)); // first part at the top, then clockwise
  if (n === 1) return [at(Math.PI / 2, 0)];
  return Array.from({ length: n }, (_, k) => at(Math.PI - a0 - ((Math.PI - 2 * a0) * k) / (n - 1), k)); // left to right
}

export const isWide = () => innerWidth > 600; // the panel becomes a bottom sheet at 600 px
export const titleOf = (p) => p.title ?? p.name;
export const shortOf = (p) => p.short ?? p.desc;

/** Takes over the scene for a task: Earth closed (so no titles draw), no auto spin, and on phones lifted above the bottom sheet.
 *  Returns the undo. After an abort the mode that ended the task owns spin, explode, zoom and pull, so the undo only puts the parts back. */
export function stage(scene, reduced, signal) {
  const keep = { spin: scene.autoSpin, explode: scene.explodeTarget, zoom: scene.scaleTarget, pull: scene.pullTarget.clone() };
  scene.autoSpin = false;
  scene.explodeTarget = 0;
  if (!isWide()) scene.pullTarget.set(0, 0.4);
  scene.setSel(-1);
  scene.setHover(-1);
  if (reduced) scene.snapView();
  return () => {
    scene.clearPartXf();
    if (reduced) scene.snapPartXf();
    if (signal?.aborted) return;
    scene.setSel(-1);
    scene.setHover(-1);
    scene.autoSpin = keep.spin;
    scene.explodeTarget = keep.explode;
    scene.scaleTarget = keep.zoom;
    scene.pullTarget.copy(keep.pull);
    if (reduced) scene.snapView();
  };
}

/** Sets part i's transform; with reduced motion it jumps there instead of gliding. */
export function put(scene, i, xf, reduced) {
  scene.setPartXf(i, xf);
  if (reduced) scene.snapPartXf(i);
}

/** A ring point as it should look on screen once the model's turn settles: undo that turn so the ring faces the viewer. */
export function facing(scene, { x, y, z, s }) {
  const q = scene.restQuaternion.invert();
  const v = scene.group.position.clone().set(x, y, z).applyQuaternion(q);
  return { x: v.x, y: v.y, z: v.z, s };
}

/** Floats parts `idx` (scene indices) out to the ring and shrinks every other part away. Returns each one's ring transform. */
export function spread(scene, idx, reduced) {
  const ring = ringLayout(idx.length, isWide(), idx.map((i) => outer(scene.parts[i].id))).map((p) => facing(scene, p));
  if (!isWide()) { // zoom out until the arc (2.0 + a part's SIZE) fits the phone's width
    const pxPerUnit = scene.earthOnScreen().r / (KM(0) * scene.scale);
    scene.scaleTarget = Math.min(scene.scaleTarget, (innerWidth / 2 - 8) / ((2 + SIZE + 0.05) * pxPerUnit));
    if (reduced) scene.snapView();
  }
  scene.parts.forEach((_, i) => { if (!idx.includes(i)) put(scene, i, { s: 0 }, reduced); });
  idx.forEach((i, k) => put(scene, i, ring[k], reduced));
  return new Map(idx.map((i, k) => [i, ring[k]]));
}

/** Numbered pins that follow parts `idx` on screen. pin(i) is the element for part i; armed(true) brightens them while a card is picked.
 *  Boundaries sit at their own angle round their ring, since several lie only a few pixels apart. */
export function pins(scene, idx) {
  const box = document.body.appendChild(document.createElement('div'));
  box.className = 'learn-pins';
  box.setAttribute('aria-hidden', 'true'); // the panel lists the same numbers for screen readers
  const els = new Map(idx.map((i, k) => {
    const el = box.appendChild(document.createElement('span'));
    el.textContent = String(k + 1);
    return [i, el];
  }));
  let raf = requestAnimationFrame(function tick() {
    const at = new Map(scene.labelPoints().map((p) => [p.i, p]));
    for (const [i, el] of els) {
      const p = scene.ringPoint?.(i, -Math.PI / 2 + (2 * Math.PI * idx.indexOf(i)) / idx.length) ?? at.get(i);
      if (p) el.style.transform = `translate(${p.x}px, ${p.y}px)`;
    }
    raf = requestAnimationFrame(tick);
  });
  return { pin: (i) => els.get(i), armed: (on) => box.classList.toggle('armed', on), stop: () => { cancelAnimationFrame(raf); box.remove(); } };
}

/** Resolves `{ right: false, missed: [] }` on abort and disables the task's controls so a late press does nothing. */
export function onAbort(signal, host, resolve) {
  const abort = () => {
    host.querySelectorAll('button, select').forEach((x) => (x.disabled = true));
    resolve({ right: false, missed: [] });
  };
  if (signal?.aborted) abort();
  else signal?.addEventListener('abort', abort, { once: true });
  return () => signal?.removeEventListener('abort', abort);
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
