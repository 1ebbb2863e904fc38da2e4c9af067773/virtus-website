// Usage: node tools/blog-video/render.mjs NAME [--still 1.2,5,9]   (run from the repo root)
// --pics 1.2 [top] writes images/blog/NAME-poster.jpg and NAME-wide.jpg from that second of the video.
// Full run writes videos/blog/NAME.mp4 . --still writes a contact sheet to /tmp/NAME-stills.jpg for checking.
import { createRequire } from 'module'; import fs from 'fs'; import { spawn, execFileSync } from 'child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const name = process.argv[2], dir = new URL('.', import.meta.url).pathname, root = dir + '../../', si = process.argv.indexOf('--still');
const b64 = f => 'data:image/png;base64,' + fs.readFileSync(root + f).toString('base64');
const fontF = '/tmp/oswald700.ttf'; // club heading font, from Google Fonts
if (!fs.existsSync(fontF)) { const css = execFileSync('curl', ['-sf', 'https://fonts.googleapis.com/css2?family=Oswald:wght@700&display=swap']).toString(); execFileSync('curl', ['-sf', '-o', fontF, css.match(/url\((.+?)\)/)[1]]); }
const b = []; let info; // a few browsers draw frames side by side, to save time
async function open() {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 720, height: 1280 } }); b.push(br);
  p.on('pageerror', e => { console.error(e); process.exit(1); });
  await p.setContent(`<style>@font-face{font-family:Oswald;font-weight:700;src:url(data:font/ttf;base64,${fs.readFileSync(fontF).toString('base64')})}body{margin:0}</style><canvas id=c width=720 height=1280></canvas>`);
  await p.addScriptTag({ path: dir + 'engine.js' }); await p.addScriptTag({ path: `${dir}posts/${name}.js` });
  info = await p.evaluate(a => setup(show, a), { full: b64('images/logo-full.png') }); return p;
}
const pages = await Promise.all(Array.from({ length: si > 0 ? 1 : 4 }, open));
const frame = async (t, p = pages[0]) => Buffer.from((await p.evaluate(t => { const c = document.getElementById('c'); drawFrame(c.getContext('2d'), t); return c.toDataURL('image/jpeg', .95); }, t)).split(',')[1], 'base64');
if (si > 0) {
  const ts = process.argv[si + 1].split(','), d = fs.mkdtempSync('/tmp/st'); let i = 0; for (const t of ts) fs.writeFileSync(`${d}/${String(i++).padStart(3, '0')}.jpg`, await frame(+t));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${d}/%03d.jpg`, '-vf', `scale=480:-1,tile=${Math.min(4, ts.length)}x${Math.ceil(ts.length / 4)}`, '-frames:v', '1', `/tmp/${name}-stills.jpg`]); console.log('total', info.total);
} else if (process.argv[3] === '--pics') { // --pics SECONDS: poster + wide picture for cards and link previews
  const f = `/tmp/${name}-pic.jpg`, o = `${root}images/blog/${name}`; fs.mkdirSync(root + 'images/blog', { recursive: true }); fs.writeFileSync(f, await frame(+process.argv[4]));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-q:v', '4', `${o}-poster.jpg`]); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-vf', `crop=720:450:0:${process.argv[5] || 500}`, '-q:v', '3', `${o}-wide.jpg`]);
} else {
  const sr = 44100, N = Math.ceil(info.total * sr), s = new Float32Array(N), put = (t0, len, fn) => { const o = Math.round(t0 * sr); for (let i = 0; i < len * sr && o + i < N; i++) s[o + i] += fn(i / sr); };
  const noise = () => Math.random() * 2 - 1;
  for (const [t, k, v = 1] of info.cues) {
    if (k === 'hit') { let l = 0; put(t, .5, x => { l += (noise() - l) * .25; return v * (.75 * Math.sin(2 * Math.PI * (48 * x + 90 * (1 - Math.exp(-x * 28)) / 28)) * Math.exp(-x * 9) + .6 * l * Math.exp(-x * 38)); }); }
    if (k === 'whoosh') { let l = 0, m = 0; put(t - .05, .32, x => { const f = .05 + .3 * Math.sin(Math.PI * x / .32); l += (noise() - l) * f; m += (l - m) * .05; return .55 * (l - m) * Math.sin(Math.PI * x / .32) ** 2; }); }
    if (k === 'pop') { let l = 0; put(t, .09, x => { l += (noise() - l) * .5; return .16 * l * Math.exp(-x * 50); }); }
  }
  const bt = 60 / 96; for (let t = 0, i = 0; t < info.total - 3; t += bt / 2, i++) { // quiet drum beat
    if ([0, 3, 8, 10, 11].includes(i % 16)) put(t, .3, x => .2 * Math.sin(2 * Math.PI * (45 * x + 60 * (1 - Math.exp(-x * 30)) / 30)) * Math.exp(-x * 12));
    if (i % 8 === 4) { let l = 0; put(t, .2, x => { l += (noise() - l) * .5; return .09 * l * Math.exp(-x * 22); }); }
    let h = 0; put(t, .05, x => { const n = noise(), o = n - h; h = n; return .016 * o * Math.exp(-x * 90); });
  }
  const pcm = Buffer.alloc(N * 2); for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.round(Math.tanh(s[i]) * 30000), i * 2); fs.writeFileSync('/tmp/blog.pcm', pcm);
  fs.mkdirSync(root + 'videos/blog', { recursive: true }); fs.mkdirSync(root + 'images/blog', { recursive: true }); const out = `${root}videos/blog/${name}.mp4`;
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '30', '-i', '-', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', '/tmp/blog.pcm', '-c:v', 'libx264', '-crf', '26', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', '-shortest', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.floor(info.total * 30); for (let i = 0; i < n; i += pages.length) for (const f of await Promise.all(pages.map((p, j) => i + j < n ? frame((i + j) / 30, p) : null))) if (f && !ff.stdin.write(f)) await new Promise(r => ff.stdin.once('drain', r));
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(out, (fs.statSync(out).size / 1e6).toFixed(1) + 'MB', info.total + 's');
}
await Promise.all(b.map(x => x.close()));
