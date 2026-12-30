// Builds the HTML of the artifact's "Palette" tab (Zeni, 18 Dec 2026): the whole palette, the opacity-based colours
// of Light and Dark with the text that sits on them, and the zinc-925 addition. Read from tw-theme.css, so it cannot drift.
const fs = require('fs'), path = require('path');
const tw = fs.readFileSync(path.join(__dirname, 'tw-theme.css'), 'utf8');
const gam = v => Math.round(Math.min(1, Math.max(0, v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055)) * 255);
function oklch(L, C, H) { const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(gam); }
const hex = r => '#' + r.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const P = {}; const ORDER = [];
for (const m of tw.matchAll(/--color-([a-z]+)-(\d+):\s*oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+|none)\)/g)) {
  const k = m[1] + '-' + m[2]; P[k] = oklch(+m[3] / 100, +m[4], m[5] === 'none' ? 0 : +m[5]); if (!ORDER.includes(m[1])) ORDER.push(m[1]); }
P.white = [255, 255, 255];
const lum = r => { const [a, b, c] = r.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a + .7152 * b + .0722 * c; };
const cr = (x, y) => { const a = lum(x), b = lum(y); return ((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(1); };
const mix = (a, p, b) => P[a].map((v, i) => v * p / 100 + P[b][i] * (1 - p / 100));
const ink = r => lum(r) > .4 ? '#0f172a' : '#ffffff';

const FAMS = ['slate', 'zinc', 'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'].filter(f => ORDER.includes(f));
const steps = f => Object.keys(P).filter(k => k.startsWith(f + '-')).map(k => +k.split('-')[1]).sort((a, b) => a - b);
const sw = (k, r, extra = '') => `<div class="ps${k === 'zinc-925' || k === 'slate-75' ? ' new' : ''}" title="${k} ${hex(r)}"><i style="background:${hex(r)};color:${ink(r)}">${k.split('-')[1]}</i><code>${hex(r)}</code>${extra}</div>`;

let h = `<h2>Palette</h2><p>Every colour Theme Final is built from: the shadcn / Tailwind palette (slate for Light, zinc for Dark, accents from the same palette), plus one addition, <b>zinc-925</b>.</p>`;
h += `<h3>1. The full palette</h3><div class="pr">` + FAMS.map(f => `<div class="prow"><b>${f}</b>${steps(f).map(s => sw(f + '-' + s, P[f + '-' + s])).join('')}</div>`).join('') + `</div>`;

// 2. Opacity-based colours, shown as the solid colour they make, with the text that sits on them.
const ACC = [['Open', 'violet', 600, 400], ['In Progress', 'blue', 600, 400], ['Pending / On Hold', 'orange', 700, 400], ['Resolved / Completed', 'emerald', 700, 500], ['Closed / neutral', 'zinc', 600, 400], ['Cancelled / Failed', 'red', 700, 400], ['Warning (amber)', 'amber', 800, 500], ['Yellow', 'yellow', 700, 500], ['Teal', 'teal', 700, 500], ['Cyan', 'cyan', 700, 500], ['Indigo', 'indigo', 600, 300], ['Pink', 'pink', 700, 400], ['Lime', 'lime', 700, 500]];
const row = (name, bg, bgName, txt, txtName, label) => `<tr><td>${name}</td><td><span class="chip" style="background:${hex(bg)};color:${hex(txt)}">${label || name}</span></td><td><code>${bgName}</code><br><code>${hex(bg)}</code></td><td><code>${txtName}</code><br><code>${hex(txt)}</code></td><td>${cr(bg, txt)}:1</td></tr>`;
const TH = '<tr><th>Use</th><th>Looks like</th><th>Background (solid)</th><th>Text on it</th><th>Contrast</th></tr>';
h += `<h3>2. Opacity-based colours and the text on them</h3><p>The product never uses see-through colours. Each tile below is a palette colour at a strength, blended into the surface under it and stored as one solid colour.</p>`;
h += `<h4>Light — status pills and accent tiles (the 50 shade; grey uses slate-100)</h4><table class="pt lt">${TH}` + ACC.map(([n, f, t]) => { const fam = f === 'zinc' ? 'slate' : f; const bg = f === 'zinc' ? P['slate-100'] : P[f + '-50']; const tk = (f === 'zinc' ? 'slate' : f) + '-' + (f === 'amber' ? 800 : t); return row(n, bg, f === 'zinc' ? 'slate-100' : fam + '-50', P[tk], tk); }).join('') + '</table>';
h += `<h4>Dark — status pills and accent tiles (the 500 shade at 12% on the zinc-950 page)</h4><table class="pt dk">${TH}` + ACC.map(([n, f, , d]) => { const bg = mix(f + '-500', 12, 'zinc-950'); const tk = f + '-' + d; return row(n, bg, f + '-500 at 12% on zinc-950', P[tk], tk); }).join('') + '</table>';
h += `<h4>Dark — the same tiles on a popup or toast (500 at 12% on zinc-800)</h4><table class="pt dk pop">${TH}` + ['emerald', 'red', 'orange', 'blue'].map(f => row({ emerald: 'Success toast', red: 'Error toast', orange: 'Warning toast', blue: 'Info toast' }[f], mix(f + '-500', 12, 'zinc-800'), f + '-500 at 12% on zinc-800', P[f + '-400'], f + '-400')).join('') + '</table>';
const AV = [['Technician (orange)', 'orange', 800, 400], ['Requester (blue)', 'blue', 700, 400]];
h += `<h4>Light — avatars (role colours)</h4><table class="pt lt">${TH}` + AV.map(([n, f, lt, dk]) => row(n, mix(f + '-400', 12, 'white'), f + '-400 at 12% on white', P[f + '-' + lt], f + '-' + lt, 'SJ')).join('') + '</table>';
h += `<h4>Dark — avatars (role colours)</h4><table class="pt dk">${TH}` + AV.map(([n, f, lt, dk]) => row(n, mix(f + '-500', 12, 'zinc-950'), f + '-500 at 12% on zinc-950', P[f + '-' + dk], f + '-' + dk, 'SJ')).join('') + '</table>';
const NB = [['Grid row hover', mix('zinc-900', 70, 'zinc-950'), 'zinc-900 at 70% on zinc-950', 'zinc-300'], ['Grid row line', mix('zinc-900', 80, 'zinc-950'), 'zinc-900 at 80% on zinc-950', 'zinc-300'], ['Panel and divider lines', mix('zinc-800', 70, 'zinc-950'), 'zinc-800 at 70% on zinc-950', 'zinc-300'], ['Field line', mix('zinc-700', 50, 'zinc-950'), 'zinc-700 at 50% on zinc-950', 'zinc-200'], ['Button / icon button outline', mix('zinc-700', 60, 'zinc-950'), 'zinc-700 at 60% on zinc-950', 'zinc-300'], ['Row hover inside a popup', mix('zinc-700', 40, 'zinc-800'), 'zinc-700 at 40% on zinc-800', 'zinc-200'], ['Body values (text colour)', mix('zinc-300', 75, 'zinc-950'), 'zinc-300 at 75% on zinc-950', null], ['Labels (text colour)', mix('zinc-400', 90, 'zinc-950'), 'zinc-400 at 90% on zinc-950', null]];
h += `<h4>Dark — neutral blends (surfaces, lines and text)</h4><table class="pt dk">${TH}` + NB.map(([n, bg, bn, t]) => t ? row(n, bg, bn, P[t], t, 'Sample') : `<tr><td>${n}</td><td><span class="chip" style="background:${hex(P['zinc-950'])};color:${hex(bg)}">Sample text</span></td><td><code>zinc-950 page</code></td><td><code>${bn}</code><br><code>${hex(bg)}</code></td><td>${cr(P['zinc-950'], bg)}:1</td></tr>`).join('') + '</table>';
const LB = [['Selected grid row', mix('slate-100', 70, 'white'), 'slate-100 at 70% on white', 'slate-800'], ['Rail hover pill', mix('slate-200', 60, 'slate-50'), 'slate-200 at 60% on slate-50', 'slate-900']];
h += `<h4>Light — neutral blends</h4><table class="pt lt">${TH}` + LB.map(([n, bg, bn, t]) => row(n, bg, bn, P[t], t, 'Sample')).join('') + '</table>';

// 3. The new shade.
const z = P['zinc-925'];
h += `<h3>3. New shade: zinc-925</h3><p>The zinc palette jumps from zinc-950 (the page) straight to zinc-900 (cards and panels). <b>zinc-925</b> sits exactly halfway, so a surface can sit above the page without matching the panel cards.</p>
<div class="zn">${sw('zinc-950', P['zinc-950'])}${sw('zinc-925', z)}${sw('zinc-900', P['zinc-900'])}</div>
<pre>/* Tailwind v4 / theme file */
--color-zinc-925: oklch(17.85% 0.0041 285.98);   /* = ${hex(z)} */

/* plain CSS variable */
--tw-zinc-925: ${hex(z)};

/* variable.less */
@zinc-925: ${hex(z)};</pre>
<h3>New shade: slate-75 (Light) · APPROVED 20 Dec 2026</h3><p>The same idea in Light: slate-75 sits halfway between slate-50 and slate-100. Used for the filled cards on the left of every detail page (the right properties panel is outlined).</p><div class="zn">${sw('slate-50', P['slate-50'])}${sw('slate-75', P['slate-75'])}${sw('slate-100', P['slate-100'])}</div><pre>--color-slate-75: oklch(97.6% 0.005 247.88);   /* = ${hex(P['slate-75'])} */</pre>
<p>Used by: the "Quieter fill" option for the tab cards and for the filter row buttons, and the "Swapped with KPI" option (KPI cards).</p>`;
let hs = "";
// 4. Search field — variants x states x backgrounds (Zeni, 20 Dec 2026). Palette shades only; a ring is stored as the solid colour it makes on that background.
{
const BGS = ["zinc-950", "zinc-925", "zinc-900", "zinc-800"];
const UP = { "zinc-950": ["zinc-800", "zinc-700", "zinc-600", "zinc-900", "zinc-800"], "zinc-925": ["zinc-800", "zinc-700", "zinc-600", "zinc-900", "zinc-800"], "zinc-900": ["zinc-700", "zinc-600", "zinc-600", "zinc-800", "zinc-700"], "zinc-800": ["zinc-700", "zinc-600", "zinc-500", "zinc-700", "zinc-600"] };
// UP[bg] = [rest line, hover line, focus line, filled-variant fill, filled-variant hover fill]
const PH = bg => bg === "zinc-800" ? "zinc-400" : "zinc-500";
const STATES = ["Rest", "Hover", "Focus / typing", "Filled", "Disabled"];
const spec = (v, st, bg) => { const [rl, hl, fl, ff, fh] = UP[bg]; const ph = PH(bg);
  const o = { bg: v === "B" ? ff : bg, line: v === "B" ? (v === "B" ? ff : rl) : rl, ring: null, text: ph, icon: ph, word: "Search fields..." };
  if (st === "Hover") { if (v === "B") { o.bg = fh; o.line = fh; } else o.line = hl; }
  if (st === "Focus / typing") { o.line = v === "C" ? "zinc-600" : fl; o.text = "zinc-200"; o.icon = "zinc-300"; o.word = "lapt|"; if (v === "C") o.ring = mix("zinc-600", 35, bg); }
  if (st === "Filled") { o.text = "zinc-200"; o.icon = ph; o.word = "laptop"; }
  if (st === "Disabled") { o.text = "zinc-600"; o.icon = "zinc-600"; o.line = v === "B" ? o.bg : (bg === "zinc-800" ? "zinc-700" : "zinc-900"); }
  return o; };
const box = o => { const c = k => Array.isArray(k) ? hex(k) : hex(P[k]); return `<span class="sbx" style="background:${c(o.bg)};border-color:${c(o.line)};${o.ring ? "box-shadow:0 0 0 2px " + c(o.ring) + ";" : ""}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="${c(o.icon)}" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span style="color:${c(o.text)}">${o.word}</span></span>`; };
const nm = k => Array.isArray(k) ? "blend" : k;
const V = [["A", "Outline", "No fill, a palette line. Quietest; works on any surface. Focus = a brighter line, no ring."], ["B", "Filled", "One step above the surface, no line at rest; the line appears on hover and focus. Good where the field must stand out (a panel header)."], ["C", "Outline + soft ring", "The look in the product today, calmer: zinc-600 line on focus with a thin 2px ring (zinc-600 at 35% on the surface, stored as a solid colour)."]];
h += `<h3>4. Search field — variants, states and backgrounds (Dark)</h3><p>The active search today has a heavy light ring. Below are three variants. Each row is a state; each column is the surface the field sits on (page zinc-950, left-screen cards zinc-925, right panel zinc-900, popups zinc-800). The line and text step up on lighter surfaces so the field always reads. Pick one variant; it becomes the search on every surface.</p>`;
for (const [k, title, say] of V) {
  hs += `<h4>${k}. ${title}</h4><p>${say}</p><table class="sg"><tr><th>State</th>${BGS.map(b => `<th>on ${b}</th>`).join("")}</tr>`;
  for (const st of STATES) hs += `<tr><td>${st}</td>${BGS.map(b => { const o = spec(k, st, b); return `<td style="background:${hex(P[b])}">${box(o)}<div class="sgs">bg ${nm(o.bg)} · line ${nm(o.line)}${o.ring ? " · ring zinc-600 35%" : ""} · text ${o.text}</div></td>`; }).join("")}</tr>`;
  hs += "</table>";
}
/* Soft charcoal search states (Zeni, 20 Dec 2026): variant A Outline as applied on charcoal — the line moves one step up on the lighter page. */
{
const CB = [["zinc-900", "page"], ["zinc-925", "right panel"], ["zinc-800", "cards / toolbar"], ["zinc-800", "popups"]];
const CS = (st, bg, where) => { const pop = where === "popups"; const ph = pop ? "zinc-400" : "zinc-500";
  const o = { bg, line: "zinc-700", ring: null, text: ph, icon: ph, word: "Search fields..." };
  if (st === "Hover") o.line = "zinc-600";
  if (st === "Focus / typing") { o.line = "zinc-400"; o.text = "zinc-200"; o.icon = "zinc-300"; o.word = "lapt|"; }
  if (st === "Filled") { o.text = "zinc-200"; o.word = "laptop"; }
  if (st === "Disabled") { o.text = "zinc-600"; o.icon = "zinc-600"; o.line = bg === "zinc-800" ? "zinc-700" : "zinc-800"; }
  return o; };
hs += `<h4>Soft charcoal search states (Dark · Soft charcoal) · applied 20 Dec 2026</h4><p>Variant A Outline on the charcoal surfaces: page zinc-900, right panel zinc-925, filled cards and the filter row zinc-800, popups zinc-800. The resting line is one step lighter than on Near-black (zinc-700 instead of zinc-800) so it still shows on the lighter page; hover zinc-600, focus zinc-400, no ring, no fill. Placeholder zinc-500 (zinc-400 in popups), typed text zinc-200.</p><table class="sg"><tr><th>State</th>${CB.map(([b, w]) => `<th>on ${b} · ${w}</th>`).join("")}</tr>`;
for (const st of STATES) hs += `<tr><td>${st}</td>${CB.map(([b, w]) => { const o = CS(st, b, w); return `<td style="background:${hex(P[b])}">${box(o)}<div class="sgs">line ${o.line} · text ${o.text}</div></td>`; }).join("")}</tr>`;
hs += "</table>";
}
h = h.replace("<h3>1. The full palette</h3>", hs + "<h3>1. The full palette</h3>");
}


/* Chart series colours (Zeni, 20 Dec 2026): the first proposal, 8 + Other; top 5 marked. */
{ const N=["Blue","Orange","Teal","Gold","Rose","Green","Violet","Red","Other"];
  const Lc=["#4f7dbd","#c5754e","#009d82","#c09c46","#b87196","#497f48","#685e9f","#b96b69","#a1a1aa"], Dc=["#5282bb","#b56d47","#3ba888","#bd9943","#c97fa2","#48874f","#9481c6","#bf5c5e","#52525b"];
  const hx2=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
  const cell=(c,bg)=>`<td style="background:${bg};padding:10px 12px"><span style="display:inline-block;width:44px;height:28px;border-radius:6px;background:${c};vertical-align:middle"></span> <span style="font:12px ui-monospace,monospace;color:${bg==="#ffffff"?"#334155":"#d4d4d8"};vertical-align:middle;margin-left:6px">${c} · ${cr(hx2(c),hx2(bg))}:1</span></td>`;
  let t=`<h3>Chart series colours · APPROVED 20 Dec 2026</h3><p>The first proposal is back: <b>8 series colours + 1 Other grey</b>. A 9th and 10th group fold into Other. The <b>top 5</b> (marked) are the theme's preferred set; charts use them first. Light gold is 2.6:1 on white, so a chart showing gold keeps its legend or labels. Scatter, bubble and map charts use only the first 3. The ratio after each code is its contrast on the widget card.</p><table class="pt"><tr><th></th><th>Name</th><th>Light (on white)</th><th>Dark (on zinc-950)</th></tr>`;
  N.forEach((n,i)=>{t+=`<tr><td style="padding:0 10px;font-weight:700;color:#facc15">${i<5?"TOP "+(i+1):i<8?i+1:""}</td><td style="padding:0 10px">${n}</td>${cell(Lc[i],"#ffffff")}${cell(Dc[i],"#09090b")}</tr>`;});
  t+="</table>"; h = h.replace("<h3>1. The full palette</h3>", t + "<h3>1. The full palette</h3>"); }
module.exports = h;
