import * as THREE from 'three';
import { clamp, damp } from './utils.js';
import { applyXf, easeXf } from './partXf.js';

const MAXP = 24; // maximum parts in the scene
export const CAM_Z = 9.5;
const FOV = 38;
const FIT = 2.7; // exploded radius in world units

const VERT = /* glsl */ `
attribute vec3 aDir;
attribute vec3 aColor;
attribute float aPart;
attribute vec3 aRand;
attribute float aSeed;
attribute float aMotion;
attribute vec2 aShell; // inner and outer radius of the dot's part
uniform float uMotion;
uniform float uProp;
uniform float uTask; // 1 while a lesson task runs: grey, cut open, seen from above
uniform float uExplode;
uniform float uTime;
uniform float uSize;
uniform float uPR;
uniform float uScatter;
uniform float uHi;
uniform float uSel;
uniform float uFlash;
uniform vec4 uTint; // part index, then the colour a task's feedback flashes it
uniform float uTintA;
uniform float uIsolate;
uniform vec2 uPull;
uniform vec4 uXf[${MAXP}]; // per part: xyz offset (model units), w scale
uniform float uFlowT; uniform float uConvectT; uniform vec4 uFlow; uniform vec4 uHeatParts; uniform float uHeat; uniform float uThickPart; uniform float uThick; // Earth playground (main.js)
varying vec3 vColor;
varying float vA;
vec3 rotY(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z); }
float gap(float a, float b) { return abs(mod(a - b + 3.14159265, 6.2831853) - 3.14159265); }
// Convection, the same schematic as the cut face (FACE_FRAG): dots in a sinking slab move down, dots in a rising plume move up,
// each wrapping round inside its own part. Returns (+1 plume / -1 slab / 0 neither, lowest radius, highest radius).
vec3 convectZone(vec3 q) {
  float r = length(q), lon = atan(q.z, q.x), lat = abs(q.y) / max(r, 1e-4);
  float lo = aShell.x, hi = aShell.y;
  float floorR = gap(lon, 0.4) < 0.12 || gap(lon, 3.3) < 0.12 ? uFlow.y : gap(lon, 1.9) < 0.12 ? uFlow.z : gap(lon, 4.9) < 0.12 ? uFlow.w + 0.03 : -1.0;
  if (floorR > 0.0 && lat < 0.6 && r >= floorR && r <= uFlow.x) return vec3(-1.0, max(lo, floorR), min(hi, uFlow.x));
  vec3 n = q / max(r, 1e-4);
  for (int i = 0; i < 3; i++) {
    float lp = i == 0 ? 1.2 : i == 1 ? 2.7 : 4.2;
    if (dot(n, vec3(cos(lp), 0.0, sin(lp))) > 0.97 && r < uFlow.z) return vec3(1.0, lo, min(hi, uFlow.z)); // within ~0.25 rad of the plume's axis
  }
  return vec3(0.0);
}
// Plates: a dot's patch is the nearest of seven fixed plate centres. Returns (patch index, angle to the patch edge in rad).
const vec3 PC0 = vec3(0.0, 1.0, 0.0), PC1 = vec3(0.0, -1.0, 0.0), PC2 = vec3(0.94, 0.33, 0.0), PC3 = vec3(-0.47, 0.33, 0.82), PC4 = vec3(-0.47, 0.33, -0.82), PC5 = vec3(0.47, -0.33, 0.82), PC6 = vec3(0.47, -0.33, -0.82);
vec3 plateC(int i) { return i == 0 ? PC0 : i == 1 ? PC1 : i == 2 ? PC2 : i == 3 ? PC3 : i == 4 ? PC4 : i == 5 ? PC5 : PC6; }
vec2 plateOf(vec3 n) {
  float best = -2.0, next = -2.0, idx = 0.0;
  for (int i = 0; i < 7; i++) {
    float d = dot(n, normalize(plateC(i)));
    if (d > best) { next = best; best = d; idx = float(i); } else if (d > next) next = d;
  }
  return vec2(idx, 0.5 * (acos(clamp(next, -1.0, 1.0)) - acos(clamp(best, -1.0, 1.0))));
}
// rotate v about the unit axis k by angle a (Rodrigues)
vec3 rotAxis(vec3 v, vec3 k, float a) { float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c); }
void main() {
  // motion shows physical state (src/content/earth/states.js); speeds are schematic, not to scale
  vec3 q = position;
  float m = uMotion > 0.5 ? aMotion : 1.0;
  if (m > 1.5 && m < 2.5) q = rotY(q, 0.05 * sin(uTime * 0.35 + aSeed * 6.283)); // creep: slow drift back and forth
  else if (m > 3.5 && m < 4.5) q = rotY(q, uFlowT * (0.32 + 0.22 * sin(q.y * 7.0 + aSeed * 2.0))); // liquid: flowing swirl (its own clock, so the playground can speed it up or stop it)
  // growing solid: dots stay put; they twinkle, and a bright band at the edge creeps outward and fades (liquid freezing on)
  float lit = 1.0, band = 0.0;
  if (m > 5.5 && m < 6.5) {
    float f = fract(uTime * 0.1), rb = aShell.y * (0.75 + 0.25 * f);
    band = (1.0 - f) * smoothstep(0.07 * aShell.y, 0.0, abs((uTask > 0.5 ? length(q.xz) : length(q)) - rb)); // from above: a ring on the cut
    lit = 0.6 + 0.25 * sin(uTime * 2.3 + aSeed * 60.0) + 1.6 * band;
  }
  // plates: each patch turns to and fro about its own centre at its own rate, so neighbours drift and grind; the cracks show dark
  if (m > 6.5 && m < 7.5) {
    vec2 pl = plateOf(normalize(position));
    q = rotAxis(q, normalize(plateC(int(pl.x))), 0.3 * sin(uTime * (0.25 + 0.09 * pl.x) + pl.x * 1.7));
    vec2 now = plateOf(normalize(q)); // a dot that has slid over its neighbour's patch dims too, so the cracks stay sharp
    lit = (0.55 + 0.13 * mod(pl.x * 3.0, 5.0)) * (now.x == pl.x ? mix(0.1, 1.0, smoothstep(0.02, 0.05, now.y)) : 0.1); // each patch its own shade, so the mosaic shows without colour
  }
  // skin: a thin shell pushed out by a smooth pattern, high bright continents and low dim ocean floor, drifting very slowly
  if (m > 7.5 && m < 8.5) {
    vec3 n = rotY(normalize(q), uTime * 0.03);
    float h = sin(dot(n, vec3(2.3, 1.1, 1.7)) * 1.6) + 0.7 * sin(dot(n, vec3(-1.4, 2.6, 0.9)) * 2.1 + 1.0);
    float land = smoothstep(0.35, 0.75, h);
    q *= 1.0 + land * (0.035 + 0.015 * sin(uTime * 0.4));
    lit = mix(0.45, 1.25, land);
  }
  // playground: a thicker or thinner crust keeps its base and moves its top, so the change shows from outside
  if (abs(aPart - uThickPart) < 0.5) { float r = length(q); q *= (aShell.x + (r - aShell.x) * uThick) / max(r, 1e-4); }
  vec3 zone = m > 2.5 && m < 3.5 ? convectZone(q) : vec3(0.0);
  float edge = 1.0;
  if (zone.x != 0.0 && zone.z - zone.y > 0.01) {
    float span = zone.z - zone.y, r = length(q);
    float rr = zone.y + mod(r - zone.y + zone.x * uConvectT * 0.05, span);
    edge = smoothstep(0.0, 0.015, rr - zone.y) * smoothstep(0.0, 0.015, zone.z - rr); // fade in and out where a dot wraps round
    q *= rr / max(r, 1e-4);
  }
  // Task view, thin shells: from above a true-thickness ring is a hairline, so every dot of the shell is laid on a band round the cut,
  // drawn wider than true (schematic, thinness order kept: asthenosphere > plates > crust), and the band itself shows the state.
  // Uses aMotion, not m, so with reduced motion the still patterns stay (only the time stops).
  float band2 = 0.0; // 2: a dot on the band (both halves kept); 1: a band dot left out (a plate crack, or thinning the crust's many dots)
  float mc = aMotion;
  if (uTask > 0.5 && aShell.y - aShell.x < 0.1 * aShell.y && (abs(mc - 2.0) < 0.5 || abs(mc - 7.0) < 0.5 || abs(mc - 8.0) < 0.5)) {
    float R = aShell.y, lon = atan(position.z, position.x), tt = uTime * uMotion, u = fract(aSeed * 13.7), r;
    band2 = 2.0;
    if (mc > 7.5) { // crust: raised bright continents, low dim thin ocean floor; drifts very slowly
      float a = lon + tt * 0.03, h = sin(a * 2.0 + 0.7) + 0.7 * sin(a * 3.0 - 1.3);
      float land = smoothstep(0.2, 0.6, h);
      r = R * (1.0 + 0.06 * land) - R * mix(0.04, 0.1, land) * u;
      lit = mix(0.12, 1.2, land);
      if (fract(aSeed * 7.7) > 0.12) band2 = 1.0; // the crust has far more dots than the others: thinned, or the band whites out
    } else if (mc > 6.5) { // plates: seven rigid segments, each sliding to and fro at its own rate, dark cracks between
      float seg = 6.2831853 / 7.0, k = floor(mod(lon, 6.2831853) / seg), x = mod(lon, 6.2831853) - k * seg;
      if (x < 0.07 || x > seg - 0.07) band2 = 1.0; // the crack
      lon = k * seg + x + 0.07 * sin(tt * (0.3 + 0.08 * k) + k * 1.9);
      r = R - R * 0.14 * u;
      lit = 0.6 + 0.1 * mod(k * 3.0, 5.0);
    } else { // asthenosphere: soft rock oozing, a smooth swell of thickness and brightness travelling slowly round
      float w = sin(3.0 * lon - tt * 0.6);
      r = R - R * 0.2 * (1.0 + 0.25 * w) * u; // never thinner than the plates band (0.14)
      lit = 0.7 + 0.3 * w;
    }
    q = vec3(r * cos(lon), -0.002, r * sin(lon));
  }
  vec3 p = q + aDir * uExplode;
  vec4 xf = uXf[int(aPart + 0.5)];
  p = p * xf.w + xf.xyz;
  // only parts with no state of their own shimmer; every other motion means something
  if (m < 0.5) p += 0.006 * vec3(sin(uTime * 1.3 + aSeed * 40.0), cos(uTime * 1.1 + aSeed * 31.0), sin(uTime * 0.9 + aSeed * 23.0));
  p += aRand * uScatter * 4.0;
  // a newly picked part pulses: it pops a little way out of the Earth (not with reduced motion), swells and turns almost white
  float flash = abs(aPart - uSel) < 0.5 ? uFlash : 0.0;
  p += aDir * 0.18 * flash * uMotion;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float hi = abs(aPart - uHi) < 0.5 ? 1.0 : 0.0;
  float sel = abs(aPart - uSel) < 0.5 ? 1.0 : 0.0;
  float boost = max(hi, sel);
  gl_PointSize = uSize * uPR * (0.8 + 0.5 * fract(aSeed * 7.13)) * (1.0 + 0.7 * boost + 1.3 * flash) * (zone.x != 0.0 ? 1.4 : 1.0) * (1.0 + 1.5 * band) * (${CAM_Z.toFixed(1)} / -mv.z);
  // boundaries glow a little brighter than the layers, with a bright band sweeping round them like a seismic wave crossing
  float sweep = pow(0.5 + 0.5 * cos(atan(q.z, q.x) - uTime * 0.6), 12.0);
  float glow = (m > 4.5 && m < 5.5 ? 1.0 + 0.6 * sweep : 0.85) * lit;
  vec3 base = zone.x < 0.0 ? mix(aColor, vec3(0.42, 0.66, 1.0), 0.85) : zone.x > 0.0 ? mix(aColor, vec3(1.0, 0.9, 0.55), 0.85) : aColor; // slabs blue, plumes pale, as on the cut face
  vColor = mix(base * glow, vec3(1.0), min(1.0, 0.45 * boost + 0.85 * flash));
  if (any(lessThan(abs(uHeatParts - aPart), vec4(0.5)))) vColor = mix(vColor, uHeat > 0.0 ? vec3(1.0, 0.42, 0.12) : vec3(0.42, 0.68, 1.0), min(0.75, abs(uHeat) * 0.75));
  if (uTask > 0.5) vColor = mix(vColor, vec3(dot(vColor, vec3(0.299, 0.587, 0.114))), 0.85); // tasks: no hue to match by
  if (abs(aPart - uTint.x) < 0.5) vColor = mix(vColor, uTint.yzw, uTintA); // after the grey, so feedback shows in tasks
  float visiblePart = uIsolate < 0.0 || abs(aPart - uIsolate) < 0.5 ? 1.0 : 0.0;
  // with a layer highlighted, the others fade back so it reads clearly
  float dim = uSel >= 0.0 && sel < 0.5 ? 0.3 * (1.0 - 0.8 * uFlash) : 1.0; // the rest all but vanishes at each pulse
  // in a property view the coloured faces carry the data, so the dots step back
  // property views cut the Earth at the equator: everything above is hidden, so the coloured face lies open
  float cut = (uProp > 0.5 || uTask > 0.5) && (aDir.y > 0.0 || q.y > 0.012) ? 0.0 : 1.0; // upper half hidden; after motion, dots turned above the equator are hidden too
  // seen from above, a shell's far side fills its hole: hide it so the shell reads as a ring (thin shells are laid on a band instead)
  if (uTask > 0.5 && band2 < 0.5 && length(q.xz) < aShell.x * 0.98) cut = 0.0;
  if (band2 > 1.5) cut = 1.0; // both halves feed the band
  if (band2 > 0.5 && band2 < 1.5) cut = 0.0;
  // in the mantle, rock outside the slabs and plumes steps back so the moving rock reads
  vA = edge * (m > 2.5 && m < 3.5 && zone.x == 0.0 ? 0.55 : 1.0) * (0.9 - 0.9 * uScatter) * (1.0 + 0.2 * boost) * visiblePart * dim * cut * (uProp > 0.5 ? 0.3 : 1.0);
  if (xf.w < 1e-3) { gl_PointSize = 0.0; vA = 0.0; } // a part shrunk away by a task: its dots would pile up at the centre
  gl_Position = projectionMatrix * mv;
  gl_Position.xy += uPull * gl_Position.w;
}`;

