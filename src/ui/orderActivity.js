// The shuffle the lesson tasks use for their options.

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
