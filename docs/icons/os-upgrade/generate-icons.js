// Builds OS Upgrade icons on a 48 grid with a 4px round stroke, then FLATTENS each
// into one filled path (stroke outlined + united). Writes svg files + icons.json.
const fs = require('fs');
const path = require('path');
const paper = require('paper');
paper.setup(new paper.Size(48, 48));
const { Path, Point } = paper;
const W = 4, H = W / 2;

const P = (x, y) => new Point(x, y);
const circ = (x, y, r) => new Path.Circle(P(x, y), r);

// round caps are collected per icon and de-duplicated: identical circles break paper booleans
let CAPS = new Map();
const k = (x, y) => Math.round(x*1000)+','+Math.round(y*1000);
// a straight stroke with round caps
function seg(x1, y1, x2, y2) {
  const a = P(x1, y1), b = P(x2, y2);
  const n = b.subtract(a).normalize().rotate(90).multiply(H - 0.001); // not tangent to the caps
  const body = new Path([a.add(n), b.add(n), b.subtract(n), a.subtract(n)]);
  body.closed = true;
  CAPS.set(k(x1,y1), [x1,y1]); CAPS.set(k(x2,y2), [x2,y2]);
  return [body];
}
const poly = (...pts) => {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) out.push(...seg(...pts[i], ...pts[i + 1]));
  return out;
};
// rounded rectangle outline
function rect(x, y, w, h, r) {
  const outer = new Path.Rectangle({ point: [x - H, y - H], size: [w + W, h + W], radius: r + H });
  const inner = new Path.Rectangle({ point: [x + H, y + H], size: [w - W, h - W], radius: Math.max(0, r - H) });
  return [outer.subtract(inner)];
}
function ring(x, y, r) { return [circ(x, y, r + H).subtract(circ(x, y, r - H))]; }
// arc from a0 to a1 degrees (clockwise, svg y-down), round caps
function arc(cx, cy, r, a0, a1) {
  const pt = (rad, a) => P(cx + rad * Math.cos(a * Math.PI / 180), cy + rad * Math.sin(a * Math.PI / 180));
  const m = (a0 + a1) / 2;
  const p = new Path();
  const h = H - 0.001;
  p.moveTo(pt(r + h, a0)); p.arcTo(pt(r + h, m), pt(r + h, a1));
  p.lineTo(pt(r - h, a1)); p.arcTo(pt(r - h, m), pt(r - h, a0));
  p.closePath();
  const s = pt(r, a0), e = pt(r, a1);
  CAPS.set(k(s.x,s.y),[s.x,s.y]); CAPS.set(k(e.x,e.y),[e.x,e.y]);
  return [p];
}
// arrowhead at (x,y) pointing along angle dir (deg), arms of length len
function head(x, y, dir, len = 8) {
  const t = P(1, 0).rotate(dir);
  const a1 = P(x, y).subtract(t.rotate(45).multiply(len));
  const a2 = P(x, y).subtract(t.rotate(-45).multiply(len));
  return poly([a1.x, a1.y], [x, y], [a2.x, a2.y]);
}

// ------- system refresh / system upgrade icons
const rad = (a) => a * Math.PI / 180;
// one arc with an arrowhead at its END (clockwise from a0 to a1)
function arcArrow(cx, cy, r, a0, a1, len) {
  const ex = cx + r * Math.cos(rad(a1)), ey = cy + r * Math.sin(rad(a1));
  return [...arc(cx, cy, r, a0, a1), ...head(ex, ey, a1 + 90, len)];
}
// two-arc refresh (like refresh-cw): top arc + bottom arc, both clockwise
const refresh = (cx, cy, r, len) => [
  ...arcArrow(cx, cy, r, 195, 330, len),
  ...arcArrow(cx, cy, r, 15, 150, len),
];
const arrowUp = (x, top, bot, w) => [...seg(x, bot, x, top), ...poly([x - w, top + w], [x, top], [x + w, top + w])];
const monitor = () => [...rect(4, 4, 40, 30, 4), ...seg(16, 42, 32, 42), ...seg(24, 34, 24, 42)];
// a small monitor that sits inside a circle of arrows
const miniMonitor = () => [...rect(16, 15, 16, 11, 2), ...seg(24, 26, 24, 31), ...seg(19, 32, 29, 32)];
// a frame with a round notch cut out for a corner badge
const notched = (frame, x, y, r) => frame.map((f) => f.subtract(circ(x, y, r)));

