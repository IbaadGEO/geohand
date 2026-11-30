// Arrow walkthrough shown after the person picks mouse or hands: one numbered arrow at a time points at a real control and says what it does.
// target: a CSS selector, or 'earth' for the model itself. panel: the control lives in the side panel, which phones must open first.
// text: [mouse, hands] when the two differ.
import { clamp } from '../utils.js';
export const GUIDE_STEPS = [
  { target: '#levels', panel: true, title: 'Pick your level', text: 'Change how deep the explanations go. You can switch at any time.' },
  { target: '#tour-play', panel: true, title: 'Watch the tour', text: 'A short guided tour of the Earth. It plays by itself.' },
  { target: '#mode-lesson', panel: true, title: 'Take a lesson', text: 'Go through the layers one by one, at your own pace.' },
  { target: '#mission-play', panel: true, title: 'Earthquake waves', text: 'Follow the waves to find out how we know the outer core is liquid.' },
  { target: '#layer-picker', panel: true, title: 'Jump to a layer', text: 'Choose any layer or boundary to read about it.' },
  { target: 'details.controls > summary', panel: true, title: 'All the controls',
    text: ['Every mouse and keyboard shortcut is listed here.', 'Every hand shape and what it does. Keep your hand still until the ring fills.'] },
  { target: '#views', title: 'Change the colours', text: 'Colour the cut-away by what it is made of, how dense it is and more.' },
  { target: '#toolbar', title: 'View buttons',
    text: ['Show every label, reset the model, replay this guide or go full screen.', 'Turn the camera and hand lines on or off, show every label, reset or replay this guide.'] },
  { target: '#stuck', title: 'Stuck?', text: 'Go back a step, ask a question or replay this guide.' },
  { target: 'earth', title: 'Want to try it yourself?',
    text: ['Drag the Earth to turn it. Press Try it and we will start together.', 'Open your hand and move it to turn the Earth. Press Try it and we will start together.'] },
];

/** One-off tip, shown the first time a part's card opens. */
export const CARD_TIP = { target: '#pc-ask input', title: 'Ask your own question', text: 'Type what you want to know and the closest answers we have show up here.', button: 'Got it' };

const GAP = 52; // space between the control and the bubble, where the arrow runs
const EDGE = 8; // closest the bubble comes to the screen edge

/** Where the bubble goes: beside the target if there is room (right, left, below, above), else in the larger free band. Rects are {left, top, width, height}. */
export function placeBubble(t, b, vw, vh) {
  const clampX = (x) => clamp(x, EDGE, vw - b.width - EDGE);
  const clampY = (y) => clamp(y, EDGE, vh - b.height - EDGE);
  const cx = t.left + t.width / 2, cy = t.top + t.height / 2;
  const sides = [
    ['right', t.left + t.width + GAP, clampY(cy - b.height / 2), t.left + t.width + GAP + b.width <= vw - EDGE],
    ['left', t.left - GAP - b.width, clampY(cy - b.height / 2), t.left - GAP - b.width >= EDGE],
    ['below', clampX(cx - b.width / 2), t.top + t.height + GAP, t.top + t.height + GAP + b.height <= vh - EDGE],
    ['above', clampX(cx - b.width / 2), t.top - GAP - b.height, t.top - GAP - b.height >= EDGE],
  ];
  const fit = sides.find((s) => s[3]);
  if (fit) return { side: fit[0], x: fit[1], y: fit[2] };
  // no side fits (a tall target on a phone): use whichever band above or below is bigger and let the bubble cover the far end of the target
  const up = t.top > vh - t.top - t.height;
  return { side: up ? 'above' : 'below', x: clampX(cx - b.width / 2), y: up ? EDGE : vh - b.height - EDGE };
}