// Solid cross-section faces: coloured by layer (uProp 0) or by view n (attribute cn, from faceColors)
const FACE_VERT = /* glsl */ `
attribute vec3 c0; attribute vec3 c1; attribute vec3 c2; attribute vec3 c3; attribute vec3 c4;
uniform float uExplode; uniform float uProp; uniform vec3 uDir; uniform vec2 uPull; uniform vec4 uXf[${MAXP}]; uniform float uPart;
varying vec3 vC;
varying float vTop;
varying vec2 vXZ;
void main() {
  vTop = uDir.y > 0.0 ? 1.0 : 0.0;
  vXZ = position.xz;
  vC = uProp < 0.5 ? c0 : uProp < 1.5 ? c1 : uProp < 2.5 ? c2 : uProp < 3.5 ? c3 : uProp < 4.5 ? c4 : c0 * 0.25; // 5: earthquake view, layers dimmed under the rays
  vec4 xf = uXf[int(uPart + 0.5)];
  vec4 mv = modelViewMatrix * vec4((position + uDir * uExplode) * xf.w + xf.xyz, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_Position.xy += uPull * gl_Position.w;
}`;
const FACE_FRAG = /* glsl */ `
uniform float uProp; uniform float uTask; uniform float uScatter; uniform float uIsolate; uniform float uSel; uniform float uFlash; uniform float uPart; uniform float uPropOnly; uniform vec4 uTint; uniform float uTintA;
varying vec3 vC;
varying float vTop;
varying vec2 vXZ;
uniform vec4 uFlow; // radii of the mantle top, 660 km, 1,000 km and the core-mantle boundary
uniform float uTime; uniform float uMotion; uniform float uConvect; uniform float uConvectT; uniform vec4 uHeatParts; uniform float uHeat;
const float TAU = 6.2831853;
float gap(float a, float b) { return abs(mod(a - b + 3.14159265, TAU) - 3.14159265); }
float wave(float s) { return 0.7 + 0.5 * pow(0.5 + 0.5 * cos(TAU * s * 3.0), 2.0); }
// A sinking slab on the cut: a band at longitude lonS down to radius rFloor, then lying flat along it.
// Returns (strength, distance along the path from the top).
vec2 slab(float lon, float r, float lonS, float rFloor) {
  float down = smoothstep(0.075, 0.04, gap(lon, lonS)) * step(rFloor, r);
  float along = mod(lon - lonS, TAU);
  float lie = smoothstep(0.04, 0.02, abs(r - rFloor - 0.03)) * smoothstep(0.55, 0.4, along) * step(along, 1.0);
  return vec2(max(down, lie), down >= lie ? uFlow.x - r : uFlow.x - rFloor + along * r);
}
// A plume: a broad column rising from the core-mantle boundary, fading out at about 1,000 km depth.
vec2 plume(float lon, float r, float lonP) {
  return vec2(smoothstep(0.16, 0.09, gap(lon, lonP)) * (1.0 - smoothstep(uFlow.z - 0.04, uFlow.z + 0.04, r)), r - uFlow.w);
}
void main() {
  if (uPropOnly > 0.5 && uProp < 0.5) discard;
  if (uIsolate >= 0.0 && abs(uPart - uIsolate) > 0.5) discard;
  if ((uProp > 0.5 || uTask > 0.5) && vTop > 0.5) discard; // the upper half's faces go with the cut
  float dim = uProp < 0.5 && uSel >= 0.0 && abs(uPart - uSel) > 0.5 ? 0.3 * (1.0 - 0.8 * uFlash) : 1.0; // property views show every face fully
  vec3 c = vC;
  float a = uProp < 0.5 ? 0.42 : 0.95;
  if (uConvect > 0.5 && uProp < 0.5) {
    // mantle, schematic: cold slabs sinking (Fukao & Obayashi 2013) and hot plumes rising (French & Romanowicz 2015).
    // Brightness travels down the slabs and up the plumes; speeds are not to scale.
    float r = length(vXZ), lon = atan(vXZ.y, vXZ.x), ft = uConvectT * uMotion * 0.05;
    vec2 k, sl = slab(lon, r, 0.4, uFlow.y);                        // stagnant above the 660
    k = slab(lon, r, 3.3, uFlow.y); if (k.x > sl.x) sl = k;          // stagnant above the 660
    k = slab(lon, r, 1.9, uFlow.z); if (k.x > sl.x) sl = k;          // trapped at 660-1,000 km
    k = slab(lon, r, 4.9, uFlow.w + 0.03); if (k.x > sl.x) sl = k;   // sinks into the deep lower mantle
    vec2 pl = plume(lon, r, 1.2);
    k = plume(lon, r, 2.7); if (k.x > pl.x) pl = k;
    k = plume(lon, r, 4.2); if (k.x > pl.x) pl = k;
    c = mix(c, vec3(0.42, 0.66, 1.0) * wave(sl.y - ft), sl.x);
    c = mix(c, vec3(1.0, 0.9, 0.55) * wave(pl.y - ft), pl.x);
    a = mix(a, 0.95, max(sl.x, pl.x));
  }
  if (any(lessThan(abs(uHeatParts - uPart), vec4(0.5)))) c = mix(c, uHeat > 0.0 ? vec3(1.0, 0.42, 0.12) : vec3(0.42, 0.68, 1.0), min(0.75, abs(uHeat) * 0.75));
  if (abs(uPart - uSel) < 0.5) c = mix(c, vec3(1.0), 0.75 * uFlash);
  if (uTask > 0.5) c = mix(c, vec3(dot(c, vec3(0.299, 0.587, 0.114))), 0.85);
  if (abs(uPart - uTint.x) < 0.5) c = mix(c, uTint.yzw, uTintA);
  gl_FragColor = vec4(c, a * (1.0 - uScatter) * dim);
}`;

