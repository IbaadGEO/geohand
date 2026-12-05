// The lesson at every level: last visit's misses first (at most two), the tasks from where it was left,
// one more try at this visit's misses, then the recap. Each task is an activity module that renders its own explain and Next.
import { LessonRun, parseSaved, reviewItems, retryItems, itemTask } from '../lessonRun.js';
import { richEl } from './richText.js';
import * as choice from './activities/choice.js';
import * as match from './activities/match.js';
import * as build from './activities/build.js';
import * as memory from './activities/memory.js';
import * as crust from './activities/crust.js';
import * as quake from './activities/quake.js';
import * as evidence from './activities/evidence.js';
import * as claim from './activities/claim.js';

const MODULES = { guess: choice, why: choice, match, build, memory, crust, quake, evidence, claim };
let last = Promise.resolve(); // a new run waits for the old one's clean-up, so its restore never undoes the new staging

/** tasks: the level's task list. el: { count, dots, host, recap, finish, restart }. load() / save(obj): this level's saved lesson.
 * ctx: what the modules read (scene, parts, level, reduced, show). restart: from the first task, no review.
 * Returns { cancel(), pick(i), picking }: model picks go to pick() while a task takes them. */
export function runLesson({ tasks, el, load, save, ctx, restart = false, onEnd }) {
  const ac = new AbortController();
  let picker = null;
  const c = { ...ctx, signal: ac.signal, onPick: (fn) => (picker = fn), offPick: () => (picker = null) };
  const prev = last;
  const done = (async () => {
    await prev;
    if (ac.signal.aborted) return;
    const saved = parseSaved(load());
    const run = new LessonRun(tasks, restart ? { missed: saved?.missed } : saved);
    const reviewed = new Set(), fresh = new Set();
    el.recap.hidden = el.finish.hidden = el.restart.hidden = true;

    const dots = (at) => el.dots.replaceChildren(...tasks.map((t, k) => {
      const d = richEl('span', 'lesson-dot');
      if (k < at) d.classList.add([...run.missed].some((m) => m.startsWith(`${t.id}:`)) ? 'wrong' : 'right');
      if (k === at) d.setAttribute('aria-current', 'step');
      return d;
    }));
    // runs one task; null when the lesson was left part way
    const play = async (task, label, answered) => {
      el.count.textContent = label;
      el.count.focus(); // the old Next is gone; a module may move focus on from here
      c.scene.setSel(-1);
      c.scene.explodeTarget = 0; // a guess's answer may have opened the Earth
      const cited = task.where ? { ...task, explain: `${task.explain} Source: ${task.where}.` } : task; // Intermediate and Advanced cite under the explanation
      const r = await MODULES[task.type].run(el.host, cited, c);
      if (ac.signal.aborted) return null;
      run.record(task.id, { ...r, answered });
      return r;
    };

    const reviews = restart ? [] : reviewItems(run.retryQueue(), tasks);
    for (const [k, { task, itemId }] of reviews.entries()) {
      dots(-1);
      if (!(await play(itemTask(task, itemId), `Review ${k + 1} of ${reviews.length}`, [itemId]))) return;
      reviewed.add(`${task.id}:${itemId}`);
      save(run.toSave());
    }
    save(run.toSave());
    do {
      const task = run.task;
      dots(run.i);
      if (!(await play(task, `Task ${run.i + 1} of ${tasks.length}`, task.items ?? [task.id]))) return;
      for (const m of run.missed) if (m.startsWith(`${task.id}:`)) fresh.add(m);
      if (run.i < tasks.length - 1) save({ ...run.toSave(), i: run.i + 1 });
    } while (run.next());
    const finished = () => save({ ...run.toSave(), i: 0 }); // the next visit starts from the first task
    finished();
    const retries = retryItems(run.missed, fresh, reviewed, tasks);
    for (const [k, { task, itemId }] of retries.entries()) {
      if (!(await play(itemTask(task, itemId), `Try again, ${k + 1} of ${retries.length}`, [itemId]))) return;
      finished();
    }
    dots(tasks.length);
    const n = Math.min(2, reviewItems(run.missed, tasks, Infinity).length);
    el.count.textContent = 'Done';
    el.host.replaceChildren();
    el.recap.replaceChildren(
      richEl('b', 'lesson-q-head', 'How you did'),
      richEl('p', 'learn-q', n ? `${n} to review next time` : 'Nothing to review next time'),
    );
    el.recap.hidden = el.finish.hidden = el.restart.hidden = false;
    el.finish.focus();
    onEnd?.();
  })();
  last = done.catch((e) => console.error(e));
  return {
    cancel: () => ac.abort(),
    pick: (i) => picker?.(i),
    get picking() {
      return Boolean(picker);
    },
  };
}
