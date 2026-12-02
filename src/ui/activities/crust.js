// 'crust': the existing compare activity (find the Moho in an oceanic and a continental column) as a lesson task.
// showCrustActivity has no completion signal, so a Next button ends the task. It always counts as right: the activity
// itself makes the learner retry or shows the answer, so there is nothing to put on the review list.
import { richEl } from '../richText.js';
import { showCrustActivity } from '../crustActivity.js';

export function run(host, task, ctx = {}) {
  return new Promise((resolve) => {
    const box = richEl('div', 'learn-activity') // styled like the drill-in's copy of this activity;
    const next = richEl('button', 'learn-next', 'Next');
    next.type = 'button';
    host.replaceChildren(richEl('p', 'learn-q', task.q ?? ''), box, next);
    showCrustActivity(box, 'compare', false);

    const finish = () => {
      ctx.signal?.removeEventListener('abort', abort);
      resolve({ right: true, missed: [] });
    };
    const abort = () => {
      host.querySelectorAll('button').forEach((x) => (x.disabled = true)); // a late click must do nothing
      resolve({ right: false, missed: [] });
    };
    if (ctx.signal?.aborted) return abort();
    ctx.signal?.addEventListener('abort', abort, { once: true });
    next.onclick = finish;
  });
}
