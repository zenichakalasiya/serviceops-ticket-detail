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

// ------- Credential Profile icons, round 2
const rad = (a) => a * Math.PI / 180;
const at = (cx, cy, r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
const dot = (x, y, r) => [circ(x, y, r)]; // solid
const notched = (frame, x, y, r) => frame.map((f) => f.subtract(circ(x, y, r)));
// small key used as a badge: bow ring at (x,y), shaft to the bottom-right
const keyBadge = (x, y) => [
  ...ring(x, y, 3.5), ...seg(...at(x, y, 3.5, 45), x + 9, y + 9), ...seg(x + 7, y + 7, x + 10, y + 4),
];

const ICONS = [
  { id: 'password-field', name: 'Password field',
    parts: () => [...rect(4, 14, 40, 20, 5), ...dot(14, 24, 3), ...dot(24, 24, 3), ...dot(34, 24, 3)] },
  { id: 'shield-dots', name: 'Shield · secured credentials',
    parts: () => [
      ...poly([8, 22], [8, 10], [24, 4], [40, 10], [40, 22]), ...arc(24, 22, 16, 0, 180),
      ...dot(16, 23, 2.8), ...dot(24, 23, 2.8), ...dot(32, 23, 2.8),
    ] },
  { id: 'key-round', name: 'Key',
    parts: () => [
      ...ring(31, 17, 11), ...dot(34, 14, 3),
      ...seg(...at(31, 17, 11, 135), 7, 41), ...seg(10, 38, 14, 42), ...seg(15, 33, 18, 36),
    ] },
  { id: 'folder-key', name: 'Folder · key',
    parts: () => [
      ...notched(rect(4, 12, 40, 28, 4), 36, 34, 14),
      ...poly([6, 12], [9, 7], [18, 7], [22, 12]),
      ...keyBadge(31.5, 29.5),
    ] },
  { id: 'file-key', name: 'Document · key',
    parts: () => [
      ...notched([...poly([28, 4], [12, 4]), ...arc(12, 8, 4, 180, 270), ...seg(8, 8, 8, 40), ...arc(12, 40, 4, 90, 180),
        ...seg(12, 44, 20, 44), ...poly([28, 4], [40, 16], [40, 22]), ...poly([28, 4], [28, 16], [40, 16])], 36, 34, 14),
      ...keyBadge(31.5, 29.5),
    ] },
];

function flatten(parts) {
  const holed = parts.filter((p) => p.className === 'CompoundPath');
  parts = [...parts.filter((p) => p.className !== 'CompoundPath'), ...holed];
  let acc = parts[0];
  for (let i = 1; i < parts.length; i++) { const u = acc.unite(parts[i]); acc.remove(); parts[i].remove(); acc = u; }
  return acc.pathData.replace(/(\d+\.\d{3,})/g, (m) => String(Math.round(+m * 100) / 100));
}

const out = path.join(__dirname, 'out4');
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
