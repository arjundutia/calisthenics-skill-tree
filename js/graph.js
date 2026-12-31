/* Pure graph helpers. No DOM here, so tests can load this file in Node. */
function buildGraph(skills) {
  const byId = new Map(skills.map((s) => [s.id, s]));
  const unlocks = new Map(skills.map((s) => [s.id, []]));
  for (const s of skills) for (const r of s.requires) {
    if (!byId.has(r)) throw new Error(`"${s.id}" requires unknown skill "${r}"`);
    unlocks.get(r).push(s.id);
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

  /* Which skills are on show, and which of them have their branches out.
     Done skills stay open for good. The selected skill, and the path to it, only while it is selected. */
  const grown = (done, selected) => {
    const open = new Set(done), shown = new Set([...roots, ...done]);
    if (selected) { open.add(selected); shown.add(selected); for (const a of ancestors(selected)) shown.add(a); }
    for (const id of open) for (const n of unlocks.get(id)) shown.add(n);
    return { open, shown };
  };

  return { byId, unlocks, depth, roots, ancestors, grown };
}

if (typeof module !== "undefined") module.exports = { buildGraph };
