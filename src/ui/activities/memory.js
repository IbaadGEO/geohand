// 'memory': the Earth is closed with its titles hidden. Each item has a numbered pin on the model and a numbered row
// in the panel. Pick a row (or its part on the model), then a name from the name buttons. All buttons, so a hand dwell
// and the keyboard both work. Check judges every pin at once and shows the right name beside each wrong one.
import { richEl } from '../richText.js';
import { stage, pins, onAbort, titleOf } from './apart.js';

export async function run(host, task, ctx) {
  const { scene } = ctx;
  const restore = stage(scene, ctx.reduced, ctx.signal);
  const info = (i) => ctx.parts?.find((p) => p.id === scene.parts[i].id) ?? scene.parts[i];
  const items = task.items.map((id) => scene.parts.findIndex((p) => p.id === id)).filter((i) => i >= 0);
  let marks;
  try {
    return await new Promise((resolve) => {
      scene.clearPartXf();
      if (ctx.reduced) scene.snapPartXf();
      marks = pins(scene, items);
      const list = richEl('ol', 'memory-list');
      const names = richEl('div', 'memory-names');
      names.setAttribute('role', 'group');
      const check = richEl('button', 'learn-next', 'Check');
      check.type = 'button';
      const fb = richEl('p', 'learn-feedback');
      fb.setAttribute('aria-live', 'polite');
      host.replaceChildren(richEl('p', 'learn-q', task.q ?? 'Name each numbered part'), list, names, check, fb);
      const unlisten = onAbort(ctx.signal, host, resolve);
      let active = 0;

      const rows = items.map((i, k) => {
        const li = list.appendChild(document.createElement('li'));
        const btn = richEl('button', 'memory-row');
        btn.type = 'button';
        btn.onclick = () => activate(k);
        li.append(btn);
        return { i, k, li, btn, choice: '' };
      });
      const label = (r) => r.btn.replaceChildren(richEl('span', 'memory-n', String(r.k + 1)), richEl('span', '', r.choice ? titleOf(info(scene.parts.findIndex((p) => p.id === r.choice))) : 'Choose a name'));

      const activate = (k) => {
        active = k;
        rows.forEach((r) => r.btn.setAttribute('aria-pressed', String(r.k === k)));
        names.setAttribute('aria-label', `Name for part ${k + 1}`);
        names.querySelector('button')?.focus();
      };

      const kinds = new Set(items.map((i) => scene.parts[i].kind)); // boundaries are named from boundaries, layers from layers
      scene.parts.forEach((p, j) => {
        if (!kinds.has(p.kind)) return;
        const b = names.appendChild(richEl('button', '', titleOf(info(j))));
        b.type = 'button';
        b.onclick = () => {
          const r = rows[active];
          r.choice = p.id;
          label(r);
          const next = rows.find((x) => !x.choice); // move on to the next unnamed part
          if (next) activate(next.k);
          else check.focus();
        };
      });

      check.onclick = () => {
        const missed = [];
        names.remove();
        for (const r of rows) {
          const id = scene.parts[r.i].id, ok = r.choice === id;
          r.btn.disabled = true;
          r.li.classList.add(ok ? 'right' : 'wrong');
          marks.pin(r.i).className = ok ? 'right' : 'wrong';
          if (!ok) {
            missed.push(id);
            r.li.append(richEl('span', 'memory-fix', `It is the ${titleOf(info(r.i)).toLowerCase()}`));
          }
        }
        check.remove();
        const next = richEl('button', 'learn-next', 'Next');
        next.type = 'button';
        next.onclick = () => { unlisten(); resolve({ right: missed.length === 0, missed }); };
        fb.replaceChildren(missed.length ? richEl('b', 'no', 'Not quite. ') : richEl('b', 'ok', 'All right. '), richEl('span', '', task.explain ?? ''), next);
        next.focus();
      };

      rows.forEach(label);
      ctx.onPick?.((i) => { // picking a part on the model makes its row the one being named
        const r = rows.find((x) => x.i === i);
        if (r && !ctx.signal?.aborted && !r.btn.disabled) activate(r.k);
      });
      activate(0);
    });
  } finally {
    marks?.stop();
    restore();
    ctx.offPick?.();
  }
}
