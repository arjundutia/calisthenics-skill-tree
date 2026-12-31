const assert = require("node:assert");
const { BRANCHES, SOURCES, SKILLS } = require("../data/skills.js");
const { buildGraph } = require("../js/graph.js");
const { layoutWeb, STUMP } = require("../js/layout.js");

const graph = buildGraph(SKILLS); // throws on unknown or circular prerequisites
assert.equal(graph.byId.size, SKILLS.length, "Two skills share an id");

for (const s of SKILLS) {
  assert(BRANCHES[s.branch], `${s.id}: unknown branch "${s.branch}"`);
  assert(s.source === null || SOURCES[s.source], `${s.id}: unknown source "${s.source}"`);
  for (const key of ["name", "goal", "how"]) assert(s[key], `${s.id}: missing ${key}`);
  const all = graph.ancestors(s.id);
  for (const r of s.requires) for (const other of s.requires)
    assert(r === other || !graph.ancestors(other).has(r), `${s.id}: "${r}" is already implied by "${other}"`);
  assert(!all.has(s.id));
}

assert.equal(graph.visible(new Set()).size, graph.roots.length);
assert.equal(graph.visible(new Set(graph.byId.keys())).size, SKILLS.length, "Some skills can't be reached");
const placed = [...layoutWeb(SKILLS, BRANCHES, graph).nodes.values()];
placed.forEach((a, i) => {
  assert(Number.isFinite(a.x + a.y), `${a.id} has no position`);
  assert(Math.hypot(a.x, a.y) > a.r + STUMP.r, `${a.id} overlaps the stump`);
  for (const b of placed.slice(i + 1)) assert(Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r, `${a.id} and ${b.id} overlap`);
});
console.log(`OK: ${SKILLS.length} skills, ${SKILLS.reduce((n, s) => n + s.requires.length, 0)} links, ${graph.roots.length} starting points`);
