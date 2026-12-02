// 'memory': the Earth is closed with its titles hidden. Each item has a numbered pin on the model and a list of names
// in the panel. Check judges every pin at once and shows the right name beside each wrong one.
import { richEl } from '../richText.js';
import { stage, pins, onAbort, titleOf } from './apart.js';

export async function run(host, task, ctx) {
  const { scene } = ctx;
  const restore = stage(scene);
  const info = (i) => ctx.parts?.find((p) => p.id === scene.parts[i].id) ?? scene.parts[i];
  const items = task.items.map((id) => scene.parts.findIndex((p) => p.id === id)).filter((i) => i >= 0);
  let marks;
  try {
    return await new Promise((resolve) => {
      scene.clearPartXf();
      if (ctx.reduced) scene.snapPartXf();
      marks = pins(scene, items);
      const list = richEl('ol', 'memory-list');
      const check = richEl('button', 'learn-next', 'Check');
      check.type = 'button';
      const fb = richEl('p', 'learn-feedback');
      fb.setAttribute('aria-live', 'polite');
      host.replaceChildren(richEl('p', 'learn-q', task.q ?? 'Name each numbered part'), list, check, fb);
      const unlisten = onAbort(ctx.signal, host, resolve);

      const rows = items.map((i, k) => {
        const li = list.appendChild(document.createElement('li'));
        const sel = document.createElement('select');
        sel.setAttribute('aria-label', `Part ${k + 1}`);
        sel.append(new Option('Choose a name', ''), ...scene.parts.map((p, j) => new Option(titleOf(info(j)), p.id)));
        li.append(richEl('span', 'memory-n', String(k + 1)), sel);
        return { i, li, sel };
      });

      check.onclick = () => {
        const missed = [];
        for (const { i, li, sel } of rows) {
          const id = scene.parts[i].id, ok = sel.value === id;
          sel.disabled = true;
          li.classList.add(ok ? 'right' : 'wrong');
          marks.pin(i).className = ok ? 'right' : 'wrong';
          if (!ok) {
            missed.push(id);
            li.append(richEl('span', 'memory-fix', `It is the ${titleOf(info(i)).toLowerCase()}`));
          }
        }
        check.remove();
        const next = richEl('button', 'learn-next', 'Next');
        next.type = 'button';
        next.onclick = () => { unlisten(); resolve({ right: missed.length === 0, missed }); };
        fb.replaceChildren(missed.length ? richEl('b', 'no', 'Not quite. ') : richEl('b', 'ok', 'All right. '), richEl('span', '', task.explain ?? ''), next);
        next.focus();
      };

      ctx.onPick?.((i) => rows.find((r) => r.i === i)?.sel.focus()); // picking a part on the model jumps to its name
      rows[0]?.sel.focus();
    });
  } finally {
    marks?.stop();
    restore();
    ctx.offPick?.();
  }
}
