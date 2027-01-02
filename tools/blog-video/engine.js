/*
  Virtus blog animation engine: draws cartoon fighters in the club colours, one frame at a time.
  Each post has a storyboard in posts/NAME.js. render.mjs turns it into an MP4. See README.md.

  Units: world pixels. Floor is y = 0, up is negative. A fighter faces +x unless dir:-1.
  "near" = the arm/leg closest to the viewer, "far" = the other one.
*/
const W = 720, H = 1280, FPS = 30;
const RED = '#da4b43', REDD = '#a5302a', INK = '#0c0c0e', PAPER = '#f6f4f1';
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const EASE = {
  lin: t => t, in: t => t * t * t, out: t => 1 - (1 - t) ** 3, io: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,
  back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, hold: t => t < 1 ? 0 : 1,
};
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const mix = (a, b, t) => typeof a === 'number' ? lerp(a, b, t) : a.map((v, i) => lerp(v, b[i], t));
const mixObj = (a, b, t) => { const o = {}; for (const k in a) o[k] = b[k] === undefined ? a[k] : mix(a[k], b[k], t); return o; };
// keys: [[time, value, ease], ...] ; the ease belongs to the move that ARRIVES at that key
function track(keys, t, get = v => v) {
  if (t <= keys[0][0]) return get(keys[0][1]);
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const [t0, a] = keys[i - 1], [t1, b, e] = keys[i];
    return mixObj(get(a), get(b), EASE[e || 'io']((t - t0) / (t1 - t0)));
  }
  return get(keys[keys.length - 1][1]);
}

/* ---------- Skeleton ---------- */
const L = { thigh: 142, shin: 138, uarm: 90, farm: 80, torso: 172 };
// Base pose: orthodox guard, chest to the viewer, far leg in front.
const GUARD = {
  x: 0, hip: [-4, -274], lean: 5, head: 6,
  nh: [44, 30], fh: [88, 14],               // wrists, measured from the top of the chest
  nf: [-74, -26], nfa: 14, ff: [66, -20], ffa: 0, // ankles + foot angle (+ = heel up, - = toes up)
  toe: 0,                                   // near foot toes pulled back (degrees)
  ftoe: 0, twist: 0,
};
const pose = (o, base = GUARD) => ({ ...base, ...o });
const rot = (x, y, d) => { const r = d * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c]; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
function ik(a, b, l1, l2, sgn) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  const m = (l1 + l2) * .998;
  if (d > m) { b = [a[0] + dx / d * m, a[1] + dy / d * m]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; }
  const u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - u * u)) * sgn;
  return [[a[0] + dx / d * u + dy / d * h, a[1] + dy / d * u - dx / d * h], b];
}
function solve(p) {
  const hip = add([p.x, 0], p.hip), up = (x, y) => add(hip, rot(x, y, p.lean));
  const top = up(0, -L.torso), S = {};
  S.hip = hip; S.top = top; S.up = up;
  S.ns = up(-20 + p.twist, -158); S.fs = up(26 - p.twist, -154);
  S.nhp = up(-10, 4); S.fhp = up(12, 2);
  [S.ne, S.nw] = ik(S.ns, add(top, p.nh), L.uarm, L.farm, -1);
  [S.fe, S.fw] = ik(S.fs, add(top, p.fh), L.uarm, L.farm, -1);
  [S.nk, S.na] = ik(S.nhp, add([p.x, 0], p.nf), L.thigh, L.shin, 1);
  [S.fk, S.fa] = ik(S.fhp, add([p.x, 0], p.ff), L.thigh, L.shin, 1);
  S.neck = up(8, -L.torso - 12);
  S.ball = add(S.na, rot(48, 20, p.nfa)); S.fball = add(S.fa, rot(48, 20, p.ffa));
  return S;
}

/* ---------- Drawing helpers ---------- */
function smooth(pts, close = true) {
  const P = new Path2D(), n = pts.length, g = i => pts[(i + n) % n];
  P.moveTo(...pts[0]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const a = close ? g(i - 1) : pts[Math.max(0, i - 1)], b = g(i), c = g(i + 1), d = close ? g(i + 2) : pts[Math.min(n - 1, i + 2)];
    P.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, ...c);
  }
  if (close) P.closePath();
  return P;
}
// A tapered limb from a to b. front/back: [[t, width], ...]
function limb(a, b, front, back) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
  const at = (t, w) => [a[0] + dx * t + nx * w, a[1] + dy * t + ny * w];
  const P = smooth([...front.map(([t, w]) => at(t, w)), ...back.slice().reverse().map(([t, w]) => at(t, -w))]);
  P.at = at; return P;
}
const circ = (p, r) => { const P = new Path2D(); P.arc(p[0], p[1], r, 0, TAU); return P; };
const line = (g, at, pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(smooth(pts.map(p => at(...p)), false)); };
// Fill several shapes as one, with a single ink line round the outside
function blob(g, parts, col, ink = 7) {
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = ink; g.fillStyle = col;
  parts.forEach(p => g.stroke(p)); parts.forEach(p => g.fill(p));
}
const inside = (g, parts, fn) => { const u = new Path2D(); parts.forEach(p => u.addPath(p)); g.save(); g.clip(u); fn(); g.restore(); };

