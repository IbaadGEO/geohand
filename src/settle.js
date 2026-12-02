import { premAt } from './content/earth/prem.js';
import { GEOMETRY } from './models/earth.js';

const SINK_RATIO = 1.1;
const PLATE = new Set(['asthenosphere', 'lithosphere']);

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

/** What really happens when `placedId` ends up in `slotId`. Denser sinks below lighter at a 10% gap or more. */
export function settleOutcome(slotId, placedId, titleOf = (id) => id.replace(/-/g, ' ')) {
  const a = layerDensity(slotId), b = layerDensity(placedId);
  const ratio = Math.max(a, b) / Math.min(a, b);
  const sinks = ratio >= SINK_RATIO;
  if (sinks) {
    const [heavy, light] = a > b ? [slotId, placedId] : [placedId, slotId];
    const times = Math.round(ratio);
    const how = times >= 2 ? `about ${times} times heavier than` : 'heavier than';
    const line = `The ${titleOf(heavy).toLowerCase()} is ${how} the ${titleOf(light).toLowerCase()}, so it sinks below it.`;
    return { sinks, ratio, line };
  }
  const line = PLATE.has(slotId) && PLATE.has(placedId) && slotId !== placedId
    ? 'They weigh about the same. The plate stays on top because it is cold and rigid, and the layer below is hot and soft.'
    : 'They weigh about the same, so neither sinks. Look at what each one is made of.';
  return { sinks, ratio, line };
}
