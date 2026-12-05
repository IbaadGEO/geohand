import { premAt } from './content/earth/prem.js';
import { GEOMETRY } from './models/earth.js';

const SINK_RATIO = 1.1;
const PLATE = new Set(['asthenosphere', 'lithosphere', 'lithospheric-mantle']);

/** PREM density in g/cm³ at a layer's mid-depth. */
export function layerDensity(id) {
  const [top, bottom] = GEOMETRY[id];
  return premAt((top + bottom) / 2).density;
}

/** Layer ids of a level, centre outwards. */
export function buildOrder(level, parts) {
  return parts.filter((p) => p.kind === 'layer').map((p) => p.id)
    .sort((a, b) => GEOMETRY[b][1] - GEOMETRY[a][1]);
}

/** 'heavier than', 'nearly 2 times heavier than' (1.69) or 'about 4 times heavier than' (4.49): never rounds a ratio up into "about". */
export function howHeavy(ratio) {
  const n = Math.round(ratio);
  return n < 2 ? 'heavier than' : `${ratio < n ? 'nearly' : 'about'} ${n} times heavier than`;
}

/** What really happens when `placedId` ends up in `slotId`. Denser sinks below lighter at a 10% gap or more. */
export function settleOutcome(slotId, placedId, titleOf = (id) => id.replace(/-/g, ' ')) {
  const a = layerDensity(slotId), b = layerDensity(placedId);
  const ratio = Math.max(a, b) / Math.min(a, b);
  const sinks = ratio >= SINK_RATIO;
  if (sinks) {
    const [heavy, light] = a > b ? [slotId, placedId] : [placedId, slotId];
    const line = `The ${titleOf(heavy).toLowerCase()} is ${howHeavy(ratio)} the ${titleOf(light).toLowerCase()}, so it sinks below it.`;
    return { sinks, ratio, line };
  }
  const line = PLATE.has(slotId) && PLATE.has(placedId) && slotId !== placedId
    ? 'They weigh about the same, so neither sinks. The layer below is softer, and earthquake waves slow down in it.'
    : 'They weigh about the same, so neither sinks. Look at what each one is made of.';
  return { sinks, ratio, line };
}