const THF = [[-.06, 30], [.15, 43], [.45, 42], [.8, 30], [1, 25]], THB = [[-.06, 30], [.15, 42], [.5, 35], [.85, 25], [1, 22]];
const SHF = [[0, 24], [.2, 23], [.6, 18], [.9, 13], [1.02, 13]], SHB = [[0, 20], [.14, 27], [.32, 33], [.55, 24], [.85, 13], [1.02, 14]];
function drawFoot(g, a, ang, toe, c, skin) {
  const q = (x, y) => add(a, rot(x, y, ang)), t = (x, y) => { const r = rot(x - 46, y - 14, toe); return q(46 + r[0], 14 + r[1]); };
  const body = smooth([q(-13, -8), q(13, -8), q(30, 3), t(50, 7), t(50, 19), q(44, 21), q(22, 18), q(0, 20), q(-19, 19), q(-23, 8)]);
  const toes = smooth([t(44, 5), t(58, 8), t(67, 13), t(65, 19), t(44, 21)]);
  return { parts: [toes, body], detail() {
    line(g, (x, y) => t(x, y), [[56, 9], [59, 14]], 2.5, c.line); line(g, (x, y) => t(x, y), [[49, 8], [52, 13]], 2.5, c.line);
    line(g, (x, y) => q(x, y), [[-6, 2], [0, 6], [6, 3]], 2.5, c.line);
  } };
}
function drawLeg(g, hip, knee, ank, fa, toe, c, far) {
  const th = limb(hip, knee, THF, THB), sh = limb(knee, ank, SHF, SHB), kn = circ(knee, 24), ft = drawFoot(g, ank, fa, toe, c);
  const parts = [ft.parts[0], ft.parts[1], sh, kn, th];
  blob(g, parts, far ? c.far : c.skin);
  inside(g, parts, () => {
    g.fillStyle = c.shade;
    g.fill(limb(hip, knee, [[0, 4], [.5, -4], [1, -6]], [[0, 60], [.5, 60], [1, 40]]));
    g.fill(limb(knee, ank, [[0, -8], [.3, -6], [.7, -3], [1, -2]], [[0, 50], [.5, 50], [1, 30]]));
    g.fillStyle = c.lite;
    g.fill(limb(hip, knee, [[.3, 32], [.55, 32], [.85, 21]], [[.3, -24], [.55, -23], [.85, -14]]));
    g.fill(limb(knee, ank, [[.12, 17], [.4, 14], [.75, 10]], [[.12, -9], [.4, -8], [.75, -5]]));
  });
  line(g, sh.at, [[.12, -12], [.3, -17], [.52, -11]], 2.5, c.line);
  line(g, sh.at, [[-.03, 14], [.07, 19], [.13, 11]], 3, c.line);
  line(g, th.at, [[.62, 16], [.78, 11], [.9, 15]], 2.5, c.line);
  ft.detail();
  if (c.ankle) { // ankle support
    const b = limb(knee, ank, [[.8, 16], [.9, 15], [1.04, 15]], [[.8, 17], [.9, 15], [1.04, 16]]); blob(g, [b], c.ankle, 5);
    line(g, b.at, [[.85, 14], [.85, -14]], 3, 'rgba(255,255,255,.75)');
  }
}
function drawSleeve(g, hip, knee, c, far) { // shorts leg
  const s = limb(hip, knee, [[-.08, 20], [.06, 38], [.35, 51], [.6, 56]], [[-.08, 20], [.06, 38], [.35, 48], [.6, 53]]);
  blob(g, [s], far ? c.shortsFar : c.shorts);
  inside(g, [s], () => {
    g.fillStyle = c.trim; g.fill(limb(hip, knee, [[.52, 70], [.56, 70], [.64, 70]], [[.52, 70], [.56, 70], [.64, 70]]));
    if (!far) {
      g.fillStyle = c.trim; g.fill(limb(hip, knee, [[-.2, 11], [.2, 13], [.65, 16]], [[-.2, 11], [.2, 11], [.65, 12]]));
      g.fillStyle = PAPER; g.fill(limb(hip, knee, [[-.2, 4], [.2, 5], [.65, 6]], [[-.2, 4], [.2, 4], [.65, 4]]));
    }
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fill(limb(hip, knee, [[-.1, -22], [.3, -25], [.65, -24]], [[-.1, 60], [.3, 60], [.65, 70]]));
  });
  line(g, s.at, [[.08, 40], [.2, 30], [.3, 34]], 2.5, 'rgba(255,255,255,.22)');
  line(g, s.at, [[.02, 30], [.13, 22], [.2, 24]], 2.5, 'rgba(255,255,255,.22)');
}
function drawArm(g, s, e, w, c, far) {
  const ua = limb(s, e, [[-.18, 20], [.08, 30], [.35, 26], [.75, 20], [1, 19]], [[-.18, 20], [.08, 29], [.4, 24], [.75, 20], [1, 18]]);
  const fa = limb(e, w, [[0, 18], [.25, 24], [.6, 19], [1, 15]], [[0, 18], [.25, 21], [.6, 17], [1, 14]]), el = circ(e, 18);
  const parts = [ua, el, fa];
  blob(g, parts, far ? c.far : c.skin);
  inside(g, parts, () => {
    g.fillStyle = c.shade;
    g.fill(limb(s, e, [[-.1, -6], [.4, -3], [1, -2]], [[-.1, 50], [.4, 50], [1, 40]]));
    g.fill(limb(e, w, [[0, -4], [.5, -3], [1, -2]], [[0, 40], [.5, 40], [1, 40]]));
    g.fillStyle = c.lite; g.fill(limb(s, e, [[0, 20], [.2, 21], [.45, 17]], [[0, -9], [.2, -12], [.45, -11]]));
  });
  line(g, ua.at, [[.28, 24], [.44, 8], [.34, -10]], 2.5, c.line);
  line(g, fa.at, [[.1, 8], [.3, 11], [.5, 6]], 2.5, c.line);
  // glove
  const d = Math.atan2(w[1] - e[1], w[0] - e[0]), q = (x, y) => add(w, rot(x, y, d * 180 / Math.PI));
  const cuff = smooth([q(-14, -19), q(10, -20), q(12, 20), q(-14, 19)]);
  const gl = smooth([q(6, -22), q(28, -32), q(56, -29), q(70, -10), q(68, 14), q(50, 27), q(24, 27), q(6, 21)]);
  const th = smooth([q(12, -22), q(26, -38), q(46, -37), q(50, -26), q(34, -18), q(18, -12)]);
  blob(g, [gl], far ? c.gloveFar : c.glove);
  inside(g, [gl], () => { g.fillStyle = 'rgba(0,0,0,.28)'; g.fill(smooth([q(0, 8), q(40, 12), q(80, 2), q(80, 50), q(0, 50)])); g.fillStyle = 'rgba(255,255,255,.28)'; g.fill(smooth([q(48, -20), q(60, -12), q(60, -2), q(50, -8)])); });
  blob(g, [th], far ? c.gloveFar : c.glove, 5);
  blob(g, [cuff], far ? '#c9c6c2' : PAPER, 6);
  line(g, q, [[-2, -18], [-1, 0], [-2, 18]], 6, c.cuff);
}
function drawHead(g, S, p, c) {
  const a = p.lean * .55 + p.head, q = (x, y) => add(S.neck, rot(x, y, a));
  const nb = S.up(-22, -L.torso + 10), nf = S.up(26, -L.torso + 14);
  const neck = smooth([nb, S.up(-20, -L.torso - 8), q(-22, -18), q(0, -24), q(22, -10), S.up(24, -L.torso - 4), nf]);
  blob(g, [neck], c.skin);
  inside(g, [neck], () => { g.fillStyle = c.shade; g.fill(smooth([q(-6, -14), q(30, -6), q(30, 14), q(2, 8)])); });
  const face = smooth([q(-20, -14), q(-36, -36), q(-36, -66), q(-14, -90), q(14, -90), q(33, -74), q(36, -58), q(37, -50), q(50, -33), q(40, -28), q(43, -21), q(40, -16), q(42, -5), q(32, 4), q(14, -2), q(0, -10)]);
  if (c.hair.style === 'pony') { const s = p.sway || 0; blob(g, [smooth([q(-30, -74), q(-54, -78 + s), q(-76, -52 + s), q(-74, -14 + s * 2), q(-62, 8 + s * 2), q(-58, -24 + s), q(-44, -50)])], c.hair.col, 6); }
  blob(g, [face], c.skin);
  inside(g, [face], () => {
    g.fillStyle = c.shade; g.fill(smooth([q(-40, -40), q(-8, -34), q(6, -12), q(30, -2), q(30, 14), q(-40, 10)]));
    if (c.hair.beard) { g.fillStyle = c.hair.col; g.fill(smooth([q(-14, -44), q(-4, -40), q(4, -22), q(22, -18), q(34, -25), q(48, -24), q(50, 10), q(10, 12), q(-16, -16)])); g.fillStyle = c.line; g.fill(smooth([q(34, -18), q(44, -19), q(44, -15), q(35, -15)])); }
  });
  const hair = c.hair.style === 'pony'
    ? smooth([q(35, -74), q(20, -98), q(-10, -101), q(-38, -84), q(-44, -56), q(-34, -28), q(-22, -24), q(-14, -50), q(2, -66), q(20, -74)])
    : smooth([q(37, -70), q(34, -92), q(10, -103), q(-22, -98), q(-42, -76), q(-41, -46), q(-32, -34), q(-20, -42), q(-12, -62), q(6, -68), q(20, -76)]);
  blob(g, [hair], c.hair.col, 6);
  line(g, q, [[22, -90], [4, -94], [-16, -88]], 3, 'rgba(255,255,255,.22)'); line(g, q, [[10, -82], [-8, -84], [-24, -74]], 3, 'rgba(255,255,255,.16)');
  const ear = smooth([q(-16, -50), q(-6, -54), q(-1, -44), q(-7, -31), q(-15, -34)]);
  blob(g, [ear], c.skin, 5); line(g, q, [[-10, -47], [-6, -43], [-10, -37]], 2.5, c.line);
  // eye, brow, mouth
  g.fillStyle = '#fff'; g.fill(smooth([q(19, -52), q(28, -56), q(34, -51), q(27, -48)])); g.fillStyle = INK; g.fill(circ(q(30, -52), 3.4));
  line(g, q, [[14, -60], [26, -62], [37, -56]], 5, c.hair.brow || c.hair.col);
  if (!c.hair.beard) line(g, q, [[41, -18], [34, -18], [29, -16]], 3, c.line);
}
function drawTorso(g, S, c, logo, dir) {
  const u = S.up;
  const body = smooth([u(-37, 8), u(-38, -40), u(-46, -95), u(-50, -140), u(-36, -168), u(-12, -180), u(22, -178), u(46, -160), u(54, -125), u(47, -80), u(38, -40), u(38, 8)]);
  blob(g, [body], c.top);
  inside(g, [body], () => {
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fill(smooth([u(-60, 20), u(-60, -190), u(-34, -170), u(-24, -110), u(-16, -50), u(-14, 20)]));
    g.fillStyle = 'rgba(0,0,0,.13)'; g.fill(smooth([u(-10, -98), u(22, -92), u(56, -112), u(60, -84), u(30, -74), u(0, -80)]));
    g.fillStyle = c.skin; g.fill(smooth([u(-20, -190), u(-12, -172), u(8, -160), u(28, -170), u(34, -190)]));
    line(g, u, [[-22, -184], [-12, -171], [8, -158], [30, -168], [36, -186]], 7, c.topTrim);
  });
  line(g, u, [[20, -12], [12, -26], [22, -38]], 3, 'rgba(0,0,0,.3)'); line(g, u, [[-22, -16], [-8, -24], [0, -20]], 3, 'rgba(0,0,0,.3)');
  if (c.badge && logo) { const m = u(13, -112), a = Math.atan2(u(0, -10)[0] - u(0, 0)[0], -(u(0, -10)[1] - u(0, 0)[1])); g.save(); g.translate(...m); g.rotate(a); g.scale(dir * .9, 1); g.drawImage(logo, 0, 0, 820, 770, -33, -31, 66, 62); g.restore(); }
}
function drawFighter(g, p, c, dir, logo) {
  const S = solve(p);
  drawArm(g, S.fs, S.fe, S.fw, c, true);
  drawLeg(g, S.fhp, S.fk, S.fa, p.ffa, p.ftoe, c, true);
  drawSleeve(g, S.fhp, S.fk, c, true);
  drawTorso(g, S, c, logo, dir);
  drawLeg(g, S.nhp, S.nk, S.na, p.nfa, p.toe, c, false);
  const u = S.up, pel = smooth([u(-38, -12), u(-44, 14), u(-38, 36), u(0, 42), u(34, 34), u(42, 14), u(38, -12)]);
  blob(g, [pel], c.shorts); drawSleeve(g, S.nhp, S.nk, c, false);
  g.fillStyle = c.shorts; g.fill(circ(add(S.nhp, [6, 4]), 30));
  const band = smooth([u(-38, -24), u(0, -20), u(39, -24), u(41, -6), u(0, -1), u(-41, -6)]); blob(g, [band], PAPER, 6);
  line(g, u, [[-35, -14], [0, -10], [36, -14]], 5, c.trim);
  drawHead(g, S, p, c);
  drawArm(g, S.ns, S.ne, S.nw, c, false);
  return S;
}

