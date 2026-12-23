{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const C = { ox: '#3a0714', guava: '#ff8fb1', cobalt: '#2440e8', mustard: '#ffc21a', taro: '#d3c2f2', milk: '#fff8f2', red: '#e2331f', tan: '#c9824a', bun: '#a8501f', tea: '#f0cfa8' };
let T, lang;

/* ---------- media and language ---------- */
function media() {
  for (const f of $$('figure[data-m]')) {
    const id = f.dataset.m, src = window.MEDIA[id], [kind, n] = id.split('-');
    f.textContent = '';
    if (src) {
      const video = /\.(mp4|webm)$/i.test(src), el = document.createElement(video ? 'video' : 'img');
      if (video) {
        Object.assign(el, { playsInline: true, controls: true, preload: 'none', poster: src.replace(/\.\w+$/, '.jpg') });
        el.setAttribute('aria-label', `${T.phReel} ${n}`);
      }
      else { el.alt = T['alt-' + id] || ''; el.loading = 'lazy'; }
      el.src = src;
      f.append(el);
    } else {
      const p = document.createElement('div'), s = document.createElement('span');
      p.className = 'ph ' + f.className;
      s.textContent = `${kind === 'reel' ? T.phReel : T.phPhoto} ${n}, ${T.phNote}`;
      p.append(s); f.append(p);
    }
    if (kind === 'reel') {
      const cap = document.createElement('figcaption'), n = document.createElement('b');
      const v = window.VIEWS[id] || '00M';
      n.textContent = lang === 'pt' ? v.replace('.', ',').replace('M', ' M') : v;
      cap.append(n, ' ' + T.views); f.append(cap);
    }
  }
}
function setLang(l, save) {
  lang = l; T = window.TRANSLATIONS[l];
  document.documentElement.lang = l === 'pt' ? 'pt-PT' : 'en';
  for (const e of $$('[data-t]')) e.textContent = T[e.dataset.t];
  for (const e of $$('[data-label]')) e.setAttribute('aria-label', T[e.dataset.label]);
  for (const b of $$('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === l);
  media();
  if (save) { try { localStorage.setItem('lang', l); } catch {} aim(); }
}

/* ---------- the crowd: 2,100 dots, 5,000 followers each ---------- */
const N = 2100, cv = $('#dots'), cx = cv.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)');
let W, H, scene = 'hero', brand = 0, hover = -1, live = null;
const dots = Array.from({ length: N }, () => ({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, r: 2, tr: 2, c: C.ox, tc: C.ox, k: .02 + Math.random() * .035, wait: 0, s: Math.random() * 6.28 }));
const order = dots.map((_, i) => i).sort(() => Math.random() - .5);
const box = e => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height }; };

