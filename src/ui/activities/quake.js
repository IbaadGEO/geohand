// 'quake': Earthquake waves as a lesson task. Predict (never counts), find the core–mantle boundary, see the waves, explain.
// Every run, a review included, goes through all four steps. Only the explain question counts, as item 'explain'.
// The task look is off meanwhile: the whole coloured Earth opens, and the earthquake view needs the usual turn.
import { richEl, renderRich } from '../richText.js';
import { shuffled } from '../orderActivity.js';
import { byTouch } from '../../touch.js';
import { Attempts } from './attempts.js';
import { stage, isWide } from './apart.js';
import { MISSION, predictionNote } from '../../content/earth/mission.js';

const MS = MISSION.steps;

export function run(host, task, ctx = {}) {
  const { scene, reduced, signal } = ctx;
  const att = new Attempts(['explain']);
  const idx = (id) => scene.parts.findIndex((p) => p.id === id);
  const q = richEl('p', 'learn-q'), opts = richEl('div', 'tour-check'), fb = richEl('p', 'learn-feedback');
  fb.setAttribute('aria-live', 'polite');
  fb.tabIndex = -1;
  host.replaceChildren(q, opts, fb);
  const say = (t) => renderRich(q, t);
  const button = (label, cls, fn) => {
    const b = richEl('button', cls, label);
    b.type = 'button';
    b.onclick = fn;
    return b;
  };
  // phones: the open Earth, smaller, sits above the bottom sheet; isolate and the views reset the pull, so it is set again after them
  const lift = (zoom = 0.4) => { // the open Earth needs 0.4 to fit, the closed one 0.5
    if (!isWide()) { scene.scaleTarget = zoom; scene.pullTarget.set(0, 0.62); }
    if (reduced) scene.snapView();
  };
  let predicted = null;
  let restore = () => {};
  let viewOn = false;

  return new Promise((resolve) => {
    const finish = () => {
      signal?.removeEventListener('abort', abort);
      resolve({ right: att.missed.length === 0, missed: att.missed });
    };
    const abort = () => {
      host.querySelectorAll('button').forEach((x) => (x.disabled = true)); // a late click must do nothing
      resolve({ right: false, missed: [] });
    };
    if (signal?.aborted) return abort();
    signal?.addEventListener('abort', abort, { once: true });

    scene.setTaskLook(false);
    restore = stage(scene, reduced, signal);
    say(MS.predict.text);
    opts.replaceChildren(...MS.predict.options.map(([id, label]) => button(label, '', () => { predicted = id; find(); })));

    function find() {
      scene.explodeTarget = 1; // Pull apart is blocked in tasks, so the task opens the Earth
      lift();
      say(ctx.hands?.() ? MS.find.hands : byTouch(MS.find.mouse));
      opts.replaceChildren();
      const target = idx(MISSION.target);
      const found = (shown) => {
        ctx.offPick?.();
        const below = idx(MISSION.below);
        scene.setSel(below); // the boundary found, the outer core under it comes forward and the rest dims
        scene.isolate(below);
        if (isWide()) scene.pullAside();
        lift();
        say(shown ? MS.find.shown : MS.find.found);
        const next = button('See the evidence', 'learn-next', evidence);
        fb.replaceChildren(next);
        next.focus();
      };
      ctx.onPick?.((j) => {
        if (j === target) return found(false);
        if (j >= 0) fb.replaceChildren(richEl('span', '', `That is the ${scene.parts[j].name.toLowerCase()}. Try again.`), show);
      });
      const show = button('Show me', '', () => found(true));
      fb.replaceChildren(show);
    }

    function evidence() {
      scene.isolate();
      scene.setSel(-1);
      ctx.quakeView?.(true);
      lift(0.5);
      viewOn = true;
      say(MS.evidence.text);
      const next = button('I have seen it', 'learn-next', explain);
      fb.replaceChildren(next);
      next.focus();
    }

    function explain() {
      const ex = MS.explain;
      say(ex.q);
      fb.replaceChildren();
      const settle = () => {
        [...opts.children].forEach((x) => (x.disabled = true));
        const next = button('Next', 'learn-next', finish);
        fb.append(' ', richEl('span', '', `${ex.explain} ${predictionNote(predicted, Object.fromEntries(MS.predict.options))}`), next);
        next.focus();
      };
      const draw = () => opts.replaceChildren(...shuffled(ex.options.map((_, k) => k)).map((k) => {
        const b = button(ex.options[k], '', () => pick(k, b));
        b.dataset.k = k;
        return b;
      }));
      const pick = (k, b) => {
        const r = att.try('explain', k === ex.answer);
        b.classList.add(k === ex.answer ? 'right' : 'wrong');
        if (r === 'right') {
          fb.replaceChildren(richEl('b', 'ok', att.missed.length ? 'Right this time.' : 'Correct.'));
          return settle();
        }
        if (r === 'hint') {
          fb.replaceChildren(richEl('b', 'no', 'Not quite. '), richEl('span', '', 'Think about what stops S waves.'));
          draw(); // reshuffle for the second try
          return fb.focus();
        }
        [...opts.children].forEach((x) => x.classList.toggle('right', Number(x.dataset.k) === ex.answer));
        fb.replaceChildren(richEl('b', 'no', 'Not quite.')); // the explanation that follows opens with the answer
        settle();
      };
      draw();
    }
  }).finally(() => {
    ctx.offPick?.();
    if (signal?.aborted) return restore(); // the mode that ended the task owns the view from here
    if (viewOn) ctx.quakeView?.(false);
    scene.isolate();
    restore(); // explode, zoom and pull back as before the task, selection cleared
    scene.setTaskLook(true);
  });
}
