// The crowd: 2,100 dots, each worth 5,000 followers. Every section gives them a new picture to form.
import { $, $$, reducedMotion } from './dom';
import { C, cup, hotdog, pill, word, type Ctx } from './drawings';
import { t } from './i18n';

const COUNT = 2100;
const FRAME = 16;
const REACH = 120; // how far the cursor pushes, in px

interface Box { x: number; y: number; w: number; h: number }
interface Point { x: number; y: number; r: number; c: string }
interface Dot extends Point {
  vx: number; vy: number;
  tx: number; ty: number; tr: number; tc: string; // target
  spring: number; wait: number; phase: number; along: number;
}

type Scene = 'hero' | 'crowd' | 'reels' | 'brands' | 'tea' | 'rock' | 'contact';

const canvas = $<HTMLCanvasElement>('#dots');
const cx = canvas.getContext('2d')!;
const brandNames = $$('.names li');
const mouse = { x: -999, y: -999 };

let W = 0, H = 0;
let scene: Scene = 'hero';
let brand = 0, hovered = -1;
let stream: Box | null = null; // set while the dots flow behind the reels

const dots: Dot[] = Array.from({ length: COUNT }, () => ({
  x: 0, y: 0, r: 2, c: C.ox, vx: 0, vy: 0, tx: 0, ty: 0, tr: 2, tc: C.ox,
  spring: 0.02 + Math.random() * 0.035, wait: 0, phase: Math.random() * 6.28, along: 0,
}));
const order = dots.map((_, i) => i).sort(() => Math.random() - 0.5);

function box(el: HTMLElement): Box {
  const b = el.getBoundingClientRect();
  return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height };
}
const stage = (name: Scene) => box($(`section[data-scene=${name}] .stage`));

// Turn any drawing into evenly spaced dots that keep its colours.
function sample(b: Box, draw: (g: Ctx, w: number, h: number) => void): Point[] {
  const w = Math.max(10, Math.floor(b.w)), h = Math.max(10, Math.floor(b.h));
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const g = off.getContext('2d', { willReadFrequently: true })!;
  draw(g, w, h);
  const px = g.getImageData(0, 0, w, h).data;

  const grid = (gap: number) => {
    const points: Point[] = [];
    for (let y = gap / 2, row = 0; y < h; y += gap * 0.866, row++) {
      for (let x = row % 2 ? gap : gap / 2; x < w; x += gap) {
        const i = (Math.floor(y) * w + Math.floor(x)) * 4;
        if (px[i + 3] > 128) points.push({ x: b.x + x, y: b.y + y, r: gap * 0.43, c: `rgb(${px[i]},${px[i + 1]},${px[i + 2]})` });
      }
    }
    return points;
  };

  let area = 0;
  for (let i = 3; i < px.length; i += 4) if (px[i] > 128) area++;
  let gap = Math.sqrt(area / COUNT / 0.866) || 1;
  let points = grid(gap);
  while (points.length > COUNT) points = grid((gap *= 1.006));
  return points;
}

// Circles whose area matches their share of the followers.
function blobs(color: string): Point[] {
  return $$('#crowd .blob').flatMap(el => {
    const b = box(el), n = Number(el.dataset.n), R = b.w / 2, gap = R / Math.sqrt(n);
    return Array.from({ length: n }, (_, i) => {
      const angle = i * 2.39996, d = gap * Math.sqrt(i + 0.5);
      return { x: b.x + R + Math.cos(angle) * d, y: b.y + R + Math.sin(angle) * d, r: gap * 0.72, c: color };
    });
  });
}

const scenes: Record<Scene, () => Point[]> = {
  hero: () => sample(stage('hero'), word('HUGO')),
  crowd: () => blobs(C.guava),
  reels: () => {
    const b = (stream = box($('.strip')));
    return dots.map((_, i) => ({ x: (i / COUNT) * (W + 80) - 40, y: b.y + b.h / 2, r: 4, c: [C.red, C.guava, C.cobalt][i % 3] }));
  },
  brands: () => {
    const active = brandNames[hovered >= 0 ? hovered : brand];
    for (const el of brandNames) el.classList.toggle('on', el === active);
    return sample(box(active), pill).map(p => ({ ...p, r: p.r * 1.3 }));
  },
  tea: () => sample(stage('tea'), cup),
  rock: () => sample(stage('rock'), hotdog),
  contact: () => sample(stage('contact'), word(t('hello'))),
};

