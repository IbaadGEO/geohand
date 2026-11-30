// Tiny fixed markup for content text: _italic_, ^superscript^, ~subscript~. No nesting, no HTML.
const MARK = /_([^_]+)_|\^([^^]+)\^|~([^~]+)~/g;

export function parseRich(text) {
  const out = [];
  let last = 0;
  for (const m of String(text).matchAll(MARK)) {
    if (m.index > last) out.push({ t: 'text', s: text.slice(last, m.index) });
    out.push(m[1] != null ? { t: 'i', s: m[1] } : m[2] != null ? { t: 'sup', s: m[2] } : { t: 'sub', s: m[3] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ t: 'text', s: text.slice(last) });
  return out;
}

// Beginner and Normal hide citations: a bracket that names a year, page, table, PREM or "et al" is dropped
let plain = false;
export const setPlain = (on) => { plain = on; };
export const plainOn = () => plain;
const CITE = /\s*\((?=[^()]*(?:\b(?:1[89]|20)\d\d[a-z]?\b(?!\s*(?:K|km|°|m\b))|\bet al\b|\bpp?\. ?\d|\bPREM\b|\bTable [IVX\d]))[^()]*\)/g;
const stripCites = (text) => String(text).replace(CITE, '');

/** The only path from content or visitor text to the DOM: text nodes and <i>/<sup>/<sub> set via textContent. */
export function renderRich(el, text) {
  el.replaceChildren(
    ...parseRich(plain ? stripCites(text ?? '') : text ?? '').map(({ t, s }) => {
      if (t === 'text') return document.createTextNode(s);
      const n = document.createElement(t);
      n.textContent = s;
      return n;
    }),
  );
}

/** A new element with an optional class and rich text. */
export function richEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) renderRich(n, text);
  return n;
}
