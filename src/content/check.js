// Checks a model's content (every level) against the reference list. Pure: no DOM, no imports.
const ORDER = ['starter', 'alevel', 'undergrad', 'postgrad'];
const PLAIN_LEVELS = ['starter', 'alevel']; // no citations in their lessons
const MAX_PARTS = 24; // scene part limit (MAXP)

export function checkContent(model, refs, { release = false } = {}, lessons) {
  const errors = [], warnings = [];
  const seenRefs = new Set();
  const useRefs = (where, ids) => {
    for (const id of ids || []) {
      if (!refs[id]) errors.push(`${where}: unknown reference "${id}"`);
      else seenRefs.add(id);
    }
  };
  const lower = new Set();

  for (const level of ORDER) {
    const parts = model[level]?.parts || [];
    if (parts.length > MAX_PARTS) errors.push(`${level}: ${parts.length} parts, the limit is ${MAX_PARTS}`);
    const ids = new Set();
    for (const p of parts) {
      const at = `${level}/${p.id}`;
      if (ids.has(p.id)) errors.push(`${at}: duplicate id`);
      ids.add(p.id);
      if (p.parent && !lower.has(p.parent)) errors.push(`${at}: parent "${p.parent}" is not a part at a lower level`);
      for (const f of ['title', 'short', 'long']) if (!p[f]?.trim()) errors.push(`${at}: missing ${f} text`);
      for (const n of p.numbers || []) {
        if (!n.refs?.length) errors.push(`${at}: number "${n.label}" has no reference`);
        useRefs(`${at} number "${n.label}"`, n.refs);
      }
      for (const q of p.questions || []) {
        if (!q.a?.trim()) errors.push(`${at}: question "${q.q}" has no answer`);
        if (!q.refs?.length) errors.push(`${at}: question "${q.q}" has no reference`);
        useRefs(`${at} question "${q.q}"`, q.refs);
      }
    }
    ids.forEach((id) => lower.add(id));
  }

  if (lessons) {
    const taskIds = new Set();
    for (const level of ORDER) {
      const parts = model[level]?.parts || [];
      const ids = new Set(parts.map((p) => p.id));
      for (const t of lessons[level]?.tasks || []) {
        const at = `lesson ${level} task ${t.id}`;
        if (taskIds.has(t.id)) errors.push(`${at}: duplicate task id "${t.id}"`);
        taskIds.add(t.id);
        if (!t.explain?.trim()) errors.push(`${at}: missing explain text`);
        const own = ['quake', 'evidence', 'claim'].includes(t.type); // their items name asks or pairs, not parts
        for (const id of [...(own ? [] : t.items || []), ...(t.layers || []), ...(t.choices || [])]) if (!ids.has(id)) errors.push(`${at}: item "${id}" is not a part at this level`);
        for (const id of t.type === 'evidence' ? t.items : []) {
          if (!t.asks?.[id]?.q) errors.push(`${at}: no ask for "${id}"`);
          else if (!t.choices.includes(t.asks[id].answer)) errors.push(`${at}: answer "${t.asks[id].answer}" is not a choice`);
        }
        for (const id of t.type === 'claim' ? t.items : []) if (!ids.has(t.pairs?.[id]?.focus)) errors.push(`${at}: pair "${id}" has no part to focus`);
        if (t.options && !(Number.isInteger(t.answer) && t.answer >= 0 && t.answer < t.options.length)) errors.push(`${at}: answer ${t.answer} is out of range`);
        for (const o of t.options || []) if (/[:;]/.test(o)) errors.push(`${at}: option "${o}" has a colon or semicolon`);
        if (PLAIN_LEVELS.includes(level) && /\(\w+ et al\.|\(\d{4}\)|"where"/.test(JSON.stringify(t))) errors.push(`${at}: has a citation, none at this level`);
        if (!PLAIN_LEVELS.includes(level) && !(t.where && t.refs?.length)) errors.push(`${at}: no citation (where and refs)`);
        useRefs(at, t.refs);
        for (const [id, text] of Object.entries(t.cards || {})) {
          const title = parts.find((p) => p.id === id)?.title.toLowerCase().split(/\W+/).filter(Boolean) || [];
          if (title.some((w) => new RegExp(`\\b${w}`, 'i').test(text))) errors.push(`${at}: card for "${id}" names it`);
        }
      }
      (Array.isArray(lessons[level]) ? lessons[level] : []).forEach((s, i) => {
        if (!ids.has(s.focus)) errors.push(`lesson ${level} step ${i + 1}: focus "${s.focus}" is not a part at this level`);
        useRefs(`lesson ${level} step ${i + 1}`, s.refs);
        for (const id of s.order || []) if (!ids.has(id)) errors.push(`lesson ${level} step ${i + 1}: order "${id}" is not a part at this level`);
      });
    }
  }

  // placeholder text must not ship
  for (const level of ORDER) {
    const drafts = (model[level]?.parts || []).filter((p) => JSON.stringify(p).includes('DRAFT')).length
      + [lessons?.[level]?.tasks || lessons?.[level] || []].flat().filter((s) => JSON.stringify(s).includes('DRAFT')).length;
    if (drafts) (release ? errors : warnings).push(`${level}: ${drafts} part(s) or lesson step(s) still have DRAFT text`);
  }

  for (const id of seenRefs) {
    if (!refs[id].checked) (release ? errors : warnings).push(`reference "${id}" is not checked against the paper yet`);
  }
  return { errors, warnings };
}
