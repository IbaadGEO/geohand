// 'crust': the existing compare activity (find the Moho in an oceanic and a continental column) as a lesson task.
// Next appears once the answer is revealed. Revealing it with "Show the Moho", or checking a wrong pair first, counts as a miss for the review.
import { richEl } from '../richText.js';
import { showCrustActivity } from '../crustActivity.js';

export function run(host, task, ctx = {}) {
  return new Promise((resolve) => {
    const box = richEl('div', 'learn-activity'); // styled like the drill-in's copy of this activity
    const fb = richEl('p', 'learn-feedback');
    fb.setAttribute('aria-live', 'polite');
    host.replaceChildren(richEl('p', 'learn-q', task.q ?? ''), box, fb);

    let result; // set when the answer is revealed, before Next exists
    const finish = () => {
      ctx.signal?.removeEventListener('abort', abort);
      resolve(result);
    };
    const abort = () => {
      host.querySelectorAll('button').forEach((x) => (x.disabled = true)); // a late click must do nothing
      resolve({ right: false, missed: [] });
    };
    if (ctx.signal?.aborted) return abort();
    ctx.signal?.addEventListener('abort', abort, { once: true });

    showCrustActivity(box, 'compare', (missed) => {
      if (ctx.signal?.aborted) return;
      result = { right: !missed, missed: missed ? [task.id] : [] };
      const next = richEl('button', 'learn-next', 'Next');
      next.type = 'button';
      next.onclick = finish;
      fb.replaceChildren(richEl('span', '', task.explain ?? ''), next);
      next.focus();
    });
  });
}