/* ---------- Characters (mix and match; use different ones in different posts) ---------- */
const SKIN = {
  light: { skin: '#e9b08c', far: '#c98d6c', shade: 'rgba(150,70,45,.34)', lite: 'rgba(255,236,214,.42)', line: '#8b4a33' },
  mid: { skin: '#c58554', far: '#a0683f', shade: 'rgba(95,42,20,.36)', lite: 'rgba(255,220,170,.34)', line: '#6d3519' },
  dark: { skin: '#8d5632', far: '#6f4226', shade: 'rgba(50,18,8,.4)', lite: 'rgba(255,200,150,.26)', line: '#45200f' },
};
const HAIR = {
  fade: { style: 'short', col: '#1d1715' }, beard: { style: 'short', col: '#6b3a1e', beard: true },
  blonde: { style: 'pony', col: '#d9a84e', brow: '#a8762a' }, pony: { style: 'pony', col: '#2b1a14' },
};
const KIT = {
  red: { top: RED, topTrim: INK, badge: true, shorts: '#1b1b1f', shortsFar: '#121215', trim: RED, glove: '#232328', gloveFar: '#17171b', cuff: RED, ankle: '#1f1f23' },
  white: { top: '#e9e7e4', topTrim: RED, badge: true, shorts: '#8f2923', shortsFar: '#6d1d19', trim: INK, glove: RED, gloveFar: REDD, cuff: INK, ankle: '#d8d5d1' },
  black: { top: '#26262b', topTrim: RED, badge: true, shorts: '#ecebe8', shortsFar: '#bdbbb7', trim: RED, glove: RED, gloveFar: REDD, cuff: INK, ankle: RED },
};
const who = (skin, hair, kit) => ({ ...SKIN[skin], hair: HAIR[hair], ...KIT[kit] });

