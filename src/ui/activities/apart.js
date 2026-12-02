// Shared staging for the 3D activities: the ring of parts, numbered pins on the model, and clean-up.

/** Where n parts sit when apart, in screen-aligned model units: a full ring on wide screens, an arc over the top on narrow ones. */
export function ringLayout(n, wide) {
  const r = wide ? 2.2 : 2.0;
  const at = (a) => ({ x: r * Math.cos(a), y: r * Math.sin(a), z: 0, s: 0.55 });
  if (wide) return Array.from({ length: n }, (_, k) => at(Math.PI / 2 - (2 * Math.PI * k) / n)); // first part at the top, then clockwise
  const a0 = Math.asin(0.4 / r) + 1e-3; // keeps every point at y >= 0.4, above the bottom sheet
  if (n === 1) return [at(Math.PI / 2)];
  return Array.from({ length: n }, (_, k) => at(Math.PI - a0 - ((Math.PI - 2 * a0) * k) / (n - 1))); // left to right
}

export const isWide = () => innerWidth > 600; // the panel becomes a bottom sheet at 600 px
export const titleOf = (p) => p.title ?? p.name;
export const shortOf = (p) => p.short ?? p.desc;

/** Takes over the scene for a task: Earth closed (so no titles draw), no auto spin, and on phones lifted above the bottom sheet. Returns the undo. */
export function stage(scene) {
  const keep = { spin: scene.autoSpin, explode: scene.explodeTarget, zoom: scene.scaleTarget, pull: scene.pullTarget.clone() };
  scene.autoSpin = false;
  scene.explodeTarget = 0;
  if (!isWide()) scene.pullTarget.set(0, 0.4);
  scene.setSel(-1);
  scene.setHover(-1);
  return () => {
    scene.clearPartXf();
    scene.setSel(-1);
    scene.setHover(-1);
    scene.autoSpin = keep.spin;
    scene.explodeTarget = keep.explode;
    scene.scaleTarget = keep.zoom;
    scene.pullTarget.copy(keep.pull);
  };
}

/** Sets part i's transform; with reduced motion it jumps there instead of gliding. */
export function put(scene, i, xf, reduced) {
  scene.setPartXf(i, xf);
  if (reduced) scene.snapPartXf(i);
}

/** A ring point as it should look on screen right now: undo the model's turn so the ring faces the viewer. */
export function facing(scene, { x, y, z, s }) {
  const q = scene.group.quaternion.clone().invert();
  const v = scene.group.position.clone().set(x, y, z).applyQuaternion(q);
  return { x: v.x, y: v.y, z: v.z, s };
}

/** Floats parts `idx` (scene indices) out to the ring and shrinks every other part away. Returns each one's ring transform. */
export function spread(scene, idx, reduced) {
  const ring = ringLayout(idx.length, isWide()).map((p) => facing(scene, p));
  if (!isWide()) { // zoom out until the arc (2.0 + a part's 0.88) fits the phone's width
    const pxPerUnit = scene.earthOnScreen().r / (1.6 * scene.scale);
    scene.scaleTarget = Math.min(scene.scaleTarget, (innerWidth / 2 - 8) / (2.9 * pxPerUnit));
  }
  scene.parts.forEach((_, i) => { if (!idx.includes(i)) put(scene, i, { s: 0 }, reduced); });
  idx.forEach((i, k) => put(scene, i, ring[k], reduced));
  return new Map(idx.map((i, k) => [i, ring[k]]));
}

/** Numbered pins that follow parts `idx` on screen. pin(i) is the element for part i. */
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
      const p = at.get(i);
      if (p) el.style.transform = `translate(${p.x}px, ${p.y}px)`;
    }
    raf = requestAnimationFrame(tick);
  });
  return { pin: (i) => els.get(i), stop: () => { cancelAnimationFrame(raf); box.remove(); } };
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