const ICONS = [
  { id: 'refresh-arrow-up', name: 'Refresh · arrow up',
    parts: () => [...refresh(24, 24, 18, 6), ...arrowUp(24, 17, 31, 5)] },
  { id: 'refresh-chevron-up', name: 'Refresh · chevron up',
    parts: () => [...refresh(24, 24, 18, 6), ...poly([17, 28], [24, 21], [31, 28])] },
  { id: 'rotate-arrow-up', name: 'Rotate · arrow up',
    parts: () => [...arcArrow(24, 24, 18, -60, 240, 6), ...arrowUp(24, 17, 31, 5)] },
  { id: 'refresh-around-monitor', name: 'Refresh around monitor',
    parts: () => [...refresh(24, 24, 19, 6), ...miniMonitor()] },
  { id: 'rotate-around-monitor', name: 'Rotate around monitor',
    parts: () => [...arcArrow(24, 24, 19, -60, 240, 6), ...miniMonitor()] },
  { id: 'monitor-rotate', name: 'Monitor · rotate',
    parts: () => [...monitor(), ...arcArrow(24, 19, 8, -50, 230, 5)] },
  { id: 'monitor-arrow-up', name: 'Monitor · arrow up',
    parts: () => [...monitor(), ...arrowUp(24, 12, 26, 6)] },
  { id: 'monitor-rotate-badge', name: 'Monitor · rotate badge',
    parts: () => [
      ...notched(rect(4, 4, 34, 26, 4), 36, 34, 12),
      ...seg(12, 40, 22, 40), ...seg(17, 30, 17, 40),
      ...arcArrow(36, 34, 7, -50, 230, 4.5),
    ] },
  { id: 'laptop-rotate', name: 'Laptop · rotate',
    parts: () => [...rect(6, 6, 36, 26, 3), ...seg(4, 40, 44, 40), ...arcArrow(24, 19, 8, -50, 230, 5)] },
  { id: 'cpu-arrow-up', name: 'Chip · arrow up',
    parts: () => [
      ...rect(12, 12, 24, 24, 3),
      ...seg(19, 4, 19, 12), ...seg(29, 4, 29, 12), ...seg(19, 36, 19, 44), ...seg(29, 36, 29, 44),
      ...seg(4, 19, 12, 19), ...seg(4, 29, 12, 29), ...seg(36, 19, 44, 19), ...seg(36, 29, 44, 29),
      ...arrowUp(24, 19, 29, 4),
    ] },
  { id: 'disc-refresh', name: 'ISO disc · refresh',
    parts: () => [...arcArrow(24, 24, 19, -50, 250, 6), ...ring(24, 24, 6)] },
];

function flatten(parts) {
  const holed = parts.filter((p) => p.className === 'CompoundPath');
  parts = [...parts.filter((p) => p.className !== 'CompoundPath'), ...holed];
  let acc = parts[0];
  for (let i = 1; i < parts.length; i++) { const u = acc.unite(parts[i]); acc.remove(); parts[i].remove(); acc = u; }
  return acc.pathData.replace(/(\d+\.\d{3,})/g, (m) => String(Math.round(+m * 100) / 100));
}

const out = path.join(__dirname, 'out2');
fs.mkdirSync(out, { recursive: true });
const json = [];
for (const ic of ICONS) {
  CAPS = new Map();
  const ps = ic.parts();
  for (const [x, y] of CAPS.values()) ps.push(circ(x, y, H));
  const d = flatten(ps);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><path fill="currentColor" fill-rule="evenodd" d="${d}"/></svg>`;
  fs.writeFileSync(path.join(out, `os-upgrade-${ic.id}.svg`), svg);
  json.push({ id: ic.id, name: ic.name, d });
}
fs.writeFileSync(path.join(out, 'icons.json'), JSON.stringify(json, null, 1));
console.log(json.map((j) => j.id + ' ' + j.d.length).join('\n'));