// Send every dot to its place in the current picture.
export function aim(instant = false) {
  stream = null;
  const points = scenes[scene]();
  if (!points.length) return;
  order.forEach((index, j) => {
    const d = dots[index];
    const p = j < points.length ? points[j] : points[(j * 7919) % points.length];
    d.tx = d.along = p.x;
    d.ty = p.y;
    d.tr = p.r;
    d.tc = p.c;
    d.wait = instant || scene === 'brands' ? 0 : Math.random() * 26;
    if (reducedMotion.matches) Object.assign(d, { x: p.x, y: p.y - scrollY, r: p.r, c: p.c });
  });
}

function step(time: number) {
  for (const d of dots) {
    if (stream) {
      d.along += 1.1 + d.spring * 18;
      if (d.along > W + 40) d.x = d.along -= W + 80;
      d.tx = d.along;
      d.ty = stream.y + stream.h * 0.4
        + Math.sin(d.along * 0.0052 + time * 0.0007) * stream.h * 0.17
        + Math.sin(d.phase + d.along * 0.004) * 46;
    }
    if (d.wait > 0) d.wait--;
    else {
      d.vx += (d.tx - d.x) * d.spring;
      d.vy += (d.ty - scrollY - d.y) * d.spring;
      d.r += (d.tr - d.r) * 0.08;
      d.c = d.tc;
    }
    const mx = d.x - mouse.x, my = d.y - mouse.y, dist = Math.hypot(mx, my) || 1;
    if (dist < REACH && scene !== 'brands') {
      const push = (1 - dist / REACH) * 4.2, ux = mx / dist, uy = my / dist;
      d.vx += push * (ux - uy * 0.5);
      d.vy += push * (uy + ux * 0.5);
    }
    d.vx *= 0.8;
    d.vy *= 0.8;
    d.x += d.vx;
    d.y += d.vy;
  }
}

function paint() {
  cx.clearRect(0, 0, W, H);
  const byColor = new Map<string, Dot[]>();
  for (const d of dots) {
    if (d.y < -20 || d.y > H + 20) continue;
    const group = byColor.get(d.c);
    if (group) group.push(d);
    else byColor.set(d.c, [d]);
  }
  for (const [color, group] of byColor) {
    cx.fillStyle = color;
    cx.beginPath();
    for (const d of group) {
      cx.moveTo(d.x + d.r, d.y);
      cx.arc(d.x, d.y, d.r, 0, 6.2832);
    }
    cx.fill();
  }
}

let last = 0, owed = 0;
function loop(time: number) {
  if (reducedMotion.matches) for (const d of dots) { d.x = d.tx; d.y = d.ty - scrollY; }
  else {
    owed = Math.min(owed + time - last, 50);
    for (; owed >= FRAME; owed -= FRAME) step(time);
  }
  last = time;
  paint();
  requestAnimationFrame(loop);
}

// Work out which section is on screen, and which brand is lit.
function look() {
  const middle = H * 0.55;
  const section = $$('main section').find(el => {
    const b = el.getBoundingClientRect();
    return b.top <= middle && b.bottom > middle;
  });
  if (!section) return;
  let changed = section.dataset.scene !== scene;
  if (changed) document.body.dataset.scene = scene = section.dataset.scene as Scene;
  if (scene === 'brands' && hovered < 0) {
    const b = $('.names').getBoundingClientRect(), total = brandNames.length;
    const next = Math.floor(((H * 0.8 - b.top) / (b.height + H * 0.35)) * total);
    const clamped = Math.max(0, Math.min(total - 1, next));
    if (clamped !== brand) { brand = clamped; changed = true; }
  }
  if (changed) aim();
}

function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  W = document.documentElement.clientWidth;
  H = innerHeight;
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  cx.setTransform(ratio, 0, 0, ratio, 0, 0);
  look();
  aim();
}

export async function startCrowd() {
  // The hero is drawn with the display font, so wait for it.
  await Promise.all([document.fonts.load('900 200px Anybody', 'HUGO'), document.fonts.load('18px Familjen')]).catch(() => {});

  const away = () => { mouse.x = mouse.y = -999; };
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') away(); });
  addEventListener('pointercancel', away);
  document.documentElement.addEventListener('pointerleave', away);
  addEventListener('scroll', look, { passive: true });
  addEventListener('resize', resize);

  brandNames.forEach((el, i) => el.addEventListener('pointerenter', () => { hovered = i; if (scene === 'brands') aim(); }));
  $('.names').addEventListener('pointerleave', () => { hovered = -1; look(); });

  resize();
  for (const d of dots) { d.x = Math.random() * W; d.y = -Math.random() * H; }
  aim(true);
  new ResizeObserver(resize).observe(document.body);
  requestAnimationFrame(time => { last = time; loop(time); });
}
