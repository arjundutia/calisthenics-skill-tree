(() => {
  const graph = buildGraph(SKILLS, HELPS);
  const { byId, unlocks, depth } = graph;
  const $ = (id) => document.getElementById(id);
  const forest = $("forest"), world = $("world"), panel = $("panel");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const STORE = "calisthenics-skill-tree:done";

  // ---------- state ----------
  let openTab = "ready"; // what the start panel shows: ready, done or muscles
  let openMuscle = null; // muscle picked in the body diagram
  let helpOpen = false; // "How the web works" is unfolded
  let hardFirst = false; // order of both lists
  try { hardFirst = localStorage.getItem(`${STORE}:sort`) === "hard"; } catch { /* easiest first */ }
  let showAll = false; // the whole web is open
  let selected = null;
  let done = new Set(load());

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE) || "[]").filter((id) => byId.has(id)); }
    catch { return []; }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify([...done])); } catch { /* private mode: progress lasts until reload */ }
  }
  const rank = (s) => RANKS[Math.ceil(s.level / 2) - 1];
  const rankKey = `<span class="ranks-row">${RANKS.map((r) => `<span><i class="rim" style="--rank:${r.color}"></i>${r.name}</span>`).join("")}</span>`;
  const isReady = (id) => !done.has(id) && byId.get(id).requires.every((r) => done.has(r));
  const status = (id) => (done.has(id) ? "done" : isReady(id) ? "ready" : "later");
  const list = (names) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

  // ---------- build the web ----------
  const web = layoutWeb(SKILLS, BRANCHES, graph, HELPS);
  const at = (id) => (id ? web.nodes.get(id) : STUMP);
  const SVG = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs) => {
    const el = document.createElementNS(SVG, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  };
  /* A soft line through points, instead of straight pieces. */
  const flow = (pts) => pts.slice(1).map((p, i) => {
    const q = pts[i + 2];
    return q ? `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}` : `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  }).join("");
  const outline = (there, back) => `M${there[0].map((v) => v.toFixed(1)).join(" ")}${flow(there)}L${back[0].map((v) => v.toFixed(1)).join(" ")}${flow(back)}Z`;
  const smooth = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");

  /* The stretch of a curve outside the circles at both ends. Circles can be see-through,
     so nothing should run underneath them. */
  function between(on, a, b, ra, rb) {
    let t0 = 0, t1 = 1;
    while (t0 < 0.48 && Math.hypot(on(t0).x - a.x, on(t0).y - a.y) < ra) t0 += 0.01;
    while (t1 > 0.52 && Math.hypot(on(t1).x - b.x, on(t1).y - b.y) < rb) t1 -= 0.01;
    return [t0, t1];
  }
  const KNOT = 0.36; // size of a closed skill, as in style.css
  function thinLine(e, openIds) {
    const a = at(e.from), b = at(e.to), on = curve(a, b, e.bend);
    const size = (id, p) => (!id || openIds.has(id) ? p.r : p.r * KNOT) - 1;
    const [t0, t1] = between(on, a, b, size(e.from, a), size(e.to, b));
    return smooth(Array.from({ length: 17 }, (_, i) => { const p = on(t0 + ((t1 - t0) * i) / 16); return [p.x, p.y]; }));
  }

  /* A root is a filled shape along a curve: thick at the older end, thin at the newer, a bit lumpy. */
  function rootShape(a, b, bend, w0, w1, seed) {
    const full = curve(a, b, bend), [t0, t1] = between(full, a, b, a.r - 5, b.r - 5);
    const on = (t) => full(t0 + (t1 - t0) * t), left = [], right = [], mossTop = [], mossLow = [], leaves = [];
    const length = Math.hypot(b.x - a.x, b.y - a.y) * (t1 - t0), N = Math.max(5, Math.round(length / 13)), every = Math.max(2, Math.round(30 / (length / N)));
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = on(t), q = on(Math.min(1, t + 0.01)), o = on(Math.max(0, t - 0.01));
      const len = Math.hypot(q.x - o.x, q.y - o.y) || 1;
      let nx = -(q.y - o.y) / len, ny = (q.x - o.x) / len;
      const w = ((w0 + (w1 - w0) * t) / 2) * (1 + 0.13 * Math.sin(t * length * 0.05 + seed) + 0.06 * Math.sin(t * length * 0.12 + seed * 2) + 0.45 * Math.exp((-t * length) / 14));
      left.push([p.x + nx * w, p.y + ny * w]);
      right.unshift([p.x - nx * w, p.y - ny * w]);
      if (ny > 0) { nx = -nx; ny = -ny; } // moss sits on the upper side
      const m = Math.max(0, Math.sin(t * length * 0.035 + seed * 3)) * w;
      mossTop.push([p.x + nx * (w + 1), p.y + ny * (w + 1)]);
      mossLow.unshift([p.x + nx * (w - m * 1.1), p.y + ny * (w - m * 1.1)]);
      if (i % every === 1) {
        const side = i % (every * 2) === 1 ? 1 : -1, turn = (Math.atan2(q.y - o.y, q.x - o.x) * 180) / Math.PI + side * 48;
        const tip = { x: p.x + Math.cos((turn * Math.PI) / 180) * 26, y: p.y + Math.sin((turn * Math.PI) / 180) * 26 };
        if ([a, b].some((c) => Math.hypot(tip.x - c.x, tip.y - c.y) < c.r + 4 || Math.hypot(p.x - c.x, p.y - c.y) < c.r + 4)) continue;
        leaves.push(`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${turn.toFixed(0)}) translate(${(w * 0.6).toFixed(1)} 0)`);
      }
    }
    return { body: outline(left, right), moss: outline(mossTop, mossLow), leaves };
  }

  const links = web.edges.map((e, i) => {
    const a = at(e.from), b = at(e.to), d = e.from ? depth.get(e.from) + 1 : 0;
    const shape = rootShape(a, b, e.bend, Math.max(9, 24 - d * 2.2), Math.max(6, 16 - d * 1.5), i * 1.3);
    const el = svg("g", { class: "link" });
    const thick = svg("g", { class: "thick" }), leaves = svg("g", { class: "leaves" });
    thick.append(svg("path", { class: "root", d: shape.body }), svg("path", { class: "fuzz", d: shape.moss }));
    for (const t of shape.leaves) leaves.append(svg("path", { class: "leaf", d: "M0 0Q9 -10 24 0Q9 10 0 0Z", transform: t }));
    const rootlet = svg("path", { class: "rootlet" });
    el.append(rootlet, thick, leaves);
    return { ...e, el, rootlet };
  });
  const byDepth = (id) => (id ? depth.get(id) : -1);
  [...links].sort((a, b) => byDepth(b.from) - byDepth(a.from)).forEach((l) => $("roots").append(l.el));

  // "Helps with" links: dashed threads lying over the roots.
  const threads = web.helpEdges.map((e) => {
    const el = svg("g", { class: "thread" });
    el.append(svg("path", { class: "under" }), svg("path", { class: "dash" }));
    $("roots").append(el);
    return { ...e, el };
  });

  const els = new Map();
  const SPROUT = `<svg class="sprout" viewBox="-16 -20 32 22" aria-hidden="true"><path d="M0 1V-6"/><path d="M0 -5Q-14 -4 -14 -17Q0 -17 0 -5Z"/><path d="M0 -5Q14 -4 14 -17Q0 -17 0 -5Z"/></svg>`;
  // Words like "push-up" and "L-sit" stay on one line; "Chest-to-bar" may break.
  const ONE_HYPHEN = /(?<![\w-])(\w+)-(\w+)(?![\w-])/g;
  function makeNode(p, name, classes, size) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = classes;
    Object.assign(b.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.r * 2}px`, height: `${p.r * 2}px`, fontSize: `${size}px` });
    const label = document.createElement("span");
    label.textContent = name.replace(ONE_HYPHEN, "$1-\u2060$2");
    b.append(label);
    if (classes === "node") b.insertAdjacentHTML("beforeend", SPROUT);
    return b;
  }
  const stump = makeNode(STUMP, "Start here", "node stump", 30);
  stump.setAttribute("aria-label", "Start here: back to the starting skills");
  stump.addEventListener("click", () => { if (!dragged) { deselect(); moveTo(home()); } });
  $("nodes").append(stump);
  // Column order keeps Tab moving from basics to advanced.
  [...SKILLS].sort((a, b) => depth.get(a.id) - depth.get(b.id)).forEach((s, i) => {
    const p = at(s.id), longest = Math.max(...s.name.replace(ONE_HYPHEN, "$1_$2").split(/[\s-]/).map((w) => w.length));
    const b = makeNode(p, s.name, "node", Math.min(p.r * 0.42, (p.r * 3.15) / longest, s.name.length > 19 ? 17.5 : 21.5));
    b.dataset.id = s.id;
    b.style.setProperty("--rank", rank(s).color);
    b.dataset.alt = i % 2 ? "alt" : "";
    b.addEventListener("click", () => { if (!dragged) press(s.id); });
    els.set(s.id, b);
    $("nodes").append(b);
  });

  // Branch names sit just outside their part of the web, clear of every circle.
  const labelBoxes = [], labelEls = new Map();
  for (const [key, branch] of Object.entries(BRANCHES)) {
    const members = SKILLS.filter((s) => s.branch === key).map((s) => at(s.id));
    if (!members.length) continue;
    const angle = Math.atan2(members.reduce((n, p) => n + p.y, 0), members.reduce((n, p) => n + p.x, 0));
    const w = branch.name.length * 17 + 16, h = 42;
    const blocked = (x, y) => [...web.nodes.values()].some((p) => Math.abs(p.x - x) < w + p.r && Math.abs(p.y - y) < h + p.r)
      || labelBoxes.some((l) => Math.abs(l.x - x) < w + l.w && Math.abs(l.y - y) < h + l.h);
    let far = 300;
    while (blocked(Math.cos(angle) * far, Math.sin(angle) * far)) far += 12;
    const spot = { x: Math.cos(angle) * far, y: Math.sin(angle) * far, w, h };
    labelBoxes.push(spot);
    const el = document.createElement("button");
    el.type = "button";
    el.className = "label";
    el.textContent = branch.name;
    labelEls.set(key, el);
    el.addEventListener("click", () => {
      if (dragged) return;
      deselect(); // so nothing in the section is dimmed
      moveTo(frameBox(box([...members, spot]), 0.12, 1.15));
    });
    Object.assign(el.style, { left: `${spot.x}px`, top: `${spot.y}px` });
    $("labels").append(el);
  }

  // ---------- drawing ----------
  function paint() {
    const { open, shown } = graph.grown(done, selected);
    const trail = selected ? graph.ancestors(selected) : new Set();
    const next = new Set(selected ? unlocks.get(selected) : []);
    const related = new Set(selected ? graph.related(selected) : []);
    world.classList.toggle("focused", !!selected);
    // Finished skills shrink to a knot, unless the whole web is open.
    const tucked = new Set(SKILLS.map((s) => s.id).filter((id) => !showAll && graph.finished(done, id)
      && id !== selected && !next.has(id) && !related.has(id)));
    const openIds = new Set();
    for (const s of SKILLS) {
      const el = els.get(s.id), st = status(s.id), grown = (showAll || shown.has(s.id)) && !tucked.has(s.id);
      const on = { alt: el.dataset.alt, bud: !grown, selected: s.id === selected, trail: trail.has(s.id), next: next.has(s.id), related: related.has(s.id) };
      el.className = ["node", st, ...Object.keys(on).filter((k) => on[k])].join(" ");
      if (grown) openIds.add(s.id);
      el.tabIndex = grown ? 0 : -1;
      el.title = grown ? "" : `${s.name} (${s.level}/10)`;
      const words = { done: "you can do it", ready: "ready to train", later: "needs earlier skills" }[st];
      el.setAttribute("aria-label", `${s.name}, difficulty ${s.level} of 10, ${words}`);
      el.setAttribute("aria-pressed", s.id === selected);
    }
    for (const l of links) {
      const isTrail = selected && (l.to === selected || trail.has(l.to));
      const grown = (showAll || isTrail || !l.from || open.has(l.from)) && !tucked.has(l.from) && !tucked.has(l.to);
      l.el.setAttribute("class", `link${done.has(l.to) ? " earned" : ""}${grown ? " grown" : ""}${l.from && l.from === selected ? " next" : isTrail ? " trail" : ""}`);
    }
    for (const l of links) l.rootlet.setAttribute("d", thinLine(l, openIds));
    for (const t of threads) {
      const d = thinLine(t, openIds);
      for (const path of t.el.children) path.setAttribute("d", d);
      const on = selected && (t.from === selected || t.to === selected);
      const seen = (showAll || (shown.has(t.from) && shown.has(t.to))) && !tucked.has(t.from) && !tucked.has(t.to);
      t.el.setAttribute("class", `thread${seen ? " seen" : ""}${on ? " on" : ""}`);
    }
    // A section's name takes the color of the hardest skill done in it.
    for (const [key, el] of labelEls) {
      const best = SKILLS.filter((s) => s.branch === key && done.has(s.id)).sort((a, b) => b.level - a.level)[0];
      el.style.color = best ? rank(best).color : "";
      el.title = `${BRANCHES[key].name}: ${best ? `${rank(best).name} (hardest done: ${best.name}, ${best.level}/10)` : "nothing done yet"}. Click to zoom in`;
    }
    $("progress").querySelector("span").innerHTML = `<b>${done.size}</b> of ${SKILLS.length} skills done`;
    $("progress").querySelector("i").style.width = `${(done.size / SKILLS.length) * 100}%`;
    $("toggle-all").textContent = showAll ? "Fold it back up" : "Show whole web";
  }

  // ---------- camera ----------
  let cam = { x: 0, y: 0, k: 1 }, frame = 0;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  function setCam(c) { cam = c; world.style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.k})`; }
  const stopCam = () => cancelAnimationFrame(frame);

  function moveTo(goal) {
    stopCam();
    const to = bounded(goal);
    if (reduceMotion.matches || document.hidden) return setCam(to);
    const from = { ...cam }, t0 = performance.now();
    const tick = (now) => {
      const p = clamp((now - t0) / 480, 0, 1), t = 1 - (1 - p) ** 3;
      setCam({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, k: from.k + (to.k - from.k) * t });
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  function box(circles) {
    return {
      x0: Math.min(...circles.map((c) => c.x - (c.w || c.r))), x1: Math.max(...circles.map((c) => c.x + (c.w || c.r))),
      y0: Math.min(...circles.map((c) => c.y - (c.h || c.r))), y1: Math.max(...circles.map((c) => c.y + (c.h || c.r))),
    };
  }
  /* How much of the map's height is clear of the key and zoom buttons at the bottom. */
  function clearHeight() {
    const top = forest.getBoundingClientRect().top;
    const covers = [$("legend"), $("zoom")].map((el) => el.getBoundingClientRect()).filter((r) => r.height);
    return Math.min(forest.clientHeight, ...covers.map((r) => r.top - top));
  }
  /* Center a box in the clear part of the map. */
  function frameBox(b, lo, hi) {
    const w = forest.clientWidth, m = Math.min(28, w * 0.05), h = clearHeight();
    const k = clamp(Math.min((w - m * 2) / (b.x1 - b.x0), (h - m * 2) / (b.y1 - b.y0)), lo, hi);
    return { k, x: w / 2 - ((b.x0 + b.x1) / 2) * k, y: h / 2 - ((b.y0 + b.y1) / 2) * k };
  }
  const home = () => frameBox(box([STUMP, ...graph.roots.map(at)]), 0.3, 1);
  // Everything you have done, with the branches growing from it. With nothing done yet, that is the start.
  const mine = () => frameBox(box([STUMP, ...[...graph.grown(done, null).shown].map(at)]), 0.12, 1);
  const all = () => frameBox(box([...web.nodes.values(), ...labelBoxes]), 0.12, 1);
  /* Show a skill with what it leads to, plus the skills it helps when they fit without getting tiny. */
  function focusOn(id) {
    const main = [id, ...unlocks.get(id), ...byId.get(id).requires.slice(0, 1)];
    const near = frameBox(box(main.map(at)), 0.3, 1.15);
    const wide = frameBox(box([...main, ...graph.related(id)].map(at)), 0.1, 1.15);
    return wide.k >= Math.min(near.k, 0.62) ? wide : near;
  }

  /* Keep the web on screen. Its edges can come in by up to 30% of the map, which leaves room to
     look at the outermost skills, and at least one skill always stays fully in view. */
  const webBox = box([...web.nodes.values(), ...labelBoxes]);
  function bounded({ x, y, k }) {
    const w = forest.clientWidth, h = clearHeight();
    const hold = (at, lo, hi, size) => {
      const a = size * 0.3 - lo * k, b = size * 0.7 - hi * k;
      return clamp(at, Math.min(a, b), Math.max(a, b));
    };
    x = hold(x, webBox.x0, webBox.x1, w);
    y = hold(y, webBox.y0, webBox.y1, h);
    let best = null;
    for (const p of web.nodes.values()) {
      const r = p.r * k, px = p.x * k + x, py = p.y * k + y;
      const dx = clamp(px, Math.min(r, w / 2), Math.max(w - r, w / 2)) - px, dy = clamp(py, Math.min(r, h / 2), Math.max(h - r, h / 2)) - py;
      const far = Math.hypot(dx, dy);
      if (!best || far < best.far) best = { far, dx, dy };
      if (!far) break;
    }
    return { k, x: x + best.dx, y: y + best.dy };
  }

  function zoomAt(px, py, factor) {
    stopCam();
    // Never smaller than the whole web just fitting on screen.
    const k = clamp(cam.k * factor, Math.min(all().k, cam.k), 2.2);
    setCam(bounded({ k, x: px - ((px - cam.x) * k) / cam.k, y: py - ((py - cam.y) * k) / cam.k }));
  }

  // ---------- actions ----------
  /* Leaving a skill, by clicking it again, another one or the bare ground, folds it away unless it is done. */
  const press = (id) => (id === selected ? deselect() : select(id));
  function select(id) {
    selected = id;
    history.replaceState(null, "", `#${id}`);
    renderPanel();
    panel.scrollTop = 0;
    paint();
    moveTo(focusOn(id));
  }
  function deselect() {
    selected = null;
    history.replaceState(null, "", location.pathname + location.search);
    renderPanel();
    panel.scrollTop = 0;
    paint();
  }
  function toggleDone(id) {
    if (done.has(id)) {
      done.delete(id);
    } else {
      const extra = [...graph.ancestors(id)].filter((a) => !done.has(a));
      [id, ...extra].forEach((a) => done.add(a));
      if (extra.length) toast(`Also marked ${extra.length} earlier ${extra.length === 1 ? "skill" : "skills"} as done`);
    }
    save();
    renderPanel();
    paint();
    panel.querySelector(".mark")?.focus({ preventScroll: true });
  }
  let toastTimer;
  function toast(text) {
    $("toast").textContent = text;
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.remove("show"), 3500);
  }

  // ---------- side panel ----------
  const icon = (d) => `<svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
  const row = (id, note) => {
    const s = byId.get(id);
    return `<li><button type="button" class="go" data-go="${id}"><i class="rim" style="--rank:${rank(s).color}"></i><span>${s.name}${note ? `<small>${note}</small>` : ""}</span><em aria-label="difficulty ${s.level} of 10">${s.level}</em></button></li>`;
  };

  const helpList = (title, items) => (items.length ? `<h3 class="help">${title}</h3><ul>${items.map((h) => row(h.id, h.why)).join("")}</ul>` : "");

  // ---------- muscles ----------
  /* How far someone has come with a muscle: the hardest done skill that uses it. Muscles that only
     help in a skill get credit for two levels less than the ones doing the main work. */
  function muscleLevel(id) {
    let best = { level: 0 };
    for (const s of SKILLS) if (done.has(s.id)) {
      const { main, also } = SKILL_MUSCLES[s.id];
      const level = main.includes(id) ? s.level : also.includes(id) ? Math.max(1, s.level - 2) : 0;
      if (level > best.level) best = { level, skill: s, helps: !main.includes(id) };
    }
    return best;
  }
  const names = (ids) => ids.map((id) => MUSCLES[id]).join(", ");

  function skillMuscles(s) {
    const { main, also } = SKILL_MUSCLES[s.id];
    const paintPlate = (id) => (main.includes(id) ? { color: "#b9d85f" } : also.includes(id) ? { color: "#66803a" } : { color: "#5a4a35" });
    return `<h3>Muscles</h3><div class="works">${drawBody(paintPlate, `Muscles used: ${names([...main, ...also])}`)}
      <dl><dt><i style="background:#b9d85f"></i>Main</dt><dd>${names(main)}</dd><dt><i style="background:#66803a"></i>Also working</dt><dd>${names(also)}</dd></dl></div>`;
  }

  function muscleTab() {
    const levels = new Map(Object.keys(MUSCLES).map((id) => [id, muscleLevel(id)]));
    const colorOf = (level) => (level ? rank({ level }).color : "#5a4a35");
    const order = [...levels].sort(([, a], [, b]) => b.level - a.level);
    const detail = (id, best) => {
      const train = SKILLS.filter((s) => isReady(s.id) && SKILL_MUSCLES[s.id].main.includes(id)).sort((a, b) => a.level - b.level);
      return `<div class="muscle-detail"><p class="soft">${best.skill ? `${best.helps ? `Helps in ${best.skill.name} (${best.skill.level}/10, counted as ${best.level})` : `Hardest done: ${best.skill.name} (${best.skill.level}/10)`}` : "No skills done with this muscle yet."}</p>
        ${train.length ? `<p class="soft">Ready to train:</p><ul>${train.map((s) => row(s.id)).join("")}</ul>` : `<p class="soft">Nothing is ready to train with this as a main muscle.</p>`}</div>`;
    };
    return `<p class="soft">Colored by the hardest skill you have done with each muscle. Skills where it only helps count for less. Click one for details.</p>
      ${drawBody((id) => ({ color: colorOf(levels.get(id).level), className: id === openMuscle ? "picked" : "" }), "Your level for each muscle, listed below")}
      <ul class="muscles">${order.map(([id, best]) => `<li><button type="button" class="go" id="muscle-${id}" data-muscle="${id}" aria-expanded="${id === openMuscle}"><i class="rim" style="--rank:${colorOf(best.level)}"></i><span>${MUSCLES[id]}</span><em>${best.level ? rank(best).name : "Not started"}</em></button>${id === openMuscle ? detail(id, best) : ""}</li>`).join("")}</ul>`;
  }

  function renderPanel() {
    if (!selected) {
      const sorted = (list) => list.sort((a, b) => (hardFirst ? b.level - a.level : a.level - b.level));
      const ready = sorted(SKILLS.filter((s) => isReady(s.id))), finished = sorted(SKILLS.filter((s) => done.has(s.id)));
      const shown = openTab === "done" ? finished : ready;
      const tab = (id, name, list) => `<button type="button" role="tab" id="tab-${id}" data-tab="${id}" aria-controls="tab-panel" aria-selected="${openTab === id}" tabindex="${openTab === id ? 0 : -1}">${name}${list ? ` <span>${list.length}</span>` : ""}</button>`;
      const sortButton = `<button type="button" id="sort" aria-label="Sorted ${hardFirst ? "hardest" : "easiest"} first. Switch the order">${icon("M6 16V4M3 7l3-3 3 3M14 4v12M11 13l3 3 3-3")}${hardFirst ? "Hardest first" : "Easiest first"}</button>`;
      panel.innerHTML = `
        <h2>${done.size ? "What to train next" : "Pick a starting point"}</h2>
        <p>Click a skill to see what grows from it. Mark the ones you can do and they turn to moss.</p>
        <details${helpOpen ? " open" : ""}><summary>How the web works</summary>
          <p>Pale wood is ready to train. Faded wood needs earlier skills first. The small knots are skills you haven't opened yet.</p>
          <p>A skill you have done shrinks to a mossy knot once you can do everything it leads to. "Show whole web" opens them all.</p>
          <p>Each section's name takes the color of the hardest skill you have done in it. Click a name to zoom in.</p>
        </details>
        <div class="panel-ranks"><h3>Rim color shows difficulty</h3>${rankKey}<p class="soft"><i class="dashes"></i> A dashed line means one skill helps with another.</p></div>
        <div class="tabs" role="tablist" aria-label="Your skills">
          ${tab("ready", "Ready to train", ready)}${tab("done", "Skills done", finished)}${tab("muscles", "Muscles")}
        </div>
        <div id="tab-panel" role="tabpanel" aria-labelledby="tab-${openTab}">
          ${openTab === "muscles" ? muscleTab() : shown.length ? `${sortButton}<ul>${shown.map((s) => row(s.id)).join("")}</ul>` : `<p>${openTab === "done" ? "Nothing here yet. Click a skill you can do and press \"I can do this\"." : "You have done every skill in the web."}</p>`}
          ${openTab === "done" && done.size ? `<button type="button" class="plain" id="reset">Clear my progress</button>` : ""}
        </div>
        <p class="soft" style="margin-top:28px">This is a guide, not medical advice. Warm up, and stop if a joint hurts, especially elbows and shoulders on straight-arm skills.</p>`;
      return;
    }
    const s = byId.get(selected), next = unlocks.get(s.id);
    const nextNote = (id) => {
      const others = byId.get(id).requires.filter((r) => r !== s.id && !done.has(r)).map((r) => byId.get(r).name);
      return others.length ? `Also needs ${list(others)}` : "";
    };
    panel.innerHTML = `
      <div class="crumbs"><button type="button" id="back">${icon("M12 4l-6 6 6 6")}All skills</button><span>${BRANCHES[s.branch].name}</span></div>
      <h2>${s.name}</h2>
      <p class="level" style="--rank:${rank(s).color}">
        <span>Difficulty ${s.level} of 10: <b>${rank(s).name}</b></span>
        <span class="pips" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i${i < s.level ? ' class="on"' : ""}></i>`).join("")}</span>
      </p>
      ${drawFigure(POSES[s.id], s.name)}
      <p>${s.how}</p>
      <button type="button" class="mark ${done.has(s.id) ? "on" : ""}" data-mark="${s.id}">${done.has(s.id) ? "Mark as not done" : `${icon("M4 10.5l4 4 8-9")}I can do this`}</button>
      ${skillMuscles(s)}
      <h3>${next.length ? "Leads to" : "End of this line"}</h3>
      ${next.length ? `<ul>${next.map((id) => row(id, nextNote(id))).join("")}</ul>` : `<p style="margin:0" class="soft">No other skill in the web requires this one.</p>`}
      ${helpList("Helps with", graph.helping.get(s.id))}
      ${s.requires.length ? `<h3>Get these first</h3><ul>${s.requires.map((id) => row(id, done.has(id) ? "Done" : "")).join("")}</ul>` : ""}
      ${helpList("Not required, but these help", graph.helpedBy.get(s.id))}`;
  }

  /* Redraw the start panel without losing the reader's place or the keyboard focus. */
  function redraw(focusId) {
    const top = panel.scrollTop;
    renderPanel();
    panel.scrollTop = top;
    $(focusId).focus({ preventScroll: true });
  }
  panel.addEventListener("toggle", (e) => { helpOpen = e.target.open; }, true);
  panel.addEventListener("keydown", (e) => {
    if (!e.target.dataset.tab || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const tabs = ["ready", "done", "muscles"];
    openTab = tabs[(tabs.indexOf(openTab) + (e.key === "ArrowRight" ? 1 : 2)) % 3];
    redraw(`tab-${openTab}`);
  });
  panel.addEventListener("click", (e) => {
    const t = e.target.closest("button, .muscles, #tab-panel .plate");
    if (!t) return;
    if (t.dataset.muscle) {
      openMuscle = openMuscle === t.dataset.muscle ? null : t.dataset.muscle;
      const fromBody = !t.id;
      redraw(`muscle-${t.dataset.muscle}`);
      if (fromBody && openMuscle) $(`muscle-${openMuscle}`).scrollIntoView({ block: "nearest" });
    }
    else if (t.dataset.go) { select(t.dataset.go); panel.focus({ preventScroll: true }); }
    else if (t.dataset.mark) toggleDone(t.dataset.mark);
    else if (t.id === "back") { deselect(); moveTo(home()); }
    else if (t.id === "sort") {
      hardFirst = !hardFirst;
      try { localStorage.setItem(`${STORE}:sort`, hardFirst ? "hard" : "easy"); } catch { /* lasts until reload */ }
      redraw("sort");
    }
    else if (t.dataset.tab) { openTab = t.dataset.tab; redraw(t.id); }
    else if (t.id === "reset") {
      // Second click confirms, so one slip can't wipe everything.
      if (!t.dataset.sure) { t.dataset.sure = "1"; t.textContent = "Click again to clear everything"; return; }
      done = new Set(); save(); renderPanel(); paint();
    }
  });

  // ---------- header ----------
  document.querySelector("#legend .ranks").innerHTML = `Difficulty: ${rankKey}`;
  $("skill-names").innerHTML = SKILLS.map((s) => `<option value="${s.name}">`).join("");
  const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, ""); // "pullup" finds "Pull-up"
  function find(exact) {
    const q = plain($("search-input").value);
    if (!q) return;
    const hit = SKILLS.find((s) => plain(s.name) === q)
      || (!exact && (SKILLS.find((s) => plain(s.name).startsWith(q)) || SKILLS.find((s) => plain(s.name).includes(q))));
    if (hit) { select(hit.id); $("search-input").value = ""; }
    else if (!exact) toast(`No skill matches "${$("search-input").value.trim()}"`);
  }
  $("search").addEventListener("submit", (e) => { e.preventDefault(); find(false); });
  // Picking a suggestion has no key press behind it; typing a full name does, and waits for Enter.
  $("search-input").addEventListener("input", (e) => { if (!e.inputType || e.inputType === "insertReplacementText") find(true); });
  $("toggle-all").addEventListener("click", () => {
    showAll = !showAll;
    deselect();
  });


  /* Hide or show the side panel. The map keeps its place and just gains or gives up room. */
  function setPanel(on) {
    document.body.classList.toggle("no-panel", !on);
    const label = on ? "Hide details" : "Show details";
    $("toggle-panel").title = label;
    $("toggle-panel").setAttribute("aria-label", label);
    $("toggle-panel").setAttribute("aria-expanded", on);
  }
  $("toggle-panel").addEventListener("click", () => {
    const on = document.body.classList.contains("no-panel");
    setPanel(on);
    stopCam();
    setCam(bounded(cam)); // only moves if the new size would leave the web off screen
    try { localStorage.setItem(`${STORE}:panel`, on ? "1" : "0"); } catch { /* lasts until reload */ }
  });

  // ---------- pan and zoom ----------
  const pointers = new Map();
  let dragged = false, startAt = null;
  const local = (e) => { const r = forest.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  forest.addEventListener("pointerdown", (e) => {
    if (e.target.closest("#zoom, #toggle-panel")) return;
    pointers.set(e.pointerId, local(e));
    document.body.classList.add("panning");
    if (pointers.size === 1) { dragged = false; startAt = local(e); }
  });
  addEventListener("pointermove", (e) => {
    const was = pointers.get(e.pointerId);
    if (!was) return;
    const now = local(e);
    if (!dragged && Math.hypot(now.x - startAt.x, now.y - startAt.y) < 5 && pointers.size === 1) return;
    if (!dragged) { dragged = true; forest.classList.add("dragging"); stopCam(); }
    if (pointers.size === 1) setCam(bounded({ ...cam, x: cam.x + now.x - was.x, y: cam.y + now.y - was.y }));
    else {
      const other = [...pointers].find(([id]) => id !== e.pointerId)[1];
      const d0 = Math.hypot(was.x - other.x, was.y - other.y), d1 = Math.hypot(now.x - other.x, now.y - other.y);
      if (d0 > 0) zoomAt(other.x, other.y, d1 / d0);
    }
    pointers.set(e.pointerId, now);
  });
  const release = (e) => {
    pointers.delete(e.pointerId);
    if (!pointers.size) { document.body.classList.remove("panning"); forest.classList.remove("dragging"); setTimeout(() => { dragged = false; }); }
  };
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  forest.addEventListener("wheel", (e) => {
    e.preventDefault();
    const p = local(e);
    zoomAt(p.x, p.y, Math.exp(-clamp(e.deltaY, -80, 80) * (e.ctrlKey ? 0.01 : 0.0025)));
  }, { passive: false });
  const zoomCenter = (f) => zoomAt(forest.clientWidth / 2, forest.clientHeight / 2, f);
  $("zoom-in").addEventListener("click", () => zoomCenter(1.25));
  $("zoom-out").addEventListener("click", () => zoomCenter(0.8));
  $("zoom-fit").addEventListener("click", () => moveTo(all()));
  $("zoom-done").addEventListener("click", () => {
    if (!done.size) return toast("Mark a skill as done first");
    deselect(); // so nothing you have done is dimmed
    moveTo(mine());
  });

  forest.addEventListener("click", (e) => {
    if (selected && !dragged && !e.target.closest(".node, .label, #zoom, #legend, #toggle-panel")) deselect();
  });

  // The browser may scroll the map to a focused skill; undo that and move the camera instead.
  forest.addEventListener("scroll", () => { forest.scrollTop = forest.scrollLeft = 0; });
  $("nodes").addEventListener("focusin", (e) => {
    const el = e.target;
    if (!el.matches(":focus-visible")) return;
    const r = el.getBoundingClientRect(), c = forest.getBoundingClientRect(), m = 20;
    const dx = r.left < c.left + m ? c.left + m - r.left : r.right > c.right - m ? c.right - m - r.right : 0;
    const dy = r.top < c.top + m ? c.top + m - r.top : r.bottom > c.bottom - m ? c.bottom - m - r.bottom : 0;
    if (dx || dy) { stopCam(); setCam(bounded({ ...cam, x: cam.x + dx, y: cam.y + dy })); }
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && selected) deselect(); });
  addEventListener("resize", () => { stopCam(); setCam(bounded(selected ? focusOn(selected) : home())); });
  addEventListener("hashchange", openHash);

  function openHash() {
    const id = location.hash.slice(1);
    if (byId.has(id) && id !== selected) select(id);
  }

  // ---------- start ----------
  let panelOn = true;
  try { panelOn = localStorage.getItem(`${STORE}:panel`) !== "0"; } catch { /* keep it open */ }
  setPanel(panelOn);
  renderPanel();
  paint();
  setCam(bounded(home()));
  openHash();
})();
