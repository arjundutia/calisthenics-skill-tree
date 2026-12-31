/* Pure graph helpers. No DOM here, so tests can load this file in Node. */
function buildGraph(skills, helps = []) {
  const byId = new Map(skills.map((s) => [s.id, s]));
  const unlocks = new Map(skills.map((s) => [s.id, []]));
  for (const s of skills) for (const r of s.requires) {
    if (!byId.has(r)) throw new Error(`"${s.id}" requires unknown skill "${r}"`);
    unlocks.get(r).push(s.id);
  }

  // Softer links: a skill that makes another easier without being required.
  const helping = new Map(skills.map((s) => [s.id, []])), helpedBy = new Map(skills.map((s) => [s.id, []]));
  for (const [from, to, why] of helps) {
    if (!byId.has(from) || !byId.has(to)) throw new Error(`"${from}" helps "${to}": unknown skill`);
    helping.get(from).push({ id: to, why });
    helpedBy.get(to).push({ id: from, why });
  }

  // Column = the longest chain of prerequisites leading to the skill.
  const depth = new Map();
  const walking = new Set();
  const depthOf = (id) => {
    if (depth.has(id)) return depth.get(id);
    if (walking.has(id)) throw new Error(`Circular prerequisites at "${id}"`);
    walking.add(id);
    const d = Math.max(-1, ...byId.get(id).requires.map(depthOf)) + 1;
    walking.delete(id);
    depth.set(id, d);
    return d;
  };
  skills.forEach((s) => depthOf(s.id));

  const ancestors = (id, out = new Set()) => {
    for (const r of byId.get(id).requires) if (!out.has(r)) { out.add(r); ancestors(r, out); }
    return out;
  };
  const roots = skills.filter((s) => !s.requires.length).map((s) => s.id);

  const related = (id) => [...helping.get(id), ...helpedBy.get(id)].map((h) => h.id);

  // Done, and so is everything it leads to, so there is nothing left to see from it.
  const finished = (done, id) => done.has(id) && unlocks.get(id).length > 0 && unlocks.get(id).every((n) => done.has(n));

  /* Which skills are on show, and which of them have their branches out.
     Done skills stay open for good. The selected skill, the path to it and the skills it helps or
     is helped by, only while it is selected. */
  const grown = (done, selected) => {
    const open = new Set(done), shown = new Set([...roots, ...done]);
    if (selected) {
      open.add(selected);
      for (const id of [selected, ...ancestors(selected), ...related(selected)]) shown.add(id);
    }
    for (const id of open) for (const n of unlocks.get(id)) shown.add(n);
    return { open, shown };
  };

  return { byId, unlocks, depth, roots, ancestors, grown, finished, helping, helpedBy, related };
}

if (typeof module !== "undefined") module.exports = { buildGraph };
