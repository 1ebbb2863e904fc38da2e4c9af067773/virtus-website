/*
  FIRE THEME: a soft orange fire glow flickering up from the bottom of the screen, with a few embers drifting up.
  TO TURN IT OFF: change true to false on the line below (or delete this file's
  <script> line from the pages). Nothing else on the site depends on this file.
  TO CHANGE THE STRENGTH: GLOW is the brightness (0.8 = normal, 1 = strong), EMBERS is how many (1.5 = normal),
  HEIGHT is how far up the glow comes (0.68 = normal, 1 = about half the screen).
*/
const FIRE_ON = true;

{
  const GLOW = 0.8;
  const EMBERS = 1.5;
  const HEIGHT = 0.68;

  if (FIRE_ON) {
    // Devices with animations turned off (common on Windows) get a slower, calmer fire.
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // The glow only ever fades and stretches ready-made layers, which phones and computers do
    // very cheaply. It sits below the top bar (z-index 20) and never blocks taps or clicks.
    const css = document.createElement('style');
    css.textContent = `
      #fire{position:fixed;left:0;right:0;bottom:0;height:100vh;height:100lvh;overflow:hidden;pointer-events:none;z-index:15}
      #fire .glow{position:absolute;inset:0;opacity:${GLOW}}
      #fire i{position:absolute;bottom:0;display:block;transform-origin:50% 100%;will-change:transform,opacity;animation:fire-a var(--s) ease-in-out var(--d) infinite}
      #fire i.b{animation-name:fire-b}
      #fire .bed{left:0;right:0;height:${52 * HEIGHT}%;background:linear-gradient(0deg,rgba(255,106,20,.34) 0%,rgba(255,92,16,.2) 22%,rgba(240,74,14,.09) 52%,rgba(220,60,10,.03) 78%,rgba(220,60,10,0) 100%)}
      #fire .lick{width:var(--w);left:var(--x);height:calc(var(--h) * ${HEIGHT});margin-left:calc(var(--w) / -2);background:radial-gradient(50% 100% at 50% 100%,rgba(255,150,40,.42) 0%,rgba(255,112,22,.26) 30%,rgba(245,80,14,.1) 62%,rgba(230,60,10,0) 100%)}
      #fire canvas{position:absolute;inset:0;width:100%;height:100%}
      @keyframes fire-a{0%,100%{opacity:.7;transform:scaleY(.9)}14%{opacity:.92;transform:scaleY(1.03)}27%{opacity:.76;transform:scaleY(.94)}45%{opacity:1;transform:scaleY(1.1)}58%{opacity:.8;transform:scaleY(.97)}73%{opacity:.95;transform:scaleY(1.05)}86%{opacity:.66;transform:scaleY(.88)}}
      @keyframes fire-b{0%,100%{opacity:.85;transform:scaleY(1) skewX(0)}18%{opacity:.5;transform:scaleY(.82) skewX(3deg)}33%{opacity:.95;transform:scaleY(1.14) skewX(-2deg)}49%{opacity:.62;transform:scaleY(.9) skewX(-4deg)}66%{opacity:1;transform:scaleY(1.2) skewX(2deg)}82%{opacity:.58;transform:scaleY(.86) skewX(4deg)}}
      .site-foot .copy{color:#d0d1d4}
      /* iPhone Safari 26 and newer only (see below) */
      .fire-ios body{position:relative}
      .fire-ios #fire-page{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:15}
      .fire-ios #fire{position:absolute;top:0;bottom:auto;overflow:visible;will-change:transform}
      .fire-ios #fire::after{content:"";position:absolute;left:0;right:0;top:100%;height:300px;background:rgba(255,115,25,.4)}
      .fire-ios #fire-page::after{content:"";position:absolute;left:0;right:0;bottom:0;height:110px;background:linear-gradient(0deg,#6a350d,rgba(106,53,13,0))}
      .fire-ios .site-foot{padding-bottom:130px}
      .fire-ios.fire-end{background:#6a350d}
      @media print{#fire{display:none}}
    `;
    document.head.appendChild(css);

    const box = document.createElement('div');
    box.id = 'fire';
    box.setAttribute('aria-hidden', 'true');
    // Each flame: centre, width, height, seconds per flicker cycle, head start
    const LICKS = [
      ['6%', '46vw', '34%', 3.1, -0.4],
      ['27%', '38vw', '26%', 2.6, -1.7],
      ['48%', '50vw', '38%', 3.7, -2.2],
      ['70%', '36vw', '28%', 2.8, -0.9],
      ['93%', '48vw', '36%', 3.4, -1.3]
    ];
    const slow = calm ? 3 : 1;
    box.innerHTML = `<div class="glow"><i class="bed" style="--s:${4.3 * slow}s;--d:0s"></i>` +
      LICKS.map(([x, w, h, s, d]) => `<i class="lick b" style="--x:${x};--w:${w};--h:${h};--s:${s * slow}s;--d:${d}s"></i>`).join('') +
      '</div><canvas></canvas>';

    // iPhone Safari 26+ has a see-through address bar floating over the page, but it cuts anything
    // pinned to the screen (position:fixed or sticky) off in a hard line just above that bar. Ordinary
    // page content does show behind it. So there the fire is part of the page and is moved along with
    // the scrolling, which lets it reach the real bottom edge of the screen.
    const ua = navigator.userAgent;
    const ver = /iPhone/.test(ua) && /Version\/(\d+)/.exec(ua);
    const behindBar = !!ver && +ver[1] >= 26;
    let follow = () => {};
    if (behindBar) {
      const root = document.documentElement;
      root.classList.add('fire-ios');
      const page = document.createElement('div');
      page.id = 'fire-page';
      page.setAttribute('aria-hidden', 'true');
      page.appendChild(box);
      document.body.appendChild(page);
      const STATUS = 50;                               // clock strip at the top of the phone
      let was = '';
      follow = () => {
        const tall = window.innerHeight > window.innerWidth;
        const full = tall ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
        // Height of the strip behind the address bar; it changes as the bar grows and shrinks
        const bar = Math.max(0, Math.min(110, full - window.innerHeight - (tall ? STATUS : 0)));
        const y = Math.round(window.scrollY + window.innerHeight + bar - full);
        const now = full + '|' + y;
        if (now === was) return;
        was = now;
        box.style.height = full + 'px';
        box.style.transform = `translate3d(0,${y}px,0)`;
        // At the very end of the page Safari shows plain background behind the bar: colour it to match
        root.classList.toggle('fire-end', window.scrollY > 0 && window.scrollY + window.innerHeight * 1.5 > document.body.offsetHeight);
      };
      follow();
      window.addEventListener('scroll', follow, { passive: true });
    } else {
      document.body.appendChild(box);
    }

    const cv = box.querySelector('canvas');
    const ctx = cv.getContext('2d');

    // One soft glowing dot per colour, drawn once and then stamped for every ember
    const dots = ['255,196,96', '255,146,44', '255,98,28'].map(c => {
      const d = document.createElement('canvas');
      d.width = d.height = 48;
      const g = d.getContext('2d');
      const r = g.createRadialGradient(24, 24, 0, 24, 24, 24);
      r.addColorStop(0, 'rgba(255,240,205,1)');
      r.addColorStop(0.16, `rgba(${c},1)`);
      r.addColorStop(0.32, `rgba(${c},.32)`);
      r.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = r;
      g.fillRect(0, 0, 48, 48);
      return d;
    });

    let W = 0, H = 0, embers = [], raf, last = 0;
    const make = (anywhere) => {
      const life = 5 + Math.random() * 6;              // seconds
      return {
        x: Math.random() * W,
        r: 1.3 + Math.random() * Math.random() * 3,  // mostly small, a few bigger
        top: H * (0.35 + Math.random() * 0.6),         // how far up it gets
        life: life * (calm ? 1.8 : 1),
        age: anywhere ? Math.random() * life : -Math.random() * 2,
        sway: 8 + Math.random() * 22,
        ph: Math.random() * 6.28,
        drift: (Math.random() - 0.5) * 60,
        dot: dots[Math.floor(Math.random() * 3)]
      };
    };
    const size = () => {
      follow();
      const w = box.clientWidth, h = box.clientHeight;
      if (w === W && h === H) return;
      W = w; H = h;
      const q = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = Math.ceil(W * q); cv.height = Math.ceil(H * q);
      ctx.setTransform(q, 0, 0, q, 0, 0);
      const n = Math.round(Math.min(38, Math.max(16, W / 38)) * EMBERS * (calm ? 0.6 : 1));
      embers = Array.from({ length: n }, () => make(true));
    };
    // Embers move 30 times a second: smooth enough, and light work for phones.
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      follow();
      if (now - last < 31) return;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const e of embers) {
        e.age += dt;
        if (e.age >= e.life) Object.assign(e, make(false));
        if (e.age < 0) continue;
        const p = e.age / e.life;
        const y = H + 8 - e.top * (1 - Math.pow(1 - p, 1.5));
        const x = e.x + e.drift * p + Math.sin(e.ph + e.age * 1.3) * e.sway * p;
        const twinkle = 0.8 + 0.2 * Math.sin(e.ph + e.age * 7);
        ctx.globalAlpha = Math.min(1, p * 10) * Math.pow(1 - p, 0.8) * twinkle;
        const s = e.r * (1 - p * 0.45) * 7;
        ctx.drawImage(e.dot, x - s / 2, y - s / 2, s, s);
      }
    };
    const start = () => { cancelAnimationFrame(raf); last = 0; if (!document.hidden) raf = requestAnimationFrame(tick); };
    size();
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else start(); });
    start();
  }
}
