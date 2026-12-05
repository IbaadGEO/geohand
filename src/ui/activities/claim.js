// 'claim': pair each observation with the claim it supports. Pick an observation, then a claim; all buttons, so the
// keyboard, a hand dwell and a phone all work. A right pair lights its part on the model. A review asks one observation
// but keeps every claim as a choice.
import { richEl } from '../richText.js';
import { shuffled } from '../orderActivity.js';
import { Attempts } from './attempts.js';
import { onAbort } from './apart.js';

export function run(host, task, ctx = {}) {
  const { scene } = ctx;
  return new Promise((resolve) => {
    const att = new Attempts(task.items);
    const unlisten = onAbort(ctx.signal, host, resolve);
    const obs = richEl('div', 'tour-check claim-list');
    obs.setAttribute('role', 'group');
    obs.setAttribute('aria-label', 'Observations');
    const claims = richEl('div', 'tour-check claim-list');
    claims.setAttribute('role', 'group');
    claims.setAttribute('aria-label', 'Claims');
    const fb = richEl('p', 'learn-feedback');
    fb.setAttribute('aria-live', 'polite');
    fb.tabIndex = -1;
    host.replaceChildren(
      richEl('p', 'learn-q', task.q ?? 'Pick an observation, then the claim it supports'),
      richEl('b', 'claim-head', 'Observation'), obs, richEl('b', 'claim-head', 'Claim'), claims, fb,
    );
    let sel = null;
    const done = new Set();

    const obsBtn = new Map(task.items.map((id) => {
      const b = obs.appendChild(richEl('button', '', task.pairs[id].observation));
      b.type = 'button';
      b.onclick = () => choose(id);
      return [id, b];
    }));
    const claimBtn = new Map(shuffled(Object.keys(task.pairs)).map((id) => {
      const b = claims.appendChild(richEl('button', '', task.pairs[id].claim));
      b.type = 'button';
      b.onclick = () => answer(id);
      return [id, b];
    }));
    const free = () => task.items.filter((id) => !done.has(id));

    const choose = (id) => {
      sel = id;
      obsBtn.forEach((b, k) => b.setAttribute('aria-pressed', String(k === id)));
      claims.querySelector('button:not(:disabled)')?.focus();
    };

    const lock = (id) => {
      done.add(id);
      for (const b of [obsBtn.get(id), claimBtn.get(id)]) { b.disabled = true; b.classList.add('right'); b.removeAttribute('aria-pressed'); }
      ctx.show?.({ focus: task.pairs[id].focus });
      sel = null;
    };

    const answer = (id) => {
      if (ctx.signal?.aborted) return;
      if (!sel) {
        fb.replaceChildren(richEl('span', '', 'Pick an observation first.'));
        return obsBtn.get(free()[0])?.focus();
      }
      const item = sel, r = att.try(item, id === item);
      claimBtn.forEach((b) => b.classList.remove('wrong'));
      if (r === 'hint') {
        claimBtn.get(id).classList.add('wrong');
        fb.replaceChildren(richEl('b', 'no', 'Not quite. '), richEl('span', '', 'Ask what this observation actually measures, then try again.'));
        return claims.querySelector('button:not(:disabled)')?.focus();
      }
      lock(item);
      fb.replaceChildren(r === 'right' ? richEl('b', 'ok', 'Correct.') : richEl('b', 'no', `Not quite. It supports “${task.pairs[item].claim}”.`));
      if (free().length) return obsBtn.get(free()[0]).focus();
      const next = richEl('button', 'learn-next', 'Next');
      next.type = 'button';
      next.onclick = () => { unlisten(); ctx.offPick?.(); resolve({ right: att.missed.length === 0, missed: att.missed }); };
      fb.append(' ', richEl('span', '', task.explain ?? ''), next);
      next.focus();
    };

    scene?.setSel(-1);
    obsBtn.get(task.items[0]).focus();
  });
}