/* ---------- Gym background ---------- */
function makeGym(logoFull) {
  const c = new OffscreenCanvas(1500, 1500), g = c.getContext('2d'), R = rng(7), fl = 1120;
  let k = g.createLinearGradient(0, 0, 0, fl); k.addColorStop(0, '#121216'); k.addColorStop(.6, '#26262c'); k.addColorStop(1, '#1b1b20'); g.fillStyle = k; g.fillRect(0, 0, 1500, fl);
  g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2;
  for (let y = 0, r = 0; y < fl; y += 34, r++) { g.beginPath(); g.moveTo(0, y); g.lineTo(1500, y); for (let x = (r % 2) * 42; x < 1500; x += 84) { g.moveTo(x, y); g.lineTo(x, y + 34); if (R() < .07) { g.fillStyle = `rgba(255,255,255,${R() * .035})`; g.fillRect(x, y, 84, 34); } } g.stroke(); }
  for (const x of [170, 1060]) { g.fillStyle = '#0b0b0d'; g.fillRect(x - 10, 330, 290, 300); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { k = g.createLinearGradient(0, 330, 0, 640); k.addColorStop(0, '#59616e'); k.addColorStop(1, '#33373f'); g.fillStyle = k; g.globalAlpha = .55 + R() * .4; g.fillRect(x + i * 69, 342 + j * 96, 60, 84); } g.globalAlpha = 1; }
  g.globalAlpha = .5; g.drawImage(logoFull, 590, 420, 320, 388); g.globalAlpha = 1;
  k = g.createLinearGradient(0, fl, 0, 1500); k.addColorStop(0, '#3b1614'); k.addColorStop(.35, '#251010'); k.addColorStop(1, '#0b0708'); g.fillStyle = k; g.fillRect(0, fl - 60, 1500, 500);
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 4; for (let i = -12; i < 13; i++) { g.beginPath(); g.moveTo(750 + i * 110, fl - 60); g.lineTo(750 + i * 300, 1500); g.stroke(); } for (const y of [fl - 20, fl + 50, fl + 170]) { g.beginPath(); g.moveTo(0, y); g.lineTo(1500, y); g.stroke(); }
  g.fillStyle = '#0c0c0e'; g.fillRect(0, fl - 74, 1500, 16);
  for (const [x, s] of [[60, 1], [520, .8], [985, .8], [1440, 1]]) { const w = 92 * s, t = 470, b = 470 + 430 * s; g.strokeStyle = '#08080a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, t - 50); g.lineTo(x - w * .4, t); g.moveTo(x, t - 50); g.lineTo(x + w * .4, t); g.stroke(); k = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); k.addColorStop(0, '#1b0908'); k.addColorStop(.35, '#7c2621'); k.addColorStop(1, '#210b0a'); g.fillStyle = k; g.beginPath(); g.roundRect(x - w / 2, t, w, b - t, 16); g.fill(); g.fillStyle = '#0e0e10'; g.fillRect(x - w / 2, t + 28, w, 26); g.fillRect(x - w / 2, b - 70, w, 26); }
  for (const x of [330, 750, 1170]) { g.strokeStyle = '#060607'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 262); g.stroke(); k = g.createRadialGradient(x, 306, 4, x, 306, 190); k.addColorStop(0, 'rgba(255,206,140,.5)'); k.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = k; g.fillRect(x - 200, 110, 400, 400); g.fillStyle = '#08080a'; g.beginPath(); g.moveTo(x - 46, 302); g.quadraticCurveTo(x, 236, x + 46, 302); g.fill(); g.fillStyle = '#ffe0ab'; g.beginPath(); g.ellipse(x, 304, 24, 8, 0, 0, TAU); g.fill(); k = g.createLinearGradient(0, 300, 0, fl); k.addColorStop(0, 'rgba(255,214,170,.10)'); k.addColorStop(1, 'rgba(255,214,170,0)'); g.fillStyle = k; g.beginPath(); g.moveTo(x - 40, 304); g.lineTo(x + 40, 304); g.lineTo(x + 250, fl + 60); g.lineTo(x - 250, fl + 60); g.fill(); }
  const o = new OffscreenCanvas(1500, 1500), h = o.getContext('2d'); h.filter = 'blur(3px)'; h.drawImage(c, 0, 0); return o;
}