/** A gently curved arrow from the bubble's facing edge to the control's edge, as an SVG path. */
export function arrowPath(side, b, t) {
  const cx = t.left + t.width / 2, cy = t.top + t.height / 2;
  const along = (v, lo, hi) => clamp(v, lo + 18, hi - 18);
  let s, e;
  if (side === 'right') [s, e] = [[b.left, along(cy, b.top, b.top + b.height)], [t.left + t.width + 6, cy]];
  else if (side === 'left') [s, e] = [[b.left + b.width, along(cy, b.top, b.top + b.height)], [t.left - 6, cy]];
  else if (side === 'below') [s, e] = [[along(cx, b.left, b.left + b.width), b.top], [cx, t.top + t.height + 6]];
  else [s, e] = [[along(cx, b.left, b.left + b.width), b.top + b.height], [cx, t.top - 6]];
  const [mx, my] = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2];
  const len = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1;
  const bend = Math.min(28, len * 0.25); // bow to one side, like an arrow drawn by hand
  const qx = mx - ((e[1] - s[1]) / len) * bend, qy = my + ((e[0] - s[0]) / len) * bend;
  const r = (n) => Math.round(n);
  return `M${r(s[0])} ${r(s[1])} Q${r(qx)} ${r(qy)} ${r(e[0])} ${r(e[1])}`;
}

const SEEN_KEY = 'geohand.guideSeen';
const TIP = 'geohand.tip.'; // + tip name, once seen
const NS = 'http://www.w3.org/2000/svg';

/**
 * hands(): true when hand tracking is on. phone(): true when the panel is a bottom sheet. openPanel(open) opens or closes it.
 * earthRect(): where the model is on screen. done(): called when the guide ends, finished or skipped.
 */
