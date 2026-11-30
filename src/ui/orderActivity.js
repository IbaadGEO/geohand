// "Put them in order": the parts appear shuffled, and the learner picks them from the surface down.
// items: [{ id, title }] in the right order. onRight(id) runs for each correct pick (the model highlights it).

/** A shuffle that never leaves the list already in order. */
export function shuffled(items, random = Math.random) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.length > 1 && a.every((x, k) => x === items[k])) a.push(a.shift());
  return a;
}

export function showOrderActivity(host, items, { demonstrate = false, onRight = () => {} } = {}) {
  host.replaceChildren();
  host.hidden = false;
  const list = document.createElement('div');
  list.className = 'activity-choices order-choices';
  const fb = document.createElement('p');
  fb.className = 'activity-feedback';
  fb.setAttribute('aria-live', 'polite');
  let next = 0;
  for (const it of shuffled(items)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = it.title;
    b.onclick = () => {
      if (it !== items[next]) {
        fb.textContent = 'Not yet. Which comes next going down?';
        return;
      }
      next++;
      b.disabled = true;
      b.classList.add('right');
      b.prepend(Object.assign(document.createElement('i'), { textContent: `${next}` }));
      onRight(it.id);
      fb.textContent = next === items.length ? 'All in order, from the surface to the deepest.' : 'Yes. What comes next?';
    };
    list.append(b);
  }
  host.append(list, fb);
  if (demonstrate) for (const it of items) [...list.children].find((b) => b.textContent === it.title)?.click();
}