/* ---------- Paper labels ---------- */
function paper(g, x, y, w, h, seed, col) {
  const R = rng(seed * 991 + 17), pts = [], n = Math.round(w / 26);
  for (let i = 0; i <= n; i++) pts.push([x + w * i / n, y + (R() - .5) * 7]); pts.push([x + w + (R() - .5) * 8, y + h * .5]);
  for (let i = n; i >= 0; i--) pts.push([x + w * i / n, y + h + (R() - .5) * 7]); pts.push([x + (R() - .5) * 8, y + h * .5]);
  const P = new Path2D(); pts.forEach((p, i) => i ? P.lineTo(...p) : P.moveTo(...p)); P.closePath();
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 7; g.fillStyle = col; g.fill(P); g.restore();
}
// Captions: lines of words, each word lights up red in turn
function caption(g, cap, t) {
  const size = cap.size || 66, lh = size * 1.42; let y = cap.y || 78, n = 0;
  g.font = `700 ${size}px Oswald`; g.textBaseline = 'middle'; g.textAlign = 'left';
  const total = cap.lines.join(' ').split(' ').length, each = cap.each || .3, cur = Math.floor((t - .15) / each);
  cap.lines.forEach((ln, i) => {
    const words = ln.split(' '), sp = size * .25, ws = words.map(w => g.measureText(w).width), w = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1) + 44;
    const s = EASE.back(clamp((t - i * .1) / .25)); if (s <= 0) { n += words.length; y += lh; return; }
    g.save(); g.translate(34 + i * 10 + w / 2, y); g.rotate((i % 2 ? .012 : -.014)); g.scale(s, s); g.translate(-w / 2, 0);
    paper(g, 0, -size * .66, w, size * 1.32, i + 3 + total, cap.bad ? '#f6d9d6' : PAPER);
    let x = 22; words.forEach((wd, j) => { const on = n + j === cur; if (on) { g.fillStyle = RED; g.fillRect(x - sp * .5, -size * .58, ws[j] + sp, size * 1.16); } g.fillStyle = on ? '#fff' : INK; g.fillText(wd, x, 3); x += ws[j] + sp; });
    g.restore(); n += words.length; y += lh;
  });
  if (cap.tag) {
    const s = EASE.back(clamp((t - .25) / .3)); if (s > 0) {
      y += 8; g.font = '700 48px Oswald'; const w = g.measureText(cap.tag).width, sx = cap.n || cap.bad ? 96 : 34;
      g.save(); g.translate(sx, y); g.scale(s, s); paper(g, cap.n || cap.bad ? -14 : 0, -34, w + (cap.n || cap.bad ? 64 : 44), 68, 40 + total, cap.bad ? RED : cap.n ? PAPER : RED); g.fillStyle = cap.bad || !cap.n ? '#fff' : INK; g.fillText(cap.tag, cap.n || cap.bad ? 34 : 22, 3); g.restore();
      if (cap.n || cap.bad) { g.save(); g.translate(72, y); g.rotate(Math.sin(t * 2) * .06); g.scale(s, s); g.fillStyle = cap.bad ? '#fff' : RED; g.beginPath(); for (let i = 0; i < 28; i++) { const r = i % 2 ? 40 : 50, a = i / 28 * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.textAlign = 'center'; g.fillStyle = cap.bad ? RED : '#fff'; g.font = '700 52px Oswald'; g.fillText(cap.bad ? '✕' : cap.n, 0, 3); g.restore(); }
    }
  }
}