// Turn any drawing into evenly spaced dots that keep its colours.
function sample(b, draw) {
  const w = Math.max(10, b.w | 0), h = Math.max(10, b.h | 0), o = document.createElement('canvas');
  o.width = w; o.height = h;
  const g = o.getContext('2d', { willReadFrequently: true });
  draw(g, w, h);
  const d = g.getImageData(0, 0, w, h).data;
  let area = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 128) area++;
  let s = Math.sqrt(area / N / .866) || 1, pts = grid(s);
  while (pts.length > N) pts = grid(s *= 1.006);
  return pts;
  function grid(s) {
  const pts = [];
  for (let y = s / 2, row = 0; y < h; y += s * .866, row++)
    for (let x = row % 2 ? s : s / 2; x < w; x += s) {
      const i = ((y | 0) * w + (x | 0)) * 4;
      if (d[i + 3] > 128) pts.push({ x: b.x + x, y: b.y + y, r: s * .43, c: `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` });
    }
  return pts;
}
}
function word(b, text, color) {
  return sample(b, (g, w, h) => {
    g.fillStyle = color; g.textBaseline = 'alphabetic';
    g.font = '900 200px Anybody';
    if ('fontStretch' in g) g.fontStretch = 'expanded';
    const m = g.measureText(text), tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const sx = w / tw, sy = Math.min(h / th, sx * 1.7);
    g.setTransform(sx, 0, 0, sy, 0, (h - th * sy) / 2);
    g.fillText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  });
}
function blobs(sel, color) {
  const pts = [];
  for (const e of $$(sel + ' .blob')) {
    const b = box(e), n = +e.dataset.n, R = b.w / 2, c = R / Math.sqrt(n);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, q = c * Math.sqrt(i + .5);
      pts.push({ x: b.x + R + Math.cos(a) * q, y: b.y + R + Math.sin(a) * q, r: c * .72, c: color });
    }
  }
  return pts;
}
function fit(g, w, h, vw, vh) { const s = Math.min(w / vw, h / vh); g.translate((w - vw * s) / 2, (h - vh * s) / 2); g.scale(s, s); }
function hotdog(g, w, h) {
  fit(g, w, h, 400, 300); g.translate(200, 150); g.rotate(-.32); g.lineCap = g.lineJoin = 'round';
  const bar = (x, y, lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(-x, y); g.quadraticCurveTo(0, y + 26, x, y); g.stroke(); };
  bar(118, -34, 74, C.bun); bar(118, 28, 80, C.tan); bar(150, -8, 58, C.red);
  g.strokeStyle = C.milk; g.lineWidth = 13; g.beginPath();
  for (let i = 0; i <= 60; i++) { const x = -140 + i * 4.67, y = -8 + 26 * (1 - (x / 150) ** 2) * .5 + Math.sin(i * .72) * 13; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
}
function cup(g, w, h) {
  fit(g, w, h, 300, 440);
  const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  for (const x of [74, 226]) { disc(x, 42, 30, C.cobalt); disc(x, 42, 15, C.guava); }
  g.fillStyle = C.cobalt; g.beginPath(); g.ellipse(150, 126, 116, 92, 0, Math.PI, 0); g.fill();
  g.fillStyle = C.milk; g.beginPath(); g.ellipse(112, 84, 34, 13, -.55, 0, 7); g.fill();
  g.beginPath(); g.moveTo(40, 138); g.lineTo(260, 138); g.lineTo(234, 400); g.quadraticCurveTo(230, 434, 196, 434); g.lineTo(104, 434); g.quadraticCurveTo(70, 434, 66, 400); g.closePath();
  g.fillStyle = C.milk; g.fill();
  g.save(); g.clip(); g.fillStyle = '#9a6cc9'; g.beginPath(); g.moveTo(0, 262); g.bezierCurveTo(90, 226, 200, 300, 300, 250); g.lineTo(300, 440); g.lineTo(0, 440); g.fill(); g.restore();
  for (const [x, y] of [[92, 354], [130, 360], [168, 354], [206, 360], [94, 388], [132, 393], [170, 388], [206, 393], [114, 420], [151, 422], [188, 420]]) disc(x, y, 13.5, C.ox);
  g.fillStyle = C.guava; g.beginPath(); g.roundRect(20, 122, 260, 26, 13); g.fill();
}
const stage = s => box($(`section[data-scene=${s}] .stage`));
const scenes = {
  hero: () => word(stage('hero'), 'HUGO', C.ox),
  crowd: () => blobs('#crowd', C.guava),
  reels: () => { const b = box($('.strip')); live = { b, amp: b.h * .17 }; return dots.map((_, i) => ({ x: i / N * (W + 80) - 40, y: b.y + b.h / 2, r: 4, c: [C.red, C.guava, C.cobalt][i % 3] })); },
  brands: () => {
    const e = $$('.names li')[hover >= 0 ? hover : brand], b = box(e);
    $$('.names li').forEach(l => l.classList.toggle('on', l === e));
    return sample(b, (g, w, h) => { g.fillStyle = C.guava; g.beginPath(); g.roundRect(0, 0, w, h, h / 2); g.fill(); }).map(p => (p.r *= 1.3, p));
  },
  rock: () => sample(stage('rock'), hotdog),
  tea: () => sample(stage('tea'), cup),
  contact: () => word(stage('contact'), T.hello, C.ox)
};
function aim(first) {
  live = null;
  const pts = scenes[scene]();
  if (!pts.length) return;
  for (let j = 0; j < N; j++) {
    const d = dots[order[j]], p = j < pts.length ? pts[Math.floor(j * Math.max(1, pts.length / N))] : pts[(j * 7919) % pts.length];
    d.tx = p.x; d.ty = p.y; d.tr = p.r; d.tc = p.c; d.u = p.x;
    d.wait = first || scene === 'brands' ? 0 : Math.random() * 26;
    if (still.matches) { d.x = d.tx; d.y = d.ty - scrollY; d.r = d.tr; d.c = d.tc; }
  }
}
const mouse = { x: -999, y: -999 };
function step(t) {
  for (const d of dots) {
    if (live) {
      d.u += 1.1 + d.k * 18;
      if (d.u > W + 40) { d.u -= W + 80; d.x = d.u; }
      d.tx = d.u;
      d.ty = live.b.y + live.b.h * .4 + Math.sin(d.u * .0052 + t * .0007) * live.amp + Math.sin(d.s + d.u * .004) * 46;
    }
    if (d.wait > 0) d.wait--;
    else {
      d.vx += (d.tx - d.x) * d.k; d.vy += (d.ty - scrollY - d.y) * d.k;
      d.r += (d.tr - d.r) * .08; d.c = d.tc;
    }
    const mx = d.x - mouse.x, my = d.y - mouse.y, q = mx * mx + my * my;
    if (q < 14400 && scene !== 'brands') { const m = Math.sqrt(q) || 1, f = (1 - m / 120) * 4.2; d.vx += mx / m * f - my / m * f * .5; d.vy += my / m * f + mx / m * f * .5; }
    d.vx *= .8; d.vy *= .8; d.x += d.vx; d.y += d.vy;
  }
}
function paint() {
  cx.clearRect(0, 0, W, H);
  const by = new Map();
  for (const d of dots) { if (d.y < -20 || d.y > H + 20) continue; let a = by.get(d.c); if (!a) by.set(d.c, a = []); a.push(d); }
  for (const [c, a] of by) {
    cx.fillStyle = c; cx.beginPath();
    for (const d of a) { cx.moveTo(d.x + d.r, d.y); cx.arc(d.x, d.y, d.r, 0, 6.2832); }
    cx.fill();
  }
}
let last = 0, acc = 0;
function loop(t) {
  if (still.matches) { for (const d of dots) { d.x = d.tx; d.y = d.ty - scrollY; } }
  else { acc = Math.min(acc + t - last, 50); while (acc >= 16) { step(t); acc -= 16; } }
  last = t; paint(); requestAnimationFrame(loop);
}
function look() {
  const mid = H * .55, s = $$('main section').find(e => { const b = e.getBoundingClientRect(); return b.top <= mid && b.bottom > mid; });
  if (!s) return;
  let again = s.dataset.scene !== scene;
  if (again) document.body.dataset.scene = scene = s.dataset.scene;
  if (scene === 'brands' && hover < 0) {
    const L = $$('.names li'), b = $('.names').getBoundingClientRect(), n = Math.max(0, Math.min(L.length - 1, Math.floor((H * .8 - b.top) / (b.height + H * .35) * L.length)));
    if (n !== brand) { brand = n; again = true; }
  }
  if (again) aim();
}
function size() {
  const p = Math.min(devicePixelRatio || 1, 2);
  W = document.documentElement.clientWidth; H = innerHeight;
  cv.width = W * p; cv.height = H * p; cx.setTransform(p, 0, 0, p, 0, 0);
  look(); aim();
}

/* ---------- events ---------- */
let start = 'en';
try { start = localStorage.getItem('lang') || (navigator.language.startsWith('pt') ? 'pt' : 'en'); } catch {}
setLang(start === 'pt' ? 'pt' : 'en');
for (const b of $$('[data-lang]')) b.addEventListener('click', () => setLang(b.dataset.lang, true));
$$('.names li').forEach((l, i) => { l.addEventListener('pointerenter', () => { hover = i; if (scene === 'brands') aim(); }); });
$('.names').addEventListener('pointerleave', () => { hover = -1; look(); });
document.addEventListener('play', e => { for (const o of $$('video')) if (o !== e.target) o.pause(); }, true);
const strip = $('.strip'), go = n => strip.scrollBy({ left: n * ($('figure', strip).offsetWidth + 20), behavior: still.matches ? 'auto' : 'smooth' });
for (const b of $$('[data-go]')) b.addEventListener('click', () => go(+b.dataset.go));
strip.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) { e.preventDefault(); go(n); } });
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
document.documentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') mouse.x = mouse.y = -999; });
addEventListener('pointercancel', () => { mouse.x = mouse.y = -999; });
addEventListener('scroll', look, { passive: true });
const watch = new ResizeObserver(size);
Promise.all([document.fonts.load('900 200px Anybody', 'HUGO'), document.fonts.load('18px Familjen')]).catch(() => {}).then(() => {
  W = document.documentElement.clientWidth; H = innerHeight;
  for (const d of dots) { d.x = Math.random() * W; d.y = -Math.random() * H; }
  watch.observe(document.body); addEventListener('resize', size);
  size(); aim(true); requestAnimationFrame(t => { last = t; loop(t); });
});
}
