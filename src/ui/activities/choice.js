// 'guess' and 'why': one multiple choice question. First wrong try shows the hint, the second shows the answer.
import { richEl } from '../richText.js';
import { shuffled } from '../orderActivity.js';
import { Attempts } from './attempts.js';

export function run(host, task, ctx = {}) {
  return new Promise((resolve) => {
    const att = new Attempts([task.id]);
    const opts = richEl('div', 'tour-check');
    const fb = richEl('p', 'learn-feedback');
    fb.setAttribute('aria-live', 'polite');
    fb.tabIndex = -1;
    host.replaceChildren(richEl('p', 'learn-q', task.q), opts, fb);

    const finish = () => {
      ctx.signal?.removeEventListener('abort', abort);
      resolve({ right: att.missed.length === 0, missed: att.missed });
    };
    const abort = () => {
      [...opts.children].forEach((x) => (x.disabled = true)); // a late click must do nothing
      resolve({ right: false, missed: [] });
    };
    if (ctx.signal?.aborted) return abort();
    ctx.signal?.addEventListener('abort', abort, { once: true });

    const draw = () => {
      opts.replaceChildren();
      for (const k of shuffled(task.options.map((_, i) => i))) {
        const b = opts.appendChild(richEl('button', '', task.options[k]));
        b.type = 'button';
        b.dataset.k = k;
        b.onclick = () => pick(k, b);
      }
    };

    const settle = () => {
      [...opts.children].forEach((x) => (x.disabled = true));
      if (task.type === 'guess' && task.show) ctx.show?.(task.show);
      const next = richEl('button', 'learn-next', 'Next');
      next.type = 'button';
      next.onclick = finish;
      fb.append(' ', richEl('span', '', task.explain ?? ''), next);
      next.focus();
    };

    const pick = (k, btn) => {
      const right = k === task.answer;
      const r = att.try(task.id, right);
      btn.classList.add(right ? 'right' : 'wrong');
      if (r === 'right') {
        fb.replaceChildren(richEl('b', 'ok', att.missed.length ? 'Right this time.' : 'Correct.'));
        return settle();
      }
      if (r === 'hint') {
        fb.replaceChildren(richEl('b', 'no', 'Not quite. '), richEl('span', '', task.hint ?? ''));
        draw(); // reshuffle for the second try
        return fb.focus(); // the old buttons are gone, so the hint is read and the options follow
      }
      [...opts.children].forEach((x) => x.classList.toggle('right', Number(x.dataset.k) === task.answer));
      fb.replaceChildren(richEl('b', 'no', 'Not quite. '), richEl('span', '', `The answer is ${task.options[task.answer]}.`));
      settle();
    };

    draw();
  });
}
