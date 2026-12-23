// Pictures the crowd can form. Each one is drawn in flat colour, then turned into dots.
export type Ctx = CanvasRenderingContext2D;

export const C = {
  ox: '#3a0714', guava: '#ff8fb1', cobalt: '#2440e8', mustard: '#ffc21a', milk: '#fff8f2',
  red: '#e2331f', tan: '#c9824a', bun: '#a8501f', taro: '#9a6cc9',
};

// Scale a vw × vh drawing to fit the space, centred.
function fit(g: Ctx, w: number, h: number, vw: number, vh: number) {
  const s = Math.min(w / vw, h / vh);
  g.translate((w - vw * s) / 2, (h - vh * s) / 2);
  g.scale(s, s);
}

export function word(text: string) {
  return (g: Ctx, w: number, h: number) => {
    g.fillStyle = C.ox;
    g.textBaseline = 'alphabetic';
    g.font = '900 200px Anybody';
    if ('fontStretch' in g) g.fontStretch = 'expanded';
    const m = g.measureText(text);
    const tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const sx = w / tw, sy = Math.min(h / th, sx * 1.7);
    g.setTransform(sx, 0, 0, sy, 0, (h - th * sy) / 2);
    g.fillText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  };
}

export function pill(g: Ctx, w: number, h: number) {
  g.fillStyle = C.guava;
  g.beginPath();
  g.roundRect(0, 0, w, h, h / 2);
  g.fill();
}

export function hotdog(g: Ctx, w: number, h: number) {
  fit(g, w, h, 400, 300); g.translate(200, 150); g.rotate(-.32); g.lineCap = g.lineJoin = 'round';
  const bar = (x: number, y: number, lw: number, c: string) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(-x, y); g.quadraticCurveTo(0, y + 26, x, y); g.stroke(); };
  bar(118, -34, 74, C.bun); bar(118, 28, 80, C.tan); bar(150, -8, 58, C.red);
  g.strokeStyle = C.milk; g.lineWidth = 13; g.beginPath();
  for (let i = 0; i <= 60; i++) { const x = -140 + i * 4.67, y = -8 + 26 * (1 - (x / 150) ** 2) * .5 + Math.sin(i * .72) * 13; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.stroke();
}
export function cup(g: Ctx, w: number, h: number) {
  fit(g, w, h, 300, 440);
  const disc = (x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  for (const x of [74, 226]) { disc(x, 42, 30, C.cobalt); disc(x, 42, 15, C.guava); }
  g.fillStyle = C.cobalt; g.beginPath(); g.ellipse(150, 126, 116, 92, 0, Math.PI, 0); g.fill();
  g.fillStyle = C.milk; g.beginPath(); g.ellipse(112, 84, 34, 13, -.55, 0, 7); g.fill();
  g.beginPath(); g.moveTo(40, 138); g.lineTo(260, 138); g.lineTo(234, 400); g.quadraticCurveTo(230, 434, 196, 434); g.lineTo(104, 434); g.quadraticCurveTo(70, 434, 66, 400); g.closePath();
  g.fillStyle = C.milk; g.fill();
  g.save(); g.clip(); g.fillStyle = C.taro; g.beginPath(); g.moveTo(0, 262); g.bezierCurveTo(90, 226, 200, 300, 300, 250); g.lineTo(300, 440); g.lineTo(0, 440); g.fill(); g.restore();
  for (const [x, y] of [[92, 354], [130, 360], [168, 354], [206, 360], [94, 388], [132, 393], [170, 388], [206, 393], [114, 420], [151, 422], [188, 420]]) disc(x, y, 13.5, C.ox);
  g.fillStyle = C.guava; g.beginPath(); g.roundRect(20, 122, 260, 26, 13); g.fill();
}
