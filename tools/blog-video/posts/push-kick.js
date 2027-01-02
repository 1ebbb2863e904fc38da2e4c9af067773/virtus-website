// Storyboard: The push kick (blog post 1, 2 Jan 2027)
const red = who('mid', 'fade', 'red'), wht = who('light', 'beard', 'white');
const P = {
  guard: GUARD,
  // rear (near) leg push kick
  knee: pose({ hip: [34, -276], lean: -3, head: 8, nf: [92, -205], nfa: 22, toe: -25, nh: [30, 16], fh: [74, 4] }),
  kick: pose({ hip: [74, -272], lean: -17, head: 20, nf: [352, -296], nfa: -62, toe: -38, ffa: 8, ff: [66, -24], nh: [6, 44], fh: [70, 6] }),
  lazy: pose({ hip: [18, -262], lean: -42, head: 26, nf: [292, -300], nfa: -40, toe: 0, nh: [-50, 120], fh: [62, 128] }),
  // opponent: the leg nearest us is in front
  og: pose({ nf: [66, -20], nfa: 0, ff: [-74, -26], ffa: 14, nh: [86, 16], fh: [50, 30] }),
};
P.ohit = pose({ x: -14, hip: [-44, -250], lean: 34, head: 14, nh: [118, 4], fh: [100, -14], nf: [58, -20], ff: [-80, -26] }, P.og);
P.ofly = pose({ x: -70, hip: [-50, -246], lean: 30, head: 10, nh: [124, 16], fh: [104, 0], nf: [70, -34], nfa: -18, ff: [-96, -24] }, P.og);
P.oback = pose({ x: -120, hip: [-12, -256], lean: 20, head: 6, nh: [70, 30], fh: [50, 34] }, P.og);
P.oready = pose({ x: -60 }, P.og);
const AX = -150, BX = 262;
const a = (keys, o = {}) => ({ id: 'a', x: AX, dir: 1, who: red, keys, ...o });
const b = (keys, o = {}) => ({ id: 'b', x: BX, dir: -1, who: wht, keys, ...o });
const wide = { x: 56, y: -400, z: 1 };
// one full-speed kick starting at time s
const kickA = s => [[s, 'guard'], [s + .2, 'knee', 'io'], [s + .25, 'knee'], [s + .36, 'kick', 'in'], [s + .56, 'kick'], [s + .76, 'knee', 'io'], [s + 1.05, 'guard']];
const kickB = s => [[s + .36, 'og'], [s + .42, 'ohit', 'out'], [s + .56, 'ohit'], [s + .78, 'ofly', 'out'], [s + 1.15, 'oback']];
const ballA = c => c.pts.a.ball;

