/*
  CHRISTMAS THEME: falling snow, twinkling lights under the top bar, a Santa hat on the logos and a little holly.
  TO TURN IT OFF: change true to false on the line below (or delete this file's
  <script> line from the pages). Nothing else on the site depends on this file.
*/
const CHRISTMAS_ON = true;

{
  if (CHRISTMAS_ON) {
    const HAT = '<svg viewBox="0 0 100 80" aria-hidden="true"><path d="M10 62 C16 32 40 6 72 8 C88 9 96 20 92 34 C86 27 77 25 69 30 C60 37 70 50 88 62 Z" fill="#d42a2a"/><path d="M40 18 C52 11 64 10 72 12" stroke="#ff6b6b" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/><rect x="4" y="56" width="90" height="17" rx="8.5" fill="#fff"/><circle cx="91" cy="35" r="9" fill="#fff"/></svg>';
    const HOLLY = '<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M32 22 C26 14 16 8 4 10 C8 12 7 16 10 17 C8 20 11 23 9 26 C14 25 16 29 19 27 C22 29 27 26 32 22 Z" fill="#1f7a3a"/><path d="M32 22 C38 14 48 8 60 10 C56 12 57 16 54 17 C56 20 53 23 55 26 C50 25 48 29 45 27 C42 29 37 26 32 22 Z" fill="#2a9147"/><path d="M8 13 C16 14 24 17 32 22 M56 13 C48 14 40 17 32 22" stroke="#145c2a" stroke-width="1.2" fill="none"/><circle cx="28" cy="25" r="5" fill="#d7141e"/><circle cx="36" cy="25" r="5" fill="#c01018"/><circle cx="32" cy="31" r="5" fill="#e0262e"/><circle cx="26.5" cy="23.5" r="1.4" fill="#fff" opacity=".7"/><circle cx="34.5" cy="23.5" r="1.4" fill="#fff" opacity=".7"/></svg>';

    const css = document.createElement('style');
    css.textContent = `
      .brand{position:relative}
      .xmas-hat{position:absolute;pointer-events:none;z-index:2;transform:rotate(-14deg);filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}
      .xmas-hat svg,.xmas-holly svg{display:block;width:100%;height:auto}
      .brand .xmas-hat{width:24px;top:-11px;left:12px}
      .xmas-wrap{position:relative;display:block;width:fit-content;max-width:100%;margin-inline:auto}
      .xmas-wrap .xmas-hat{width:30%;top:-12%;left:32%}
      .hero-art{padding-top:clamp(36px,9vw,72px)}
      .xmas-holly{position:absolute;pointer-events:none;z-index:2}
      .brand .xmas-holly{width:26px;left:36px;top:38px}
      .xmas-wrap .xmas-holly{width:26%;left:2%;bottom:30%;transform:rotate(-18deg)}
      .foot-holly{position:relative;display:inline-block}
      .foot-holly .xmas-holly{width:40px;left:64px;top:68px}
      #xmas-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60}
      .site-head .nav{z-index:2}
      .xmas-lights{position:absolute;left:0;right:0;top:100%;height:34px;margin-top:2px;pointer-events:none;z-index:1;overflow:hidden}
      .xmas-lights svg{position:absolute;left:0;top:0;width:100%;height:14px}
      .xmas-bulb{position:absolute;width:6px;height:7px;margin-left:-3px;border-radius:50%;background:#fff3d6;box-shadow:0 0 4px 2px rgba(255,190,90,.95),0 0 12px 5px rgba(255,160,60,.45);animation:xmas-twinkle var(--s) ease-in-out infinite alternate;animation-delay:var(--d)}
      .xmas-bulb::before{content:"";position:absolute;left:1px;bottom:5px;width:4px;height:9px;border-radius:1px;background:#1c2018;transform-origin:50% 100%;transform:rotate(var(--r))}
      .xmas-bulb::after{content:"";position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;background:linear-gradient(rgba(255,236,200,.9),rgba(255,236,200,.9)) center/1px 100% no-repeat,linear-gradient(rgba(255,236,200,.9),rgba(255,236,200,.9)) center/100% 1px no-repeat;opacity:0;animation:xmas-spark var(--s) ease-in-out infinite alternate;animation-delay:var(--d)}
      @keyframes xmas-twinkle{0%{opacity:1}100%{opacity:.55;box-shadow:0 0 3px 1px rgba(255,190,90,.6),0 0 6px 2px rgba(255,160,60,.2)}}
      @keyframes xmas-spark{0%{opacity:.85;transform:rotate(45deg) scale(1)}40%{opacity:0;transform:rotate(45deg) scale(.4)}100%{opacity:0}}
      @media (prefers-reduced-motion:reduce){.xmas-bulb,.xmas-bulb::after{animation-duration:3.5s}}
    `;
    document.head.appendChild(css);

    const add = (parent, cls, svg) => {
      const s = document.createElement('span');
      s.className = cls;
      s.innerHTML = svg;
      parent.appendChild(s);
    };

    // Twinkling lights hanging just under the red line of the top bar
    const head = document.querySelector('.site-head');
    if (head) {
      const row = document.createElement('div');
      row.className = 'xmas-lights';
      row.setAttribute('aria-hidden', 'true');
      head.appendChild(row);
      const build = () => {
        const w = head.clientWidth, gap = 22, n = Math.ceil(w / gap) + 1;
        let wire = 'M0 2';
        let bulbs = '';
        for (let i = 0; i < n; i++) {
          const x = i * gap;
          const sag = 6 + ((i * 7) % 5);
          wire += ` Q${x + gap / 2} ${sag + 3} ${x + gap} 2`;
          const r = ((i * 53) % 50) - 25;
          const top = sag + 6 + ((i * 3) % 4);
          const d = (-((i * 0.61) % 2.4)).toFixed(2);
          const sp = (1.4 + ((i * 0.37) % 1.2)).toFixed(2);
          bulbs += `<span class="xmas-bulb" style="left:${x + gap / 2}px;top:${top}px;--r:${r}deg;--d:${d}s;--s:${sp}s"></span>`;
        }
        row.innerHTML = `<svg viewBox="0 0 ${w} 14" preserveAspectRatio="none"><path d="${wire}" stroke="#1c2018" stroke-width="1.6" fill="none"/></svg>` + bulbs;
      };
      build();
      let t;
      window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(build, 150); });
    }

    // Header logo on every page
    const brand = document.querySelector('.brand');
    if (brand) { add(brand, 'xmas-hat', HAT); add(brand, 'xmas-holly', HOLLY); }

    // Big logo on the home page
    const pic = document.querySelector('.hero-art picture, .hero-art > img');
    if (pic) {
      const wrap = document.createElement('span');
      wrap.className = 'xmas-wrap';
      pic.parentNode.insertBefore(wrap, pic);
      wrap.appendChild(pic);
      add(wrap, 'xmas-hat', HAT);
      add(wrap, 'xmas-holly', HOLLY);
    }

    // Footer logo
    const foot = document.querySelector('.foot-badge');
    if (foot) {
      const w = document.createElement('span');
      w.className = 'foot-holly';
      foot.parentNode.insertBefore(w, foot);
      w.appendChild(foot);
      add(w, 'xmas-hat', HAT);
      w.lastChild.style.cssText = 'width:44px;top:-22px;left:23px';
      add(w, 'xmas-holly', HOLLY);
    }

    // Gentle snowfall. Computers with animations turned off (common on Windows) still get snow,
    // just a slower, lighter fall.
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    {
      const cv = document.createElement('canvas');
      cv.id = 'xmas-snow';
      cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cv);
      const ctx = cv.getContext('2d');
      let W = 0, H = 0, flakes = [];
      const size = () => {
        const r = window.devicePixelRatio || 1;
        W = window.innerWidth; H = window.innerHeight;
        cv.width = W * r; cv.height = H * r;
        ctx.setTransform(r, 0, 0, r, 0, 0);
        const n = Math.round(Math.min(90, Math.max(35, W / 14)) * (calm ? 0.6 : 1));
        while (flakes.length < n) flakes.push(make(true));
        flakes.length = n;
      };
      const make = (anywhere) => ({
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : -6,
        r: 1 + Math.random() * 2.6,
        s: (0.35 + Math.random() * 0.9) * (calm ? 0.6 : 1),
        d: Math.random() * Math.PI * 2,
        a: 0.45 + Math.random() * 0.45
      });
      const tick = () => {
        ctx.clearRect(0, 0, W, H);
        for (const f of flakes) {
          f.y += f.s; f.d += 0.012; f.x += Math.sin(f.d) * 0.4;
          if (f.y > H + 6 || f.x < -10 || f.x > W + 10) Object.assign(f, make(false));
          ctx.globalAlpha = f.a;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = '#fff'; ctx.fill();
        }
        if (!document.hidden) raf = requestAnimationFrame(tick);
      };
      let raf;
      size();
      window.addEventListener('resize', size);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } });
      raf = requestAnimationFrame(tick);
    }
  }
}
