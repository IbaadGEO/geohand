// Level choice: remembered per viewer when the browser allows it, and mapping a selected part across levels.
import { LEVEL_IDS } from './content/levels.js';
import { EARTH } from './content/earth/index.js';

const KEY = 'geohand.level';
const browserStorage = () => {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined; // storage blocked
  }
};

export function loadLevel(storage = browserStorage()) {
  try {
    const v = storage?.getItem(KEY);
    return LEVEL_IDS.includes(v) ? v : null;
  } catch {
    return null;
  }
}

export function saveLevel(id, storage = browserStorage()) {
  try {
    storage?.setItem(KEY, id);
  } catch {
    // blocked storage: the level still applies for this visit
  }
}

/** Same id at the new level, else the nearest ancestor there, else its first child there, else null. */
export function mapPart(fromId, fromLevel, toLevel, content = EARTH) {
  if (!fromId) return null;
  const to = content[toLevel].parts;
  const has = (id) => to.some((p) => p.id === id);
  if (has(fromId)) return fromId;
  const parentOf = (id) => {
    for (const lv of Object.values(content)) {
      const p = lv.parts.find((q) => q.id === id && q.parent);
      if (p) return p.parent;
    }
    return null;
  };
  for (let id = parentOf(fromId); id; id = parentOf(id)) if (has(id)) return id;
  return to.find((p) => p.parent === fromId)?.id ?? null;
}

export const PLAIN = ['starter', 'alevel']; // Beginner and Normal: no citations, science words explained beside the text

/** What a learner sees change when moving between levels, as short sentences. views: VIEWS (propertyView.js). */
export function levelChanges(from, to, views, content = EARTH) {
  const up = LEVEL_IDS.indexOf(to) > LEVEL_IDS.indexOf(from);
  const parts = (lv) => content[lv].parts;
  const missing = (a, b) => parts(a).filter((p) => !parts(b).some((q) => q.id === p.id)).map((p) => p.title); // by id: a renamed part is not new
  const shown = (lv) => views.filter((v) => !v.levels || v.levels.includes(lv)).map((v) => v.label);
  const list = (xs, max = 4) => (xs.length > max + 1 ? `${xs.slice(0, max).join(', ')} and ${xs.length - max} more` : xs.join(', ').replace(/, ([^,]*)$/, ' and $1'));
  const newParts = up ? missing(to, from) : [];
  const splitParts = up ? missing(from, to) : []; // going down, the part count already says it is simpler
  const newViews = shown(to).filter((v) => !shown(from).includes(v));
  const goneViews = shown(from).filter((v) => !shown(to).includes(v));
  return [
    `${parts(to).length} parts instead of ${parts(from).length}.`,
    newParts.length && `New parts include ${list(newParts)}.`,
    splitParts.length && `${list(splitParts)} ${splitParts.length > 1 ? 'are' : 'is'} split into more detailed parts.`,
    newViews.length && `New ways to colour the model include ${list(newViews)}.`,
    goneViews.length && `${list(goneViews)} ${goneViews.length > 1 ? 'are' : 'is'} not shown at this level.`,
    PLAIN.includes(from) && !PLAIN.includes(to) && 'Facts now show their sources and page numbers.',
    !PLAIN.includes(from) && PLAIN.includes(to) && 'Sources are hidden, and science words are explained beside the text.',
    up ? 'Explanations go deeper.' : 'Explanations are simpler.',
  ].filter(Boolean);
}