show = {
  poses: P,
  scenes: [
    { d: 3.3, cap: { lines: ['STOP THEM', 'IN THEIR TRACKS.'], tag: 'THE PUSH KICK', each: .32 },
      fighters: [b(kickB(.75)), a(kickA(.75), { trails: [{ t: .99, d: .2 }] })],
      cam: [[0, wide], [1.0, { x: 56, y: -395, z: 1.04 }], [1.12, { x: 90, y: -390, z: 1.16 }, 'out'], [3.3, { x: 80, y: -400, z: 1.04 }]],
      fx: [{ type: 'hit', t: 1.11, at: [232, -318], size: 1.2 }] },
    { d: 3.5, cap: { lines: ['HANDS UP.', 'CHIN DOWN.'], tag: 'STANCE', n: 1, each: .42 },
      fighters: [b([[0, 'og']]), a([[0, pose({ nh: [10, 90], fh: [50, 90], head: -6 })], [.5, pose({ nh: [10, 90], fh: [50, 90], head: -6 })], [1, 'guard', 'back']])],
      cam: [[0, { x: -20, y: -400, z: 1.1 }], [3.5, { x: -80, y: -375, z: 1.2 }]],
      fx: [{ type: 'ring', t: 1.1, d: 1, r: 62, at: c => add(c.pts.a.fw, [12, -34]) }, { type: 'ring', t: 2.1, d: 1.3, r: 66, at: c => add(c.pts.a.neck, [14, -36]) }] },
    { d: 3.5, cap: { lines: ['LIFT YOUR', 'BACK KNEE HIGH.'], tag: 'KNEE UP', n: 2, each: .36 },
      fighters: [b([[0, 'og']]), a([[0, 'guard'], [.6, 'guard'], [1.5, 'knee']])],
      cam: [[0, { x: -20, y: -390, z: 1.12 }], [3.5, { x: -40, y: -370, z: 1.28 }]],
      fx: [{ type: 'arrow', t: 1.1, d: 2.3, pts: [[72, -110], [72, -290]] }] },
    { d: 3.9, cap: { lines: ['DRIVE YOUR HIPS', 'STRAIGHT AT THEM.'], tag: 'HIPS IN', n: 3, each: .38 },
      fighters: [b([[1.95, 'og'], [2.4, 'ohit']]), a([[0, 'knee'], [.8, 'knee'], [2.1, 'kick']])],
      cam: [[0, { x: 20, y: -390, z: 1.1 }], [3.9, { x: 60, y: -370, z: 1.14 }]],
      fx: [{ type: 'arrow', t: .9, d: 2.9, pts: [[-236, -236], [-136, -260]], at: [30, 0] }] },
    { d: 4.0, cap: { lines: ['TOES BACK. HIT WITH', 'THE BALL OF YOUR FOOT.'], tag: 'BALL OF THE FOOT', n: 4, each: .36, size: 58 },
      fighters: [b([[0, 'ohit']], { still: 1 }), a([[0, { ...P.kick, toe: 12 }], [.7, { ...P.kick, toe: 12 }], [1.1, 'kick', 'back']], { still: 1 })],
      cam: [[0, { x: 120, y: -360, z: 1.25 }], [1.2, { x: 190, y: -370, z: 1.8 }], [4, { x: 200, y: -366, z: 1.95 }]],
      fx: [{ type: 'ring', t: 1.3, d: 2.6, r: 40, at: ballA }] },
    { d: 3.5, cap: { lines: ['PULL IT BACK FAST', 'SO THEY CAN\'T GRAB IT.'], tag: 'SNAP BACK', n: 5, each: .33, size: 60 },
      fighters: [b([[0, 'ohit'], [.5, 'ofly'], [1.1, 'oback'], [2.2, 'oready']]), a([[0, 'kick'], [.5, 'kick'], [.8, 'knee', 'out'], [1.3, 'knee'], [1.8, 'guard']])],
      cam: [[0, { x: 60, y: -395, z: 1.1 }], [3.5, wide]],
      fx: [{ type: 'arrow', t: .6, d: 1.5, pts: [[150, -330], [30, -330]], bend: 50 }] },
    { d: 3.9, cap: { lines: ['DON\'T LEAN BACK', 'AND DROP YOUR HANDS.'], tag: 'COMMON MISTAKE', bad: 1, each: .36, size: 60 },
      fighters: [b([[0, 'og'], [1.35, 'og'], [1.5, pose({ x: -8, hip: [-10, -266] }, P.og)], [1.9, 'og']]), a([[0, 'guard'], [.6, 'guard'], [1, { ...P.knee, lean: -25, nh: [-30, 110], fh: [50, 110] }], [1.35, 'lazy'], [3.2, 'lazy'], [3.8, 'guard']])],
      cam: [[0, wide], [1.2, { x: 0, y: -400, z: 1 }], [3.9, { x: 0, y: -395, z: 1.05 }]],
      fx: [{ type: 'cross', t: 1.7, d: 2, at: [-150, -470], size: .8 }] },
    { d: 3.4, cap: { lines: ['HEAD STILL.', 'HIPS GO FORWARD.'], tag: 'DO THIS INSTEAD', each: .4 },
      fighters: [b([[1.25, 'og'], [1.4, 'ohit', 'out']]), a([[0, 'guard'], [.5, 'guard'], [.9, 'knee'], [1.3, 'kick', 'in']], { trails: [{ t: .95, d: .4 }] })],
      cam: [[0, wide], [3.4, { x: 40, y: -390, z: 1.1 }]],
      fx: [{ type: 'hit', t: 1.3, at: [232, -318], size: .7 }, { type: 'tick', t: 1.7, d: 1.7, at: [-210, -500], size: .8 }] },
    { d: 5.0, cap: { lines: ['NOW PUT IT', 'ALL TOGETHER.'], each: .36 },
      fighters: [b([...kickB(.5), [1.9, 'oback'], [2.3, 'og'], [3.5, 'og'], [3.75, 'ohit', 'out'], [4.1, 'ohit'], [4.7, 'ofly', 'out']]),
        a([...kickA(.5), [2.5, 'guard'], [2.95, 'knee'], [3.1, 'knee'], [3.55, 'kick', 'in'], [4.2, 'kick'], [4.7, 'knee']], { trails: [{ t: .74, d: .2 }, { t: 3.2, d: .4 }] })],
      cam: [[0, wide], [.86, wide], [.95, { x: 80, y: -390, z: 1.14 }, 'out'], [2.4, wide], [3.5, { x: 130, y: -370, z: 1.4 }], [5, { x: 150, y: -365, z: 1.5 }]],
      fx: [{ type: 'hit', t: .86, at: [232, -318], size: 1.1 }, { type: 'hit', t: 3.55, d: .9, at: [232, -318], size: 1.3 }] },
    { d: 3.4, end: ['COME AND TRY IT', 'KICKBOXING IN BURNLEY', 'VIRTUSK1.CO.UK'] },
  ],
};
