// 'build': the layers float apart and the learner rebuilds the Earth from the centre out, one slot at a time.
// Keyboard: "Place the X" buttons. Mouse and hands: pick a part, then the centre (ctx.onPick gets SLOT for the centre).
// A wrong part is shown in the slot; "Let it settle" plays what would really happen, then it goes back to the ring.
import { richEl } from '../richText.js';
import { Attempts } from './attempts.js';
import { stage, spread, put, onAbort, wait, titleOf, outer } from './apart.js';
import { shake, pulse, stopFx } from './fx.js';
import { buildOrder, settleOutcome } from '../../settle.js';

/** The pick id for the centre slot: the wiring sends fn(SLOT) when the centre target is clicked or held. */
export const SLOT = -2;
const SETTLE_MS = 1200;

export async function run(host, task, ctx) {
  const { scene, reduced } = ctx;
  const restore = stage(scene, ctx.reduced, ctx.signal);
  const canvas = scene.renderer.domElement;
  const index = (id) => scene.parts.findIndex((p) => p.id === id);
  const info = (id) => ctx.parts?.find((p) => p.id === id) ?? scene.parts[index(id)];
  const name = (id) => titleOf(info(id)).toLowerCase();
  const order = buildOrder(ctx.level, scene.parts).filter((id) => !task.layers || task.layers.includes(id)); // layers: leaves out side-by-side sectors
  const slots = (task.items ?? order).filter((id) => index(id) >= 0);
  // a review fills one slot: the layers inside it start built, the rest wait on the ring
  const built = order.filter((id, k) => k < order.indexOf(slots[0]) && !slots.includes(id));
  const loose = order.filter((id) => !built.includes(id));
  const outline = document.body.appendChild(richEl('div', 'build-slot')); // drawn only: main.js tests the circle, keyboard users place from the panel
  outline.setAttribute('aria-hidden', 'true');
  let raf = 0;
  try {
    return await new Promise((resolve) => {
      const att = new Attempts(slots);
      const ring = spread(scene, loose.map(index), reduced);
      built.forEach((id) => put(scene, index(id), {}, reduced));
      let k = 0, sel = -1, busy = false;

      const list = richEl('div', 'build-parts');
      const fb = richEl('p', 'learn-feedback');
      fb.setAttribute('aria-live', 'polite');
      fb.tabIndex = -1;
      host.replaceChildren(richEl('p', 'learn-q', task.q ?? 'Build the Earth from the centre out'), list, fb);
      const unlisten = onAbort(ctx.signal, host, resolve);
      const say = (...nodes) => fb.replaceChildren(...nodes);

      raf = requestAnimationFrame(function tick() {
        const c = scene.centerScreen(), r = k < slots.length ? (scene.earthOnScreen().r * outer(slots[k])) / outer('crust') : 0;
        Object.assign(outline.style, { left: `${c.x - r}px`, top: `${c.y - r}px`, width: `${2 * r}px`, height: `${2 * r}px` });
        raf = requestAnimationFrame(tick);
      });

      const draw = () => {
        list.replaceChildren();
        for (const id of loose) {
          const b = list.appendChild(richEl('button', '', `Place the ${name(id)}`));
          b.type = 'button';
          b.disabled = busy;
          b.onclick = () => place(index(id));
        }
      };

      const pick = (i) => {
        if (ctx.signal?.aborted || busy || k >= slots.length) return;
        if (i === SLOT) return sel < 0 ? say('Pick a part first.') : place(sel);
        if (!loose.includes(scene.parts[i]?.id)) return;
        sel = i;
        scene.setSel(i);
        say('Now pick the centre.');
      };

      const fill = (id) => {
        loose.splice(loose.indexOf(id), 1);
        put(scene, index(id), {}, reduced);
        k++;
      };

      const next = () => {
        sel = -1;
        scene.setSel(-1);
        draw();
        if (k < slots.length) return void (list.querySelector('button') ?? fb).focus();
        outline.hidden = true;
        const btn = richEl('button', 'learn-next', 'Next');
        btn.type = 'button';
        btn.onclick = () => { unlisten(); resolve({ right: att.missed.length === 0, missed: att.missed }); };
        fb.append(' ', richEl('span', '', task.explain ?? ''), btn);
        btn.focus();
      };

      // the wrong part grows or shrinks to its true size: the denser one sinks, the lighter one rises
      const settle = async (i) => {
        if (reduced) { // a short fade between the wrong and the settled Earth instead of movement
          canvas.style.transition = 'opacity 0.2s';
          canvas.style.opacity = '0';
          await wait(200);
          put(scene, i, {}, true);
          canvas.style.opacity = '';
          return wait(200);
        }
        const s0 = scene.xfTarget[i].s, t0 = performance.now();
        for (let t = 0; t < 1 && !ctx.signal?.aborted; t = (performance.now() - t0) / SETTLE_MS) {
          put(scene, i, { s: s0 + (1 - s0) * (1 - (1 - t) ** 3) }, true);
          await new Promise(requestAnimationFrame);
        }
        put(scene, i, {}, true);
      };

      const place = async (i) => {
        if (busy) return;
        const slot = slots[k], id = scene.parts[i].id;
        busy = true;
        draw();
        sel = -1;
        scene.setSel(-1); // the pick's own highlight would hide the flash
        if (id === slot) {
          att.try(slot, true);
          say(richEl('b', 'ok', 'Right. '), richEl('span', '', `The ${name(id)} goes here.`));
          await pulse(scene, i, ring.get(i), reduced); // on the ring, then it glides into its slot
          if (ctx.signal?.aborted) return;
          fill(id);
          busy = false;
          return next();
        }
        const r = att.try(slot, false);
        say(richEl('b', 'no', 'Not quite.'));
        await shake(scene, i, ring.get(i), reduced);
        if (ctx.signal?.aborted) return;
        put(scene, i, { s: outer(slot) / outer(id) }, reduced); // the wrong Earth, for a moment
        const go = richEl('button', 'learn-next', 'Let it settle');
        go.type = 'button';
        say(richEl('b', 'no', 'Not quite. '), richEl('span', '', 'See what happens.'), go);
        go.focus();
        go.onclick = async () => {
          go.disabled = true;
          const out = settleOutcome(slot, id, name);
          if (out.sinks) await settle(i);
          if (ctx.signal?.aborted) return;
          say(richEl('b', 'no', 'Not quite. '), richEl('span', '', out.line));
          await wait(reduced ? 0 : 800);
          if (ctx.signal?.aborted) return;
          put(scene, i, ring.get(i), reduced);
          if (r === 'reveal') {
            fill(slot);
            fb.append(' ', richEl('span', '', `The ${name(slot)} goes here.`));
          } else fb.append(' ', richEl('span', '', 'Try again.'));
          busy = false;
          next();
        };
      };

      ctx.onPick?.(pick);
      draw();
    });
  } finally {
    stopFx(scene); // before restore, which then puts every part back
    cancelAnimationFrame(raf);
    outline.remove();
    canvas.style.transition = canvas.style.opacity = '';
    restore();
    ctx.offPick?.();
  }
}
