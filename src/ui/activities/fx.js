// Feedback on a part in the task ring: a red shake for a wrong pick, a white pulse for a right one.
// Reduced motion: the colour flash only. One effect runs at a time; a newer one or stopFx ends the older.
import { put, facing } from './apart.js';

const SHAKE_S = 0.5, PULSE_S = 0.45, HOLD_MS = 400;
const RED = [1, 0.3, 0.25], WHITE = [1, 1, 1];
let token = 0;
let live = null; // { scene, i, base } of the running effect

/** Side-to-side offset in model units t seconds into a shake: decaying, 0 at the start and from 0.5 s on. */
export function shakeOffset(t) {
  if (t <= 0 || t >= SHAKE_S) return 0;
  return 0.08 * Math.sin(8 * Math.PI * t) * (1 - t / SHAKE_S);
}

/** Ends any running effect at once: its part back at its base, no tint. */
export function stopFx(scene) {
  token++;
  if (live) put(live.scene, live.i, live.base, true);
  live = null;
  scene.clearTint();
}

// runs frame(t, k) each frame for dur seconds (k fades 1 to 0), then rests the part at base
async function run(scene, i, base, dur, frame) {
  stopFx(scene);
  const my = token;
  live = { scene, i, base };
  const t0 = performance.now();
  for (let t = 0; t < dur; t = (performance.now() - t0) / 1000) {
    frame(t, 1 - t / dur);
    await new Promise(requestAnimationFrame);
    if (my !== token) return;
  }
  stopFx(scene);
}

const hold = async (scene, i, base, rgb, amount) => {
  stopFx(scene);
  const my = token;
  live = { scene, i, base };
  scene.setTint(i, rgb, amount);
  await new Promise((r) => setTimeout(r, HOLD_MS));
  if (my === token) stopFx(scene);
};

/** Part i swings in screen x and flashes red, then rests at base (its ring transform). */
export function shake(scene, i, base, reduced) {
  if (reduced) return hold(scene, i, base, RED, 0.8);
  return run(scene, i, base, SHAKE_S, (t, k) => {
    const d = facing(scene, { x: shakeOffset(t), y: 0, z: 0, s: base.s }); // screen x, in the model's frame
    put(scene, i, { x: (base.x ?? 0) + d.x, y: (base.y ?? 0) + d.y, z: (base.z ?? 0) + d.z, s: base.s ?? 1 }, true);
    scene.setTint(i, RED, 0.8 * k);
  });
}

/** Part i swells a little and flashes white, then rests at base. */
export function pulse(scene, i, base, reduced) {
  if (reduced) return run(scene, i, base, PULSE_S, (t, k) => scene.setTint(i, WHITE, 0.7 * k));
  return run(scene, i, base, PULSE_S, (t, k) => {
    put(scene, i, { ...base, s: (base.s ?? 1) * (1 + 0.18 * Math.sin(Math.PI * (1 - k))) }, true);
    scene.setTint(i, WHITE, 0.7 * k);
  });
}
