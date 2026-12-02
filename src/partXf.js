import { damp } from './utils.js';

const XF_RATE = 5; // same rate as the explode easing in scene.js

/** A point in model space moved by a part's transform: scaled about the origin by s, then offset. */
export const applyXf = ([x, y, z], xf) => [x * xf.s + xf.x, y * xf.s + xf.y, z * xf.s + xf.z];

export const easeXf = (cur, target, dt) => ({
  x: damp(cur.x, target.x, XF_RATE, dt),
  y: damp(cur.y, target.y, XF_RATE, dt),
  z: damp(cur.z, target.z, XF_RATE, dt),
  s: damp(cur.s, target.s, XF_RATE, dt),
});