export function mountGuide({ hands, phone, openPanel, earthRect, done }) {
  const box = document.createElement('section');
  box.id = 'guide';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Guide to the controls');
  box.hidden = true;
  box.innerHTML = `<div class="guide-head"><i class="guide-no" aria-hidden="true"></i><b></b><span class="guide-count"></span></div>
    <p></p><div class="guide-btns"><button type="button" class="guide-back">Back</button><button type="button" class="guide-next primary">Next</button><button type="button" class="guide-skip">Skip</button></div>`;
  const svg = document.createElementNS(NS, 'svg');
  svg.id = 'guide-arrow';
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<defs><marker id="guide-tip" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs><path class="guide-line" marker-end="url(#guide-tip)"/>`;
  const ring = document.createElement('div');
  ring.id = 'guide-ring';
  ring.setAttribute('aria-hidden', 'true');
  document.body.append(svg, ring, box);
  // svg has no .hidden property, so the attribute is set directly
  const visible = (on) => {
    box.hidden = ring.hidden = !on;
    svg.toggleAttribute('hidden', !on);
  };
  visible(false);
  const q = (s) => box.querySelector(s);

  let at = -1, dir = 1, raf = 0, focused = -1, steps = GUIDE_STEPS, lit = null, seenKey = SEEN_KEY, onEnd = done;
  // the control being explained flashes, so it stands out even before the arrow is read
  const flash = (el) => {
    lit?.classList.remove('guide-flash');
    lit = el || null;
    lit?.classList.add('guide-flash');
  };
  const rectOf = (step) => {
    if (step.target === 'earth') return earthRect();
    const el = document.querySelector(step.target);
    const r = el?.getBoundingClientRect();
    return r && r.width && r.height ? r : null;
  };

  function show(k) {
    if (k < 0) [k, dir] = [0, 1];
    if (k >= steps.length) return end();
    at = k;
    const step = steps[k];
    if (phone()) openPanel(!!step.panel);
    const el = step.target !== 'earth' && document.querySelector(step.target);
    if (el) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (!rectOf(step)) return show(k + dir); // not on screen in this mode, so skip it
    const text = Array.isArray(step.text) ? step.text[hands() ? 1 : 0] : step.text;
    ring.classList.toggle('round', step.target === 'earth');
    flash(el);
    q('.guide-no').textContent = k + 1;
    q('b').textContent = step.title;
    q('p').textContent = text;
    q('.guide-count').textContent = `${k + 1} of ${steps.length}`;
    q('.guide-back').disabled = k === 0;
    // a single tip needs no number, count, Back or Skip
    for (const s of ['.guide-no', '.guide-count', '.guide-back', '.guide-skip']) q(s).hidden = steps.length === 1;
    q('.guide-next').textContent = step.button || (k === steps.length - 1 ? 'Try it' : 'Next');
    visible(true);
    layout();
    if (focused !== k) q('.guide-next').focus({ preventScroll: true });
    focused = k;
  }

  // re-measured every frame while open, so the arrow follows resizing, rotation and the panel scrolling
  function layout() {
    raf = requestAnimationFrame(layout);
    const t = rectOf(steps[at]);
    if (!t) return seenKey === SEEN_KEY ? undefined : end(); // a tip's control went away (the card closed): drop the tip
    // a resize or rotation can scroll the control out of the panel's view: bring it back
    const el = steps[at].target === 'earth' ? null : document.querySelector(steps[at].target);
    const view = el?.closest('#panel')?.getBoundingClientRect() || { top: 0, bottom: innerHeight };
    if (el && (t.top < view.top || t.bottom > view.bottom)) el.scrollIntoView({ block: 'nearest' });
    const vw = innerWidth, vh = innerHeight;
    const b = { width: box.offsetWidth, height: box.offsetHeight };
    const p = placeBubble(t, b, vw, vh);
    box.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
    ring.style.transform = `translate(${Math.round(t.left - 4)}px, ${Math.round(t.top - 4)}px)`;
    ring.style.width = `${Math.round(t.width + 8)}px`;
    ring.style.height = `${Math.round(t.height + 8)}px`;
    svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
    svg.querySelector('.guide-line').setAttribute('d', arrowPath(p.side, { left: p.x, top: p.y, ...b }, t));
  }

  function end() {
    cancelAnimationFrame(raf);
    const was = at;
    at = -1;
    focused = -1;
    visible(false);
    flash(null);
    if (phone()) openPanel(false);
    try { localStorage.setItem(seenKey, '1'); } catch { /* not remembered */ }
    if (was >= 0) onEnd();
  }

  const move = (d) => {
    dir = d;
    cancelAnimationFrame(raf);
    show(at + d);
  };
  q('.guide-back').onclick = () => move(-1);
  q('.guide-next').onclick = () => move(1);
  q('.guide-skip').onclick = end;
  // capture first, so the app's own arrow-key and Escape shortcuts do not also act
  addEventListener('keydown', (e) => {
    if (at < 0) return;
    if (e.key === 'Escape') end();
    else if (e.key === 'ArrowRight') move(1);
    else if (e.key === 'ArrowLeft') at > 0 && move(-1);
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);

  return {
    get active() {
      return at >= 0;
    },
    /** Starts from the first step, unless it was finished or skipped before and force is not set. */
    start(force) {
      let seen = false;
      try { seen = localStorage.getItem(SEEN_KEY) === '1'; } catch { /* storage blocked: show it */ }
      if (seen && !force) return done();
      try { if (force) for (const k of Object.keys(localStorage)) if (k.startsWith(TIP)) localStorage.removeItem(k); } catch { /* storage blocked */ } // replaying shows the tips again too
      [seenKey, onEnd] = [SEEN_KEY, done];
      // only the controls this level and input show, so the count has no gaps (each measured with the panel as its step will have it)
      steps = GUIDE_STEPS.filter((st) => {
        if (phone()) openPanel(!!st.panel);
        return st.target === 'earth' || !!rectOf(st);
      });
      dir = 1;
      show(0);
    },
    /** Shows one step on its own, once ever (until the guide is replayed). Nothing runs after it. */
    tip(step, name) {
      if (at >= 0) return;
      try { if (localStorage.getItem(TIP + name)) return; } catch { return; }
      [steps, seenKey, onEnd, dir] = [[step], TIP + name, () => {}, 1];
      show(0);
    },
    end,
  };
}
