(() => {
  const graph = buildGraph(SKILLS);
  const { byId, unlocks, depth } = graph;
  const $ = (id) => document.getElementById(id);
  const court = $("court"), world = $("world"), panel = $("panel");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  // NODE_W and NODE_H match --node-w and --node-h in style.css.
  const NODE_W = 184, NODE_H = 40, COL = 244, ROW = 56, BAND_GAP = 30, LABEL_W = 170;
  const STORE = "calisthenics-skill-tree:done";

  // ---------- state ----------
  const open = new Set(); // skills whose followers are showing
  let selected = null;
  let done = new Set(load());

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE) || "[]").filter((id) => byId.has(id)); }
    catch { return []; }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify([...done])); } catch { /* private mode: progress lasts until reload */ }
  }
  const isReady = (id) => !done.has(id) && byId.get(id).requires.every((r) => done.has(r));
  const status = (id) => (done.has(id) ? "done" : isReady(id) ? "ready" : "later");
  const list = (names) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

  // ---------- layout: only visible lanes take up room ----------
  function layout(visible) {
    const nodes = new Map(), labels = new Map();
    let y = 0;
    for (const branch of Object.keys(BRANCHES)) {
      const members = SKILLS.filter((s) => s.branch === branch && visible.has(s.id));
      if (!members.length) continue;
      const lanes = [...new Set(members.map((s) => s.lane))].sort((a, b) => a - b);
      for (const s of members) {
        const row = lanes.indexOf(s.lane);
        nodes.set(s.id, { x: LABEL_W + depth.get(s.id) * COL, y: y + row * ROW });
      }
      labels.set(branch, { x: 0, y: y + ((lanes.length - 1) * ROW) / 2 });
      y += lanes.length * ROW + BAND_GAP;
    }
    return { nodes, labels };
  }

  // ---------- elements ----------
  const SVG = "http://www.w3.org/2000/svg";
  const els = new Map(), labelEls = new Map(), edges = [];
  for (const s of SKILLS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "node";
    b.dataset.id = s.id;
    b.style.setProperty("--c", BRANCHES[s.branch].color);
    b.innerHTML = `<span>${s.name.replace(/\S+-\S+/g, "<span class=\"word\">$&</span>")}</span><span class="more" aria-hidden="true"></span>`;
    b.addEventListener("click", () => { if (!dragged) press(s.id); });
    els.set(s.id, b);
    for (const r of s.requires) {
      const path = document.createElementNS(SVG, "path");
      path.setAttribute("stroke", BRANCHES[s.branch].color);
      edges.push({ from: r, to: s.id, path });
    }
  }
  // Column order keeps Tab moving from basics to advanced.
  [...SKILLS].sort((a, b) => depth.get(a.id) - depth.get(b.id)).forEach((s) => $("nodes").append(els.get(s.id)));
  edges.forEach((e) => $("lines").append(e.path));
  for (const [key, b] of Object.entries(BRANCHES)) {
    const d = document.createElement("div");
    d.className = "label";
    d.style.color = b.color;
    d.textContent = b.name;
    labelEls.set(key, d);
    $("labels").append(d);
  }

  // ---------- drawing ----------
  let visible = graph.visible(open);
  let target = layout(visible);
  let current = target; // what is on screen while an animation runs
  let frame = 0;

  /* Lines run straight along a lane and turn in the gap between two columns.
     Pick the gap where the line crosses the fewest skills. */
  function route(from, to, a, b) {
    const c0 = depth.get(from), c1 = depth.get(to);
    let bestGap = c1 - 1, bestHits = Infinity;
    if (c1 - c0 > 1) {
      for (let gap = c1 - 1; gap >= c0; gap--) {
        let hits = 0;
        for (const [id, p] of target.nodes) {
          const c = depth.get(id);
          if (c > c0 && c <= gap && p.y === target.nodes.get(from).y) hits++;
          if (c > gap && c < c1 && p.y === target.nodes.get(to).y) hits++;
        }
        if (hits < bestHits) { bestHits = hits; bestGap = gap; }
      }
    }
    const x0 = a.x + NODE_W, y0 = a.y + NODE_H / 2, x1 = b.x, y1 = b.y + NODE_H / 2;
    const dy = y1 - y0;
    if (Math.abs(dy) < 1) return `M${x0} ${y0}H${x1}`;
    const offset = Object.keys(BRANCHES).indexOf(byId.get(from).branch) * 5 - 15;
    const x = LABEL_W + bestGap * COL + NODE_W + (COL - NODE_W) / 2 + offset;
    const r = Math.min(14, Math.abs(dy) / 2), v = Math.sign(dy) * r;
    return `M${x0} ${y0}H${x - r}Q${x} ${y0} ${x} ${y0 + v}V${y1 - v}Q${x} ${y1} ${x + r} ${y1}H${x1}`;
  }

  function place(state) {
    current = state;
    for (const [id, p] of state.nodes) els.get(id).style.transform = `translate(${p.x}px, ${p.y}px)`;
    for (const [key, p] of state.labels) labelEls.get(key).style.transform = `translate(${p.x}px, ${p.y + 6}px)`;
    for (const e of edges) {
      const a = state.nodes.get(e.from), b = state.nodes.get(e.to);
      if (a && b) e.path.setAttribute("d", route(e.from, e.to, a, b));
    }
  }

  function paint() {
    const trail = selected ? graph.ancestors(selected) : new Set();
    const next = new Set(selected ? unlocks.get(selected) : []);
    world.classList.toggle("focused", !!selected);
    for (const s of SKILLS) {
      const el = els.get(s.id), hidden = unlocks.get(s.id).filter((n) => !visible.has(n)).length;
      const st = status(s.id);
      el.hidden = !visible.has(s.id);
      el.style.display = el.hidden ? "none" : "";
      el.className = `node ${st}`;
      el.classList.toggle("selected", s.id === selected);
      el.classList.toggle("trail", trail.has(s.id));
      el.classList.toggle("next", next.has(s.id));
      el.querySelector(".more").textContent = hidden ? `+${hidden}` : "";
      const words = { done: "you can do it", ready: "ready to train", later: "needs earlier skills" }[st];
      el.setAttribute("aria-label", `${s.name}, ${words}${hidden ? `, ${hidden} hidden skills follow` : ""}`);
      el.setAttribute("aria-pressed", s.id === selected);
    }
    for (const [key, el] of labelEls) el.style.display = target.labels.has(key) ? "" : "none";
    for (const e of edges) {
      e.path.style.display = visible.has(e.from) && visible.has(e.to) ? "" : "none";
      const isTrail = selected && (e.to === selected || trail.has(e.to));
      e.path.setAttribute("class", e.from === selected ? "next" : isTrail ? "trail" : "");
    }
    $("progress").textContent = `${done.size} of ${SKILLS.length} skills done`;
    $("toggle-all").textContent = visible.size === SKILLS.length ? "Collapse tree" : "Show full tree";
  }

  /* Recompute what is visible, then slide skills and camera to their new places. */
  function update(cameraFor) {
    const before = current;
    visible = graph.visible(open);
    if (selected && !visible.has(selected)) selected = null;
    target = layout(visible);
    paint();
    const camFrom = { ...cam }, camTo = cameraFor ? cameraFor() : cam;
    // New skills grow out of the first prerequisite that was already on screen.
    const start = (id) => before.nodes.get(id)
      || byId.get(id).requires.map((r) => before.nodes.get(r)).find(Boolean) || target.nodes.get(id);
    const startLabel = (key) => before.labels.get(key) || target.labels.get(key);
    const mix = (a, b, t) => a + (b - a) * t;
    const mixAll = (map, from, t) => new Map([...map].map(([k, p]) => { const a = from(k); return [k, { x: mix(a.x, p.x, t), y: mix(a.y, p.y, t) }]; }));

    cancelAnimationFrame(frame);
    const finish = () => { place(target); setCam(camTo); };
    if (reduceMotion.matches || document.hidden) return finish();
    const t0 = performance.now(), ms = 380;
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - t0) / ms)), t = 1 - (1 - p) ** 3;
      if (p >= 1) return finish();
      place({ nodes: mixAll(target.nodes, start, t), labels: mixAll(target.labels, startLabel, t) });
      setCam({ x: mix(camFrom.x, camTo.x, t), y: mix(camFrom.y, camTo.y, t), k: mix(camFrom.k, camTo.k, t) });
      frame = requestAnimationFrame(tick);
    };
    tick(t0);
  }

  // ---------- camera ----------
  let cam = { x: 0, y: 0, k: 1 };
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  function setCam(c) { cam = c; world.style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.k})`; }

  function box(ids) {
    const ps = ids.map((id) => target.nodes.get(id));
    return {
      x0: Math.min(...ps.map((p) => p.x)), x1: Math.max(...ps.map((p) => p.x)) + NODE_W,
      y0: Math.min(...ps.map((p) => p.y)), y1: Math.max(...ps.map((p) => p.y)) + NODE_H,
    };
  }
  function fitAll() {
    const b = box([...visible]), w = court.clientWidth, h = court.clientHeight, pad = Math.min(48, w * 0.05);
    b.x0 = 0;
    const k = clamp(Math.min((w - pad * 2) / (b.x1 - b.x0), (h - pad * 2 - 30) / (b.y1 - b.y0)), 0.2, 1.15);
    return { k, x: Math.max(pad, (w - (b.x1 - b.x0) * k) / 2), y: (h - 30 - (b.y1 - b.y0) * k) / 2 };
  }
  /* Bring a skill and what it unlocks into view, moving as little as possible. */
  function focusOn(id) {
    return () => {
      const w = court.clientWidth, h = court.clientHeight, m = Math.min(44, w * 0.06);
      const b = box([id, ...unlocks.get(id).filter((n) => visible.has(n))]);
      const fit = Math.min((w - m * 2) / (b.x1 - b.x0), (h - m * 2 - 30) / (b.y1 - b.y0));
      const k = clamp(Math.max(cam.k, 0.85), 0.3, Math.max(0.3, Math.min(fit, 1.4)));
      const pull = (lo, hi, size, at, extra) => {
        const min = m - lo * k, max = size - m - extra - hi * k;
        return clamp(at, Math.min(min, max), Math.max(min, max));
      };
      const p = target.nodes.get(id), old = current.nodes.get(id) || p;
      // Keep the clicked skill under the pointer unless its followers would fall off screen.
      const x = pull(b.x0, b.x1, w, old.x * cam.k + cam.x - p.x * k, 0);
      const y = pull(b.y0, b.y1, h, old.y * cam.k + cam.y - p.y * k, 40);
      return { k, x, y };
    };
  }
  function zoomAt(px, py, factor) {
    cancelMotion();
    const k = clamp(cam.k * factor, 0.2, 2);
    setCam({ k, x: px - ((px - cam.x) * k) / cam.k, y: py - ((py - cam.y) * k) / cam.k });
  }
  function cancelMotion() { cancelAnimationFrame(frame); place(target); }

  // ---------- actions ----------
  /* First click opens a skill. Clicking the selected skill again closes it. */
  function press(id) {
    if (id === selected && open.has(id) && unlocks.get(id).length) {
      open.delete(id);
      update(focusOn(id));
      return;
    }
    select(id);
  }
  function select(id, { reveal = false } = {}) {
    if (reveal || !visible.has(id)) for (const a of graph.ancestors(id)) open.add(a);
    open.add(id);
    selected = id;
    history.replaceState(null, "", `#${id}`);
    renderPanel();
    panel.scrollTop = 0;
    update(focusOn(id));
  }
  function deselect() {
    selected = null;
    history.replaceState(null, "", location.pathname + location.search);
    renderPanel();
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
  const row = (id, note) => `<li><button type="button" class="link" data-go="${id}">${byId.get(id).name}${note ? `<small>${note}</small>` : ""}</button></li>`;

  function renderPanel() {
    if (!selected) {
      panel.style.removeProperty("--c");
      const ready = SKILLS.filter((s) => isReady(s.id));
      panel.innerHTML = `
        <h2>${done.size ? "What to train next" : "Pick a starting point"}</h2>
        <p>Click a skill to see what it leads to. Click it again to close it.</p>
        <p>Mark what you can already do and the tree shows what you are ready for.</p>
        <h3>${done.size ? "Ready to train" : "No earlier skills needed"}</h3>
        <ul>${ready.map((s) => row(s.id, s.goal)).join("")}</ul>
        ${done.size ? `<button type="button" class="plain" id="reset">Clear my progress</button>` : ""}
        <p class="soft" style="margin-top:24px">Goals are guidelines, not medical advice. Warm up, and stop if a joint hurts, especially elbows and shoulders on straight-arm skills.</p>`;
      return;
    }
    const s = byId.get(selected), next = unlocks.get(s.id), src = SOURCES[s.source];
    panel.style.setProperty("--c", BRANCHES[s.branch].color);
    const nextNote = (id) => {
      const others = byId.get(id).requires.filter((r) => r !== s.id && !done.has(r)).map((r) => byId.get(r).name);
      return others.length ? `Also needs ${list(others)}` : "";
    };
    panel.innerHTML = `
      <h2>${s.name}</h2>
      <p>${s.how}</p>
      <h3>You have it when you can</h3>
      <p class="goal" style="margin:0">${s.goal}</p>
      <p class="soft" style="margin-top:4px">${src ? `Based on <a href="${src.url}" target="_blank" rel="noopener">${src.name}</a>` : "This project's own estimate"}</p>
      <button type="button" class="mark ${done.has(s.id) ? "on" : ""}" data-mark="${s.id}">${done.has(s.id) ? "Mark as not done" : "I can do this"}</button>
      <h3>${next.length ? "Leads to" : "End of this line"}</h3>
      ${next.length ? `<ul>${next.map((id) => row(id, nextNote(id))).join("")}</ul>` : `<p style="margin:0">Nothing in the tree comes after this one.</p>`}
      ${s.requires.length ? `<h3>Get these first</h3><ul>${s.requires.map((id) => row(id, done.has(id) ? "Done" : byId.get(id).goal)).join("")}</ul>` : ""}
      <button type="button" class="plain" id="back">Back to start list</button>`;
  }

  panel.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.go) { select(t.dataset.go, { reveal: true }); panel.focus({ preventScroll: true }); }
    else if (t.dataset.mark) toggleDone(t.dataset.mark);
    else if (t.id === "back") deselect();
    else if (t.id === "reset") {
      // Second click confirms, so one slip can't wipe everything.
      if (!t.dataset.sure) { t.dataset.sure = "1"; t.textContent = "Click again to clear everything"; return; }
      done = new Set(); save(); renderPanel(); paint();
    }
  });

  // ---------- header ----------
  $("skill-names").innerHTML = SKILLS.map((s) => `<option value="${s.name}">`).join("");
  const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, ""); // "pullup" finds "Pull-up"
  function find(exact) {
    const q = plain($("search-input").value);
    if (!q) return;
    const hit = SKILLS.find((s) => plain(s.name) === q)
      || (!exact && (SKILLS.find((s) => plain(s.name).startsWith(q)) || SKILLS.find((s) => plain(s.name).includes(q))));
    if (hit) { select(hit.id, { reveal: true }); $("search-input").value = ""; }
    else if (!exact) toast(`No skill matches "${$("search-input").value.trim()}"`);
  }
  $("search").addEventListener("submit", (e) => { e.preventDefault(); find(false); });
  // Picking a suggestion has no key press behind it; typing a full name does, and waits for Enter.
  $("search-input").addEventListener("input", (e) => { if (!e.inputType || e.inputType === "insertReplacementText") find(true); });
  $("toggle-all").addEventListener("click", () => {
    if (visible.size === SKILLS.length) { open.clear(); selected = null; renderPanel(); }
    else SKILLS.forEach((s) => open.add(s.id));
    update(fitAll);
  });

  // ---------- pan and zoom ----------
  const pointers = new Map();
  let dragged = false, startAt = null;
  const local = (e) => { const r = court.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  court.addEventListener("pointerdown", (e) => {
    if (e.target.closest("#zoom")) return;
    pointers.set(e.pointerId, local(e));
    if (pointers.size === 1) { dragged = false; startAt = local(e); }
  });
  addEventListener("pointermove", (e) => {
    const was = pointers.get(e.pointerId);
    if (!was) return;
    const now = local(e);
    if (!dragged && Math.hypot(now.x - startAt.x, now.y - startAt.y) < 5 && pointers.size === 1) return;
    if (!dragged) { dragged = true; court.classList.add("dragging"); cancelMotion(); }
    if (pointers.size === 1) setCam({ ...cam, x: cam.x + now.x - was.x, y: cam.y + now.y - was.y });
    else {
      const other = [...pointers].find(([id]) => id !== e.pointerId)[1];
      const d0 = Math.hypot(was.x - other.x, was.y - other.y), d1 = Math.hypot(now.x - other.x, now.y - other.y);
      if (d0 > 0) zoomAt(other.x, other.y, d1 / d0);
    }
    pointers.set(e.pointerId, now);
  });
  const release = (e) => {
    pointers.delete(e.pointerId);
    if (!pointers.size) { court.classList.remove("dragging"); setTimeout(() => { dragged = false; }); }
  };
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  court.addEventListener("wheel", (e) => {
    e.preventDefault();
    const p = local(e);
    zoomAt(p.x, p.y, Math.exp(-clamp(e.deltaY, -80, 80) * (e.ctrlKey ? 0.01 : 0.0025)));
  }, { passive: false });
  const zoomCenter = (f) => zoomAt(court.clientWidth / 2, court.clientHeight / 2, f);
  $("zoom-in").addEventListener("click", () => zoomCenter(1.25));
  $("zoom-out").addEventListener("click", () => zoomCenter(0.8));
  $("zoom-fit").addEventListener("click", () => update(fitAll));

  // The browser may scroll the court to a focused skill; undo that and move the camera instead.
  court.addEventListener("scroll", () => { court.scrollTop = court.scrollLeft = 0; });
  $("nodes").addEventListener("focusin", (e) => {
    const el = e.target;
    if (!el.matches(":focus-visible")) return;
    const r = el.getBoundingClientRect(), c = court.getBoundingClientRect(), m = 20;
    const dx = r.left < c.left + m ? c.left + m - r.left : r.right > c.right - m ? c.right - m - r.right : 0;
    const dy = r.top < c.top + m ? c.top + m - r.top : r.bottom > c.bottom - m ? c.bottom - m - r.bottom : 0;
    if (dx || dy) { cancelMotion(); setCam({ ...cam, x: cam.x + dx, y: cam.y + dy }); }
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && selected) deselect(); });
  addEventListener("resize", () => setCam(selected ? focusOn(selected)() : fitAll()));
  addEventListener("hashchange", openHash);

  function openHash() {
    const id = location.hash.slice(1);
    if (byId.has(id) && id !== selected) select(id, { reveal: true });
  }

  // ---------- start ----------
  renderPanel();
  paint();
  place(target);
  setCam(fitAll());
  openHash();
})();
