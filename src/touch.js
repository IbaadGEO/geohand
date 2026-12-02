// Phones and tablets get touch wording in place of the mouse wording.
export const isTouch = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/** Mouse wording rewritten for touch: tap, not click; no space bar, scrolling or mouse. */
export function forTouch(s) {
  return s
    .replace(/\bClick\b/g, 'Tap').replace(/\bclick\b/g, 'tap')
    .replace(/,? or the space bar/g, '')
    .replace(/ ?Scroll to zoom\./g, '').replace(/ ?Press R to reset\./g, '')
    .replace(/\b(the|a) mouse\b/g, 'touch').replace(/\bMouse\b/g, 'Touch').replace(/\bmouse\b/g, 'touch');
}

/** forTouch on a mouse string, only on a touch screen. */
export const byTouch = (s) => (isTouch() ? forTouch(s) : s);

/** Rewrites the static text under each root once, on a touch screen. */
export function touchify(...roots) {
  if (!isTouch()) return;
  for (const root of roots) {
    if (!root) continue;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) n.nodeValue = forTouch(n.nodeValue);
  }
}
