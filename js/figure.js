/*
 * Draws a skill picture: one jointed wooden mannequin, posed by data/poses.js.
 * Returns an SVG string and touches no DOM, so tests can load it in Node.
 *
 * Angles are in degrees: 0 points right, 90 up, 180 left, -90 down.
 */
const VIEW = { w: 320, h: 250, floor: 230 };
const BONE = { torso: 50, head: 25, upper: 30, fore: 31, thigh: 42, shin: 42, foot: 13 };

const drawFigure = (() => {
  // Half widths seen from the front: shoulders are 1.85 times the waist.
  const SHOULDER = 23.5, WAIST = SHOULDER / 1.85;

  const rad = (d) => (d * Math.PI) / 180;
  const go = (p, deg, len) => [p[0] + Math.cos(rad(deg)) * len, p[1] - Math.sin(rad(deg)) * len];
  const n1 = (v) => Math.round(v * 10) / 10;
  const side = (v) => (Array.isArray(v) ? v : [v, v]);

  /* Bend a two-bone limb so its end lands on a point. `bend` picks which way the joint goes. */
  function reach(root, end, a, b, bend) {
    const dx = end[0] - root[0], dy = end[1] - root[1], full = Math.hypot(dx, dy) || 1;
    const d = Math.min(full, a + b - 0.01), ux = dx / full, uy = dy / full;
    const along = (a * a - b * b + d * d) / (2 * d), off = Math.sqrt(Math.max(0, a * a - along * along)) * bend;
    return [[root[0] + ux * along + uy * off, root[1] + uy * along - ux * off], [root[0] + ux * d, root[1] + uy * d]];
  }

  /* Work out every joint of a pose. */
  function solve(p) {
    const scale = p.short || {}, T = BONE.torso * (scale.torso || 1), L = scale.leg || 1;
    const build = (hip) => {
      const sh = go(hip, p.t, T);
      const across = p.front ? [SHOULDER - 7.6, 7.4] : [0, 0]; // shoulders and hips have width only from the front
      const spread = (c, w, i) => go(c, p.t + 90, w * (i ? 1 : -1));
      const arms = side(p.a).map((a, i) => {
        const root = spread(sh, across[0], i);
        if (a.to) return [root, ...reach(root, a.to, BONE.upper, BONE.fore, a.bend)];
        const el = go(root, a.dir[0], BONE.upper);
        return [root, el, go(el, a.dir[1], BONE.fore)];
      });
      const legs = side(p.l).map((l, i) => {
        const root = spread(hip, across[1], i);
        let knee, ankle;
        if (l.to) [knee, ankle] = reach(root, l.to, BONE.thigh * L, BONE.shin * L, l.bend);
        else { knee = go(root, l.dir[0], BONE.thigh * L); ankle = go(knee, l.dir[1], BONE.shin * L); }
        const along = (Math.atan2(knee[1] - ankle[1], ankle[0] - knee[0]) * 180) / Math.PI;
        return [root, knee, ankle, go(ankle, l.foot ?? along, BONE.foot * (scale.leg ? 0.7 : 1))];
      });
      const face = p.t + (p.head || 0);
      return { hip, sh, arms, legs, face, head: go(sh, face, BONE.head) };
    };
    // Pose the body anywhere, then slide it so the pinned joint sits where it should.
    const free = build([0, 0]);
    const [joint, x, y] = p.pin;
    const at = { hip: free.hip, shoulder: free.sh, hand: free.arms[0][2], foot: free.legs[0][2], knee: free.legs[0][1] }[joint];
    return build([x - at[0], y - at[1]]);
  }

  /* A limb segment that narrows from one joint to the next. */
  function bone(a, b, ra, rb, cls) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    const pt = (p, r) => `${n1(p[0] + nx * r)} ${n1(p[1] + ny * r)}`;
    return `<path class="${cls}" d="M${pt(a, ra)}L${pt(b, rb)}A${rb} ${rb} 0 0 0 ${pt(b, -rb)}L${pt(a, -ra)}A${ra} ${ra} 0 0 0 ${pt(a, ra)}Z"/>`;
  }
  /* A limb with some muscle on it: `rm` is how thick it is halfway along. */
  function limb(a, b, ra, rm, rb, cls, at = 0.5) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
    const pt = (d, r) => `${n1(a[0] + ux * d - uy * r)} ${n1(a[1] + uy * d + ux * r)}`;
    const c = 2 * rm - (ra + rb) / 2;
    return `<path class="${cls}" d="M${pt(0, ra)}Q${pt(len * at, c)} ${pt(len, rb)}A${rb} ${rb} 0 0 0 ${pt(len, -rb)}Q${pt(len * at, -c)} ${pt(0, -ra)}A${ra} ${ra} 0 0 0 ${pt(0, ra)}Z"/>`;
  }
  const ball = (p, r, cls) => `<circle class="${cls}" cx="${n1(p[0])}" cy="${n1(p[1])}" r="${r}"/>`;

  function body(p) {
    const s = solve(p), far = p.front ? "" : " far", out = [];
    const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const arm = ([a, b, c], f) => limb(b, c, 4.2, 5.6, 2.9, `wood${f}`, 0.32) + limb(a, b, 7.6, 6.7, 4.2, `wood${f}`, 0.4) + ball(b, 4, `joint${f}`) + ball(c, 4.2, `wood${f}`);
    const leg = ([a, b, c, d], f) => bone(c, d, 3.8, 2.8, `wood${f}`) + limb(b, c, 5.4, 7, 3.3, `wood${f}`, 0.32)
      + limb(a, b, 8.8, 9, 5.4, `wood${f}`) + limb(along(a, b, p.front ? 0.12 : 0), along(a, b, 0.5), p.front ? 8.8 : 9.3, 9.9, 9, `cloth${f}`) + ball(b, 5, `joint${f}`);
    // Nudge the far limbs so they show behind the near ones when both do the same thing.
    const nudge = (g) => (p.front ? g : `<g transform="translate(5 -3)">${g}</g>`);
    out.push(nudge((p.front ? "" : arm(s.arms[1], far)) + leg(s.legs[1], far)));
    // A point on the torso: how far down from the shoulders (0 to 1), and how far out to one side.
    const len = Math.hypot(s.hip[0] - s.sh[0], s.hip[1] - s.sh[1]);
    const on = (down, out) => { const q = go(go(s.sh, p.t + 180, len * down), p.t + 90, out); return `${n1(q[0])} ${n1(q[1])}`; };
    const face = p.flip ? 1 : -1; // which side the chest is on, seen from the side
    const trunk = p.front
      ? `<path class="wood" stroke-linejoin="round" d="M${on(-0.14, 6)}Q${on(-0.07, 13)} ${on(-0.02, 17)}Q${on(0.2, 23.5)} ${on(0.38, 18)}Q${on(0.54, WAIST)} ${on(0.7, WAIST)}Q${on(0.86, WAIST)} ${on(1, 15)}L${on(1, -15)}Q${on(0.86, -WAIST)} ${on(0.7, -WAIST)}Q${on(0.54, -WAIST)} ${on(0.38, -18)}Q${on(0.2, -23.5)} ${on(-0.02, -17)}Q${on(-0.07, -13)} ${on(-0.14, -6)}Z"/>`
        + `<path class="grain" d="M${on(0.3, 15)}Q${on(0.42, 7)} ${on(0.31, 0)}Q${on(0.42, -7)} ${on(0.3, -15)}M${on(0.08, 0)}L${on(0.78, 0)}M${on(0.47, 5.5)}L${on(0.47, -5.5)}M${on(0.6, 5.5)}L${on(0.6, -5.5)}"/>`
        + `<path class="cloth" stroke-linejoin="round" d="M${on(0.84, 13.6)}Q${on(0.88, 0)} ${on(0.84, -13.6)}Q${on(1, -16)} ${on(1.1, -16.4)}Q${on(1.24, -8)} ${on(1.22, 0)}Q${on(1.24, 8)} ${on(1.1, 16.4)}Q${on(1, 16)} ${on(0.84, 13.6)}Z"/>`
      : `<path class="wood" stroke-linejoin="round" d="M${on(-0.16, 5 * face)}Q${on(-0.08, 9 * face)} ${on(0.08, 11.5 * face)}Q${on(0.24, 15.5 * face)} ${on(0.42, 10.5 * face)}Q${on(0.56, 5.8 * face)} ${on(0.72, 6 * face)}Q${on(0.88, 6.4 * face)} ${on(1, 8.6 * face)}L${on(1, -9 * face)}Q${on(0.82, -4.8 * face)} ${on(0.64, -5.2 * face)}Q${on(0.36, -10.5 * face)} ${on(0.12, -11 * face)}Q${on(-0.06, -10 * face)} ${on(-0.16, -5 * face)}Z"/>`
        + `<path class="grain" d="M${on(0.36, 11 * face)}Q${on(0.4, 6 * face)} ${on(0.3, 3 * face)}"/>` + ball(s.hip, 9.3, "cloth");
    const neck = bone(s.sh, go(s.sh, s.face, 17), 6, 4.8, "wood");
    const [hx, hy] = s.head;
    const head = `<g transform="translate(${n1(hx)} ${n1(hy)}) rotate(${n1(90 - s.face)})">`
      + (p.front ? "" : `<path class="wood" d="M${7 * (p.flip ? -1 : 1)} -3l${5 * (p.flip ? -1 : 1)} 5l${-6 * (p.flip ? -1 : 1)} 2Z"/>`)
      + `<ellipse class="wood" rx="8.6" ry="11.2"/><path class="grain" d="M-4 -5Q0 -8 4 -5M-5 0Q0 -4 5 0"/></g>`;
    const legs = p.front ? leg(s.legs[0], "") : leg(s.legs[0], "");
    const armNear = (p.front ? arm(s.arms[1], "") : "") + arm(s.arms[0], "");
    out.push(...(p.legsOver ? [neck, head, trunk, armNear, legs] : [legs, neck, head, trunk, armNear]));
    return out.join("");
  }

  // ---------- equipment ----------
  const F = VIEW.floor;
  const gear = {
    bar: (x, y) => `<path class="post" d="M${x} ${y}V${F}"/>`, // seen end-on; the bar itself is drawn over the hands
    barFront: (y, x0 = 40, x1 = 280) => `<path class="post" d="M${x0} ${y}V${F}M${x1} ${y}V${F}"/><path class="iron" d="M${x0 - 6} ${y}H${x1 + 6}"/>`,
    rail: (h, x0, x1) => `<path class="post" d="M${x0 + 10} ${F - h}V${F}M${x1 - 10} ${F - h}V${F}"/><path class="iron" d="M${x0} ${F - h}H${x1}"/>`,
    ring: (x, y) => `<path class="strap" d="M${x} 0V${y - 17}"/><circle class="ring" cx="${x}" cy="${y - 8}" r="9"/>`,
    wall: (x) => `<path class="slab" d="M${x} 0H${x + 16}V${F}H${x}Z"/><path class="grain" d="M${x + 5} 0V${F}M${x + 11} 0V${F}"/>`,
    box: (x, w, h) => `<path class="slab" d="M${x} ${F - h}h${w}v${h}h${-w}Z"/><path class="grain" d="M${x + 4} ${F - h + 6}h${w - 8}M${x + 4} ${F - h / 2}h${w - 8}"/>`,
    pole: (x) => `<path class="iron" style="stroke-width:8" d="M${x} 0V${F}"/>`,
    towel: (x, y0, y1) => `<path class="towel" d="M${x} ${y0}V${y1}"/>`,
    wheel: (x, r = 13) => `<circle class="slab" cx="${x}" cy="${F - r}" r="${r}"/><circle class="joint" cx="${x}" cy="${F - r}" r="4"/>`,
    strap: (x, y) => `<path class="towel" d="M${x} ${y - 9}V${F}"/>`,
    // Close-up in the corner for details a full figure can't show.
    diamond: () => `<g transform="translate(268 48)"><circle class="inset" r="36"/>${[1, -1].map((s) => `<g transform="scale(${s} 1)"><path class="wood" d="M0 -19L5 -22L12 -14L17 -16L20 -11L17 2L14 14Q9 20 4 14L9 4L0 13L-1 8L8 -5Z"/></g>`).join("")}</g>`,
    falseGrip: () => `<g transform="translate(268 60)"><circle class="inset" r="36"/><path class="strap" d="M0 -36V-20"/><circle class="ring" r="17" cy="-3" style="stroke-width:5"/><path class="wood" d="M-7 34L-8 8Q-9 1 -2 0L15 0Q21 3 16 8L6 9L8 34Z"/></g>`,
  };
  const over = { bar: (x, y) => `<circle class="knob" cx="${x}" cy="${y}" r="6"/>`, strap: gear.strap };

  function arrow([x0, y0, x1, y1, bow = 0]) {
    const cx = (x0 + x1) / 2 - (y1 - y0) * bow, cy = (y0 + y1) / 2 + (x1 - x0) * bow;
    const a = (Math.atan2(y1 - cy, x1 - cx) * 180) / Math.PI;
    return `<path class="arrow" d="M${x0} ${y0}Q${n1(cx)} ${n1(cy)} ${x1} ${y1}"/><path class="tip" transform="translate(${x1} ${y1}) rotate(${n1(a)})" d="M9 0L-4 -7L-1 0L-4 7Z"/>`;
  }

  // The same forest floor under every picture.
  const tufts = Array.from({ length: 41 }, (_, i) => `L${i * 8} ${F - 1 - ((i * 7) % 5)}L${i * 8 + 4} ${F + 1.5}`).join("");
  const ground = `<path class="ground" d="M0 ${F}${tufts}L${VIEW.w} ${VIEW.h}H0Z"/>`;

  function draw(pose, title) {
    const kit = pose.gear || [];
    return `<svg class="figure" viewBox="0 0 ${VIEW.w} ${VIEW.h}" role="img" aria-label="Picture of a wooden mannequin doing: ${title}">`
      + ground + kit.map(([k, ...v]) => gear[k](...v)).join("")
      + (pose.from ? `<g class="ghost">${body({ ...pose, ...pose.from })}</g>` : "")
      + body(pose)
      + kit.filter(([k]) => over[k]).map(([k, ...v]) => over[k](...v)).join("")
      + (pose.arrow ? arrow(pose.arrow) : "") + `</svg>`;
  }
  draw.solve = solve;
  return draw;
})();

if (typeof module !== "undefined") module.exports = { drawFigure, VIEW };
