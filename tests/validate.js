const assert = require("node:assert");
const { BRANCHES, SKILLS } = require("../data/skills.js");
const { buildGraph } = require("../js/graph.js");
const { POSES } = require("../data/poses.js");
const { drawFigure, VIEW } = require("../js/figure.js");
const { HELPS } = require("../data/helps.js");
const { MUSCLES, SKILL_MUSCLES } = require("../data/muscles.js");
const { layoutWeb, STUMP } = require("../js/layout.js");

const graph = buildGraph(SKILLS, HELPS); // throws on unknown or circular prerequisites
assert.equal(graph.byId.size, SKILLS.length, "Two skills share an id");

for (const s of SKILLS) {
  assert(BRANCHES[s.branch], `${s.id}: unknown branch "${s.branch}"`);
  assert(Number.isInteger(s.level) && s.level >= 1 && s.level <= 10, `${s.id}: level must be 1 to 10`);
  for (const r of s.requires) assert(graph.byId.get(r).level <= s.level, `${s.id} is ranked easier than "${r}", which it requires`);
  for (const key of ["name", "how"]) assert(s[key], `${s.id}: missing ${key}`);
  const all = graph.ancestors(s.id);
  for (const r of s.requires) for (const other of s.requires)
    assert(r === other || !graph.ancestors(other).has(r), `${s.id}: "${r}" is already implied by "${other}"`);
  assert(!all.has(s.id));
}

HELPS.forEach(([a, b, why], i) => {
  assert(why, `${a} helps ${b}: say why`);
  assert(a !== b && !graph.ancestors(b).has(a) && !graph.ancestors(a).has(b), `${a} helps ${b}: already on the required path`);
  assert(!HELPS.slice(0, i).some(([c, d]) => c === a && d === b), `${a} helps ${b} is listed twice`);
});

// Every skill lists its muscles, and every muscle does the main work somewhere or helps.
const used = new Set();
for (const id of Object.keys(SKILL_MUSCLES)) assert(graph.byId.has(id), `Muscles for unknown skill "${id}"`);
for (const s of SKILLS) {
  assert(SKILL_MUSCLES[s.id], `${s.id} has no muscles in data/muscles.js`);
  const all = [...SKILL_MUSCLES[s.id].main, ...SKILL_MUSCLES[s.id].also];
  assert.equal(new Set(all).size, all.length, `${s.id} lists a muscle twice`);
  for (const m of all) { assert(MUSCLES[m], `${s.id}: unknown muscle "${m}"`); used.add(m); }
}
for (const m of Object.keys(MUSCLES)) {
  assert(used.has(m), `No skill uses "${m}"`);
  global.MUSCLES = MUSCLES;
  assert(require("../js/body.js").drawBody(() => ({ color: "" }), "").includes(`data-muscle="${m}"`), `"${m}" is not on the body diagram`);
}

// A skill that isn't done is only open while it is selected; a done one stays open.
const shown = (done, selected) => graph.grown(new Set(done), selected).shown;
assert.equal(shown([], null).size, graph.roots.length);
assert(shown([], "push-up").has("pike-push-up") && !shown([], null).has("pike-push-up"));
assert(!shown([], "dip").has("pike-push-up") && shown(["push-up"], "dip").has("pike-push-up"));

// A skill counts as finished once it and everything it leads to are done.
assert(!graph.finished(new Set(["squat"]), "squat") && graph.finished(new Set(["squat", "split-squat"]), "squat"));
assert(!graph.finished(new Set(["planche-push-up"]), "planche-push-up"), "The end of a line never folds away");

// Every skill has a picture, with hands and feet where the pose says and nothing out of frame.
for (const id of Object.keys(POSES)) assert(graph.byId.has(id), `Picture for unknown skill "${id}"`);
for (const s of SKILLS) {
  const pose = POSES[s.id];
  assert(pose, `${s.id} has no picture in data/poses.js`);
  assert(!/NaN|undefined/.test(drawFigure(pose, s.name)), `${s.id}: broken picture`);
  for (const p of [pose, pose.from && { ...pose, ...pose.from }].filter(Boolean)) {
    const body = drawFigure.solve(p);
    for (const [part, want] of [["arms", p.a], ["legs", p.l]]) [want, want].map((w, i) => (Array.isArray(w) ? w[i] : w)).forEach((w, i) => {
      const [x, y] = body[part][i][2];
      if (w.to) assert(Math.hypot(x - w.to[0], y - w.to[1]) < 4, `${s.id}: ${part} can't reach ${w.to}`);
    });
    for (const [x, y] of [body.head, ...body.arms.flat(), ...body.legs.flat()])
      assert(x > 5 && x < VIEW.w - 5 && y > 5 && y < VIEW.floor + 8, `${s.id}: picture goes out of frame`);
  }
}

const placed = [...layoutWeb(SKILLS, BRANCHES, graph).nodes.values()];
placed.forEach((a, i) => {
  assert(Number.isFinite(a.x + a.y), `${a.id} has no position`);
  assert(Math.hypot(a.x, a.y) > a.r + STUMP.r, `${a.id} overlaps the stump`);
  for (const b of placed.slice(i + 1)) assert(Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r, `${a.id} and ${b.id} overlap`);
});
const { stamped, page } = require("../tools/stamp.js");
const html = require("node:fs").readFileSync(page, "utf8");
assert(html === stamped(html), "index.html points at old file versions: run `npm run stamp`");

console.log(`OK: ${SKILLS.length} skills, ${SKILLS.reduce((n, s) => n + s.requires.length, 0)} links, ${HELPS.length} helps, ${graph.roots.length} starting points`);