const FRAG = /* glsl */ `
varying vec3 vColor;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5 || vA <= 0.0) discard;
  float a = smoothstep(0.5, 0.05, d);
  gl_FragColor = vec4(vColor, a * vA);
}`;

/** Today's Earth for the playground: flow and convection at their usual pace, no tint. */
export const PLAY_TODAY = Object.freeze({ flowRate: 1, convectRate: 1, spinRate: 1, heatParts: [], heat: 0, thickPart: -1, thick: 1 });
const FLASH_S = 0.6; // one pulse; three in a row (one with reduced motion), under 2 a second
/** Brightness 0..1 of a picked part, e seconds after it was picked. */
export function flashAt(e, reduced = false) {
  return e >= 0 && e < FLASH_S * (reduced ? 1 : 3) ? 0.5 - 0.5 * Math.cos((2 * Math.PI * e) / FLASH_S) : 0;
}

/**
 * dists[i] = screen distance (px) from the cursor to part i. Returns the nearest part within maxDist,
 * except that `prefer` is kept while it stays within 1.25 x maxDist and no other part is clearly closer.
 */
export function chooseSticky(dists, maxDist, prefer = -1) {
  let w = -1;
  for (let i = 0; i < dists.length; i++) if (dists[i] < maxDist && (w < 0 || dists[i] < dists[w])) w = i;
  if (prefer < 0 || prefer === w || !(dists[prefer] < maxDist * 1.25)) return w;
  // shortcut: fixed 12 px / 30% switch margin, tuned on one webcam; revisit if hover feels sluggish
  if (w >= 0 && dists[prefer] - dists[w] > Math.max(12, dists[prefer] * 0.3)) return w;
  return prefer;
}

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export class HoloScene {
  /** motionOf(part) -> motion code for its dots (0 = a faint shimmer, for parts with no state).
   *  faceColors(part, depthKm) -> ['#rrggbb' | null, ...]: the face colour in views 1..4 (null = the layer's colour). */
  constructor(canvas, models, buildArg, motionOf = () => 0, faceColors = () => ({})) {
    this.models = models;
    this.motionOf = motionOf;
    this.faceColors = faceColors;
    this.buildArg = buildArg; // passed to every model's build(), e.g. the level
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.maxPR = 2; // drops to 1 if frames stay slow (see update)
    this.frameAvg = 1 / 60;
    this.slowSince = null;
    this.renderer.setClearColor(0x000000, 0);
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    this.camera.position.set(0, 0, CAM_Z);
    this.scene = new THREE.Scene();
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.uniforms = {
      uExplode: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: 2.7 },
      uPR: { value: 1 },
      uScatter: { value: 1 },
      uHi: { value: -1 },
      uSel: { value: -1 },
      uFlash: { value: 0 }, // 0..1, pulses when a part is picked
      uIsolate: { value: -1 },
      uPull: { value: new THREE.Vector2() },
      uXf: { value: Array.from({ length: MAXP }, () => new THREE.Vector4(0, 0, 0, 1)) }, // eased copy of this.xf
      // reduced-motion settings switch the state animation off
      uMotion: { value: matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 1 },
      uFlow: { value: new THREE.Vector4() }, // set by the model (main.js)
      uTask: { value: 0 },
      uTint: { value: new THREE.Vector4(-1, 1, 1, 1) }, uTintA: { value: 0 }, // a task's feedback flash on one part (setTint)
      uProp: { value: 0 }, // 0 layers, 1..4 the property views (ui/propertyView.js)
      // Earth playground: liquid flow and convection run on their own clocks so a rate change never jumps the pattern
      uFlowT: { value: 0 }, uConvectT: { value: 0 },
      uHeatParts: { value: new THREE.Vector4(-1, -1, -1, -1) }, uHeat: { value: 0 }, // up to 4 part indices tinted warmer (+) or cooler (-)
      uThickPart: { value: -1 }, uThick: { value: 1 }, // one part drawn thicker (>1) or thinner (<1)
    };
    this.material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: true, // dots behind a solid face are hidden
      blending: THREE.AdditiveBlending,
    });

    // live state
    this.play = { ...PLAY_TODAY }; // the Earth playground's changes; today's Earth by default
    this.explode = 0;
    this.explodeTarget = 0;
    this.intensity = 1;
    this.rot = { x: 0, y: 0, z: 0 };
    this.vel = { x: 0, y: 0 };
    this.scale = 1;
    this.scaleTarget = 1;
    this.taskLook = false; // lesson tasks: grey, cut, from above (setTaskLook)
    this.turnTo = null; // a turn the model glides to
    this.holdVel = false; // true while a hand / mouse is steering the rotation
    this.autoSpin = true;
    this.idle = 0; // seconds since last interaction
    this.scatterTarget = 0;
    this.pending = -1;
    this.index = -1;
    this.hover = -1;
    this.sel = -1;
    this.shift = 0;
    this.pullTarget = new THREE.Vector2();
    this.xf = Array.from({ length: MAXP }, () => ({ x: 0, y: 0, z: 0, s: 1 })); // eased, per part
    this.xfTarget = this.xf.map((v) => ({ ...v }));
    this.cache = new Map();
    this.onModel = null;

    this.resize();
    addEventListener('resize', () => this.resize());
    this._load(0);
  }

  get partCount() {
    return this.parts.length;
  }
  get shownExplode() {
    return this.explode * this.intensity;
  }

  resize() {
    const W = innerWidth, H = innerHeight;
    this.W = W;
    this.H = H;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, this.maxPR));
    this.renderer.setSize(W, H, false);
    this.camera.aspect = W / H;
    this.camera.updateProjectionMatrix();
    this.uniforms.uPR.value = this.renderer.getPixelRatio();
    const unitsPerPx = (2 * Math.tan((FOV * Math.PI) / 360) * CAM_Z) / H;
    const panel = W > 900 ? 300 : 0;
    this.shift = (panel / 2) * unitsPerPx;
  }

  // ------------------------------------------------------------------ models
  _geometry(i) {
    if (this.cache.has(i)) return this.cache.get(i);
    const def = this.models[i];
    const parts = def.build(this.buildArg);
    if (parts.length > MAXP) throw new Error(`${def.name} has ${parts.length} parts; the scene supports at most ${MAXP}`);
    let total = 0;
    for (const p of parts) for (const inst of p.instances) total += inst.cloud.n;

    // centre on the middle of (assembled + exploded) bounds
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    const mn2 = [1e9, 1e9, 1e9], mx2 = [-1e9, -1e9, -1e9];
    for (const p of parts)
      for (const inst of p.instances) {
        const q = inst.cloud.p;
        for (let k = 0; k < q.length; k += 3)
          for (let a = 0; a < 3; a++) {
            const v = q[k + a];
            const w = v + inst.dir[a];
            if (v < mn[a]) mn[a] = v;
            if (v > mx[a]) mx[a] = v;
            if (w < mn2[a]) mn2[a] = w;
            if (w > mx2[a]) mx2[a] = w;
          }
      }
    const c = [0, 1, 2].map((a) => (mn[a] + mx[a] + mn2[a] + mx2[a]) / 4);

    const pos = new Float32Array(total * 3);
    const dir = new Float32Array(total * 3);
    const col = new Float32Array(total * 3);
    const part = new Float32Array(total);
    const rnd = new Float32Array(total * 3);
    const seed = new Float32Array(total);
    const motion = new Float32Array(total);
    const shell = new Float32Array(total * 2);
    let maxR = 0;
    let k = 0;
    const meta = [];
    parts.forEach((p, pi) => {
      const rgb = hexRgb(p.color);
      const mo = this.motionOf(p);
      const anchors = [];
      const samples = [];
      const k0 = k;
      let rIn = Infinity, rOut = 0;
      p.instances.forEach((inst) => {
        anchors.push({ a: [inst.anchor[0] - c[0], inst.anchor[1] - c[1], inst.anchor[2] - c[2]], d: inst.dir });
        const q = inst.cloud.p;
        const n = q.length / 3;
        for (let i = 0; i < n; i++, k++) {
          const x = q[i * 3] - c[0], y = q[i * 3 + 1] - c[1], z = q[i * 3 + 2] - c[2];
          pos.set([x, y, z], k * 3);
          dir.set(inst.dir, k * 3);
          const br = 0.78 + 0.32 * Math.random();
          col.set([rgb[0] * br, rgb[1] * br, rgb[2] * br], k * 3);
          part[k] = pi;
          const rr = Math.random(), tt = Math.random() * Math.PI * 2, uu = Math.random() * 2 - 1;
          const s = Math.sqrt(1 - uu * uu);
          rnd.set([s * Math.cos(tt) * rr, uu * rr, s * Math.sin(tt) * rr], k * 3);
          seed[k] = Math.random();
          motion[k] = mo;
          const rk = Math.hypot(x, y, z);
          rIn = Math.min(rIn, rk);
          rOut = Math.max(rOut, rk);
          maxR = Math.max(maxR, Math.hypot(x + inst.dir[0], y + inst.dir[1], z + inst.dir[2]));
          if (inst.pickable !== false && Math.random() < 160 / Math.max(160, n)) samples.push(x, y, z, inst.dir[0], inst.dir[1], inst.dir[2]);
        }
      });
      for (let j = k0; j < k; j++) shell.set([rIn, rOut], j * 2);
      // a boundary is a flat ring round the axis: its label goes to whichever edge of the ring is outermost on screen
      const a0 = p.instances[0].anchor, ring = p.kind === 'boundary' ? { o: [-c[0], a0[1] - c[1], -c[2]], r: Math.hypot(a0[0], a0[2]) } : null;
      meta.push({ id: p.id, kind: p.kind, name: p.name, desc: p.desc, color: p.color, anchors, ring, samples: new Float32Array(samples) });
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aPart', new THREE.BufferAttribute(part, 1));
    geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    geo.setAttribute('aShell', new THREE.BufferAttribute(shell, 2));
    geo.setAttribute('aMotion', new THREE.BufferAttribute(motion, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
    const faces = [];
    parts.forEach((p, pi) => p.instances.forEach((inst) => inst.face && faces.push(this._face(p, pi, inst, c))));
    const entry = { geo, meta, faces, fit: FIT / Math.max(0.5, maxR), count: total };
    this.cache.set(i, entry);
    return entry;
  }

  /** A flat annulus mesh through the layer's samples, one colour set per view, moving with its instance. */
  _face(p, pi, inst, c) {
    const { rings, y, a0 = 0, a1 = Math.PI * 2, propOnly = false } = inst.face;
    const SEG = Math.max(8, Math.round((128 * (a1 - a0)) / (Math.PI * 2)));
    const pos = [], cols = [[], [], [], [], []], idx = [];
    const layer = hexRgb(p.color);
    for (const [r, km] of rings) {
      const fc = [null, ...this.faceColors(p, km)].map((h) => (h ? hexRgb(h) : layer));
      for (let k = 0; k <= SEG; k++) {
        const a = a0 + ((a1 - a0) * k) / SEG;
        pos.push(r * Math.cos(a) - c[0], y - c[1], r * Math.sin(a) - c[2]);
        cols.forEach((list, v) => list.push(...fc[v]));
      }
    }
    for (let j = 0; j < rings.length - 1; j++)
      for (let k = 0; k < SEG; k++) {
        const a = j * (SEG + 1) + k, b = a + SEG + 1;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    cols.forEach((v, k) => geo.setAttribute(`c${k}`, new THREE.Float32BufferAttribute(v, 3)));
    geo.setIndex(idx);
    const u = this.uniforms;
    const mat = new THREE.ShaderMaterial({
      vertexShader: FACE_VERT,
      fragmentShader: FACE_FRAG,
      uniforms: { uExplode: u.uExplode, uProp: u.uProp, uTask: u.uTask, uPull: u.uPull, uXf: u.uXf, uScatter: u.uScatter, uIsolate: u.uIsolate, uSel: u.uSel, uFlash: u.uFlash, uTint: u.uTint, uTintA: u.uTintA, uDir: { value: new THREE.Vector3(...inst.dir) }, uPart: { value: pi }, uPropOnly: { value: propOnly ? 1 : 0 }, uTime: u.uTime, uMotion: u.uMotion, uFlow: u.uFlow, uConvectT: u.uConvectT, uHeatParts: u.uHeatParts, uHeat: u.uHeat, uConvect: { value: this.motionOf(p) === 3 ? 1 : 0 } },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = -1; // faces first, so the dots in front blend over them
    return mesh;
  }

  _load(i) {
    const g = this._geometry(i);
    if (this.points) this.group.remove(this.points);
    if (this.faces) this.group.remove(...this.faces);
    this.faces = g.faces;
    for (const f of g.faces) f.material.depthWrite = !this.taskLook; // in the task look the dots under a face must show through
    if (g.faces.length) this.group.add(...g.faces);
    this.points = new THREE.Points(g.geo, this.material);
    this.points.frustumCulled = false;
    this.group.add(this.points);
    this.parts = g.meta;
    this.fit = g.fit;
    this.count = g.count;
    this.index = i;
    this.hover = -1;
    this.sel = -1;
    this.uniforms.uHi.value = -1;
    this.uniforms.uSel.value = -1;
    this.isolate();
    if (!this.keepView) {
      const v = this.models[i].view;
      this.rot.x = v.x;
      this.rot.y = v.y;
      this.rot.z = v.z;
      this.vel.x = this.vel.y = 0;
    }
    this.keepView = false;
    this.scatterTarget = 0;
    if (this.onModel) this.onModel(i, this.models[i], g);
  }

  setModel(i) {
    this.clearPartXf();
    const n = this.models.length;
    i = ((i % n) + n) % n;
    if (i === this.index && this.pending < 0) return;
    this.pending = i;
    this.scatterTarget = 1;
  }
  /** Rebuild model i with a new build argument (e.g. level), keeping view, zoom and explode. onModel fires when done. */
  reload(i, buildArg) {
    this.isolate();
    this.buildArg = buildArg;
    this.cache.clear();
    this.keepView = true;
    this.pending = i;
    this.scatterTarget = 1;
  }
  next(d = 1) {
    this.setModel((this.pending >= 0 ? this.pending : this.index) + d);
  }

  // ------------------------------------------------------------------ interaction API
  setHover(i) {
    this.hover = i;
    this.uniforms.uHi.value = i;
  }
  setSel(i) {
    if (i >= 0 && i !== this.sel) this.flashAt = this.now ?? 0;
    this.sel = i;
    this.uniforms.uSel.value = i;
  }
  isolate(i = -1) {
    if (i === this.isolatedPart) return;
    this.uniforms.uIsolate.value = i;
    this.uniforms.uPull.value.set(0, 0);
    this.pullTarget.set(0, 0);
  }
  get isolatedPart() {
    return this.uniforms.uIsolate.value;
  }
  get tiltMax() {
    return this.taskLook || this.turnTo ? Math.PI / 2 : 1.4; // the task look sees straight down
  }
  rotateBy(dyaw, dpitch, dt = 1 / 60) {
    this.turnTo = null;
    this.rot.y += dyaw;
    this.rot.x = clamp(this.rot.x + dpitch, -this.tiltMax, this.tiltMax);
    this.vel.y += (dyaw / Math.max(dt, 0.008) - this.vel.y) * 0.3;
    this.vel.x += (dpitch / Math.max(dt, 0.008) - this.vel.x) * 0.3;
    this.idle = 0;
  }
  rollBy(d) {
    this.rot.z = clamp(this.rot.z + d, -1.2, 1.2);
    this.idle = 0;
  }
  zoomBy(f) {
    this.scaleTarget = clamp(this.scaleTarget * f, 0.5, 2.6);
  }
  resetView() {
    const v = this.models[this.index].view;
    this.rot.x = v.x;
    this.rot.y = v.y;
    this.rot.z = v.z;
    this.vel.x = this.vel.y = 0;
    this.scaleTarget = 1;
    this.isolate();
    this.setSel(-1);
    this.clearPartXf();
  }
  /** Lesson tasks: parts grey, cut open at the equator and seen from straight above, so shape and motion are the clues.
   *  Off puts the colours, the whole Earth and the model's usual turn back. The turn glides, or snaps with reduced motion. */
  setTaskLook(on) {
    this.taskLook = on;
    this.uniforms.uTask.value = on ? 1 : 0;
    for (const f of this.faces) f.material.depthWrite = !on;
    this.turnTo = on ? { x: Math.PI / 2, y: 0, z: 0 } : { ...this.models[this.index].view };
    this.vel.x = this.vel.y = 0;
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { Object.assign(this.rot, this.turnTo); this.turnTo = null; }
  }
  /** The turn the model is heading to (a glide may still be on its way), for placing parts that must face the viewer. */
  get restQuaternion() {
    const r = this.turnTo ?? this.rot;
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(r.x, r.y, r.z, 'YXZ'));
  }
  /** Flashes part i towards colour rgb ([r, g, b], 0..1) by amount 0..1, over the task grey. */
  setTint(i, [r, g, b], amount) {
    this.uniforms.uTint.value.set(i, r, g, b);
    this.uniforms.uTintA.value = amount;
  }
  clearTint() {
    this.uniforms.uTint.value.x = -1;
    this.uniforms.uTintA.value = 0;
  }
  /** Move and scale part i in model space ({ x, y, z } offset, s scale about the origin); eased in update(). */
  setPartXf(i, { x = 0, y = 0, z = 0, s = 1 }) {
    this.xfTarget[i] = { x, y, z, s };
  }
  clearPartXf() {
    this.xfTarget.forEach((_, i) => this.setPartXf(i, {}));
  }
  /** Jumps part i (or every part) straight to its target transform, for reduced motion. */
  snapPartXf(i) {
    for (const k of i == null ? this.xf.keys() : [i]) this.xf[k] = { ...this.xfTarget[k] };
  }
  /** Jumps the explode, zoom and pull straight to their targets, for reduced motion. */
  snapView() {
    this.explode = this.explodeTarget;
    this.scale = this.scaleTarget;
    this.uniforms.uPull.value.copy(this.pullTarget);
  }
  get partXfActive() {
    return this.xfTarget.some((t) => t.x || t.y || t.z || t.s !== 1);
  }
  /** Screen-space movement remains stable while turning or zooming the isolated part. */
  dragPart(dx, dy) {
    if (this.isolatedPart < 0) return;
    this.pullTarget.x = clamp(this.pullTarget.x + 2 * dx / this.W, -0.4, 0.4);
    this.pullTarget.y = clamp(this.pullTarget.y - 2 * dy / this.H, -0.42, 0.42);
    this.idle = 0;
  }
  pullAside() {
    this.pullTarget.set(this.W > 600 ? 0.2 : 0, this.W > 600 ? 0 : 0.32);
  }

  /** Where the whole, closed Earth sits on screen: centre and radius in px. 1.6 is the model's display radius (models/earth.js). */
  earthOnScreen() {
    const unitsPerPx = (2 * Math.tan((FOV * Math.PI) / 360) * CAM_Z) / this.H;
    return { x: this.W / 2 + this.shift / unitsPerPx, y: this.H / 2, r: (1.6 * (this.fit || 1) * this.scale) / unitsPerPx };
  }

  // ------------------------------------------------------------------ projection
  _toScreen(local, out) {
    out.set(local[0], local[1], local[2]).applyMatrix4(this.group.matrixWorld).project(this.camera);
    const pull = this.uniforms.uPull.value;
    return { x: ((out.x + pull.x) * 0.5 + 0.5) * this.W, y: (-(out.y + pull.y) * 0.5 + 0.5) * this.H, z: out.z };
  }

  /** Nearest part to a screen point (px), or -1. With `prefer`, that part is kept until another is clearly closer. */
  pick(px, py, maxDist = 100, prefer = -1) {
    const e = this.shownExplode;
    const v = new THREE.Vector3();
    const dists = this.parts.map(() => Infinity);
    const isolated = this.isolatedPart;
    this.group.updateMatrixWorld(true);
    this.parts.forEach((p, i) => {
      if (isolated >= 0 && i !== isolated) return;
      if (this.xfTarget[i].s === 0 || this.xf[i].s < 1e-3) return; // shrunk away by a task
      const s = p.samples;
      for (let k = 0; k < s.length; k += 6) {
        const sp = this._toScreen(applyXf([s[k] + s[k + 3] * e, s[k + 1] + s[k + 4] * e, s[k + 2] + s[k + 5] * e], this.xf[i]), v);
        dists[i] = Math.min(dists[i], Math.hypot(sp.x - px, sp.y - py));
      }
    });
    return chooseSticky(dists, maxDist, prefer);
  }

  /** Screen position of each part's label anchor. */
  labelPoints() {
    const e = this.shownExplode;
    const v = new THREE.Vector3();
    this.group.updateMatrixWorld(true);
    const isolated = this.isolatedPart;
    const centre = this._toScreen([0, 0, 0], v).x;
    return this.parts.map((p, i) => {
      const { a, d } = p.anchors[0];
      let s = this._toScreen(applyXf([a[0] + d[0] * e, a[1] + d[1] * e, a[2] + d[2] * e], this.xf[i]), v);
      if (p.ring) {
        // seen edge-on, a fixed point on the ring can land near the middle of the Earth; use the ring's outermost edge instead
        const { o, r } = p.ring;
        for (let k = 0; k < 24; k++) {
          const t = (k / 24) * Math.PI * 2, q = this._toScreen(applyXf([o[0] + r * Math.cos(t), o[1], o[2] + r * Math.sin(t)], this.xf[i]), v);
          if (Math.abs(q.x - centre) > Math.abs(s.x - centre)) s = q;
        }
      }
      return { i, x: s.x, y: s.y, name: p.name, color: p.color };
    }).filter((p) => isolated < 0 || p.i === isolated);
  }
  /** Screen point at angle t on boundary i's ring, or null for a layer. Boundaries a few km apart need pins at different angles. */
  ringPoint(i, t) {
    const ring = this.parts[i]?.ring;
    if (!ring) return null;
    this.group.updateMatrixWorld(true);
    const { o, r } = ring;
    return this._toScreen(applyXf([o[0] + r * Math.cos(t), o[1], o[2] + r * Math.sin(t)], this.xf[i]), new THREE.Vector3());
  }
  centerScreen() {
    const v = new THREE.Vector3();
    this.group.updateMatrixWorld(true);
    return this._toScreen([0, 0, 0], v);
  }

  // ------------------------------------------------------------------ frame
  update(dt, t) {
    this.idle += dt;
    this.now = t;
    this.uniforms.uFlash.value = flashAt(t - (this.flashAt ?? -99), this.uniforms.uMotion.value < 0.5);
    // Slow device: after a 5 s warm-up, 3 s under ~35 fps drops sharpness to 1x, once.
    this.frameAvg += (dt - this.frameAvg) * 0.1;
    const slow = t > 5 && !document.hidden && this.frameAvg > 1 / 35;
    this.slowSince = slow ? this.slowSince ?? t : null; // wall time: dt is capped, so summing it undercounts
    if (this.maxPR > 1 && slow && t - this.slowSince > 3) { this.maxPR = 1; this.resize(); }
    this.explode = damp(this.explode, this.explodeTarget, 5, dt);
    this.scale = damp(this.scale, this.scaleTarget, 6, dt);

    // scatter transition between models
    this.uniforms.uScatter.value = damp(this.uniforms.uScatter.value, this.scatterTarget, this.scatterTarget ? 7 : 3.2, dt);
    if (this.pending >= 0 && this.uniforms.uScatter.value > 0.97) {
      const i = this.pending;
      this.pending = -1;
      this._load(i);
      this.scatterTarget = 0;
      this.uniforms.uScatter.value = 1;
    }

    if (!this.holdVel) {
      this.rot.y += this.vel.y * dt;
      this.rot.x = clamp(this.rot.x + this.vel.x * dt, -this.tiltMax, this.tiltMax);
      const k = Math.exp(-2.6 * dt);
      this.vel.x *= k;
      this.vel.y *= k;
      if (this.autoSpin && this.idle > 2.0 && Math.hypot(this.vel.x, this.vel.y) < 0.05) this.rot.y += 0.14 * this.play.spinRate * dt;
    }

    if (this.turnTo && !this.holdVel) {
      const k = 1 - Math.exp(-4 * dt), to = this.turnTo;
      for (const a of ['x', 'y', 'z']) this.rot[a] += (to[a] - this.rot[a]) * k;
      if (['x', 'y', 'z'].every((a) => Math.abs(to[a] - this.rot[a]) < 0.003)) { Object.assign(this.rot, to); this.turnTo = null; }
    }

    this.uniforms.uPull.value.lerp(this.pullTarget, 1 - Math.exp(-12 * dt));

    this.uniforms.uExplode.value = this.explode * this.intensity;
    this.xf.forEach((c, i) => {
      const x = (this.xf[i] = easeXf(c, this.xfTarget[i], dt));
      this.uniforms.uXf.value[i].set(x.x, x.y, x.z, x.s);
    });
    this.uniforms.uTime.value = t;
    const u = this.uniforms, play = this.play;
    u.uFlowT.value += dt * play.flowRate;
    u.uConvectT.value += dt * play.convectRate;
    u.uHeat.value = play.heat;
    u.uThickPart.value = play.thickPart;
    u.uThick.value = play.thick;
    u.uHeatParts.value.set(...[...play.heatParts, -1, -1, -1, -1].slice(0, 4));
    this.group.rotation.set(this.rot.x, this.rot.y, this.rot.z, 'YXZ');
    this.group.scale.setScalar(this.fit * this.scale);
    this.group.position.x = this.shift;
    this.group.updateMatrixWorld(true);
    this.renderer.render(this.scene, this.camera);
  }
}
