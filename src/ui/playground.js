// The Earth playground panel: pick a part, move its sliders, read what could happen. DOM only; main.js moves the model.
import { CONTROLS, bandFor, controlsFor, EARTHQUAKE, WHOLE_EARTH } from '../content/earth/playground.js';
import { richEl, renderRich, plainOn } from './richText.js';

const el = richEl;
const START = { 'quake-magnitude': 7, 'quake-depth': 20 }; // controls with no "today" start somewhere that shows a card

/** The value as the slider shows it: "Today", "+300 K", "−300 K", "M 9.0", "700 km", or a step name. */
export function formatValue(c, v) {
  if (c.kind === 'stops') return c.stops[Math.round(v - c.min)];
  if (c.kind === 'change') return v === 0 ? 'Today' : `${v > 0 ? '+' : '−'}${Math.abs(v).toLocaleString('en-GB')} ${c.unit}`;
  if (c.unit === 'M') return `M ${v.toFixed(1)}`;
  return `${v.toLocaleString('en-GB')} ${c.unit}`;
}

/** A raw slider reading snapped to the control's step, so 6.000000000000001 reads as 6 at a band edge. */
export const snap = (c, raw) => +(c.min + Math.round((raw - c.min) / c.step) * c.step).toFixed(6);

/** Each control's starting value: today's, or a set start where there is no today. */
export const startValues = () => Object.fromEntries(Object.entries(CONTROLS).map(([id, c]) => [id, c.real?.value ?? START[id] ?? c.min]));

/**
 * Playground panel in `host`. parts: [{ id, title }] (the level's parts that have controls; Earthquake and The whole Earth come first).
 * onChange(values, id) runs on every slider move with every control's value; onPart(id) when the chosen part changes;
 * onClose leaves the playground.
 */
export function mountPlayground(host, { parts, onChange, onClose, onPart = () => {} }) {
  let values = startValues();
  let partId = EARTHQUAKE;

  const picker = el('select', 'pg-pick');
  picker.setAttribute('aria-label', 'Part to change');
  const controls = el('div', 'pg-controls');
  const reset = el('button', '', 'Back to today’s Earth');
  const close = el('button', '', 'Back to learning');
  reset.type = close.type = 'button';
  const head = el('div', 'pg-head');
  head.append(el('b', '', 'Earth playground'), el('span', 'tag pg-hypo', 'Hypothetical'));
  const btns = el('div', 'tour-btns');
  btns.append(reset, close);
  const pick = el('div', 'learning-tools'); // the panel's select style
  pick.append(picker);
  host.replaceChildren(head, el('p', 'pg-intro', 'Change the Earth and see what could happen. Nothing here is today’s Earth.'), pick, controls, btns);

  function card(c, v) {
    const b = bandFor(c, v);
    if (!b?.title) return [];
    const box = el('div', 'pg-card');
    box.append(el('b', '', b.title), el('p', '', b.text), el('span', 'tag ghost', b.example));
    if (!plainOn()) box.append(el('p', 'where', b.where));
    return [box];
  }

  function showControls() {
    controls.replaceChildren(...controlsFor(partId).map((id) => {
      const c = CONTROLS[id];
      const block = el('div', 'pg-ctl');
      const val = el('span', 'pg-val');
      const row = el('div', 'pg-row');
      row.append(el('b', '', c.label), val);
      const input = el('input');
      Object.assign(input, { type: 'range', min: c.min, max: c.max, step: c.step, value: values[id] });
      input.setAttribute('aria-label', c.label);
      const ticks = el('div', 'pg-ticks');
      const at = (x) => `${(100 * (x - c.min)) / (c.max - c.min)}%`;
      for (const b of c.bands) if (Number.isFinite(b.below) && b.below > c.min && b.below < c.max) {
        const t = el('i');
        t.style.left = at(b.below);
        ticks.append(t);
      }
      if (c.real) {
        const t = el('i', 'today');
        t.style.left = at(c.real.value);
        t.title = 'Today';
        ticks.append(t);
      }
      const out = el('div', 'pg-out');
      const real = c.real && el('p', 'pg-real');
      if (real) renderRich(real, c.real.text);
      const realWhere = c.real && !plainOn() ? [el('p', 'where', c.real.where)] : [];
      const update = () => {
        const v = values[id];
        val.textContent = formatValue(c, v);
        input.setAttribute('aria-valuetext', formatValue(c, v));
        out.replaceChildren(...card(c, v));
      };
      input.addEventListener('input', () => {
        values[id] = snap(c, +input.value);
        update();
        onChange({ ...values }, id);
      });
      update();
      block.append(row, input, ticks, ...(real ? [real] : []), ...realWhere, ...(c.note ? [el('p', 'pg-real', c.note)] : []), out);
      return block;
    }));
  }

  function setParts(list) {
    const all = [{ id: EARTHQUAKE, title: 'Earthquake' }, { id: WHOLE_EARTH, title: 'The whole Earth' }, ...list.filter((p) => controlsFor(p.id).length)];
    picker.replaceChildren(...all.map((p) => Object.assign(el('option', '', p.title), { value: p.id })));
    if (!all.some((p) => p.id === partId)) partId = EARTHQUAKE; // that part is not at this level
    picker.value = partId;
    showControls();
    onPart(partId);
  }

  picker.onchange = () => {
    partId = picker.value;
    showControls();
    onPart(partId);
  };
  reset.onclick = () => {
    values = startValues();
    showControls();
    onChange({ ...values }, null);
  };
  close.onclick = () => onClose();
  setParts(parts);
  return { setParts, reset: () => reset.click(), values: () => ({ ...values }) };
}
