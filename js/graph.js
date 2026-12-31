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

  // Roots are always visible; everything else needs an opened skill before it.
  const visible = (open) => {
    const seen = new Set(roots);
    const queue = [...roots];
    while (queue.length) {
      const id = queue.shift();
      if (open.has(id)) for (const n of unlocks.get(id)) if (!seen.has(n)) { seen.add(n); queue.push(n); }
    }
    return seen;
  };

  return { byId, unlocks, depth, roots, ancestors, visible };
}

if (typeof module !== "undefined") module.exports = { buildGraph };