/* ---------- Effects, in world space ---------- */
function fxDraw(g, f, t, ctx) {
  const k = t - f.t; if (k < 0 || k > (f.d || .5)) return; const u = k / (f.d || .5), at = typeof f.at === 'function' ? f.at(ctx) : f.at, fade = clamp(Math.min(k / .12, ((f.d || .5) - k) / .15));
  g.save(); g.lineCap = g.lineJoin = 'round';
  if (f.type === 'hit') {
    const R = rng(Math.round(f.t * 100) + 3), s = f.size || 1, e = EASE.out(u); g.translate(...at);
    g.globalAlpha = 1 - u * u;
    for (const [r, c] of [[1, RED], [.66, '#fff']]) { g.fillStyle = c; g.beginPath(); const q = rng(11); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, l = (i % 2 ? 26 : 62 + q() * 52) * r * s * (.5 + e * .7); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); } if (u < .55) g.fill(); }
    g.strokeStyle = '#fff'; for (let i = 0; i < 14; i++) { const a = R() * TAU, l = (70 + R() * 110) * s; g.lineWidth = 6 * (1 - u); g.beginPath(); g.moveTo(Math.cos(a) * l * e, Math.sin(a) * l * e); g.lineTo(Math.cos(a) * l * (e + .22), Math.sin(a) * l * (e + .22)); g.stroke(); }
  } else if (f.type === 'ring') {
    const r = (f.r || 46) * (1 + .09 * Math.sin(k * 7)) * EASE.back(clamp(k / .25)); g.globalAlpha = fade; g.strokeStyle = INK; g.lineWidth = 15; g.stroke(circ(at, Math.max(0, r))); g.strokeStyle = f.col || RED; g.lineWidth = 9; g.stroke(circ(at, Math.max(0, r)));
  } else if (f.type === 'arrow') {
    const [a, b, bend = 0] = f.pts.map ? [f.pts[0], f.pts[1], f.bend] : []; const p = EASE.out(clamp(k / .35)), o = at || [0, 0], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - bend];
    const B = s => [o[0] + (1 - s) ** 2 * a[0] + 2 * s * (1 - s) * m[0] + s * s * b[0], o[1] + (1 - s) ** 2 * a[1] + 2 * s * (1 - s) * m[1] + s * s * b[1]];
    const pts = []; for (let i = 0; i <= 16; i++) pts.push(B(p * i / 16)); const e = pts[16], d = Math.atan2(e[1] - pts[13][1], e[0] - pts[13][0]), wob = Math.sin(k * 6) * 4; g.translate(Math.cos(d) * wob, Math.sin(d) * wob); g.globalAlpha = fade;
    const hd = new Path2D(); hd.moveTo(e[0] + Math.cos(d) * 30, e[1] + Math.sin(d) * 30); for (const s of [2.35, -2.35]) hd.lineTo(e[0] + Math.cos(d + s) * 32, e[1] + Math.sin(d + s) * 32); hd.closePath();
    const P = smooth(pts, false); for (const [c, w] of [['#fff', 28], [f.col || RED, 16]]) { g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.stroke(P); g.lineWidth = c === '#fff' ? 12 : 1; g.stroke(hd); g.fill(hd); }
  } else if (f.type === 'cross' || f.type === 'tick') {
    const s = EASE.back(clamp(k / .25)) * (f.size || 1); g.translate(...at); g.scale(s, s); g.globalAlpha = fade; const P = new Path2D(f.type === 'cross' ? 'M-44-44L44 44M44-44L-44 44' : 'M-50 0L-14 38L54-44'); for (const [c, w] of [['#fff', 42], [f.type === 'cross' ? RED : '#2fa35a', 24]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(P); }
  }
  g.restore();
}

