// 'match': the parts float apart, untitled, with a number each. One card per part carries its short text.
// `only` limits the cards (a review). Pick a card, then its part (click, Enter on a numbered button, or point and hold), or drag a card onto a part.
import { richEl } from '../richText.js';
import { shuffled } from '../orderActivity.js';
import { Attempts } from './attempts.js';
import { stage, spread, pins, onAbort, titleOf, shortOf } from './apart.js';
import { shake, pulse, stopFx } from './fx.js';

export async function run(host, task, ctx) {
  const { scene } = ctx;
  const restore = stage(scene, ctx.reduced, ctx.signal);
  const info = (i) => ctx.parts?.find((p) => p.id === scene.parts[i].id) ?? scene.parts[i];
  const index = (id) => scene.parts.findIndex((p) => p.id === id);
  const items = task.items.map(index).filter((i) => i >= 0);
  const only = (task.only ?? task.items).map(index).filter((i) => items.includes(i)); // a review places one card among every part
  const idOf = (i) => scene.parts[i].id;
  let marks;
  try {
    return await new Promise((resolve) => {
      const att = new Attempts(only.map(idOf));
      const done = new Set(); // matched part indices
      let card = -1; // the part index of the picked card
      const ring = spread(scene, items, ctx.reduced);
      marks = pins(scene, items);
      const cards = richEl('div', 'match-cards');
      const targets = richEl('div', 'match-parts');
      const fb = richEl('p', 'learn-feedback');
      fb.setAttribute('aria-live', 'polite');
      fb.tabIndex = -1;
      host.replaceChildren(richEl('p', 'learn-q', task.q ?? 'Match each card to its part'), cards, richEl('p', 'learn-sub', 'Then pick its part'), targets, fb);

      const unlisten = onAbort(ctx.signal, host, resolve);
      const say = (...nodes) => fb.replaceChildren(...nodes);

      const tbtn = new Map(items.map((i, k) => {
        const b = targets.appendChild(richEl('button', '', `Part ${k + 1}`));
        b.type = 'button';
        b.onclick = () => drop(i);
        return [i, b];
      }));

      const drawCards = () => {
        cards.replaceChildren();
        for (const i of shuffled(only.filter((i) => !done.has(i)))) {
          const b = cards.appendChild(richEl('button', 'match-card', task.cards?.[idOf(i)] ?? shortOf(info(i))));
          b.type = 'button';
          b.setAttribute('aria-pressed', String(card === i));
          b.onclick = () => {
            if (b.dataset.dragged) return void delete b.dataset.dragged; // the click that ends a drag is not a pick
            choose(b, i);
            say('Now pick its part on the Earth.');
          };
          b.onpointerdown = (e) => drag(e, b, i);
        }
      };

      const choose = (b, i) => {
        card = i;
        cards.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        marks.armed(true);
      };

      // mouse or touch: drag the card off the panel and let go over a part
      const drag = (e, b, i) => {
        if (e.button !== 0 || b.disabled) return;
        const x0 = e.clientX, y0 = e.clientY;
        let moved = false;
        b.setPointerCapture(e.pointerId);
        b.onpointermove = (m) => {
          moved ||= Math.hypot(m.clientX - x0, m.clientY - y0) > 8;
          if (moved) b.style.transform = `translate(${m.clientX - x0}px, ${m.clientY - y0}px)`;
        };
        b.onpointerup = b.onpointercancel = (u) => {
          b.onpointermove = b.onpointerup = b.onpointercancel = null;
          b.style.transform = '';
          if (!moved) return;
          b.dataset.dragged = '1';
          const under = document.elementsFromPoint(u.clientX, u.clientY).find((el) => el !== b && !b.contains(el));
          if (u.type === 'pointercancel' || !under || host.contains(under)) return;
          choose(b, i);
          drop(scene.pick(u.clientX, u.clientY));
        };
      };

      const matched = (i, how) => {
        done.add(i);
        Object.assign(marks.pin(i), { textContent: titleOf(info(i)), className: how });
        const t = tbtn.get(i);
        t.textContent = `${t.textContent} ${titleOf(info(i))}`;
        t.classList.add(how);
        t.disabled = true; // no setSel: it would dim every part still to match
      };

      const drop = (i) => {
        if (ctx.signal?.aborted || att.done || !items.includes(i) || done.has(i)) return; // a drag can end after an abort; a pick after the last card must not wipe Next
        if (card < 0) return say('Pick a card first.');
        const c = card;
        card = -1;
        marks.armed(false);
        const r = att.try(idOf(c), c === i);
        (r === 'right' ? pulse : shake)(scene, i, ring.get(i), ctx.reduced);
        const named = `That card describes the ${titleOf(info(c)).toLowerCase()}`;
        if (r === 'right') {
          matched(i, 'right');
          say(richEl('b', 'ok', 'Right.'));
        } else if (r === 'hint') {
          say(richEl('b', 'no', 'Not quite. '), richEl('span', '', `${named}. Try again.`));
        } else {
          matched(c, 'wrong');
          say(richEl('b', 'no', 'Not quite. '), richEl('span', '', `${named}, shown here.`));
        }
        drawCards(); // reshuffled after every try
        if (!att.done) return void (r === 'right' ? cards.querySelector('button')?.focus() : fb.focus());
        const next = richEl('button', 'learn-next', 'Next');
        next.type = 'button';
        next.onclick = () => { unlisten(); resolve({ right: att.missed.length === 0, missed: att.missed }); };
        fb.append(' ', richEl('span', '', task.explain ?? ''), next);
        next.focus();
      };

      ctx.onPick?.(drop);
      drawCards();
    });
  } finally {
    stopFx(scene); // before restore, which then puts every part back
    marks?.stop();
    restore();
    ctx.offPick?.();
  }
}
