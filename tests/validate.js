const assert = require("node:assert");
const { BRANCHES, SOURCES, SKILLS } = require("../data/skills.js");
const { buildGraph } = require("../js/graph.js");

const graph = buildGraph(SKILLS); // throws on unknown or circular prerequisites
assert.equal(graph.byId.size, SKILLS.length, "Two skills share an id");

const spots = new Map();
for (const s of SKILLS) {
  assert(BRANCHES[s.branch], `${s.id}: unknown branch "${s.branch}"`);
  assert(s.source === null || SOURCES[s.source], `${s.id}: unknown source "${s.source}"`);
  for (const key of ["name", "goal", "how"]) assert(s[key], `${s.id}: missing ${key}`);
  const all = graph.ancestors(s.id);
  for (const r of s.requires) for (const other of s.requires)
    assert(r === other || !graph.ancestors(other).has(r), `${s.id}: "${r}" is already implied by "${other}"`);
  const spot = `${s.branch} lane ${s.lane} column ${graph.depth.get(s.id)}`;
  assert(!spots.has(spot), `${s.id} and ${spots.get(spot)} overlap at ${spot}`);
  spots.set(spot, s.id);
  assert(!all.has(s.id));
}

assert.equal(graph.visible(new Set()).size, graph.roots.length);
assert.equal(graph.visible(new Set(graph.byId.keys())).size, SKILLS.length, "Some skills can't be reached");
console.log(`OK: ${SKILLS.length} skills, ${SKILLS.reduce((n, s) => n + s.requires.length, 0)} links, ${graph.roots.length} starting points`);
