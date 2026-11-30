// Earth playground: an earthquake's energy rising from its focus to the surface, then spreading out over it as rings.
// A picture of size and depth, not a simulation: bigger magnitudes draw a thicker, brighter line, wider rings and more of them.
// Drawn larger than life (the panel says so): even 700 km is only a tenth of the Earth's radius, too short to see at true scale.
import * as THREE from 'three';
import { KM } from '../models/earth.js';

const EARTH_KM = 6371;
/** Drawn length of the line from a focus depthKm deep: grows with depth, with a minimum so a shallow focus still shows. */
export const shockLength = (depthKm) => 0.12 + 0.55 * Math.min(1, depthKm / 700);
const TILT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.85); // leans the top towards the viewer, so the rings read as rings, not lines
const undo = new THREE.Quaternion();

/** How a shock of magnitude m looks. All grow with magnitude. */
export function shockLook(m) {
  const k = Math.min(1, Math.max(0, (m - 4) / 5.5));
  return { width: 0.014 + 0.036 * k, glow: 0.4 + 0.6 * k, rippleKm: 400 + 3600 * k ** 1.5, rings: 1 + Math.round(3 * k), seconds: 1.6 + 2.4 * k };
}

/** A hidden group for scene.group; fire(magnitude, depthKm) starts a shock, tick(dt, still, groupRotation) runs it. */
export function buildShock() {
  const root = new THREE.Group();
  root.visible = false;
  const color = new THREE.Color('#ffd58a');
  const lineMat = new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
  const lineGeo = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true).translate(0, 0.5, 0); // base at its origin, grows upwards
  const line = new THREE.Mesh(lineGeo, lineMat);
  const focus = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), lineMat);
  root.add(line, focus);
  const SEG = 72;
  const rings = Array.from({ length: 12 }, () => { // 4 rings, each 3 close strands so it reads as a thick line
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(SEG * 3), 3));
    const r = new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    r.frustumCulled = false;
    root.add(r);
    return r;
  });
  for (const o of [line, focus]) { o.frustumCulled = false; o.renderOrder = 3; }

  const R = KM(0);
  let look = shockLook(6), rFocus = R - shockLength(20), t = 0;
  /** A ring on the surface, `ang` radians from the top. */
  const placeRing = (ring, ang) => {
    const p = ring.geometry.attributes.position;
    for (let i = 0; i < SEG; i++) {
      const phi = (i / SEG) * Math.PI * 2;
      p.setXYZ(i, R * Math.sin(ang) * Math.cos(phi), R * Math.cos(ang), R * Math.sin(ang) * Math.sin(phi));
    }
    p.needsUpdate = true;
  };

  return {
    object: root,
    show(on) { root.visible = on; },
    fire(magnitude, depthKm) {
      look = shockLook(magnitude);
      rFocus = R - shockLength(depthKm);
      t = 0;
      root.visible = true;
    },
    /** groupRotation: the Earth's rotation, undone so the shock stays upright on screen. */
    tick(dt, still, groupRotation) {
      if (!root.visible) return;
      if (groupRotation) root.quaternion.copy(undo.setFromEuler(groupRotation).invert()).multiply(TILT);
      const rise = look.seconds * 0.35, loop = look.seconds + 1.2;
      t = still ? rise + look.seconds * 0.3 : (t + dt) % loop;
      const grow = Math.min(1, t / rise);
      line.position.y = rFocus;
      line.scale.set(look.width, Math.max(1e-4, (R - rFocus) * grow), look.width);
      focus.position.y = rFocus;
      focus.scale.setScalar(look.width * 3);
      lineMat.opacity = look.glow;
      const spread = look.rippleKm / EARTH_KM; // the farthest ring, as an angle from the top
      rings.forEach((ring, j) => {
        const i = Math.floor(j / 3), strand = (j % 3) - 1; // which ring, and which of its three strands
        const s = still ? (i === 0 ? 0.5 : -1) : (t - rise) / (look.seconds - rise) - i * 0.18;
        ring.visible = i < look.rings && s > 0 && s < 1;
        if (!ring.visible) return;
        placeRing(ring, Math.max(0.01, spread * s + strand * 0.008));
        ring.material.opacity = look.glow * (1 - s);
      });
    },
  };
}
