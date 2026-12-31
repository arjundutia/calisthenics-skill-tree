/*
 * Places the skills as a web around a central stump. No DOM, so tests can load it in Node.
 *
 * Each branch starts in its own slice of the circle, basics near the middle. Then the circles
 * push apart and the links pull together until the web settles. There is no randomness, so the
 * map looks the same on every visit.
 */
const STUMP = { x: 0, y: 0, r: 88 };

function curve(a, b, bend) {
  const mx = (a.x + b.x) / 2 - (b.y - a.y) * bend, my = (a.y + b.y) / 2 + (b.x - a.x) * bend;
  return (t) => {
    const u = 1 - t;
    return { x: u * u * a.x + 2 * u * t * mx + t * t * b.x, y: u * u * a.y + 2 * u * t * my + t * t * b.y };
  };
}

function layoutWeb(skills, branches, graph, helps = []) {
  const nodes = [];
  const byId = new Map();
  let turn = -Math.PI * 0.72;
  for (const branch of Object.keys(branches)) {
    const members = skills.filter((s) => s.branch === branch);
    if (!members.length) continue;
    const slice = (Math.PI * 2 * (members.length + 5)) / (skills.length + 5 * Object.keys(branches).length);
    const lanes = Math.max(...members.map((s) => s.lane)) + 1;
    for (const s of members) {
      const d = graph.depth.get(s.id);
      const angle = turn + slice * ((s.lane + 0.5) / lanes);
      const far = 205 + d * 118;
      const n = {
        id: s.id, d, angle, far,
        r: 47 + Math.min(graph.unlocks.get(s.id).length, 7) * 2.6, // hubs are bigger
        x: Math.cos(angle) * far * 1.12, y: Math.sin(angle) * far * 0.92,
      };
      nodes.push(n);
      byId.set(s.id, n);
    }
    turn += slice;
  }
  const links = [];
  for (const s of skills) for (const r of s.requires) links.push([byId.get(r), byId.get(s.id)]);

  const STEPS = 420;
  for (let step = 0; step < STEPS; step++) {
    const heat = 1 - step / STEPS;
    for (const [a, b] of links) {
      const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1;
      const pull = ((dist - (a.r + b.r + 44)) / dist) * 0.07 * heat;
      a.x += dx * pull; a.y += dy * pull; b.x -= dx * pull; b.y -= dy * pull;
      // Slide circles off links they do not belong to.
      const len2 = dist * dist;
      for (const n of nodes) {
        if (n === a || n === b) continue;
        const t = ((n.x - a.x) * dx + (n.y - a.y) * dy) / len2;
        if (t < 0.05 || t > 0.95) continue;
        const ox = n.x - (a.x + dx * t), oy = n.y - (a.y + dy * t), off = Math.hypot(ox, oy) || 1;
        const need = n.r + 14 - off;
        if (need > 0) { const k = (need / off) * 0.09; n.x += ox * k; n.y += oy * k; }
      }
    }
    for (const n of nodes) {
      const hold = (n.d ? 0.03 : 0.25) * heat; // starting skills stay close to the stump
      const far = 205 + n.d * 88;
      const dist = Math.hypot(n.x, n.y) || 1;
      n.x += (n.x / dist) * (far - dist) * hold + (Math.cos(n.angle) * dist - n.x) * hold * 0.35;
      n.y += (n.y / dist) * (far - dist) * hold + (Math.sin(n.angle) * dist - n.y) * hold * 0.35;
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r + 24;
          if (Math.abs(dx) > min || Math.abs(dy) > min) continue;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < min) {
            const k = ((min - dist) / dist) * 0.5;
            a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k;
          }
        }
        const dist = Math.hypot(a.x, a.y) || 1, min = a.r + STUMP.r + 40;
        if (dist < min) { a.x *= min / dist; a.y *= min / dist; }
      }
    }
  }

  for (const n of nodes) n.x *= 1.15; // most screens are wider than tall

  // Bend each link the way that passes under the fewest other circles.
  const route = (a, b, i) => {
    let best = null;
    for (const size of [0.1, 0.2, 0.32, 0.45]) for (const side of i % 2 ? [1, -1] : [-1, 1]) {
      const at = curve(a, b, size * side);
      let hits = 0;
      for (const n of nodes) {
        if (n === a || n === b) continue;
        for (let t = 0.08; t < 0.95; t += 0.06) { const p = at(t); if (Math.hypot(p.x - n.x, p.y - n.y) < n.r + 4) { hits++; break; } }
      }
      if (a !== STUMP) for (let t = 0.1; t < 0.95; t += 0.06) { const p = at(t); if (Math.hypot(p.x, p.y) < STUMP.r) { hits++; break; } }
      if (!best || hits < best.hits) best = { hits, bend: size * side };
      if (!best.hits) return best;
    }
    return best;
  };
  const edges = [
    ...graph.roots.map((id) => ({ from: null, to: id })),
    ...skills.flatMap((s) => s.requires.map((r) => ({ from: r, to: s.id }))),
  ].map((e, i) => {
    const { hits, bend } = route(e.from ? byId.get(e.from) : STUMP, byId.get(e.to), i);
    return { ...e, bend, hits };
  });

  // One line per pair, even if the two help each other. These don't move the circles.
  const pairs = helps.filter(([a, b], i) => !helps.slice(0, i).some(([c, d]) => c === b && d === a));
  const helpEdges = pairs.map(([from, to], i) => ({ from, to, bend: route(byId.get(from), byId.get(to), i).bend }));

  return { nodes: byId, edges, helpEdges };
}

if (typeof module !== "undefined") module.exports = { layoutWeb, curve, STUMP };
