// Where a learner is in a lesson and what they missed. Pure logic: callers read and write storage.
export function parseSaved(raw) {
  try {
    const s = JSON.parse(raw);
    if (s?.v !== 2) return null;
    return { i: Number(s.i) || 0, missed: Array.isArray(s.missed) ? s.missed.map(String) : [] };
  } catch {
    return null;
  }
}

export class LessonRun {
  constructor(tasks, saved) {
    this.tasks = tasks || [];
    this.i = Math.min(Math.max(saved?.i ?? 0, 0), Math.max(this.tasks.length - 1, 0));
    this.missed = new Set(saved?.missed ?? []);
  }
  get task() {
    return this.tasks[this.i] ?? null;
  }
  // Items not in `missed` are cleared, so a right retry removes them. A wrong task with no named items counts as its own id.
  record(taskId, { right, missed = [] }) {
    for (const k of [...this.missed]) if (k.startsWith(`${taskId}:`)) this.missed.delete(k);
    const ids = !right && !missed.length ? [taskId] : missed;
    for (const id of ids) this.missed.add(`${taskId}:${id}`);
  }
  next() {
    if (this.i >= this.tasks.length - 1) return false;
    this.i++;
    return true;
  }
  retryQueue() {
    return [...this.missed];
  }
  toSave() {
    return { v: 2, i: this.i, missed: [...this.missed] };
  }
}

export function reviewItems(missed, tasks, max = 2) {
  const out = [];
  for (const key of missed) {
    const cut = key.indexOf(':');
    const task = tasks.find((t) => t.id === key.slice(0, cut));
    const itemId = key.slice(cut + 1);
    if (task && (task.items ?? [task.id]).includes(itemId)) out.push({ task, itemId });
    if (out.length >= max) break;
  }
  return out;
}
