// 'evidence': the model switches to a data view (density or S-wave speed) and the learner picks the boundary where the
// value jumps, one ask at a time. Boundaries are buttons (keyboard, hand dwell) and can also be picked on the model.
import { richEl } from '../richText.js';
import { Attempts } from './attempts.js';
import { stage, onAbort, titleOf } from './apart.js';

export async function run(host, task, ctx) {
  const { scene } = ctx;
  const restore = stage(scene, ctx.reduced, ctx.signal);
  const index = (id) => scene.parts.findIndex((p) => p.id === id);
  const name = (id) => titleOf(ctx.parts?.find((p) => p.id === id) ?? scene.parts[index(id)]);
  const choices = task.choices.filter((id) => index(id) >= 0);
  try {
    return await new Promise((resolve) => {
      const att = new Attempts(task.items);
      const unlisten = onAbort(ctx.signal, host, resolve);
      let k = 0, open = false;
      const q = richEl('p', 'learn-q');
      const opts = richEl('div', 'tour-check');
      const fb = richEl('p', 'learn-feedback');
      fb.setAttribute('aria-live', 'polite');
      fb.tabIndex = -1;
      host.replaceChildren(q, opts, fb);

      const ask = () => {
        const a = task.asks[task.items[k]];
        ctx.dataView?.(a.view);
        scene.setSel(-1);
        q.textContent = a.q;
        fb.replaceChildren();
        opts.replaceChildren(...choices.map((id) => {
          const b = richEl('button', '', name(id));
          b.type = 'button';
          b.dataset.id = id;
          b.onclick = () => pick(id);
          return b;
        }));
        open = true;
        opts.querySelector('button').focus();
      };

      const settle = (a, last) => {
        open = false;
        [...opts.children].forEach((b) => { b.disabled = true; b.classList.toggle('right', b.dataset.id === a.answer); });
        scene.setSel(index(a.answer));
        const next = richEl('button', 'learn-next', 'Next');
        next.type = 'button';
        next.onclick = () => {
          if (++k < task.items.length) return ask();
          unlisten();
          resolve({ right: att.missed.length === 0, missed: att.missed });
        };
        fb.append(' ', richEl('span', '', a.explain), ...(last ? [' ', richEl('span', '', task.explain ?? '')] : []), next);
        next.focus();
      };

      const pick = (id) => {
        if (!open || ctx.signal?.aborted) return;
        const item = task.items[k], a = task.asks[item], right = id === a.answer;
        const r = att.try(item, right);
        opts.querySelector(`[data-id="${id}"]`)?.classList.add(right ? 'right' : 'wrong');
        const last = k === task.items.length - 1;
        if (r === 'right') {
          fb.replaceChildren(richEl('b', 'ok', att.missed.includes(item) ? 'Right this time.' : 'Correct.'));
          return settle(a, last);
        }
        if (r === 'hint') {
          fb.replaceChildren(richEl('b', 'no', 'Not quite. '), richEl('span', '', a.hint ?? ''));
          return fb.focus();
        }
        fb.replaceChildren(richEl('b', 'no', 'Not quite. '), richEl('span', '', `The answer is the ${name(a.answer)}.`));
        settle(a, last);
      };

      ctx.onPick?.((i) => { const id = scene.parts[i]?.id; if (choices.includes(id)) pick(id); });
      ask();
    });
  } finally {
    if (!ctx.signal?.aborted) ctx.dataView?.(null); // after an abort the mode that ended the task owns the view
    restore();
    ctx.offPick?.();
  }
}