/* ---------- Frame ---------- */
let A = {}, gym, show, starts = [], figC, figG, silC, silG;
function outlined(g, draw) { // white sticker edge round a fighter
  const m = g.getTransform(); for (const q of [figG, silG]) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); }
  figG.setTransform(m); const S = draw(figG);
  silG.drawImage(figC, 0, 0); silG.globalCompositeOperation = 'source-in'; silG.fillStyle = '#fff'; silG.fillRect(0, 0, W, H);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const r = 4.5 * Math.min(1.5, Math.sqrt(m.d));
  g.globalAlpha = .35; g.filter = 'brightness(0)'; g.drawImage(silC, 12, 12); g.filter = 'none'; g.globalAlpha = 1;
  for (let i = 0; i < 20; i++) g.drawImage(silC, Math.cos(i / 20 * TAU) * r, Math.sin(i / 20 * TAU) * r); g.drawImage(figC, 0, 0); g.restore(); return S;
}
const getPose = v => typeof v === 'string' ? show.poses[v] : v;
function poseAt(f, t) { const p = { ...track(f.keys, t, getPose) }; const i = f.still ? 0 : 1, b = Math.sin(t * 5.2 + (f.dir < 0 ? 1.7 : 0)); p.hip = [p.hip[0], p.hip[1] + b * 2.4 * i]; p.nh = [p.nh[0], p.nh[1] + b * 1.5 * i]; p.fh = [p.fh[0], p.fh[1] - b * 2 * i]; p.sway = b * 4; return p; }
const world = (f, pt) => [f.x + f.dir * pt[0], pt[1]];
function drawFrame(g, T) {
  let i = starts.length - 1; while (i && T < starts[i]) i--; const sc = show.scenes[i], t = T - starts[i];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (sc.end) return endCard(g, sc, t);
  const cam = track(sc.cam || [[0, { x: 50, y: -400, z: 1 }]], t); let sx = 0, sy = 0;
  for (const f of sc.fx || []) if (f.type === 'hit' && t >= f.t && t < f.t + .4) { const a = (1 - (t - f.t) / .4) * 15 * (f.size || 1); sx = Math.sin(t * 90) * a; sy = Math.cos(t * 77) * a * .7; }
  const z = cam.z, bz = 1 + (z - 1) * .55; g.save(); g.translate(360 + sx * .6, 720 + sy * .6); g.scale(bz, bz); g.translate(-750 - (cam.x - 50) * .5, -1120 - cam.y * .999 - (cam.y + 400) * -.25); g.drawImage(gym, 0, 0); g.restore();
  const vg = g.createRadialGradient(360, 760, 260, 360, 700, 860); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.72)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffd9b0'; for (let j = 0; j < 26; j++) { const R = rng(j * 77 + 5); R(); const x = (R() * 800 + T * (8 + R() * 14)) % 760 - 20, y = (R() * 1280 - T * (10 + R() * 16) + 12800) % 1280; g.globalAlpha = .1 + R() * .22; g.fill(circ([x, y], 1 + R() * 2.4)); } g.globalAlpha = 1;
  const view = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.translate(360 + sx, 720 + sy); g.scale(z, z); g.translate(-cam.x, -cam.y); };
  const ctx = { t, pts: {} }; view();
  for (const f of sc.fighters) { const p = poseAt(f, t); g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(f.x + f.dir * (p.x + p.hip[0] * .6), 6, 150, 20, 0, 0, TAU); g.fill(); }
  for (const f of sc.fighters) {
    const trail = (f.trails || []).find(r => t >= r.t && t <= r.t + r.d);
    if (trail) { // swoosh behind a fast foot or fist (part: ball, fball, nw, fw)
      const pts = []; for (let j = 0; j <= 12; j++) pts.push(world(f, solve(poseAt(f, Math.max(trail.t, t - j * .011)))[trail.part || 'ball']));
      g.lineCap = 'round'; for (const [c, w, a] of [[trail.col || RED, 46, .55], ['#fff', 20, .7]]) for (let j = 12; j > 0; j--) { g.globalAlpha = a * (1 - j / 13); g.strokeStyle = c; g.lineWidth = w * (1 - j / 14); g.beginPath(); g.moveTo(...pts[j]); g.lineTo(...pts[j - 1]); g.stroke(); } g.globalAlpha = 1;
    }
  }
  for (const f of sc.fighters) {
    view(); g.translate(f.x, 0); g.scale(f.dir, 1); const S = outlined(g, q => drawFighter(q, poseAt(f, t), f.who, f.dir, A.full));
    ctx.pts[f.id] = Object.fromEntries(Object.entries(S).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, world(f, v)]));
  }
  view(); (sc.fx || []).forEach(f => fxDraw(g, f, t, ctx)); g.setTransform(1, 0, 0, 1, 0, 0);
  const hit = (sc.fx || []).find(f => f.type === 'hit' && t >= f.t && t < f.t + .07); if (hit) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, 0, W, H); }
  for (const c of sc.caps || [sc.cap]) if (c && t >= (c.t || 0) && t < (c.until || 99)) caption(g, c, t - (c.t || 0));
  g.globalAlpha = .9; g.drawImage(A.full, 0, 0, 820, 770, 22, 1204, 58, 54); g.font = '700 26px Oswald'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('virtusk1.co.uk', 86, 1234); g.globalAlpha = 1;
  const cut = Math.max(clamp(1 - t / .1), 0); if (i && cut) { g.fillStyle = `rgba(0,0,0,${cut * .7})`; g.fillRect(0, 0, W, H); }
}
function endCard(g, sc, t) {
  const k = g.createRadialGradient(360, 520, 50, 360, 560, 900); k.addColorStop(0, '#3a1210'); k.addColorStop(1, '#000'); g.fillStyle = k; g.fillRect(0, 0, W, H);
  const s = EASE.back(clamp(t / .4)); g.save(); g.translate(360, 470); g.scale(s, s); g.drawImage(A.full, -235, -285, 470, 570); g.restore();
  g.textAlign = 'center'; g.textBaseline = 'middle'; sc.end.forEach((l, i) => { const q = EASE.back(clamp((t - .4 - i * .2) / .3)); if (q <= 0) return; g.save(); g.translate(360, 860 + i * 104); g.scale(q, q); g.font = `700 ${i ? 46 : 60}px Oswald`; const w = g.measureText(l).width + 56; g.rotate(i % 2 ? .01 : -.012); paper(g, -w / 2, -42, w, 84, i + 9, i % 2 ? RED : PAPER); g.fillStyle = i % 2 ? '#fff' : INK; g.fillText(l, 0, 3); g.restore(); });
}
async function setup(s, assets) {
  show = s; let T = 0; starts = s.scenes.map(x => { const a = T; T += x.d; return a; }); show.total = T;
  for (const k in assets) { A[k] = new Image(); A[k].src = assets[k]; await A[k].decode(); }
  [figC, silC] = [0, 0].map(() => new OffscreenCanvas(W, H)); figG = figC.getContext('2d'); silG = silC.getContext('2d'); gym = makeGym(A.full); await document.fonts.load('700 40px Oswald');
  // Sound cues, worked out from the storyboard
  const cues = []; s.scenes.forEach((x, i) => { cues.push([starts[i] + .02, 'pop']); (x.fx || []).forEach(f => f.type === 'hit' && cues.push([starts[i] + f.t, 'hit', f.size || 1])); (x.fighters || []).forEach(f => (f.trails || []).forEach(r => cues.push([starts[i] + r.t, 'whoosh']))); if (x.end) cues.push([starts[i], 'hit', .8]); });
  return { total: T, cues };
}
