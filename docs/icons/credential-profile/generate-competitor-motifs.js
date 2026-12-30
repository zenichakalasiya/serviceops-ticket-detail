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

// ------- Credential Profile icons, round 3: motifs common in discovery / monitoring tools
const rad = (a) => a * Math.PI / 180;
const at = (cx, cy, r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
const dot = (x, y, r) => [circ(x, y, r)];
// diagonal key, bow bottom-left, leaves the bottom-right corner free for a badge
const diagKey = () => [
  ...ring(13, 35, 8), ...seg(...at(13, 35, 8, -45), 40, 8),
  ...seg(35, 13, 39, 17), ...seg(30, 18, 33, 21),
];

const ICONS = [
  { id: 'key-lock', name: 'Key · lock badge',
    parts: () => [...diagKey(), ...rect(28, 33, 15, 11, 2), ...arc(35.5, 33, 4.5, 180, 360)] },
  { id: 'key-check', name: 'Key · verified',
    parts: () => [...diagKey(), ...poly([29, 37], [33, 41], [42, 32])] },
  { id: 'server-key', name: 'Device · key',
    parts: () => [
      ...rect(4, 4, 40, 22, 3), ...seg(4, 15, 44, 15), ...dot(11, 9.5, 2.2), ...dot(11, 20.5, 2.2),
      ...ring(10, 38, 4), ...seg(14, 38, 42, 38), ...seg(36, 38, 36, 43), ...seg(42, 38, 42, 42),
    ] },
  { id: 'padlock-dots', name: 'Padlock · password',
    parts: () => [
      ...rect(6, 22, 36, 22, 4), ...arc(24, 14, 9, 180, 360), ...seg(15, 14, 15, 22), ...seg(33, 14, 33, 22),
      ...dot(15, 33, 2.8), ...dot(24, 33, 2.8), ...dot(33, 33, 2.8),
    ] },
];

function flatten(parts) {
  const holed = parts.filter((p) => p.className === 'CompoundPath');
  parts = [...parts.filter((p) => p.className !== 'CompoundPath'), ...holed];
  let acc = parts[0];
  for (let i = 1; i < parts.length; i++) { const u = acc.unite(parts[i]); acc.remove(); parts[i].remove(); acc = u; }
  return acc.pathData.replace(/(\d+\.\d{3,})/g, (m) => String(Math.round(+m * 100) / 100));
}

const out = path.join(__dirname, 'out5');
fs.mkdirSync(out, { recursive: true });
const json = [];
for (const ic of ICONS) {
  CAPS = new Map();
  const ps = ic.parts();
  for (const [x, y] of CAPS.values()) ps.push(circ(x, y, H));
  const d = flatten(ps);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><path fill="currentColor" fill-rule="evenodd" d="${d}"/></svg>`;
  fs.writeFileSync(path.join(out, `credential-profile-${ic.id}.svg`), svg);
  json.push({ id: ic.id, name: ic.name, d });
}
fs.writeFileSync(path.join(out, 'icons.json'), JSON.stringify(json, null, 1));
console.log(json.map((j) => j.id + ' ' + j.d.length).join('\n'));
