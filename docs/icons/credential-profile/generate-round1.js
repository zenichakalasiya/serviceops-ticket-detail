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

// ------- Credential Profile icons (one auth key shared by file server, poller, agent, connector)
const rad = (a) => a * Math.PI / 180;
const at = (cx, cy, r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
const dot = (x, y, r) => [circ(x, y, r)]; // solid
const notched = (frame, x, y, r) => frame.map((f) => f.subtract(circ(x, y, r)));
const padlock = (x, y, w, h, shR) => [...rect(x, y, w, h, 2), ...arc(x + w / 2, y, shR, 180, 360)];

const ICONS = [
  { id: 'key', name: 'Key',
    parts: () => [...ring(15, 33, 9), ...seg(...at(15, 33, 9, -45), 41, 7), ...seg(36, 12, 40, 16), ...seg(30, 18, 34, 22)] },
  { id: 'shared-key', name: 'Shared key (one key, many services)',
    parts: () => [
      ...ring(12, 24, 7), ...seg(19, 24, 28, 24),
      ...seg(28, 24, 36, 14), ...seg(28, 24, 38, 24), ...seg(28, 24, 36, 34),
      ...dot(38, 12, 4), ...dot(41, 24, 4), ...dot(38, 36, 4),
    ] },
  { id: 'key-hub', name: 'Key hub',
    parts: () => {
      const out = [...ring(24, 24, 8), ...dot(24, 24, 3)];
      for (const [x, y] of [[9, 9], [39, 9], [9, 39], [39, 39]]) {
        const ux = Math.sign(x - 24), uy = Math.sign(y - 24);
        out.push(...ring(x, y, 4), ...seg(24 + ux * 7.8, 24 + uy * 7.8, x - ux * 4.2, y - uy * 4.2));
      }
      return out;
    } },
  { id: 'profile-card', name: 'Credential profile card',
    parts: () => [
      ...rect(4, 8, 40, 32, 4), ...ring(16, 20, 4), ...arc(16, 35, 8, 200, 340),
      ...seg(28, 20, 36, 20), ...seg(28, 28, 33, 28),
    ] },
  { id: 'shield-keyhole', name: 'Shield · keyhole',
    parts: () => [
      ...poly([8, 22], [8, 10], [24, 4], [40, 10], [40, 22]), ...arc(24, 22, 16, 0, 180),
      ...ring(24, 20, 4), ...seg(24, 24, 24, 30),
    ] },
  { id: 'padlock', name: 'Padlock',
    parts: () => [
      ...rect(8, 22, 32, 22, 4), ...arc(24, 14, 10, 180, 360), ...seg(14, 14, 14, 22), ...seg(34, 14, 34, 22),
      ...seg(24, 30, 24, 36),
    ] },
  { id: 'server-lock', name: 'Server · lock',
    parts: () => [
      ...notched(rect(4, 4, 36, 14, 3), 35, 37, 13), ...notched(rect(4, 24, 36, 14, 3), 35, 37, 13),
      ...dot(11, 11, 2.5), ...dot(11, 31, 2.5),
      ...padlock(28, 33, 14, 11, 4.5),
    ] },
  { id: 'vault', name: 'Credential vault',
    parts: () => [
      ...rect(4, 6, 40, 32, 4), ...ring(24, 22, 8), ...dot(24, 22, 2.5),
      ...seg(11, 38, 11, 42), ...seg(37, 38, 37, 42),
    ] },
  { id: 'user-key', name: 'Profile · key',
    parts: () => [
      ...ring(16, 14, 7), ...arc(16, 41, 12, 205, 335),
      ...ring(37, 15, 5), ...seg(37, 20, 37, 42), ...seg(37, 34, 41, 34), ...seg(37, 42, 41, 42),
    ] },
];

function flatten(parts) {
  const holed = parts.filter((p) => p.className === 'CompoundPath');
  parts = [...parts.filter((p) => p.className !== 'CompoundPath'), ...holed];
  let acc = parts[0];
  for (let i = 1; i < parts.length; i++) { const u = acc.unite(parts[i]); acc.remove(); parts[i].remove(); acc = u; }
  return acc.pathData.replace(/(\d+\.\d{3,})/g, (m) => String(Math.round(+m * 100) / 100));
}

const out = path.join(__dirname, 'out3');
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
