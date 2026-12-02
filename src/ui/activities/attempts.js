// The attempt rules: the first wrong try gives a hint, the second reveals the answer.
// An item that is right only after a hint still counts as missed.
export class Attempts {
  #wrong = new Map(); // item id -> wrong tries so far
  #settled = new Set(); // items that are right or revealed

  constructor(itemIds) {
    this.ids = [...itemIds];
    for (const id of this.ids) this.#wrong.set(id, 0);
  }

  /** @returns {'right'|'hint'|'reveal'} */
  try(id, right) {
    if (right) {
      this.#settled.add(id);
      return 'right';
    }
    const n = this.#wrong.get(id) + 1;
    this.#wrong.set(id, n);
    if (n < 2) return 'hint';
    this.#settled.add(id);
    return 'reveal';
  }

  get missed() {
    return this.ids.filter((id) => this.#wrong.get(id) > 0);
  }

  get done() {
    return this.ids.every((id) => this.#settled.has(id));
  }
}
