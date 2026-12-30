// Builds src/styles/theme-final.css : Theme Final = shadcn palette (slate in Light, zinc in Dark).
// Tier 1 primitives (--tw-*), tier 2 semantic (--sem-*), tier 3 the product's existing variables pointed at them.
const fs = require('fs'); const path = require('path');
const dump = require('./dump.json');
const OUT = process.argv[2];

// ---------- colour maths ----------
const lin = c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
const gam = c => c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
function rgb2lab([r, g, b]) { r = lin(r / 255); g = lin(g / 255); b = lin(b / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; }
function lab2rgb([L, a, b]) { const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(v => Math.round(Math.min(1, Math.max(0, gam(v))) * 255)); }
const hex = rgb => '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('');
const lum = rgb => { const [r, g, b] = rgb.map(v => lin(v / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// ---------- tier 1: the palette, read from Tailwind's own theme.css (the same values ui.shadcn.com/colors shows) ----------
const tw = fs.readFileSync(path.join(__dirname, 'tw-theme.css'), 'utf8'); const PAL = {};
for (const m of tw.matchAll(/--color-([a-z]+)-(\d+):\s*oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+|none)\)/g)) {
  const L = +m[3] / 100, C = +m[4], H = (m[5] === 'none' ? 0 : +m[5]) * Math.PI / 180; const lab = [L, C * Math.cos(H), C * Math.sin(H)]; const rgb = lab2rgb(lab);
  PAL[m[1] + '-' + m[2]] = { fam: m[1], step: +m[2], rgb, lab: rgb2lab(rgb), hex: hex(rgb) }; }
PAL['white'] = { fam: 'white', step: 0, rgb: [255, 255, 255], lab: rgb2lab([255, 255, 255]), hex: '#ffffff' };
PAL['black'] = { fam: 'black', step: 1000, rgb: [0, 0, 0], lab: rgb2lab([0, 0, 0]), hex: '#000000' };
/* Reference codes (Zeni, 24 Dec 2026): zinc and slate use the exact hex codes of her reference palette (the shadcn page, Tailwind v3 codes),
   not the OKLCH-converted v4 codes (zinc-400 was #9f9fa9, now #a1a1aa). The added shades zinc-850, zinc-925 and slate-75 are unchanged. */
const REF_HEX = { zinc: ['#fafafa', '#f4f4f5', '#e4e4e7', '#d4d4d8', '#a1a1aa', '#71717a', '#52525b', '#3f3f46', '#27272a', '#18181b', '#09090b'], slate: ['#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b', '#475569', '#334155', '#1e293b', '#0f172a', '#020617'] };
for (const [fam, list] of Object.entries(REF_HEX)) [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].forEach((st, i) => { const h = list[i], rgb = [1, 3, 5].map(j => parseInt(h.slice(j, j + 2), 16)); PAL[fam + '-' + st] = { fam, step: st, rgb, lab: rgb2lab(rgb), hex: h }; });
const NEUTRALS = ['slate', 'gray', 'zinc', 'neutral', 'stone', 'taupe', 'mauve', 'mist', 'olive'];
const CHROMA = [...new Set(Object.values(PAL).map(p => p.fam))].filter(f => !NEUTRALS.includes(f) && f !== 'white' && f !== 'black');
const USED = new Set();
const ref = (key, alpha) => { if (!PAL[key]) throw new Error('no ' + key); USED.add(key); if (alpha != null && alpha < 0.995) return PAL[key].hex + Math.round(alpha * 255).toString(16).padStart(2, '0'); return key === 'white' ? '#ffffff' : key === 'black' ? '#000000' : `var(--tw-${key})`; };
const R = (spec) => { const [k, a] = spec.split('/'); return ref(k, a ? +a / 100 : null); };

// ---------- mapping an old colour to the palette ----------
const HINT = [[/magenta|fuchsia/, 'fuchsia'], [/pink/, 'pink'], [/purple/, 'purple'], [/violet/, 'violet'], [/indigo/, 'indigo'], [/teal/, 'teal'], [/cyan/, 'cyan'], [/lime/, 'lime'], [/emerald/, 'emerald'],
  [/red|danger|error|critical/, 'red'], [/orange/, 'orange'], [/amber/, 'amber'], [/yellow/, 'yellow'], [/green|success/, 'emerald'], [/blue|info|link/, 'blue']];
const TEXTY = /text|label|caption|muted|placeholder|icon|ink|fg|title|color$|-color-/;
const dist = (a, b) => Math.hypot((a[0] - b[0]) * 1.0, a[1] - b[1], a[2] - b[2]);
/* The added in-between shades (zinc-925, slate-75) are NEVER chosen by the automatic mapping — only where they are named on purpose (Zeni, 20 Dec 2026: the dashboard turned zinc-925 when 925 joined the palette). */
function nearest(lab, fams) { let best = null, bd = 9; for (const p of Object.values(PAL)) { if (!fams.includes(p.fam)) continue; if ((p.fam === 'zinc' && (p.step === 925 || p.step === 850)) || (p.fam === 'slate' && p.step === 75)) continue; const d = dist(lab, p.lab); if (d < bd) { bd = d; best = p; } } return best; }
function mapColor(rgb, name, theme) {
  const lab = rgb2lab(rgb); const C = Math.hypot(lab[1], lab[2]); let h = Math.atan2(lab[2], lab[1]) * 180 / Math.PI; if (h < 0) h += 360;
  const neutral = theme === 'light' ? 'slate' : 'zinc';
  if (rgb[0] === 255 && rgb[1] === 255 && rgb[2] === 255) return 'white'; if (rgb[0] + rgb[1] + rgb[2] === 0) return 'black';
  const hint = (HINT.find(([re]) => re.test(name)) || [])[1];
  const isNeutral = !hint && (C < 0.03 || (h > 225 && h < 295 && C < 0.085)) || (hint && C < 0.006);
  if (isNeutral) { let best = null, bd = 9; for (const p of Object.values(PAL)) { if (p.fam !== neutral) continue; if (p.step === 925 || p.step === 850 || p.step === 75) continue; const d = Math.abs(p.lab[0] - lab[0]); if (d < bd) { bd = d; best = p; } } if (lab[0] > 0.992 && theme === 'light') return 'white'; let st = best.step; if (TEXTY.test(name)) { if (theme === 'light' && st === 400) st = 500; if (theme === 'dark' && st === 500) st = 400; } return best.fam + '-' + st; }
  let p = nearest(lab, hint ? [hint] : CHROMA);
  /* Light: a mid-ramp accent (--green-50, --orange-60 ...) is also used as TEXT, so it must reach 4.5:1 on white. */
  if (theme === 'light' && /-(50|55|60|65)$/.test(name) && !/fill|bg/.test(name)) { const steps = [500, 600, 700, 800, 900]; while (contrast(p.rgb, [255, 255, 255]) < 4.5) { const nx = steps.find(x => x > p.step); if (!nx) break; p = PAL[p.fam + '-' + nx]; } }
  return p.fam + '-' + p.step;
}
let TONE = 'soft';
/* Dark: no neutral lighter than zinc-200 (zinc-50 / 100 glare on a near-black page). Accent text is toned by TONE; a 950 tile is half-strength when soft. */
/* the calm accent text shade in Dark: 500, or 400 where 500 is too dim on the page */
const shadeOn = f => contrast(PAL[f + '-500'].rgb, PAL['zinc-950'].rgb) >= 5.5 ? f + '-500' : f + '-400';
/* Accent options (Zeni's rule, 15 Dec 2026): EVERY pill tile = the 500 shade at 12% or 20%; text = a solid shade, 300 to 500, never faded.
 * The shade per colour is the one that passes 4.5:1 on its tile on the page AND on a selected row, and stays level with its neighbours. */
const TILE = { t12: 0.12, t20: 0.2 };
const SHADE = {
  t12: { red: 400, orange: 400, amber: 500, yellow: 500, lime: 500, green: 500, emerald: 500, teal: 500, cyan: 500, sky: 400, blue: 400, indigo: 300, violet: 400, purple: 400, fuchsia: 400, pink: 400, rose: 400 },
  t20: { red: 300, orange: 400, amber: 500, yellow: 500, lime: 500, green: 400, emerald: 400, teal: 400, cyan: 500, sky: 400, blue: 300, indigo: 300, violet: 300, purple: 300, fuchsia: 400, pink: 300, rose: 300 },
};
function tune(key, theme, a, name = '') {
  const m = key.match(/^([a-z]+)-(\d+)$/); if (!m || theme !== 'dark') return [key, a]; const fam = m[1], st = +m[2];
  if (fam === 'zinc') return [st < 200 ? 'zinc-200' : key, a];
  if (NEUTRALS.includes(fam)) return [key, a];
  if (TILE[TONE] && !/fill|chart|ai-|avatar/.test(name)) { if (st <= 600) return [fam + '-' + (SHADE[TONE][fam] || 400), a]; if (st === 950 && a >= 0.995) return [fam + '-500', TILE[TONE]]; }
  if (st <= 400) return [shadeOn(fam), a];
  if (st === 950 && a >= 0.995) return [key, 0.5];
  return [key, a];
}
const STAT = { danger: 'red', warning: 'orange', success: 'emerald', info: 'blue' };
function statusSem(tone) { const o = {}; for (const [k, f] of Object.entries(STAT)) {
  /* Light is the same in every tone: Zeni likes it as it is. */
  const dk = TILE[tone] ? f + '-' + SHADE[tone][f] : shadeOn(f), lt = f + '-700';
  o['status-' + k + '-text'] = [lt, dk]; o['status-' + k + '-bg'] = [f + '-50', TILE[tone] ? f + '-500/' + TILE[tone] * 100 : f + '-950/50']; } return o; }
const COLOR = /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})\b|rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)/gi;
function convert(value, name, theme) { return value.replace(COLOR, (m, hx, r, g, b, al) => { let rgb, a = 1;
  if (hx) { if (hx.length <= 4) hx = [...hx].map(c => c + c).join(''); rgb = [0, 2, 4].map(i => parseInt(hx.slice(i, i + 2), 16)); if (hx.length === 8) a = parseInt(hx.slice(6), 16) / 255; }
  else { rgb = [+r, +g, +b]; if (al != null) a = al.endsWith('%') ? parseFloat(al) / 100 : +al; }
  const [k2, a2] = tune(mapColor(rgb, name, theme), theme, a, name); return ref(k2, a2); }); }

// ---------- tier 2: semantic tokens [Light, Dark] ----------
const SEM = {
  'surface-canvas': ['white', 'zinc-950'], 'surface-nav': ['slate-50', 'zinc-800'], 'surface-raised': ['white', 'zinc-900'], 'surface-raised-header': ['slate-50', 'zinc-800'], 'surface-subtle': ['slate-50', 'zinc-900'],
  'surface-fill': ['slate-100', 'zinc-800'], 'surface-hover': ['slate-100', 'zinc-800/60'], 'surface-row-hover': ['slate-50', 'zinc-900'], 'surface-selected': ['slate-200', 'zinc-800'], 'surface-overlay-hover': ['slate-100', 'zinc-700/60'], 'surface-overlay-selected': ['slate-200', 'zinc-700'],
  'surface-overlay': ['white', 'zinc-800'], 'surface-tooltip': ['slate-900', 'zinc-700'], 'surface-scrim': ['slate-950/50', 'black/70'],
  'text-strong': ['slate-900', 'zinc-200'], 'text-primary': ['slate-800', 'zinc-300'], 'text-secondary': ['slate-600', 'zinc-400'], 'text-muted': ['slate-500', 'zinc-400'], 'text-faint': ['slate-500', 'zinc-400'], 'text-on-tooltip': ['white', 'zinc-200'], 'text-link': ['blue-600', 'blue-400'],
  'border-subtle': ['slate-200', 'zinc-800'], 'border-control': ['slate-300', 'zinc-700'], 'border-strong': ['slate-400', 'zinc-500'], 'border-focus': ['blue-600', 'blue-400'],
  'action-primary': ['slate-900', 'zinc-200'], 'action-primary-hover': ['slate-800', 'zinc-300'], 'action-primary-text': ['white', 'zinc-900'],
  'status-danger-text': ['red-700', 'red-400'], 'status-danger-bg': ['red-50', 'red-950'], 'status-danger-solid': ['red-600', 'red-500'],
  'status-warning-text': ['orange-700', 'orange-400'], 'status-warning-bg': ['orange-50', 'orange-950'], 'status-warning-solid': ['orange-500', 'orange-500'],
  'status-success-text': ['green-700', 'green-400'], 'status-success-bg': ['green-50', 'green-950'], 'status-success-solid': ['green-600', 'green-500'],
  'status-info-text': ['blue-700', 'blue-400'], 'status-info-bg': ['blue-50', 'blue-950'], 'status-info-solid': ['blue-600', 'blue-500'],
  'status-neutral-text': ['slate-700', 'zinc-300'], 'status-neutral-bg': ['slate-100', 'zinc-800'],
};
// ---------- tier 3: the product's own variables that take a semantic token ----------
const S = k => `var(--sem-${k})`;
const ALIAS = {
  '--page-background-color': 'surface-canvas', '--nav-panel-bg': 'surface-nav', '--dropdown-background': 'surface-overlay', '--dropdown-hover-background': 'surface-overlay-hover',
  '--tooltip-background-color': 'surface-tooltip', '--tooltip-text-color': 'text-on-tooltip', '--detail-surface': 'surface-subtle',
  '--detail-border': 'border-subtle', '--detail-border-soft': 'border-subtle', '--widget-border-color': 'border-subtle', '--border-color': 'border-subtle',
  '--field-border-color': 'border-control', '--default-button-border': 'border-control', '--border-color-hover': 'border-strong',
  '--detail-text': 'text-primary', '--page-text-color': 'text-primary', '--default-button-text': 'text-primary', '--detail-text-secondary': 'text-secondary', '--tab-inactive-color': 'text-secondary',
  '--detail-text-muted': 'text-muted', '--detail-text-faint': 'text-faint', '--input-placeholder-color': 'text-faint',
  '--primary': 'action-primary', '--detail-accent': 'action-primary', '--detail-pill-text': 'action-primary', '--tab-active-color': 'action-primary',
  '--nav-selected-text': 'action-primary', '--nav-icon-selected': 'action-primary', '--primary-button-text': 'action-primary-text',
  '--detail-pill-bg': 'surface-fill', '--detail-segment-active-bg': 'surface-fill', '--nav-selected-bg': 'surface-selected',
  '--grid-row-hover': 'surface-row-hover', '--grid-row-selected': 'surface-fill', '--page-link-color': 'text-link', '--focus-color': 'border-focus',
  '--detail-tag-danger-bg': 'status-danger-bg', '--detail-tag-danger-text': 'status-danger-text', '--detail-tag-warning-bg': 'status-warning-bg', '--detail-tag-warning-text': 'status-warning-text',
  '--detail-tag-success-bg': 'status-success-bg', '--detail-tag-success-text': 'status-success-text', '--detail-tag-info-bg': 'status-info-bg', '--detail-tag-info-text': 'status-info-text',
};
const DIRECT = { '--primary-button-bg': ['slate-900', 'zinc-300'], '--primary-button-hover-bg': ['slate-800', 'zinc-400'], '--dual-yellow-80-60': ['amber-400', 'amber-400'], '--avatar-technician-bg': ['orange-700', 'orange-700'], '--avatar-requester-bg': ['blue-600', 'blue-600'], '--nav-icon-color': ['slate-500', 'zinc-400'], '--nav-pill-selected': ['slate-200', 'zinc-600'], '--nav-pill-hover': ['slate-200/60', 'zinc-700/70'], '--nav-icon-hover': ['slate-900', 'zinc-200'] };

// ---------- chart palettes [Light, Dark]: picked from the same palette; marks must reach 3:1 on the canvas ----------
const CHART = {
  'cat-1': ['blue-600', 'blue-500'], 'cat-2': ['amber-600', 'amber-400'], 'cat-3': ['teal-600', 'teal-400'], 'cat-4': ['violet-500', 'violet-400'], 'cat-5': ['orange-700', 'orange-500'], 'cat-6': ['cyan-600', 'cyan-400'],
  'cat-7': ['fuchsia-600', 'fuchsia-400'], 'cat-8': ['lime-600', 'lime-400'], 'cat-9': ['indigo-500', 'indigo-400'], 'cat-10': ['pink-500', 'pink-400'], 'cat-11': ['emerald-700', 'emerald-500'], 'cat-other': ['slate-500', 'zinc-500'],
  'status-critical': ['red-800', 'red-600'], 'status-urgent': ['red-600', 'red-400'], 'status-high': ['orange-600', 'orange-400'], 'status-medium': ['amber-600', 'yellow-400'], 'status-low': ['emerald-600', 'emerald-400'], 'status-info': ['blue-600', 'blue-400'], 'status-unknown': ['slate-500', 'zinc-500'],
  'seq-1': ['blue-200', 'blue-900'], 'seq-2': ['blue-300', 'blue-800'], 'seq-3': ['blue-400', 'blue-700'], 'seq-4': ['blue-500', 'blue-600'], 'seq-5': ['blue-600', 'blue-500'], 'seq-6': ['blue-700', 'blue-400'], 'seq-7': ['blue-800', 'blue-300'],
  'div-1': ['red-700', 'red-400'], 'div-2': ['red-500', 'red-600'], 'div-3': ['red-300', 'red-800'], 'div-mid': ['slate-200', 'zinc-700'], 'div-5': ['sky-300', 'sky-800'], 'div-6': ['sky-500', 'sky-600'], 'div-7': ['sky-700', 'sky-400'],
  'grid': ['slate-200', 'zinc-800'], 'axis': ['slate-600', 'zinc-400'],
};
const DASH = { '--border': ['slate-200', 'zinc-800'], '--border-strong': ['slate-300', 'zinc-700'], '--dash-primary-button-bg': ['slate-800', 'zinc-300'], '--dash-primary-button-hover-bg': ['slate-800', 'zinc-400'], '--ink': ['slate-800', 'zinc-300'], '--strong': ['slate-900', 'zinc-200'], '--ink-2': ['slate-600', 'zinc-400'], '--ink-3': ['slate-500', 'zinc-400'], '--label': ['slate-500', 'zinc-400'], '--muted-2': ['slate-500', 'zinc-400'],
  '--dash-text-muted': ['slate-500', 'zinc-400'], '--placeholder': ['slate-500', 'zinc-400'], '--rule': ['slate-100', 'zinc-800'], '--border-hairline': ['slate-100', 'zinc-800'], '--tile-border': ['slate-200', 'zinc-800'],
  '--sidebar': ['slate-50', 'zinc-900'], '--dual-yellow-80-60': ['amber-400', 'amber-400'] };
// ---------- build ----------
const SEL = "html[data-skin='shad'][data-skin='shad'][data-skin='shad'][data-palette='mono'][data-variant='final']";
function compute(tone) { TONE = tone; Object.assign(SEM, statusSem(tone));
const blocks = { light: [], dark: [], dashLight: [], dashDark: [] }; const report = [];
for (const theme of ['light', 'dark']) { const t = dump[theme]; const i = theme === 'light' ? 0 : 1;
  for (const [n, v] of Object.entries(t.H)) { if (!v || !COLOR.test(v)) { COLOR.lastIndex = 0; continue; } COLOR.lastIndex = 0;
    let nv; if (ALIAS[n]) nv = S(ALIAS[n]); else if (DIRECT[n]) nv = R(DIRECT[n][i]); else nv = convert(v, n, theme);
    blocks[theme].push(`  ${n}: ${nv};`); report.push([theme, n, v, nv]); }
  for (const [n, v] of Object.entries(t.D)) { if (!v || !COLOR.test(v)) { COLOR.lastIndex = 0; continue; } COLOR.lastIndex = 0; const nv = DASH[n] ? R(DASH[n][i]) : convert(v, n, theme); blocks[theme === 'light' ? 'dashLight' : 'dashDark'].push(`  ${n}: ${nv};`); report.push(['dash-' + theme, n, v, nv]); } }
const sem = i => Object.entries(SEM).map(([k, v]) => `  --sem-${k}: ${R(v[i])};`).join('\n');
const ch = i => Object.entries(CHART).map(([k, v]) => '  --chart-' + k + ': ' + R(v[i]) + ';').join('\n');
return { blocks, report, semL: sem(0) + '\n/* chart palettes, Light */\n' + ch(0), semD: sem(1) + '\n/* chart palettes, Dark */\n' + ch(1) }; }
const ALT = ['t12', 't20'].map(t => [t, compute(t)]);
const { blocks, report, semL, semD } = compute('soft');
const prim = [...USED].filter(k => k !== 'white' && k !== 'black').sort((a, b) => { const [fa, sa] = a.split('-'), [fb, sb] = b.split('-'); return fa === fb ? sa - sb : fa.localeCompare(fb); }).map(k => `  --tw-${k}: ${PAL[k].hex};`).join('\n');
let css = `/* ═══ THEME FINAL — GENERATED by the theme-final generator. Do not hand-edit values here; change the generator's tables. ═══
   Palette: ui.shadcn.com/colors (Tailwind). Light = slate, Dark = zinc. Three tiers:
   1 primitives  --tw-<family>-<step>      2 semantic  --sem-<role>      3 the product's own variables, pointed at 1 or 2. */
${SEL} {
/* tier 1: primitives */
${prim}
/* tier 2: semantic, Light */
${semL}
/* tier 3: product variables, Light */
${blocks.light.join('\n')}
}
${SEL}[data-theme='dark-theme'] {
/* tier 2: semantic, Dark */
${semD}
/* tier 3: product variables, Dark */
${blocks.dark.join('\n')}
}
${SEL} .dash-root {
${blocks.dashLight.join('\n')}
}
${SEL} .dash-root[data-theme='dark'] {
${blocks.dashDark.join('\n')}
}
${SEL}[data-theme='dark-theme'] .react-flow__minimap, ${SEL}[data-theme='dark-theme'] .react-flow__minimap svg { background-color: var(--sem-surface-raised); }
`;
const D = SEL + "[data-theme='dark-theme']";
const decl = o => Object.entries(o).map(([k, v]) => { const [p, al] = v.split('/'); return k.split(' ').map(n => '  --' + n + ': ' + ref(p, al ? al / 100 : null) + ';').join('\n'); }).join('\n');
/* KPI hover (16 Dec 2026, Zeni): no fill change, the border shows instead (Light slate-300, Dark zinc-700). */
/* KPI card, approved 15 Dec 2026 (the only look): Light = transparent with a thin line; Dark = filled, no visible line. [fill, line, hover fill, shadow, [label, sub]] per background. A selected card (data-kpi='on') gets a line. */
const KPI = (() => {
  const L = SEL + ":not([data-theme='dark-theme'])", C = D + "[data-tf-base='charcoal']", B = D + "[data-tf-base='black']"; const v = (p) => { const [k, al] = p.split('/'); return p === 'none' ? 'transparent' : ref(k, al ? al / 100 : null); };
  const look = ([l, c, b]) => [[L, l], [C, c], [B, b]].map(([s, [fill, line, hover, shadow, text]]) => s + " [data-kpi=''] { --page-background-color: " + v(fill) + '; --widget-border-color: ' + v(line) + '; --border-color-hover: ' + v(line === 'none' ? 'none' : s === L ? 'slate-300' : 'zinc-600') + '; box-shadow: ' + (shadow || 'none') + ' !important;' + (text ? ' --detail-text-secondary: ' + v(text[0]) + '; --detail-text-faint: ' + v(text[1]) + '; --detail-text-muted: ' + v(text[1]) + ';' : '') + ' }\n' + s + " [data-kpi=''][role='button']:hover { border-color: " + v(s === L ? 'slate-300' : 'zinc-700') + ' !important; }').join('\n');
  const T = ['slate-700', 'slate-600'];
  return [
    /* Zeni's own: Light = outline only, transparent; Dark = the filled card. Its outline is exactly the fill: a transparent border shows the card's own background, so no edge can appear */
    look([['none', 'slate-200', 'slate-50'], ['zinc-800', 'none', 'zinc-700', '', ['zinc-300/90', 'zinc-400']], ['zinc-900', 'none', 'zinc-800/80']]),
    /* charcoal needs a full step (zinc-800): at 60% the card melted into the page. The selected card goes one step up, never darker than its neighbours. */
    C + " [data-kpi='on'] { --detail-surface: " + v('zinc-800') + '; --detail-text-faint: ' + v('zinc-400') + '; --detail-text-muted: ' + v('zinc-400') + '; }',
  ].join('\n');
})();
const CHARCOAL = {
  d: decl({ 'page-background-color background Core-White sem-surface-canvas': 'zinc-900', 'sem-surface-raised grid-row-hover': 'zinc-800/50', 'detail-surface': 'zinc-800', 'grid-row-selected': 'zinc-800', 'detail-pill-bg detail-segment-active-bg': 'zinc-700', 'border-color detail-border detail-border-soft widget-border-color': 'zinc-700/40',
    /* Text on charcoal, approved 15 Dec 2026 (Calm values): titles zinc-200 (the h1-h3 rule below), values, labels */
    'detail-text page-text-color foreground dual-neutral-70-40 dual-neutral-90-40 pal-neutral-40': 'zinc-300/80', 'detail-text-secondary detail-text-muted secondary-text-color tab-inactive-color': 'zinc-400' }),
  dash: decl({ 'bg surface': 'zinc-900', 'row-hover': 'zinc-800/50', 'border': 'zinc-700/40', 'strong': 'zinc-200', 'ink': 'zinc-300/80', 'ink-2 ink-3 label muted-2 dash-text-muted': 'zinc-400' }),
};
const AV = "[style*='--avatar-technician-bg']", RQ = "[style*='--avatar-requester-bg']";
const extra = `
/* Dark: inside a popup (one step lighter than a card) borders, fills and hovers move up one step too, or they vanish. */
${D} :is([class*='--dropdown-background'], .app-menu, [role='menu'], [role='listbox'], [data-radix-popper-content-wrapper] > *, [data-popup]) {
  --detail-border: ${R('zinc-700')}; --detail-border-soft: ${R('zinc-700')}; --border-color: ${R('zinc-700')}; --widget-border-color: ${R('zinc-700')};
  --field-border-color: ${R('zinc-600')}; --default-button-border: ${R('zinc-600')};
  --detail-surface: ${R('zinc-700/50')}; --detail-pill-bg: ${R('zinc-700')}; --detail-segment-active-bg: ${R('zinc-700')};
  --grid-row-hover: ${R('zinc-700/60')}; --grid-row-selected: ${R('zinc-700')}; --page-background-color: var(--dropdown-background);
}
/* Avatar looks (Theme Final tweak panel). soft = light tile, letters in the person colour. */
${SEL}:is([data-tf-avatar='soft'], [data-tf-avatar='soft-shape']) { --avatar-technician-bg: ${R('orange-100')}; --avatar-technician-text: ${R('orange-800')}; --avatar-requester-bg: ${R('blue-100')}; --avatar-requester-text: ${R('blue-700')}; }
${D}:is([data-tf-avatar='soft'], [data-tf-avatar='soft-shape']) { --avatar-technician-bg: ${R('orange-950')}; --avatar-technician-text: ${R('orange-300')}; --avatar-requester-bg: ${R('blue-950')}; --avatar-requester-text: ${R('blue-300')}; }
${SEL}[data-tf-avatar='soft-shape'] ${RQ} { border-radius: 9999px !important; }
${SEL}[data-tf-avatar='outline'] { --avatar-technician-bg: transparent; --avatar-technician-text: ${R('orange-800')}; --avatar-requester-bg: transparent; --avatar-requester-text: ${R('blue-700')}; }
${D}[data-tf-avatar='outline'] { --avatar-technician-text: ${R('orange-300')}; --avatar-requester-text: ${R('blue-300')}; }
${SEL}[data-tf-avatar='outline'] ${AV} { box-shadow: inset 0 0 0 1px var(--avatar-technician-text); }
${SEL}[data-tf-avatar='outline'] ${RQ} { box-shadow: inset 0 0 0 1px var(--avatar-requester-text); border-radius: 9999px !important; }
/* Dashboard widgets: the card sits one layer above the page and its header band one above the card; titles are medium weight in a softer tone. */
${SEL} .dash-root .dc-WidgetCard.tile.card:not(.note) { background: var(--sem-surface-raised); }
${SEL} .dash-root .dc-WidgetCard.tile.card:not(.note) .thead { background: var(--sem-surface-raised-header); }
${SEL} .dash-root .dc-WidgetCard .title { font-weight: 500; color: var(--sem-text-primary); }
/* Favourite and default-view stars: amber-400 in both modes. */
${SEL} svg.lucide-star[class*='--yellow-60'] { color: ${R('amber-400')} !important; fill: ${R('amber-400')} !important; }
/* Text on Near-black: titles zinc-300 (h1-h3 rule), values zinc-400, labels zinc-500 — solid shades, no opacity (Zeni, 24 Dec 2026; was zinc-300/75 and zinc-400/90). */
${D}[data-tf-base='black'] {
${decl({ 'detail-text page-text-color foreground dual-neutral-70-40 dual-neutral-90-40 pal-neutral-40': 'zinc-400', 'detail-text-secondary detail-text-muted secondary-text-color tab-inactive-color': 'zinc-500' })}
}
${D}[data-tf-base='black'] :is(h1, h2, h3) { color: var(--tw-zinc-300) !important; }
${SEL}[data-tf-base='black'] .dash-root[data-theme='dark'] {
${decl({ 'strong': 'zinc-300', 'ink': 'zinc-400', 'ink-2 ink-3 label muted-2 dash-text-muted': 'zinc-500' })}
}
/* Accent options: avatars use the same tile and solid shades */
${['t12', 't20'].map(t => D + "[data-tf-accent='" + t + "']:is([data-tf-avatar='soft'], [data-tf-avatar='soft-shape']) {\n" + decl({ 'avatar-technician-bg': 'orange-500/' + TILE[t] * 100, 'avatar-requester-bg': 'blue-500/' + TILE[t] * 100, 'avatar-technician-text': 'orange-' + SHADE[t].blue, 'avatar-requester-text': 'blue-' + SHADE[t].orange }) + '\n}').join('\n')}
/* Dark base (approved 15 Dec 2026): near-black is the base above; soft charcoal lifts the page to zinc-900. */
${D}[data-tf-base='charcoal'] {
${CHARCOAL.d}
  --ai-summary-bg: linear-gradient(90deg, #7f22fe1a 0%, #e12afb14 100%), var(--tw-zinc-900);
}
${D}[data-tf-base='charcoal'] :is(h1, h2, h3) { color: var(--tw-zinc-200) !important; }
${SEL}[data-tf-base='charcoal'] .dash-root[data-theme='dark'] {
${CHARCOAL.dash}
}
/* KPI cards ([data-kpi]). Text (asked by Zeni, 15 Dec 2026): number = the page title's colour, label stronger than the subtext, in both modes.
 * The card classes read these variables, so a look only re-declares them on the card. */
${SEL}:not([data-theme='dark-theme']) [data-kpi] {\n${decl({ 'page-text-color': 'slate-800', 'detail-text-secondary': 'slate-600', 'detail-text-faint detail-text-muted': 'slate-500' })}\n}
${D}[data-tf-base='charcoal'] [data-kpi] {\n${decl({ 'page-text-color': 'zinc-200', 'detail-text-secondary': 'zinc-300/90', 'detail-text-faint detail-text-muted': 'zinc-400/90' })}\n}
${D}[data-tf-base='black'] [data-kpi] {\n${decl({ 'page-text-color': 'zinc-300', 'detail-text-secondary': 'zinc-400', 'detail-text-faint detail-text-muted': 'zinc-500' })}\n}
${KPI}
/* Coloured pill text (status): Light = the 700 shade (orange and emerald 800, or they miss 4.5); Dark sets its own in the accent options. One dot size everywhere: the status pill's 6px. */
${SEL}:not([data-theme='dark-theme']) body {\n${['red', 'orange', 'yellow', 'green:emerald', 'blue', 'purple:violet', 'indigo', 'teal', 'cyan', 'magenta:fuchsia', 'lime'].map(x => { const [n, f] = x.split(':'); return '  --tf-ink-' + n + ': ' + ref((f || n) + (/orange|emerald/.test(f || n) ? '-800' : '-700')) + ';'; }).join('\n')}\n  --tf-ink-grey: ${R('slate-600')};\n  --flag-low: ${R('emerald-500')}; --flag-medium: ${R('yellow-500')}; --flag-high: ${R('orange-500')}; --flag-urgent: ${R('red-600')};\n}
${SEL} .tf-dot { width: 6px; height: 6px; margin-right: -2px; }
/* The Open status has its own colour (blue belongs to In Progress). On body, beside the accent options it borrows from. */
${SEL} body { --status-open: ${R('violet-500')}; --tf-ink-open: var(--tf-ink-purple); --type-standard: ${R('blue-500')}; --sla-met-text: ${R('slate-600')}; }
${D} body { --status-open: var(--tf-ink-purple); --tf-tile-open: var(--tf-tile-purple); --type-standard: var(--tf-ink-blue); --sla-met-text: initial; }
/* Data grid looks in review (batch 2). Solid colours only: sticky cells would show the text under them through a see-through one. */
${(() => {
  const LT = SEL + ":not([data-theme='dark-theme'])", CH = D + "[data-tf-base='charcoal']", BK = D + "[data-tf-base='black']";
  const mix = (k, p, base) => 'color-mix(in srgb, ' + R(k) + ' ' + p + '%, ' + R(base) + ')';
  const row = (S, n, hover, sel, pill, line) => S + "[data-tf-row='" + n + "'] tr[data-row-id] { --grid-row-hover: " + hover + '; --grid-row-selected: ' + sel + '; }\n' + S + "[data-tf-row='" + n + "'] tr[data-row-on] { --detail-pill-bg: " + pill + '; --detail-border-soft: ' + line + (S === LT ? '' : '; --id-pill-text: ' + R('zinc-300')) + '; }';
  return [
    LT + "[data-tf-head='band'] [data-grid-head] { --page-background-color: " + R('slate-50') + '; }',
    CH + "[data-tf-head='band'] [data-grid-head] { --page-background-color: " + mix('zinc-800', 60, 'zinc-900') + '; }',
    BK + "[data-tf-head='band'] [data-grid-head] { --page-background-color: " + R('zinc-900') + '; }',
    row(LT, 'step', R('slate-50'), mix('slate-100', 70, 'white'), R('slate-200'), R('slate-200')), row(CH, 'step', mix('zinc-800', 30, 'zinc-900'), mix('zinc-800', 65, 'zinc-900'), R('zinc-700'), mix('zinc-700', 50, 'zinc-900')), row(BK, 'step', mix('zinc-900', 70, 'zinc-950'), R('zinc-900'), R('zinc-800'), R('zinc-800')),
    /* Softer lines between rows in Dark (Zeni). Light stays as it is. */
    CH + ' tr[data-row-id]:not([data-row-on]) { --detail-border-soft: ' + mix('zinc-800', 70, 'zinc-900') + '; }',
    BK + ' tr[data-row-id]:not([data-row-on]) { --detail-border-soft: ' + mix('zinc-900', 80, 'zinc-950') + '; }',
    /* Every other grid = the listing grid, Dark near-black (Zeni, 26 Dec 2026): admin grids and every details-page tab grid take the listing's row line and row hover. Light unchanged. */
    ...(() => { const X = ":not([data-popup] *, [data-dp] *, .app-menu *, [role='dialog'] *)"; const T = BK + ' table' + X;
      return [
        T + ' > tbody > tr:not([data-row-id]), ' + T + ' > tbody > tr:not([data-row-id]) > td { border-color: ' + mix('zinc-900', 80, 'zinc-950') + ' !important; }',
        T + " > tbody > tr:not([data-row-id])[class*='hover:bg-']:hover, " + T + " > tbody > tr:not([data-row-id])[class*='hover:bg-']:hover > td { background-color: " + mix('zinc-900', 70, 'zinc-950') + ' !important; }',
        BK + ' .dash-root .dc-ManageDashboards .mtbl tbody tr:not(.sel):hover { background: ' + mix('zinc-900', 70, 'zinc-950') + ' !important; }',
        /* Column values in every grid (listing, admin, details tabs): zinc-500 → zinc-400. Labels, second lines, SLA Met and small status words stay as they are (Zeni, 26 Dec 2026). */
        BK + " table" + X + " > tbody td [class*='text-[color:var(--detail-text-secondary'], " + BK + " table" + X + " > tbody td[class*='text-[color:var(--detail-text-secondary'] { color: " + R('zinc-400') + ' !important; }',
      ]; })(),
    /* Batch 3 (Zeni, 16 Dec 2026): softest button outline in both themes; calmer tabs; conversation bubble. */
    LT + ' { --default-button-border: ' + R('slate-200') + '; --conv-bubble-bg: ' + R('slate-100') + '; }',
    CH + ' { --default-button-border: ' + R('zinc-700') + '; --conv-bubble-bg: ' + mix('zinc-800', 60, 'zinc-900') + '; --tab-active-color: ' + R('zinc-300') + '; --tab-inactive-color: ' + R('zinc-500') + '; }',
    BK + ' { --default-button-border: ' + R('zinc-700') + '; --conv-bubble-bg: ' + R('zinc-900') + '; --tab-active-color: ' + R('zinc-300') + '; --tab-inactive-color: ' + R('zinc-500') + '; }',
    /* Inline tab hover in Dark = solid shades, option A (Zeni, 24 Dec 2026): fill zinc-900, line zinc-800 (was zinc-700 at 40% / 60%). Only inline tabs; popups and buttons keep their variables. */
    D + " button[class*='tab-inactive-color'][class*='border-b-2']:hover { background-color: " + R('zinc-900') + " !important; border-color: " + R('zinc-800') + " !important; }",
    /* Pill tab hover in Light = slate-50, solid (Zeni, 24 Dec 2026, option A; was white at 55%). */
    LT + " .pill-track > button:not([aria-pressed='true']):hover { background: " + R('slate-50') + " !important; }",
    /* Top bar edge in Dark = zinc-800, solid (Zeni, 24 Dec 2026; was zinc-800 at 70% via --detail-border). Top bar only. */
    D + " header[data-topbar] { border-bottom-color: " + R('zinc-800') + " !important; }",
    /* Top bar search in Dark = nearest solid shade (Zeni, 24 Dec 2026): box outline zinc-800 (was zinc-700 at 60%), Ctrl K key outline zinc-800 (was zinc-800 at 70%). Hover outline unchanged. */
    D + " header[data-topbar] button[aria-keyshortcuts^='Control+K']:not(:hover) { border-color: " + R('zinc-800') + " !important; } " + D + " header[data-topbar] button[aria-keyshortcuts^='Control+K'] kbd { border-color: " + R('zinc-800') + " !important; }",
    /* Dark, solid or 12% (Zeni, 24 Dec 2026): AI floating box edge zinc-800 (was white at 10%); Expired / danger tag = the critical pill tile red-500 at 12% (was red-950 at 50%);
       Note tag orange-500 at 12% (was #c84235 at 5%); Note body orange-400 at 12% (was #f58518 at 10%); Patch Deployment section icon tiles violet-500 / blue-500 at 12% (were 10%). */
    D + " .ai-pill { --ai-line: " + R('zinc-800') + " !important; }",
    // Card #8 (Zeni, 25 Dec 2026, option A): AI Sentiment issue rows no fill (changed from zinc-900 the same day), line zinc-800 (was zinc-950, darker than the AI card).
    D + " [data-sentiment-issues] { background-color: transparent !important; border-color: " + R('zinc-700') + " !important; }",
    D + " [style*='--detail-tag-danger-bg'] { background-color: " + R('red-500/12') + " !important; }",
    D + " [class*='bg-[rgba(200,66,53,0.05)]'] { background-color: " + R('orange-500/12') + " !important; }",
    D + " [class*='bg-[rgba(245,133,24,0.10)]'] { background-color: " + R('orange-400/12') + " !important; }",
    D + " [style*='rgba(139, 92, 246, 0.1)'] { background-color: " + R('violet-500/12') + " !important; }",
    D + " [style*='rgba(61, 139, 208, 0.1)'] { background-color: " + R('blue-500/12') + " !important; }",
    /* Off-palette colours written straight in the code -> nearest palette shade (Zeni, 25 Dec 2026). Built from off-map.json.
       Matches whole class tokens (text-[#x], bg-[#x], border-[#x]...), SVG fill / stroke attributes and inline styles; never the AI chat bot avatar.
       Jumps bigger than 30 apply only inside the Support Portal preview ([data-portal-preview]) until Zeni decides for the rest of the product. */
    ...(() => { const OM = JSON.parse(fs.readFileSync(path.join(__dirname, 'off-map.json'), 'utf8')); const out = [];
      const rgbs = h => 'rgb(' + [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(', ') + ')';
      const far = (h, t) => Math.sqrt([1, 3, 5].reduce((q, i) => q + (parseInt(h.slice(i, i + 2), 16) - PAL[t].rgb[(i - 1) / 2]) ** 2, 0)) > 30;
      const NOT = ":not(svg[viewBox='0 0 64 64'] *)";
      for (const [mode, Q] of [['dark', D], ['light', LT]]) for (const [h, t] of Object.entries(OM[mode] || {})) {
        if (!PAL[t]) continue; const v = R(t), c = rgbs(h), sc = far(h, t) ? ' [data-portal-preview]' : '';
        const P = (sels, prop) => out.push(sels.map(x => Q + sc + ' ' + x + NOT + (sc ? ':not([data-av-hue])' : '')).join(', ') + ' { ' + prop + ': ' + v + ' !important; }'); /* preview avatars keep the product's avatar look (28 Dec 2026) */
        P(["[class~='text-[" + h + "]' i]", "[style^='color: " + c + "']", "[style*='; color: " + c + "']"], 'color');
        P(["[class~='bg-[" + h + "]' i]", "[style*='background-color: " + c + "']", "[style*='background: " + c + "']"], 'background-color');
        P(["[class~='border-[" + h + "]' i]", "[style*='border-color: " + c + "']", "[style*='solid " + c + "']"], 'border-color');
        for (const sd of ['t', 'b', 'l', 'r']) P(["[class~='border-" + sd + "-[" + h + "]' i]"], 'border-' + { t: 'top', b: 'bottom', l: 'left', r: 'right' }[sd] + '-color');
        P(["[class~='fill-[" + h + "]' i]", "[fill='" + h + "' i]", "[style*='fill: " + c + "']"], 'fill');
        P(["[class~='stroke-[" + h + "]' i]", "[stroke='" + h + "' i]", "[style*='stroke: " + c + "']"], 'stroke');
        P(["[stop-color='" + h + "' i]"], 'stop-color');
        out.push(["[class~='divide-[" + h + "]' i] > *"].map(x => Q + sc + ' ' + x + NOT).join(', ') + ' { border-color: ' + v + ' !important; }');
        /* no hover overrides here: hover colours change only when Zeni asks (25 Dec 2026) */
        if (h === '#000000') { const bl = mode === 'dark' ? R('zinc-950') : R('slate-950'); out.push(["[class~='text-black']", "[class~='fill-black']", "[fill='black' i]", "[fill='#000' i]", "[stroke='black' i]", "[stroke='#000' i]"].map(x => Q + ' ' + x + NOT).join(', ') + ' { color: ' + bl + ' !important; fill: ' + bl + ' !important; }'); }
      }
      out.push(LT + ' { --ai-summary-border: ' + R('slate-200') + '; --detail-accent-border: ' + R('blue-200') + '; }');
      out.push(SEL + ':not([data-theme=\'dark-theme\']) .dash-root { --dash-text-muted: ' + R('slate-500') + ' !important; --picker-ico: ' + R('slate-500') + ' !important; }');
      out.push(D + ' { --bar-none: ' + R('zinc-400') + '; }');
      out.push(D + ' [data-portal-preview] { --portal-tone-ink: ' + R('zinc-600') + '; } ' + LT + ' [data-portal-preview] { --portal-tone-ink: ' + R('slate-600') + '; }');
      // Dark: a full white PAGE background becomes the page colour (the loading screen); white text on the map's count badges = nearest, zinc-50.
      out.push(D + " :is(.fixed.inset-0.bg-white, .min-h-screen.bg-white, .h-screen.bg-white) { background-color: var(--page-background-color) !important; }");
      out.push(D + " .react-flow [class~='text-white'] { color: " + R('zinc-50') + " !important; }");
      return out; })(),
    /* Support Portal editor + preview in Theme Final (Zeni, 28 Dec 2026). The preview keeps its hex class names
       (the portal's own .portal-dark rules in theme.css match them), so it is re-coloured here, inside
       [data-portal-preview] only. Product Dark OR the portal's own dark toggle = the zinc layers; product Light = slate.
       Portal artwork (banner image / colour / gradient, the theme accent) is never touched. No hover rules. */
    ...(() => {
      const PV = '[data-portal-preview][data-portal-preview]';
      const DK = [D + ' ' + PV, SEL + ' .portal-dark ' + PV];
      const LI = [LT + ' .portal-themed:not(.portal-dark) ' + PV];
      const rule = (scopes, sels, decl) => scopes.flatMap(sc => sels.map(x => sc + ' ' + x)).join(', ') + ' { ' + decl + ' }';
      const cls = (role, hexes) => hexes.map(h => "[class~='" + role + "-[#" + h + "]' i]");
      const out = [];
      const map = [
        ['text', ['05122C', '0F172A', '111827', '101828', '1D2A3E', '0F3327'], 'color', 'slate-900', 'zinc-200'],
        ['text', ['364658', '1E293B', '475467', '344054', '334155'], 'color', 'slate-800', 'zinc-300'],
        ['text', ['5B7A99', '64748B', '6B7280', '5A6B80', '475569', '2F6FB5'], 'color', 'slate-600', 'zinc-400'],
        ['text', ['7B8FA5', '98A6B6', '9AA5B4', '94A3BE', '94A3B8'], 'color', 'slate-500', 'zinc-400'],
        ['text', ['9CA3AF', 'C3CBD6', 'A9BCB2', 'B6C2D5'], 'color', 'slate-400', 'zinc-500'],
        ['text', ['3D8BD0'], 'color', 'blue-600', 'blue-400'],
        ['text', ['22A06B', '166049'], 'color', 'emerald-700', 'emerald-400'],
        ['text', ['EF4444', 'DC2626', 'B91C1C'], 'color', 'red-700', 'red-400'],
        ['text', ['B45309', 'B54708', '92400E'], 'color', 'orange-700', 'orange-400'],
        ['bg', ['FAFBFC', 'F9FAFB', 'F6F9FC', 'F7F9FC', 'FCFDFE', 'F5F9FD'], 'background-color', 'slate-50', 'zinc-800'],
        ['bg', ['F1F5F9', 'EEF2F6', 'F4F6FA', 'F1F4F8', 'EFF4F8', 'E9EDF2', 'F3F4F6', 'F5F7FA', 'F0F2F5', 'E5E7EB', 'EAF3FB', 'EBF5FF', 'E8F1FB'], 'background-color', 'slate-100', 'zinc-800'],
        ['bg', ['C3CBD6'], 'background-color', 'slate-300', 'zinc-600'],
        ['bg', ['ECFDF3', 'DFEEE6'], 'background-color', 'emerald-50', 'emerald-500/12'],
        ['bg', ['FEF3F2', 'FEE2E2'], 'background-color', 'red-50', 'red-500/12'],
        ['bg', ['FEF3C7', 'FEF6E7', 'FFFAEB'], 'background-color', 'orange-50', 'orange-500/12'],
        ['border', ['E5E7EB', 'F0F2F5', 'DFE5ED', 'E6E6E6', 'E4EAF0', 'E1E6ED', 'EEF2F6', 'D9E0EA', 'E2E8F0'], 'border-color', 'slate-200', 'zinc-800'],
        ['border', ['C3CBD6', 'C3CDD9', 'CBD5E1', 'D1D5DB'], 'border-color', 'slate-300', 'zinc-700'],
      ];
      for (const [role, hexes, prop, l, d] of map) {
        out.push(rule(LI, cls(role, hexes), prop + ': ' + R(l) + ' !important;'));
        out.push(rule(DK, cls(role, hexes), prop + ': ' + R(d) + ' !important;'));
      }
      for (const [hexes, l, d] of [[['F0F2F5', 'E5E7EB', 'e5e7eb'], 'slate-200', 'zinc-800']]) {
        out.push(rule(LI, hexes.map(h => "[class~='divide-[#" + h + "]' i] > *"), 'border-color: ' + R(l) + ' !important;'));
        out.push(rule(DK, hexes.map(h => "[class~='divide-[#" + h + "]' i] > *"), 'border-color: ' + R(d) + ' !important;'));
      }
      /* Cards and the page ground (Dark): page zinc-950, cards zinc-900; an untouched white inline card fill too. */
      out.push(rule(DK, ["[class~='bg-white']", "[data-node][style*='background-color: rgb(255, 255, 255)']"], 'background-color: ' + R('zinc-900') + ' !important;'));
      out.push(DK.join(', ') + ' { background-color: ' + R('zinc-950') + ' !important; --portal-page-bg: ' + R('zinc-950') + '; }');
      /* ID pills, icon badges and asset tiles were tints of the portal theme (portalTone); they become the product's neutral pill. */
      out.push(LI.join(', ') + ' { --portal-tone-wash: ' + R('slate-100') + '; --portal-tone-soft: ' + R('slate-100') + '; --portal-tone-line: ' + R('slate-200') + '; --portal-tone-ink: ' + R('slate-900') + '; }');
      out.push(DK.join(', ') + ' { --portal-tone-wash: ' + R('zinc-800') + '; --portal-tone-soft: ' + R('zinc-800') + '; --portal-tone-line: ' + R('zinc-700') + '; --portal-tone-ink: ' + R('zinc-300') + '; }');
      /* Status pills = the listing grid's: accent 500 tile, readable ink (both modes come from --tf-tile / --tf-ink on body). */
      for (const f of ['red', 'orange', 'blue', 'green', 'purple', 'grey']) {
        out.push(rule([...LI, ...DK], ["[data-pp-status='" + f + "']"], 'color: var(--tf-ink-' + f + ') !important; background-color: var(--tf-tile-' + f + ') !important;'));
        out.push(rule([...LI, ...DK], ["[data-pp-status-dot='" + f + "']"], 'background-color: var(--tf-ink-' + f + ') !important;'));
      }
      /* Small white tiles drawn by inline style (service-tile icon badges): one step up from the card in Dark. */
      out.push(rule(DK, ["[style*='background-color: rgb(255, 255, 255)']:not([data-node])"], 'background-color: ' + R('zinc-800') + ' !important;'));
      /* The portal's own dark toggle while the PRODUCT is Light: the body's --tf-tile / --tf-ink are light values there, so the dark pills are stated here; the logo's grey letters go light. */
      { const PD = [LT + ' .portal-dark ' + PV]; const FAM = { red: 'red', orange: 'orange', blue: 'blue', green: 'emerald', purple: 'violet', grey: 'zinc' };
        for (const [k, f] of Object.entries(FAM)) {
          out.push(rule(PD, ["[data-pp-status='" + k + "']"], 'color: ' + R(f + '-400') + ' !important; background-color: ' + R(f + '-500/12') + ' !important;'));
          out.push(rule(PD, ["[data-pp-status-dot='" + k + "']"], 'background-color: ' + R(f + '-400') + ' !important;'));
        }
        out.push(rule(PD, ["[fill='var(--fill-0, #363E50)']"], 'fill: ' + R('zinc-200') + ' !important;')); }
      /* The requester page's top bar and left rail (a bar colour the admin chose is kept). */
      out.push(rule(DK, [".pp-header[style*='background: rgb(255, 255, 255)']"], 'background-color: ' + R('zinc-950') + ' !important;'));
      out.push(rule(DK, ['.pp-header', '.pp-rail'], 'border-color: ' + R('zinc-800') + ' !important;'));
      out.push(rule(LI, ['.pp-rail'], 'background-color: ' + R('slate-50') + ' !important;'));
      out.push(rule(DK, ['.pp-rail'], 'background-color: ' + R('zinc-900') + ' !important;'));
      out.push(rule(LI, ['.pp-plus'], 'background-color: ' + R('slate-900') + ' !important; color: #ffffff !important;'));
      out.push(rule(DK, ['.pp-plus'], 'background-color: ' + R('zinc-300') + ' !important; color: ' + R('zinc-900') + ' !important;'));
      const ai = (bg, a) => "border: 1.5px solid transparent !important; background: linear-gradient(" + bg + ", " + bg + ") padding-box, linear-gradient(90deg, rgba(76,177,254," + a + ") 0%, rgba(115,30,251," + a + ") 45%, rgba(249,17,227," + a + ") 100%) border-box !important;";
      out.push(rule(LI, ['.pp-ai'], ai('#ffffff', '.85') + ' color: ' + R('slate-800') + ' !important;'));
      out.push(rule(DK, ['.pp-ai'], ai(R('zinc-950'), '.40') + ' color: ' + R('zinc-300') + ' !important;'));
      /* Editor floating toolbars: the popup surface in Dark, its ink / selected / rule variables in solid zinc. */
      out.push(D + ' .pp-bar { --bar-ink: ' + R('zinc-400') + ' !important; --bar-ink-on: ' + R('zinc-200') + ' !important; --bar-hover: ' + R('zinc-700') + ' !important; --bar-on-bg: ' + R('zinc-700') + ' !important; --bar-on-ink: ' + R('zinc-200') + ' !important; --bar-rule: ' + R('zinc-700') + ' !important; --bar-surface: ' + R('zinc-800') + ' !important; --bar-shadow: ' + R('zinc-400') + ' !important; }');
      out.push(LT + ' .pp-bar { --bar-on-bg: ' + R('slate-100') + ' !important; --bar-on-ink: ' + R('slate-900') + ' !important; --bar-rule: ' + R('slate-200') + ' !important; }');
      /* Theme panel lists. Theme style rows keep their own theme colour as a tint (12% rest, 20% chosen in Dark); font rows = neutral fills. */
      out.push(D + " [data-theme-row] { background: color-mix(in srgb, var(--row-accent) 12%, transparent) !important; } " + D + " [data-theme-row='on'] { background: color-mix(in srgb, var(--row-accent) 20%, transparent) !important; }");
      out.push(D + " :is([data-theme-row], [data-font-row]) > span:first-child > span:first-child { color: " + R('zinc-200') + " !important; } " + D + " :is([data-theme-row], [data-font-row]) > span:first-child > span + span { color: " + R('zinc-400') + " !important; }");
      out.push(D + " [data-theme-row] [data-row-tick] { color: " + R('zinc-200') + " !important; }");
      out.push(LT + " [data-font-row='']:not(:hover) { background-color: " + R('slate-100') + " !important; } " + LT + " [data-font-row='on'] { background-color: " + R('slate-200') + " !important; }");
      out.push(D + " [data-font-row='']:not(:hover) { background-color: " + R('zinc-900') + " !important; } " + D + " [data-font-row='']:hover { background-color: " + R('zinc-700') + " !important; } " + D + " [data-font-row='on'] { background-color: " + R('zinc-800') + " !important; }");
      return out; })(),
    /* Switch knob smaller on every switch (Zeni, 25 Dec 2026): scaled to 75% so it stays centred and slides the same way. */
    SEL + " [role='switch'] > span[class*='rounded-full'] { scale: .75; }",
    /* Chart series tick boxes in Dark: the tick is zinc-950 on the coloured box (Zeni, 25 Dec 2026; was white). */
    D + ' { --series-tick: ' + R('zinc-950') + '; }',
    /* Grid header words in Light one step quieter (Zeni, 16 Dec 2026). */
    LT + ' [data-grid-head] { --detail-text-secondary: ' + R('slate-500') + '; }',
    /* Admin menu, under review: the panel and its search field step back toward the page. */
    CH + ' [data-admin-nav-panel] { --nav-panel-bg: ' + mix('zinc-800', 50, 'zinc-900') + '; --page-background-color: ' + R('zinc-800') + '; }',
    BK + ' [data-admin-nav-panel] { --nav-panel-bg: ' + R('zinc-900') + '; --page-background-color: ' + R('zinc-800') + '; }',
    /* Create-page fields: clear line (approved 16 Dec 2026) */
    /* Fields in Dark (Zeni, 16 Dec 2026, later): the resting line is calmer, hover lifts it so you see where you are, placeholders step back. */
    CH + ' { --form-field-border: ' + R('zinc-700') + '; --field-border-color: ' + R('zinc-700') + '; --field-border-hover: ' + R('zinc-500') + '; --field-placeholder: ' + R('zinc-500') + '; }',
    BK + ' { --form-field-border: ' + R('zinc-800') + '; --field-border-color: ' + R('zinc-800') + '; --field-border-hover: ' + R('zinc-500') + '; --field-placeholder: ' + R('zinc-500') + '; }',
    D + ' :is(input, textarea)::placeholder { color: var(--field-placeholder) !important; } ' + D + ' [data-field-placeholder] { color: var(--field-placeholder) !important; }',
    /* A field label in Dark is one step dimmer (Zeni, 17 Dec 2026): zinc-500. A label = a <label> without a control inside, or the
       text right before a field (input, textarea, select, or a [data-field] trigger such as DateField / RuleSelect). */
    D + ' :is(label:not(:has(input, select, textarea)), :is(div, span, p):has(+ :is([data-field], input:not([type=checkbox]):not([type=radio]), textarea, select))) { color: ' + R('zinc-500') + ' !important; }',
    /* Admin overview looks, in review (Zeni disliked the filled blocks, 16 Dec 2026).
       open = no box around a section: its heading sits on the page over a hairline, cards keep a soft outline.
       tint = the section keeps its outline, cards are soft grey tiles with no line. */
    ...[[LT, 'slate-200', 'slate-300', 'slate-50', 'slate-100'], [CH, mix('zinc-700', 60, 'zinc-900'), 'zinc-600', mix('zinc-800', 60, 'zinc-900'), 'zinc-800'], [BK, R('zinc-800'), 'zinc-600', R('zinc-900'), mix('zinc-800', 60, 'zinc-950')]].map(([S, line, hov, tile, tileHov]) => [
      S + "[data-tf-adminov='open'] [data-admin-section] { border-color: transparent; border-bottom-color: " + line + "; border-radius: 0; background-color: transparent; } " + S + "[data-tf-adminov='open'] [data-admin-section] > button { padding-left: 0; padding-right: 0; background: transparent; } " + S + "[data-tf-adminov='open'] [data-admin-section-body] { border-color: transparent; padding: 0 0 16px; } " + S + "[data-tf-adminov='open'] [data-admin-card] { border-color: " + line + "; background-color: transparent; } " + S + "[data-tf-adminov='open'] [data-admin-card]:hover { border-color: " + (/^(#|color|var)/.test(hov) ? hov : R(hov)) + "; }",
      S + "[data-tf-adminov^='tint'] [data-admin-section] { border-color: " + line + "; } " + S + "[data-tf-adminov^='tint'] [data-admin-section-body] { border-color: transparent; padding-top: 4px; } " + S + "[data-tf-adminov^='tint'] [data-admin-card] { border-color: transparent; background-color: " + (/^(#|color|var)/.test(tile) ? tile : R(tile)) + "; } " + S + "[data-tf-adminov^='tint'] [data-admin-card]:hover { background-color: " + (/^(#|color|var)/.test(tileHov) ? tileHov : R(tileHov)) + "; }",
    ].join('\n')),
    /* Admin overview, Tinted cards with a colour per section (Zeni, 16 Dec 2026, in review).
       tint-hue = the whole tile takes its section's colour; tint-icon = grey tile, only the icon tile is coloured. */
    ...(() => { const HUES = ['blue','violet','emerald','amber','cyan','rose','indigo','teal','orange','pink','sky','lime','purple','green','fuchsia','yellow'];
      const mx = (fam, p) => 'color-mix(in srgb, var(--tw-' + fam + '-500) ' + p + '%, transparent)';
      return HUES.map(h => { const lt = SEL + ":not([data-theme='dark-theme'])", dk = SEL + "[data-theme='dark-theme']", sec = " [data-admin-hue='" + h + "'] ";
        const inkL = 'var(--tw-' + h + '-' + (['amber','yellow','lime'].includes(h) ? 700 : 600) + ')', inkD = 'var(--tw-' + h + '-' + (SHADE.t12[h] || 400) + ')';
        return [
          lt + "[data-tf-adminov='tint-hue']" + sec + "[data-admin-card] { background-color: " + mx(h, 6) + "; } " + lt + "[data-tf-adminov='tint-hue']" + sec + "[data-admin-card]:hover { background-color: " + mx(h, 11) + "; }",
          dk + "[data-tf-adminov='tint-hue']" + sec + "[data-admin-card] { background-color: " + mx(h, 8) + "; } " + dk + "[data-tf-adminov='tint-hue']" + sec + "[data-admin-card]:hover { background-color: " + mx(h, 13) + "; }",
          lt + "[data-tf-adminov^='tint-']" + sec + "[data-admin-card-icon] { background-color: " + mx(h, 14) + "; color: " + inkL + "; }",
          dk + "[data-tf-adminov^='tint-']" + sec + "[data-admin-card-icon] { background-color: " + mx(h, 16) + "; color: " + inkD + "; }",
        ].join('\n'); }); })(),
    /* Admin overview = filled sections (Zeni, 16 Dec 2026, from the current product): each section is a soft grey block with
       no outline, the module cards inside are white (Light) / one step lighter (Dark), icons stay neutral.
       fill and fill-strong are the same in Light; in Dark fill-strong lifts both one step. */
    ...(() => { const P = (x) => (/^(#|color|var)/.test(x) ? x : R(x));
      const rows = [
        ["fill", LT, 'slate-50', '#ffffff', 'slate-200', 'slate-100', 'none', 'slate-600', 'slate-100'],
        ["fill-strong", LT, 'slate-50', '#ffffff', 'slate-200', 'slate-100', 'none', 'slate-600', 'slate-100'],
        ["fill", CH, mix('zinc-800', 50, 'zinc-900'), 'zinc-800', 'zinc-700', 'zinc-800', 'zinc-700/70', 'zinc-400'],
        ["fill-strong", CH, 'zinc-800', mix('zinc-700', 70, 'zinc-800'), 'zinc-600', 'zinc-700/70', 'zinc-600', 'zinc-400'],
        ["fill", BK, 'zinc-925', 'zinc-900', 'zinc-700', 'zinc-900', 'none', 'zinc-400', 'zinc-800'],
        ["fill-strong", BK, mix('zinc-800', 60, 'zinc-900'), 'zinc-800', 'zinc-600', 'zinc-700', 'zinc-700', 'zinc-400'],
      ];
      return rows.map(([v, S, sec, card, hov, icoBg, icoLine, ico, icoCard]) => { const k = S + "[data-tf-adminov='" + v + "'] ";
        return k + "[data-admin-section] { background-color: " + P(sec) + "; border-color: transparent; } " +
          (icoCard ? k + "[data-admin-section] > button:hover { background-color: " + R(S === LT ? 'slate-100' : 'zinc-900') + "; } " + k + "[data-admin-section] > button:hover [data-admin-card-icon] { background-color: " + R(S === LT ? 'slate-200' : 'zinc-800') + "; } " : k + "[data-admin-section] > button:hover { background-color: transparent; } ") +
          /* section header hover: row 1 step off the section, its icon 1 step deeper (Zeni, 27 Dec 2026) */
          k + "[data-admin-section-body] { border-color: transparent; padding-top: 4px; } " +
          k + "[data-admin-card] { background-color: " + P(card) + "; border-color: transparent; box-shadow: none; } " +
          (icoCard ? k + "[data-admin-card]:hover { border-color: transparent; box-shadow: " + (S === LT ? "0 1px 2px rgb(15 23 42 / 0.06), 0 4px 12px rgb(15 23 42 / 0.08)" : "0 1px 2px rgb(0 0 0 / 0.45), 0 4px 12px rgb(0 0 0 / 0.35)") + "; } " : k + "[data-admin-card]:hover { border-color: " + P(hov) + "; } ") +
          /* card hover = no outline, a slight shadow per theme (Zeni, 27 Dec 2026) */
          k + "[data-admin-card-icon] { background-color: " + P(icoBg) + "; box-shadow: " + (icoLine === 'none' ? 'none' : 'inset 0 0 0 1px ' + P(icoLine)) + "; color: " + P(ico) + "; }" +
          /* 3 layers (Zeni, 27 Dec 2026): section icon 1 step off the section, card icon 1 step off the card, no ring. */
          (icoCard ? " " + k + "[data-admin-card] [data-admin-card-icon] { background-color: " + P(icoCard) + "; } " + k + "[data-admin-card]:hover [data-admin-card-icon] { " + (S === LT ? "background-color: " + R('slate-300') + ";" : "background-color: " + R('zinc-700') + "; color: " + R('zinc-200') + ";") + " }" : ""); });
          /* card hover: icon tile takes the primary, the icon its on-primary colour (Zeni, 27 Dec 2026) */
    })(),
    /* Batch 4, the "on" colour of checkbox, radio, switch and the picked day (in review, 16 Dec 2026).
       mixed = today (main colour; Enable switches in grids green) · mono = main colour everywhere · blue = blue everywhere. */
    SEL + "[data-tf-ctrl='mono'] { --switch-on: var(--primary-button-bg); }",
    LT + "[data-tf-ctrl='blue'] { --control-on: " + R('blue-600') + "; --switch-on: " + R('blue-600') + "; --control-on-ink: #ffffff; }",
    D + "[data-tf-ctrl='blue'] { --control-on: " + R('blue-500') + "; --switch-on: " + R('blue-500') + "; --control-on-ink: #ffffff; }",
    D + "[data-tf-ctrl='blue'] input[type='checkbox']:checked { background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23ffffff' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 8.4l2.6 2.6L12 5.4'/%3E%3C/svg%3E\"); }",
    /* AI Suggestions cards in Dark one step darker; data-coloured avatars there follow the accent rule (Zeni, 16 Dec 2026). */
    CH + ' [data-sugg-card] { background-color: ' + mix('zinc-800', 60, 'zinc-900') + '; } ' + CH + ' [data-sugg-card]:hover { background-color: ' + R('zinc-800') + '; }',
    BK + ' [data-sugg-card] { background-color: ' + mix('zinc-800', 55, 'zinc-900') + '; } ' + BK + ' [data-sugg-card]:hover { background-color: ' + R('zinc-800') + '; }',
    ...['t12', 't20'].flatMap(t => ['red','orange','amber','yellow','lime','emerald','teal','cyan','sky','blue','indigo','violet','purple','fuchsia','pink','rose'].map(h => D + "[data-tf-accent='" + t + "'] [data-av-hue='" + h + "'] { background-color: color-mix(in srgb, var(--tw-" + h + "-500) " + (TILE[t] * 100) + "%, transparent) !important; color: var(--tw-" + h + "-" + (SHADE[t][h] || 400) + ") !important; }")),
    /* Batch 5, layers (in review, 16 Dec 2026). Dark only; Light stays as it is.
       tip: now = zinc-700 · deep = zinc-800 with a zinc-700 line · invert = light tooltip with dark words.
       layer (dialogs + side panels opened over a dimmed page): now = page colour · line = page colour + a zinc-700 edge · lift = one step up (zinc-800).
       toast: now = white (as it renders today) · popup = the popup colour with a line · tint = a soft status tint. */
    ...(() => { const PANEL = ".fixed:has(> [class*='bg-black/']) > :not([class*='bg-black/']):not([data-drawer]), .fixed[class*='bg-black/'] > :not([data-drawer])";
      const sc = (k, v) => D + "[data-tf-" + k + "='" + v + "'] ";
      const panel = (v, body) => PANEL.split(', ').map(x => sc('layer', v) + x).join(', ') + ' { ' + body + ' }';
      const T = "[data-sonner-toast]";
      return [
        sc('tip', 'deep').trim() + ' { --tooltip-background-color: ' + R('zinc-800') + '; --tooltip-text-color: ' + R('zinc-200') + '; } ' + sc('tip', 'deep') + "[data-slot='tooltip-content'] { box-shadow: 0 0 0 1px " + R('zinc-700') + ", 0 4px 12px rgb(0 0 0 / 0.4); }",
        sc('tip', 'invert').trim() + ' { --tooltip-background-color: ' + R('zinc-200') + '; --tooltip-text-color: ' + R('zinc-900') + '; }',
        panel('soft', 'box-shadow: 0 12px 40px rgb(0 0 0 / 0.45), 0 2px 8px rgb(0 0 0 / 0.3);'),
        sc('layer', 'soft') + ":is(.fixed, .absolute).inset-0[class*='bg-black/'] { background-color: rgb(9 9 11 / 0.55) !important; }",
        panel('deep', 'box-shadow: 0 0 0 1px rgb(255 255 255 / 0.06), 0 0 24px rgb(255 255 255 / 0.04);'),
        sc('layer', 'deep') + ":is(.fixed, .absolute).inset-0[class*='bg-black/'] { background-color: rgb(24 24 27 / 0.8) !important; /* zinc-900 at 80% (Zeni, 18 Dec 2026): pure black blended into the dialog */ }",
        panel('deeplift', '--page-background-color: ' + R('zinc-900') + '; box-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 24px 64px rgb(0 0 0 / 0.6);'),
        sc('layer', 'deeplift') + "[data-tf-base='charcoal'] " + PANEL.split(', ')[0] + ', ' + sc('layer', 'deeplift') + "[data-tf-base='charcoal'] " + PANEL.split(', ')[1] + ' { --page-background-color: ' + R('zinc-800') + '; --dropdown-background: ' + R('zinc-700') + '; }',
        sc('layer', 'deeplift') + ":is(.fixed, .absolute).inset-0[class*='bg-black/'] { background-color: rgb(0 0 0 / 0.72) !important; }",
        panel('blur', 'box-shadow: 0 16px 48px rgb(0 0 0 / 0.5), 0 2px 8px rgb(0 0 0 / 0.3);'),
        sc('layer', 'blur') + ":is(.fixed, .absolute).inset-0[class*='bg-black/'] { background-color: rgb(9 9 11 / 0.45) !important; backdrop-filter: blur(3px); -webkit-backdrop-filter: blur(3px); }",
        panel('lift', '--page-background-color: ' + R('zinc-800') + '; --dropdown-background: ' + R('zinc-700') + '; box-shadow: 0 16px 48px rgb(0 0 0 / 0.5), 0 2px 8px rgb(0 0 0 / 0.3);'),
        sc('layer', 'lift') + ":is(.fixed, .absolute).inset-0[class*='bg-black/'] { background-color: rgb(9 9 11 / 0.6) !important; }",
        sc('toast', 'popup') + T + ' { background-color: ' + R('zinc-800') + ' !important; border-color: ' + R('zinc-700') + ' !important; color: ' + R('zinc-200') + ' !important; }',
        sc('toast', 'popup') + T + "[data-type='success'] :is([data-title], [data-icon], [data-icon] svg) { color: " + R('emerald-400') + ' !important; } ' + sc('toast', 'popup') + T + "[data-type='error'] :is([data-title], [data-icon], [data-icon] svg) { color: " + R('red-400') + ' !important; }',
        sc('toast', 'tint') + T + ' { background-color: ' + R('zinc-800') + ' !important; border-color: ' + R('zinc-700') + ' !important; color: ' + R('zinc-200') + ' !important; }',
        sc('toast', 'tint') + T + "[data-type='success'] { background-color: color-mix(in srgb, var(--tw-emerald-500) 14%, " + R('zinc-900') + ') !important; border-color: color-mix(in srgb, var(--tw-emerald-500) 35%, transparent) !important; } ' + sc('toast', 'tint') + T + "[data-type='success'] :is([data-title], [data-icon], [data-icon] svg) { color: " + R('emerald-400') + ' !important; }',
        sc('toast', 'tint') + T + "[data-type='error'] { background-color: color-mix(in srgb, var(--tw-red-500) 14%, " + R('zinc-900') + ') !important; border-color: color-mix(in srgb, var(--tw-red-500) 35%, transparent) !important; } ' + sc('toast', 'tint') + T + "[data-type='error'] :is([data-title], [data-icon], [data-icon] svg) { color: " + R('red-400') + ' !important; }',
      ]; })(),
    /* Field states (Zeni, 16 Dec 2026): focus is NEUTRAL (A) — a lighter grey line and a soft grey ring, never blue.
       The tokens below are the whole state set; the Field states page (#/field-states) shows every one. */
    LT + ' { --focus-color: ' + R('slate-400') + '; --field-ring: ' + R('slate-400/15') + '; --field-border-hover: ' + R('slate-300') + '; --field-disabled-bg: ' + R('slate-50') + '; --field-disabled-border: ' + R('slate-200') + '; --field-disabled-text: ' + R('slate-400') + '; --field-error: ' + R('red-500') + '; --field-error-text: ' + R('red-600') + '; --field-error-ring: ' + R('red-500/20') + '; --field-warning: ' + R('amber-500') + '; --field-warning-text: ' + R('amber-700') + '; --field-success: ' + R('emerald-500') + '; --field-success-text: ' + R('emerald-700') + '; --field-help-text: ' + R('slate-500') + '; --field-label: ' + R('slate-700') + '; --field-required: ' + R('red-500') + '; }',
    D + ' { --focus-color: ' + R('zinc-400') + '; --field-ring: ' + R('zinc-400/20') + '; --field-border-hover: ' + R('zinc-600') + '; --field-disabled-bg: ' + R('zinc-900') + '; --field-disabled-border: ' + R('zinc-800') + '; --field-disabled-text: ' + R('zinc-600') + '; --field-error: ' + R('red-700') + '; --field-error-text: ' + R('red-500') + '; --field-error-ring: ' + R('red-700/30') + '; --field-warning: ' + R('amber-700') + '; --field-warning-text: ' + R('amber-600') + '; --field-success: ' + R('emerald-700') + '; --field-success-text: ' + R('emerald-600') + '; --field-help-text: ' + R('zinc-400') + '; --field-label: ' + R('zinc-300') + '; --field-required: ' + R('red-400') + '; }',
    /* A field that draws its own focus line gets the soft ring too, and its hover line is the hover token (it used to jump to the main colour). */
    SEL + " :is(input, textarea, select, button, [role='combobox'])[class*='focus:border-']:focus { box-shadow: 0 0 0 3px var(--field-ring); outline: none; }",
    SEL + " [class*='focus-within:border-']:focus-within { box-shadow: 0 0 0 3px var(--field-ring); }",
    SEL + " :is(input, textarea, select, button, [role='combobox'])[class*='focus:border-']:hover:not(:focus):not(:disabled) { border-color: var(--field-border-hover); }",
    /* Popups on Near-black: zinc-800 (default) or zinc-900 (in review). */
    BK + "[data-tf-nbpop='z900'] { --dropdown-background: " + R('zinc-900') + "; --dropdown-hover-background: " + R('zinc-800') + "; }",
    /* Toast "soft" (Zeni's reference, 16 Dec 2026): a tint of the tone, NO border, the icon carries the tone, words stay ink
       (heading ink-900, line ink-700), a close cross on the right. Light AND Dark. */
    ...(() => { const T = "[data-sonner-toast]"; const tones = { success: 'emerald', error: 'red', warning: 'amber', info: 'blue' };
      const k = (S) => S + "[data-tf-toast='soft'] ";
      const out = [];
      for (const [S, light] of [[LT, true], [D, false]]) {
        const base = light ? R('slate-100') : R('zinc-800');
        out.push(k(S) + T + ' { background: ' + base + ' !important; border: 0 !important; box-shadow: 0 6px 20px rgb(0 0 0 / ' + (light ? 0.08 : 0.4) + ') !important; padding: 14px 44px 14px 16px !important; align-items: flex-start !important; gap: 10px !important; }');
        out.push(k(S) + T + ' [data-title] { color: ' + (light ? R('slate-900') : R('zinc-100')) + ' !important; font-weight: 600; font-size: 13px; } ' + k(S) + T + ' [data-description] { color: ' + (light ? R('slate-700') : R('zinc-300')) + ' !important; font-size: 13px; }');
        out.push(k(S) + T + ' [data-content]:not(:has([data-description])) [data-title] { font-weight: 500 !important; }');
        out.push(k(S) + T + ' [data-icon], ' + k(S) + T + ' [data-icon] svg { color: ' + (light ? R('slate-500') : R('zinc-400')) + ' !important; }');
        out.push(k(S) + T + ' [data-close-button] { display: flex !important; left: auto !important; right: 12px !important; top: 14px !important; transform: none !important; background: transparent !important; border: 0 !important; color: ' + (light ? R('slate-500') : R('zinc-400')) + ' !important; }');
        for (const [type, fam] of Object.entries(tones)) {
          const bg = light ? R(fam + '-50') : 'color-mix(in srgb, var(--tw-' + fam + '-500) 12%, ' + R('zinc-800') + ')';
          out.push(k(S) + T + "[data-type='" + type + "'] { background: " + bg + ' !important; } ' + k(S) + T + "[data-type='" + type + "'] :is([data-title]) { color: " + (light ? R('slate-900') : R('zinc-100')) + ' !important; } ' + k(S) + T + "[data-type='" + type + "'] :is([data-icon], [data-icon] svg) { color: " + R(fam + (light ? '-600' : '-400')) + ' !important; }');
        }
      }
      return out; })(),
    /* Every field-like trigger (RuleSelect, DateField, the date picker's own value box and time box) uses the field line,
       and its OPEN state is the same as a focused input: the focus line + the soft ring (Zeni, 16 Dec 2026). */
    D + ' [data-field] { border-color: var(--form-field-border, var(--field-border-color)) !important; }',
    SEL + ' [data-field]:hover:not(:disabled):not([data-field-open]):not(:focus) { border-color: var(--field-border-hover) !important; }',
    SEL + " :is([data-field][data-field-open], [data-field]:focus) { border-color: var(--focus-color) !important; box-shadow: 0 0 0 3px var(--field-ring) !important; outline: none !important; }",
    /* Date picker in Dark: quieter weekdays, arrows and other-month days; the picked day and OK one step brighter;
       the box and its value field wear the field line; the footer rule is faint. */
    D + ' [data-dp] { border-color: var(--form-field-border) !important; }',
    D + ' [data-dp] [data-dp-weekday] { color: ' + R('zinc-500') + ' !important; } ' + D + ' [data-dp] [data-dp-nav] { color: ' + R('zinc-500') + ' !important; } ' + D + ' [data-dp] [data-dp-nav]:hover { color: ' + R('zinc-300') + ' !important; }',
    D + ' [data-dp] [data-dp-title] { color: ' + R('zinc-200') + ' !important; } ' + D + " [data-dp] [data-dp-day='day'] { color: " + R('zinc-300') + ' !important; } ' + D + " [data-dp] [data-dp-day='other'] { color: " + R('zinc-600') + ' !important; }',
    D + " [data-dp] [data-dp-day='today'] { color: " + R('zinc-200') + ' !important; border-color: ' + R('zinc-600') + ' !important; }',
    D + " [data-dp] :is([data-dp-day='selected'], [data-dp-ok]) { background-color: " + R('zinc-200') + ' !important; color: ' + R('zinc-900') + ' !important; } ' + D + ' [data-dp] [data-dp-ok]:hover { background-color: ' + R('zinc-100') + ' !important; }',
    D + ' [data-dp] [data-dp-divider] { border-color: ' + R('zinc-700/40') + ' !important; }',
    /* A value typed or picked in a field reads brighter than labels and placeholders (Zeni, 16 Dec 2026). */
    D + ' { --field-value: ' + R('zinc-200') + '; } ' + D + ' :is(input:not([type=checkbox]):not([type=radio]), textarea, select) { color: var(--field-value) !important; } ' + D + ' [data-field-value] { color: var(--field-value) !important; }',
    /* Hover on ANY field is the outline only — never a fill (Zeni, 16 Dec 2026): the field-style buttons that painted a grey fill keep their own background. */
    SEL + " :is(button, [role='combobox'], select, input, textarea)[class*='focus:border-'][class*='hover:bg-']:hover:not(:disabled) { background-color: var(--page-background-color) !important; border-color: var(--field-border-hover) !important; }",
    /* The highlighted row in a popup list is quieter in Dark: a soft lift instead of a grey block. */
    D + ' { --dropdown-hover-background: ' + R('zinc-700/40') + '; }', /* RESTORED 25 Dec 2026: hover colours are not to be changed without Zeni asking. */
    /* Batch 6 (in review, 16 Dec 2026), Dark only.
       Left panel (tweak rail): lighter = zinc-800 (today) · step = half a step above the page, the SAME tone the approved admin menu uses · subtle = the page colour (lighter/subtle already exist below).
       Top bar (tweak topbar): page = the page colour (today) · rail = the left panel's colour, so the two frame the content as one L · step = half a step above the page. */
    CH + "[data-tf-rail='step'] { --nav-panel-bg: " + mix('zinc-800', 50, 'zinc-900') + "; --nav-pill-selected: " + R('zinc-700') + "; --nav-pill-hover: " + R('zinc-800') + "; }",
    BK + "[data-tf-rail='step'] { --nav-panel-bg: " + R('zinc-900') + "; --nav-pill-selected: " + R('zinc-700') + "; --nav-pill-hover: " + R('zinc-800') + "; }",
    D + "[data-tf-topbar='rail'] header[data-topbar] { background-color: var(--nav-panel-bg) !important; }",
    CH + "[data-tf-topbar='step'] header[data-topbar] { background-color: " + mix('zinc-800', 50, 'zinc-900') + " !important; }",
    BK + "[data-tf-topbar='step'] header[data-topbar] { background-color: " + R('zinc-900') + " !important; }",
    /* Batch 7 (in review, 16 Dec 2026), Dark only.
       Properties panel (tweak props): now = cards outlined on the page colour · filled = cards softly filled with NO line, like the approved KPI cards · framed = the panel half a step up (the left panel's tone), cards in the page colour with no line.
       AI card (tweak aicard): now = outline + a 3% gradient · glow = no outline, the AI gradient at 8% · line = a soft violet line + a 5% gradient. */
    ...(() => { const P = ":is([data-onboarding='ticket-properties'], [data-props-panel]) ";
      const CARD = P + ":is(.rounded-lg, .rounded-\\[10px\\], .rounded-xl).border:not(button):not(.absolute):not(.fixed):not([data-popup]):not([class*='detail-accent-border'])";
      const k = (v) => D + "[data-tf-props='" + v + "'] ";
      const inner = '--detail-pill-bg: ' + R('zinc-700') + '; --detail-segment-active-bg: ' + R('zinc-700') + ';'; /* zinc-700 solid (Zeni, 24 Dec 2026; was zinc-700 at 70%) */
      return [
        k('filled').replace(D, CH) + CARD + ' { --page-background-color: ' + mix('zinc-800', 60, 'zinc-900') + '; background-color: var(--page-background-color) !important; border-color: transparent !important; ' + inner + ' }',
        k('filled').replace(D, BK) + CARD + ' { --page-background-color: ' + R('zinc-900') + '; background-color: var(--page-background-color) !important; border-color: transparent !important; ' + inner + ' }',
        k('framed').replace(D, CH) + P + "> div:not([data-onboarding='right-sidebar']) { --page-background-color: " + mix('zinc-800', 50, 'zinc-900') + '; background-color: var(--page-background-color) !important; } ' + k('framed').replace(D, CH) + CARD + ' { --page-background-color: ' + R('zinc-900') + '; background-color: ' + R('zinc-900') + ' !important; border-color: transparent !important; }',
        k('framed').replace(D, BK) + P + "> div:not([data-onboarding='right-sidebar']) { --page-background-color: " + R('zinc-900') + '; background-color: var(--page-background-color) !important; } ' + k('framed').replace(D, BK) + CARD + ' { --page-background-color: ' + R('zinc-950') + '; background-color: ' + R('zinc-950') + ' !important; border-color: transparent !important; }',
        D + "[data-tf-aicard='glow'] [data-ai-card] { border-color: transparent !important; } " + D + "[data-tf-aicard='glow'] [data-ai-glow] { opacity: 0.08 !important; }",
        D + "[data-tf-aicard='line'] [data-ai-card] { border-color: color-mix(in srgb, var(--tw-violet-500) 30%, transparent) !important; } " + D + "[data-tf-aicard='line'] [data-ai-glow] { opacity: 0.05 !important; }",
      ]; })(),
    /* AI touches (16 Dec 2026, Zeni), Dark only.
       1. Every gradient AI outline (Reply with AI, Ask AI box, Investigate with AI…: inline 'padding-box … border-box' gradients) is calmer: the same three colours at 40%.
       2. Inside the AI Summary card the secondary text (New conversations…, the icons, KEY POINTS, Generated by) is one step quieter: zinc-500.
       3. Listing AI banner (Clustered by AI), tweak aibanner, in review: now · glow (as the approved details card) · filled (the KPI-card fill + a soft violet edge) · line (soft violet outline). */
    D + " [style*='border-box'][style*='249, 17, 227'] { background: linear-gradient(var(--page-background-color), var(--page-background-color)) padding-box, linear-gradient(90deg, rgb(76 177 254 / 0.4) 0%, rgb(115 30 251 / 0.4) 41.49%, rgb(249 17 227 / 0.4) 100%) border-box !important; }",
    D + ' [data-ai-card] { --detail-text-muted: ' + R('zinc-500') + '; --detail-text-faint: ' + R('zinc-500') + '; }',
    D + "[data-tf-aibanner='glow'] [data-ai-banner] { border-color: transparent !important; background: linear-gradient(90deg, rgb(76 177 254 / 0.08) 0%, rgb(115 30 251 / 0.08) 41.49%, rgb(249 17 227 / 0.08) 100%), var(--page-background-color) !important; }",
    CH + "[data-tf-aibanner='filled'] [data-ai-banner] { border-color: transparent !important; box-shadow: inset 3px 0 0 color-mix(in srgb, var(--tw-violet-500) 55%, transparent); background: linear-gradient(90deg, rgb(115 30 251 / 0.06), transparent 60%), " + mix('zinc-800', 60, 'zinc-900') + ' !important; }',
    BK + "[data-tf-aibanner='filled'] [data-ai-banner] { border-color: transparent !important; box-shadow: inset 3px 0 0 color-mix(in srgb, var(--tw-violet-500) 55%, transparent); background: linear-gradient(90deg, rgb(115 30 251 / 0.06), transparent 60%), " + R('zinc-900') + ' !important; }',
    D + "[data-tf-aibanner='line'] [data-ai-banner] { border-color: color-mix(in srgb, var(--tw-violet-500) 30%, transparent) !important; background: linear-gradient(90deg, rgb(76 177 254 / 0.05) 0%, rgb(115 30 251 / 0.05) 41.49%, rgb(249 17 227 / 0.05) 100%), var(--page-background-color) !important; }",
    /* Batch 8 (in review, 16 Dec 2026), Dark only.
       Chart colours (tweak chartpal): dashboard charts read --chart-1..10 on .dash-root; same hue in every slot so meaning holds
       (1 blue = open, 2 green = resolved, 3 amber = in progress, 4 red = breached / P1).
       now · even = every colour at the 500 shade · soft = 400 shades softened 15% into the card (recommended) · muted = 500 shades at 70% into the card.
       Dashboard section bars (tweak ghead): now = full colour band · tint = the band's colour at 16% with a pastel title (recommended) · line = card colour with a 3px colour line on top. */
    ...(() => { globalThis.CALM = {}; return []; })(),
    ...(() => { const F = ["blue","emerald","amber","red","violet","cyan","pink","slate","lime","orange"]; const card = 'var(--surface)';
      const set = (v, fn) => D + "[data-tf-chartpal='" + v + "'] .dash-root { " + F.map((x, i) => '--chart-' + (i + 1) + ': ' + fn(x) + ';').join(' ') + ' --chart-other: ' + PAL['zinc-600'].hex + '; }';
      return [
        set('even', x => PAL[x + '-' + (x === 'orange' ? 600 : 500)].hex),
        /* 16 Dec 2026 (Zeni): no opacity / mixing in the product. 'calm' = for each colour, the palette shade of the SAME family
           closest to the earlier calm look (400 at 62% into zinc-950). 'calmer' = one step darker still. */
        set('calm', x => { const t = PAL[x + '-400'].rgb.map((v, i) => v * 0.62 + PAL['zinc-950'].rgb[i] * 0.38); let best = null, bd = 1e9; for (const st of [300, 400, 500, 600, 700, 800]) { const k = x + '-' + st; if (!PAL[k]) continue; const d = PAL[k].rgb.reduce((s2, v, i) => s2 + (v - t[i]) ** 2, 0); if (d < bd) { bd = d; best = k; } } CALM[x] = best; return PAL[best].hex; }),
        set('calmer', x => { const st = +CALM[x].split('-')[1] + 100; return PAL[x + '-' + Math.min(st, 900)].hex; }),
        set('calm-old', x => { const a = PAL[x + '-400'].rgb, b = PAL['zinc-950'].rgb; return '#' + a.map((v, i) => Math.round(v * 0.62 + b[i] * 0.38).toString(16).padStart(2, '0')).join(''); }),
        set('calmer-old', x => { const a = PAL[x + '-300'].rgb, b = PAL['zinc-950'].rgb; return '#' + a.map((v, i) => Math.round(v * 0.5 + b[i] * 0.5).toString(16).padStart(2, '0')).join(''); }),
        set('soft', x => { const a = PAL[x + '-400'].rgb, b = PAL['zinc-950'].rgb; return '#' + a.map((v, i) => Math.round(v * 0.85 + b[i] * 0.15).toString(16).padStart(2, '0')).join(''); }),
        set('muted', x => { const a = PAL[x + '-500'].rgb, b = PAL['zinc-950'].rgb; return '#' + a.map((v, i) => Math.round(v * 0.7 + b[i] * 0.3).toString(16).padStart(2, '0')).join(''); }),
        D + "[data-tf-ghead='tint'] .dash-root .group { --tf-gh: color-mix(in srgb, var(--gh-bg) 16%, var(--surface)); } " + D + "[data-tf-ghead='tint'] .dash-root .group > .grp-head { background: var(--tf-gh) !important; color: color-mix(in srgb, var(--gh-bg) 45%, " + R('zinc-100') + ") !important; } " + D + "[data-tf-ghead='tint'] .dash-root .group > .grp-head.stuck { background: transparent !important; } " + D + "[data-tf-ghead='tint'] .dash-root .group > .grp-head.stuck::after { background: var(--tf-gh) !important; }",
        /* Dashboard section bars in LIGHT, in review (17 Dec 2026, Zeni): the section's own colour mixed into white (a solid colour),
       title = the section colour pulled toward slate-900 so it reads. tline adds a 3px line in the full colour on top. */
    ...[['t6', 6], ['t10', 10], ['t16', 16], ['tline', 10]].map(([k, p]) => { const Q = LT + "[data-tf-lghead='" + k + "'] .dash-root .group";
      return Q + ' { --tf-gh: color-mix(in srgb, var(--gh-bg) ' + p + '%, #ffffff); } ' + Q + ' > .grp-head { background: var(--tf-gh) !important; color: color-mix(in srgb, var(--gh-bg) 55%, ' + R('slate-900') + ') !important;' + (k === 'tline' ? ' box-shadow: inset 0 3px 0 var(--gh-bg);' : '') + ' } ' + Q + ' > .grp-head.stuck { background: transparent !important; } ' + Q + ' > .grp-head.stuck::after { background: var(--tf-gh) !important; }'; }),
    D + "[data-tf-ghead='line'] .dash-root .group > .grp-head { background: var(--surface) !important; color: var(--ink) !important; box-shadow: inset 0 3px 0 var(--gh-bg); }",
      ]; })(),
    /* Dashboard, 16 Dec 2026 (Zeni), Dark only.
       Section bar solid (now): the coloured bands are light shades in Dark, so their title is dark ink (white text read poorly).
       Widget card (tweak wcard): now = zinc-800 half step · grey = pure neutral grey, no colour cast · cool = a touch of slate.
       Every look: the widget header is one step lighter than the card, and a table inside a widget uses the card colour for its header row.
       New-dashboard + button: icon in the main button's text colour (it was white on a light pill). */
    D + "[data-tf-ghead='now'] .dash-root .group:is([style*='--gh-ink: #fff'], [style*='--gh-ink: #1a1405']) > .grp-head { color: " + R('zinc-950') + " !important; }",
    ...(() => { const W = (v, base, card) => (base === 'CH' ? CH : BK) + "[data-tf-wcard='" + v + "'] .dash-root { --tf-wcard: " + card + '; }';
      const hexMix = (a, p, b) => { const A = PAL[a].rgb, B = PAL[b].rgb; return '#' + A.map((x, i) => Math.round(x * p + B[i] * (1 - p)).toString(16).padStart(2, '0')).join(''); };
      return [
        W('now', 'CH', hexMix('zinc-800', 0.5, 'zinc-900')), W('now', 'BK', PAL['zinc-900'].hex), W('page', 'CH', PAL['zinc-900'].hex), W('page', 'BK', PAL['zinc-950'].hex),
        W('grey', 'CH', hexMix('neutral-800', 0.5, 'neutral-900')), W('grey', 'BK', PAL['neutral-900'].hex),
        W('cool', 'CH', hexMix('slate-800', 0.4, 'zinc-900')), W('cool', 'BK', hexMix('slate-900', 0.6, 'zinc-950')),
        D + ' .dash-root .dc-WidgetCard.tile.card:not(.note) { background: var(--tf-wcard) !important; }',
        D + ' .dash-root .dc-WidgetCard.tile.card:not(.note) .thead { background: ' + R('zinc-900') + ' !important; }',
        D + ' .dash-root .dc-WidgetCard .dc-DataTable th { background: var(--tf-wcard) !important; }',
        D + ' .dash-root .dc-ListingFlyout .new-ic { color: var(--dash-primary-button-text, ' + R('zinc-900') + ') !important; background: var(--dash-primary-button-bg) !important; }',
      ]; })(),
    /* Manage dashboards page = our listings (16 Dec 2026, Zeni): product tab track (it was navy in Dark), grid header, row lines, hover / selected rows, search field, bulk bar. */
    ...(() => { const M = SEL + ' .dash-root .dc-ManageDashboards '; return [
      D + ' .dash-root .pill-track { background: var(--detail-segment-active-bg) !important; } ' + D + ' .dash-root .pill-track > button { color: var(--detail-text-secondary) !important; } ' + D + " .dash-root .pill-track > button[aria-pressed='true'] { background: var(--page-background-color) !important; color: var(--detail-text) !important; }",
      M + '.mtbl thead th { color: var(--detail-text-secondary) !important; background: var(--page-background-color) !important; border-bottom-color: var(--detail-border-soft) !important; }',
      M + '.mtbl tbody td { border-bottom-color: var(--detail-border-soft) !important; }',
      M + '.mtbl tbody tr:hover { background: var(--grid-row-hover) !important; } ' + M + '.mtbl tbody tr.sel { background: var(--grid-row-selected) !important; }',
      M + '.srch.wide { background: var(--page-background-color) !important; border-color: var(--form-field-border, var(--field-border-color)) !important; } ' + M + '.srch.wide:hover { border-color: var(--field-border-hover) !important; } ' + M + '.srch.wide:focus-within { border-color: var(--focus-color) !important; box-shadow: 0 0 0 3px var(--field-ring) !important; }',
      D + " .dash-root .dc-ManageDashboards .srch.wide:focus-within { border-color: " + R('zinc-400') + " !important; box-shadow: none !important; }",
      D + " .dash-root .tfb-box:is(.act, :focus-within) { border-color: " + R('zinc-600') + " !important; box-shadow: none !important; }",
      M + '.bulkbar { background: var(--detail-surface) !important; border-color: var(--detail-border) !important; } ' + M + '.bb-n { color: var(--detail-text) !important; }',
      M + '.nm-t:hover { color: inherit !important; } ' + M + '.tp { background: var(--detail-pill-bg) !important; }',
    ]; })(),
    /* Recharts axis labels (Patch / Endpoint / VM overview charts) had fixed greys; they take the grid header text colour. */
    SEL + ' .recharts-cartesian-axis-tick-value { fill: var(--detail-text-secondary) !important; }',
    /* 16 Dec 2026 (Zeni): on Soft charcoal the VALUES in a grid are one step brighter (zinc-300 solid, was zinc-300 at 80%); near-black and Light unchanged.
       Compliance score bars in Dark: the 500 shades softened 25% into the page (they were the bright accents). */
    CH + ' table:has(> thead[data-grid-head]) > tbody, ' + CH + ' .dash-root .dc-ManageDashboards .mtbl tbody { --detail-text: ' + R('zinc-300') + '; --page-text-color: ' + R('zinc-300') + '; --ink: ' + R('zinc-300') + '; }',
    ...(() => { const hm = (a, p, b) => '#' + PAL[a].rgb.map((v, i) => Math.round(v * p + PAL[b].rgb[i] * (1 - p)).toString(16).padStart(2, '0')).join('');
      return [CH + ' { --score-good: ' + hm('emerald-500', .75, 'zinc-900') + '; --score-mid: ' + hm('amber-500', .75, 'zinc-900') + '; --score-low: ' + hm('red-500', .75, 'zinc-900') + '; }',
              BK + ' { --score-good: ' + hm('emerald-500', .75, 'zinc-950') + '; --score-mid: ' + hm('amber-500', .75, 'zinc-950') + '; --score-low: ' + hm('red-500', .75, 'zinc-950') + '; }']; })(),
    /* The other AI summary cards (Knowledge, asset Overviews: KnowledgeAiSummary / AssetAiSummary) take the approved Glow look in Dark: no outline, the AI gradient at 8% over the page. */
    CH + ', ' + BK + ' { --ai-summary-border: transparent; --ai-summary-bg: linear-gradient(90deg, color-mix(in srgb, var(--pal-blue-30) 8%, transparent) 0%, color-mix(in srgb, var(--pal-purple-70) 8%, transparent) 24.52%, color-mix(in srgb, var(--pal-purple-70) 8%, transparent) 100%), var(--page-background-color); }',
    /* Support Portal editor, Widgets panel (16 Dec 2026, Zeni): an ALREADY-ADDED widget row in Dark is quiet — no fill, a soft line, dim icon + name, and the tick as a soft green pill (accent rule) instead of a bright green circle. */
    D + ' [data-el-added] { background-color: transparent !important; border-color: var(--detail-border-soft) !important; } ' + D + ' [data-el-added] > [data-grab] { opacity: .6; } ' + D + ' [data-added-tick] { background-color: var(--tf-tile-green) !important; color: var(--tf-ink-green) !important; }',
    /* 16 Dec 2026 (Zeni), evening.
       1. AI card action buttons (Find similar requests, Suggest KB: inline 12% AI gradient over --Core-White) sit on the AI
          card's own gradient, so in Dark they take a neutral see-through fill that reads on any tint.
       2. Conversation date / activities dividers (inline rgba(223,229,237,.4) fades) are calmer in Dark: zinc-700.
       3. Avatars in Dark are OPAQUE tiles (the accent mixed into the page) so a stacked group no longer shows letters through each other.
       4. Right-rail unread dot = the listing pill's blue (Dark: --tf-ink-blue; Light: blue-500), not the 12% avatar tile.
       5. Listing row tints (requester orange / technician blue rows) = the 500 shade at 8%, Light and Dark. */
    /* AI Summary filled buttons: a calm pastel AI gradient (16 Dec 2026, Zeni). */
    D + " [data-ai-card] button[style*='0.12) 0%'][style*='249, 17, 227'] { background: " + 'linear-gradient(90deg, ' + mix('blue-400', 16, 'zinc-900') + ', ' + mix('violet-400', 16, 'zinc-900') + ', ' + mix('fuchsia-400', 14, 'zinc-900') + ')' + " !important; box-shadow: none; color: " + R('zinc-200') + " !important; } " + D + " [data-ai-card] button[style*='0.12) 0%'][style*='249, 17, 227']:hover { background: " + 'linear-gradient(90deg, ' + mix('blue-400', 24, 'zinc-900') + ', ' + mix('violet-400', 24, 'zinc-900') + ', ' + mix('fuchsia-400', 22, 'zinc-900') + ')' + " !important; }",
    LT + " [data-ai-card] button[style*='0.12) 0%'][style*='249, 17, 227'] { background: " + 'linear-gradient(90deg, ' + mix('blue-400', 10, 'white') + ', ' + mix('violet-400', 10, 'white') + ', ' + mix('fuchsia-400', 8, 'white') + ')' + " !important; color: " + R('slate-800') + " !important; } " + LT + " [data-ai-card] button[style*='0.12) 0%'][style*='249, 17, 227']:hover { background: " + 'linear-gradient(90deg, ' + mix('blue-400', 16, 'white') + ', ' + mix('violet-400', 16, 'white') + ', ' + mix('fuchsia-400', 14, 'white') + ')' + " !important; }",
    D + " [style*='rgba(223, 229, 237, 0) 0%'] { background: linear-gradient(90deg, transparent 0%, " + R('zinc-700') + " 100%) !important; } " + D + " [style*='rgba(223, 229, 237, 0.4) 0%'] { background: linear-gradient(90deg, " + R('zinc-700') + " 0%, transparent 100%) !important; }",
    ...(() => { const hm = (a, p, b) => '#' + PAL[a].rgb.map((v, i) => Math.round(v * p + PAL[b].rgb[i] * (1 - p)).toString(16).padStart(2, '0')).join('');
      const out = []; for (const t of ['t12', 't20']) for (const [Q, page] of [[CH, 'zinc-900'], [BK, 'zinc-950']]) {
        out.push(Q + "[data-tf-accent='" + t + "']:is([data-tf-avatar='soft'], [data-tf-avatar='soft-shape']) { --avatar-technician-bg: " + hm('orange-500', TILE[t], page) + '; --avatar-requester-bg: ' + hm('blue-500', TILE[t], page) + '; }'); }
      return out; })(),
    SEL + " [data-onboarding='right-sidebar'] span.absolute.size-2.rounded-full { background-color: " + R('blue-500') + " !important; } " + D + " [data-onboarding='right-sidebar'] span.absolute.size-2.rounded-full { background-color: var(--tf-ink-blue, " + R('blue-400') + ") !important; }",
    SEL + " tr[style*='--avatar-requester-bg'] { --row-tint: color-mix(in srgb, " + R('blue-500') + " 5%, transparent) !important; } " + SEL + " tr[style*='--avatar-technician-bg'] { --row-tint: color-mix(in srgb, " + R('orange-500') + " 5%, transparent) !important; }",
    /* AI card looks (tweak aicard, Dark, in review): glow = approved (8%) · soft = 5% + a gentle violet light from the top-left · halo = 4% + a faint violet edge and outer glow · mist = 3%, the calmest. */
    ...(() => { const K = (v) => D + "[data-tf-aicard='" + v + "'] ";
      const kn = (Q, v, bg) => Q + "[data-tf-aicard='" + v + "'] { --ai-summary-bg: " + bg + '; }';
      const lin = (a) => 'linear-gradient(90deg, color-mix(in srgb, var(--pal-blue-30) ' + a + '%, transparent) 0%, color-mix(in srgb, var(--pal-purple-70) ' + a + '%, transparent) 24.52%, color-mix(in srgb, var(--pal-purple-70) ' + a + '%, transparent) 100%)';
      const glowR = 'radial-gradient(120% 90% at 0% 0%, rgb(139 92 246 / 0.10), transparent 60%)';
      const r = [];
      r.push(K('soft') + '[data-ai-card] { border-color: transparent !important; background-image: ' + glowR + '; } ' + K('soft') + '[data-ai-glow] { opacity: 0.05 !important; }');
      r.push(K('halo') + '[data-ai-card] { border-color: transparent !important; box-shadow: 0 0 0 1px rgb(139 92 246 / 0.16), 0 0 28px -8px rgb(139 92 246 / 0.30); } ' + K('halo') + '[data-ai-glow] { opacity: 0.04 !important; }');
      r.push(K('mist') + '[data-ai-card] { border-color: transparent !important; } ' + K('mist') + '[data-ai-glow] { opacity: 0.03 !important; }');
      for (const Q of [CH, BK]) { r.push(kn(Q, 'soft', glowR + ', ' + lin(5) + ', var(--page-background-color)')); r.push(kn(Q, 'halo', lin(4) + ', var(--page-background-color)')); r.push(kn(Q, 'mist', lin(3) + ', var(--page-background-color)')); }
      return r; })(),
    /* Stacked avatar groups (Dark): each tile is stronger (the accent at 28%) so the page-coloured border between them reads and the letters stay apart. */
    ...(() => { const hm = (a, p, b) => '#' + PAL[a].rgb.map((v, i) => Math.round(v * p + PAL[b].rgb[i] * (1 - p)).toString(16).padStart(2, '0')).join(''); return [CH, BK].flatMap((Q, j) => { const pg = j ? 'zinc-950' : 'zinc-900'; return ['red','orange','amber','yellow','lime','emerald','teal','cyan','sky','blue','indigo','violet','purple','fuchsia','pink','rose'].map(h => Q + " [class*='-space-x-'] > [data-av-hue='" + h + "'] { background-color: " + hm(h + '-500', .12, pg) + ' !important; color: ' + R(h + '-' + (SHADE.t12[h] || 400)) + ' !important; }'); }); })(),
    /* Heatmap's low end (was a fixed #eef4fb, a bright block in Dark): the card tone, so empty cells sit quietly and only busy cells carry colour. */
    D + ' .dash-root { --chart-heat-low: ' + R('zinc-800') + '; }',
    /* Listing AI banner (Clustered by AI) glow, 16 Dec 2026 (Zeni: use the gradient's own colours as the glow, bright and
       subtle at once). Dark only, in review: aurora = three soft lights (blue left, violet middle, magenta right) over the card ·
       edge = a fine gradient border with a faint fill · beam = a thin gradient light along the top edge with a soft fall-off. */
    ...(() => { const K = (v) => D + "[data-tf-aibanner='" + v + "'] [data-ai-banner]";
      const B = 'rgb(76 177 254', V = 'rgb(115 30 251', M = 'rgb(249 17 227';
      return [
        K('aurora') + ' { border-color: transparent !important; background: radial-gradient(60% 140% at 0% 0%, ' + B + ' / 0.24), transparent 70%), radial-gradient(50% 140% at 50% 0%, ' + V + ' / 0.18), transparent 70%), radial-gradient(60% 140% at 100% 100%, ' + M + ' / 0.18), transparent 70%), ' + R('zinc-900') + ' !important; background-origin: border-box !important; background-repeat: no-repeat !important; }',
        K('edge') + ' { border: 1px solid transparent !important; background: linear-gradient(90deg, ' + B + ' / 0.06), ' + V + ' / 0.06) 50%, ' + M + ' / 0.06)) padding-box, linear-gradient(' + R('zinc-900') + ', ' + R('zinc-900') + ') padding-box, linear-gradient(90deg, ' + B + ' / 0.45), ' + V + ' / 0.45) 50%, ' + M + ' / 0.45)) border-box !important; }',
        K('beam') + ' { border-color: transparent !important; background: linear-gradient(90deg, ' + B + ' / 0.7), ' + V + ' / 0.7) 50%, ' + M + ' / 0.7)) top / 100% 1px no-repeat, linear-gradient(180deg, ' + V + ' / 0.12), transparent 70%), ' + R('zinc-900') + ' !important; background-origin: border-box !important; background-repeat: no-repeat !important; }',
      ]; })(),
    /* Dashboard (16 Dec 2026, Zeni): no line under a section header; a widget's outline is the same colour as its header band. */
    D + ' .dash-root .group > .grp-head { border-bottom-color: transparent !important; }',
    D + ' .dash-root .dc-WidgetCard.tile.card:not(.note) { border-color: ' + R('zinc-900') + ' !important; }',
    /* Overview plain cards (facts, lifecycle) take the widget card's border so the two kinds match (Zeni, 26 Dec 2026). */
    D + ' .dash-root [data-ov-plain] { border-color: color-mix(in srgb, ' + R('zinc-600') + ' 22%, var(--tf-wcard)) !important; background: var(--tf-wcard) !important; }',
    /* Listing filters row (the toolbar above every grid) in Dark, in review (tweak toolbar): now · filled = buttons filled, no outline, brighter icons ·
       band = the row sits on its own soft band between the cards above and the grid · bright = outlines and icons one step brighter. */
    ...(() => { const K = (v) => D + "[data-tf-toolbar='" + v + "'] [data-grid-toolbar] "; const BTN = "button:is([class*='border']):not([aria-pressed='true'])";
      return [
        K('filled') + BTN + ' { background-color: ' + R('zinc-900') + ' !important; border-color: transparent !important; color: ' + R('zinc-300') + ' !important; } ' + K('filled') + BTN + ':hover { background-color: ' + R('zinc-800') + ' !important; }',
        K('filled') + "div.inline-flex.rounded.border { background-color: " + R('zinc-900') + ' !important; border-color: transparent !important; } ' + K('filled') + 'div.inline-flex.rounded.border > button { color: ' + R('zinc-300') + ' !important; } ' + K('filled') + 'div.inline-flex.rounded.border > button:hover { background-color: ' + R('zinc-800') + ' !important; } ' + K('filled') + 'div.inline-flex.rounded.border > * + * { border-left-color: ' + R('zinc-800') + ' !important; }',
        K('band').slice(0, -1) + ' { background-color: ' + mix('zinc-900', 70, 'zinc-950') + '; padding-top: 10px; padding-bottom: 10px; margin-bottom: 4px; border-top: 1px solid ' + R('zinc-800') + '; border-bottom: 1px solid ' + R('zinc-800') + '; } ' + K('band') + BTN + ' { color: ' + R('zinc-300') + ' !important; background-color: ' + R('zinc-950') + ' !important; }',
        /* KPI cards vs filter row (Zeni, 18 Dec 2026): both were zinc-900, one above the other. KPI cards keep the approved fill; the toolbar gets its own look. */
        K('ghost') + BTN + ' { background-color: transparent !important; border-color: transparent !important; color: ' + R('zinc-400') + ' !important; } ' + K('ghost') + BTN + ':hover { background-color: ' + R('zinc-800') + ' !important; color: ' + R('zinc-200') + ' !important; }',
        K('ghost') + "div.inline-flex.rounded.border { background-color: transparent !important; border-color: transparent !important; } " + K('ghost') + 'div.inline-flex.rounded.border > button { color: ' + R('zinc-400') + ' !important; background-color: transparent !important; } ' + K('ghost') + 'div.inline-flex.rounded.border > button:hover { background-color: ' + R('zinc-800') + ' !important; } ' + K('ghost') + 'div.inline-flex.rounded.border > * + * { border-left-color: ' + R('zinc-800') + ' !important; }',
        K('quiet') + BTN + ' { background-color: ' + R('zinc-925') + ' !important; border-color: transparent !important; color: ' + R('zinc-300') + ' !important; } ' + K('quiet') + BTN + ':hover { background-color: ' + R('zinc-800') + ' !important; color: ' + R('zinc-200') + ' !important; }',
        K('quiet') + "div.inline-flex.rounded.border { background-color: " + R('zinc-925') + " !important; border-color: transparent !important; } " + K('quiet') + 'div.inline-flex.rounded.border > button { color: ' + R('zinc-300') + ' !important; background-color: transparent !important; } ' + K('quiet') + 'div.inline-flex.rounded.border > button:hover { background-color: ' + R('zinc-800') + ' !important; } ' + K('quiet') + 'div.inline-flex.rounded.border > * + * { border-left-color: ' + R('zinc-800') + ' !important; }',
        K('lift') + BTN + ' { background-color: ' + R('zinc-800') + ' !important; border-color: transparent !important; color: ' + R('zinc-300') + ' !important; } ' + K('lift') + BTN + ':hover { background-color: ' + R('zinc-700') + ' !important; color: ' + R('zinc-200') + ' !important; }',
        K('lift') + "div.inline-flex.rounded.border { background-color: ' + R('zinc-800') + ' !important; border-color: transparent !important; } " + K('lift') + 'div.inline-flex.rounded.border > button { color: ' + R('zinc-300') + ' !important; background-color: transparent !important; } ' + K('lift') + 'div.inline-flex.rounded.border > button:hover { background-color: ' + R('zinc-700') + ' !important; } ' + K('lift') + 'div.inline-flex.rounded.border > * + * { border-left-color: ' + R('zinc-800') + ' !important; }',
        K('line') + BTN + ' { background-color: transparent !important; border-color: ' + R('zinc-800') + ' !important; color: ' + R('zinc-300') + ' !important; } ' + K('line') + BTN + ':hover { background-color: ' + R('zinc-900') + ' !important; color: ' + R('zinc-200') + ' !important; }',
        K('line') + "div.inline-flex.rounded.border { background-color: transparent !important; border-color: ' + R('zinc-800') + ' !important; } " + K('line') + 'div.inline-flex.rounded.border > button { color: ' + R('zinc-300') + ' !important; background-color: transparent !important; } ' + K('line') + 'div.inline-flex.rounded.border > button:hover { background-color: ' + R('zinc-900') + ' !important; } ' + K('line') + 'div.inline-flex.rounded.border > * + * { border-left-color: ' + R('zinc-800') + ' !important; }',
        /* swap (Zeni, 18 Dec 2026): the KPI cards take zinc-925, the filter-row buttons take the KPI cards' zinc-900. */
        D + "[data-tf-toolbar='swap'] [data-kpi=''] { --page-background-color: " + R('zinc-925') + "; }",
        K('swap') + BTN + ' { background-color: ' + R('zinc-900') + ' !important; border-color: transparent !important; color: ' + R('zinc-300') + ' !important; } ' + K('swap') + BTN + ':hover { background-color: ' + R('zinc-800') + ' !important; }',
        K('swap') + "div.inline-flex.rounded.border { background-color: " + R('zinc-900') + " !important; border-color: transparent !important; } " + K('swap') + 'div.inline-flex.rounded.border > button { color: ' + R('zinc-300') + ' !important; } ' + K('swap') + 'div.inline-flex.rounded.border > * + * { border-left-color: ' + R('zinc-800') + ' !important; }',
        K('bright') + BTN + ' { border-color: ' + R('zinc-600') + ' !important; color: ' + R('zinc-200') + ' !important; }',
      ]; })(),
    /* Listing AI banner, flat linear looks (16 Dec 2026, Zeni: flatter, linear, the card's own colours). Dark, on zinc-900. */
    ...(() => { const K = (v) => D + "[data-tf-aibanner='" + v + "'] [data-ai-banner]"; const B = 'rgb(76 177 254', V = 'rgb(115 30 251', M = 'rgb(249 17 227';
      const tail = "' + R('zinc-900') + ' !important; border-color: transparent !important; background-origin: border-box !important; background-repeat: no-repeat !important; }";
      const L = (g) => ' { background: ' + g + ', ' + R('zinc-900') + ' !important; border-color: transparent !important; background-origin: border-box !important; background-repeat: no-repeat !important; }';
      return [
        K('linear') + L('linear-gradient(90deg, ' + B + ' / 0.14) 0%, ' + V + ' / 0.12) 50%, ' + M + ' / 0.12) 100%)'),
        K('diagonal') + L('linear-gradient(120deg, ' + B + ' / 0.16) 0%, ' + V + ' / 0.10) 45%, ' + M + ' / 0.14) 100%)'),
        K('lead') + L('linear-gradient(90deg, ' + B + ' / 0.18) 0%, ' + V + ' / 0.10) 40%, transparent 85%)'),
        K('centre') + L('linear-gradient(90deg, ' + B + ' / 0.08) 0%, ' + V + ' / 0.16) 50%, ' + M + ' / 0.08) 100%)'),
      ]; })(),
    /* Listing AI banner, Linear in five tones (16 Dec 2026, Zeni). Same colours, same direction, only the strength changes.
       Every stop is a SOLID colour (the gradient colour blended into zinc-900), so no opacity is used on screen. */
    ...(() => { const Z = PAL['zinc-900'].rgb, C = [[76,177,254],[115,30,251],[249,17,227]], base = [0.14,0.12,0.12];
      const hx = (c, a) => '#' + c.map((v, i) => Math.round(v * a + Z[i] * (1 - a)).toString(16).padStart(2, '0')).join('');
      return [['lin1',0.45],['lin2',0.7],['linear',1],['lin4',1.35],['lin5',1.7]].map(([v, k]) =>
        D + "[data-tf-aibanner='" + v + "'] [data-ai-banner] { background: linear-gradient(90deg, " + hx(C[0], base[0]*k) + ' 0%, ' + hx(C[1], base[1]*k) + ' 50%, ' + hx(C[2], base[2]*k) + ' 100%) !important; border-color: transparent !important; background-origin: border-box !important; background-repeat: no-repeat !important; }'); })(),
    /* Chart colour foundation (16 Dec 2026, Zeni): data-visualisation tokens, charts only, never the theme's colours.
       Source: docs/theme-final/chart-colours.html. Light on html, dark on the dark-theme html. */
    ...(() => { const V = {
        /* First proposal, back (Zeni, 20 Dec 2026): 8 series + Other grey; a 9th and 10th series fold into Other.
           TOP 5 = series 1-5 (blue, orange, teal, gold, rose), the theme's preferred set (Zeni, 20 Dec 2026). */
        l: { series: ['#4f7dbd','#c5754e','#009d82','#c09c46','#b87196','#497f48','#685e9f','#b96b69','#a1a1aa','#a1a1aa'], other: '#a1a1aa',
             status: { critical: '#c43f3e', major: '#d36b2d', warning: '#dfa635', healthy: '#2e9052', info: '#64748b', unknown: '#71717a' },
             seq: ['#e6effc','#c4daf5','#a0c0eb','#7ba4d9','#5988c4','#3d6daa','#26538b'], div: ['#3464a0','#668fc2','#a9c0de','#e4e4e7','#dcb2af','#c87976','#aa4849'] },
        d: { series: ['#5282bb','#b56d47','#3ba888','#bd9943','#c97fa2','#48874f','#9481c6','#bf5c5e','#52525b','#52525b'], other: '#52525b',
             status: { critical: '#dc5e59', major: '#e28247', warning: '#e7b551', healthy: '#51af6f', info: '#94a3b8', unknown: '#a1a1aa' },
             seq: ['#142030','#1c314c','#28466c','#365c8c','#4a76ae','#6492cb','#87b1e6'], div: ['#6795cf','#446b9c','#2c4462','#3f3f46','#5e3534','#9f4c4c','#d27271'] } };
      const decl = (v) => v.series.map((c, i) => '--viz-series-' + (i + 1) + ': ' + c + ';').join(' ') + ' --viz-series-other: ' + v.other + '; '
        + Object.entries(v.status).map(([k, c]) => '--viz-status-' + k + ': ' + c + ';').join(' ') + ' '
        + v.seq.map((c, i) => '--viz-seq-' + (i + 1) + ': ' + c + ';').join(' ') + ' ' + v.div.map((c, i) => '--viz-div-' + (i + 1) + ': ' + c + ';').join(' ');
      const map = Array.from({ length: 10 }, (_, i) => '--chart-' + (i + 1) + ': var(--viz-series-' + (i + 1) + ') !important;').join(' ') + ' --chart-other: var(--viz-series-other) !important; --chart-heat-low: var(--viz-seq-1) !important;';
      return [SEL + ' { ' + decl(V.l) + ' }', D + ' { ' + decl(V.d) + ' }', SEL + ' .dash-root { ' + map + ' }']; })(),
    /* Soft charcoal ladder (Zeni, 20 Dec 2026): every layer approved on Near-black moves up one step on charcoal.
       Near-black page 950, left cards 925, panel cards 900, KPI 900  ->  charcoal page 900, left cards 850, panel cards 800, KPI 800; lines one step lighter. */
    CH + " [data-drawer] { --detail-surface: " + R('zinc-800') + "; }",
    CH + " :is([data-onboarding='ticket-properties'], [data-props-panel]) { --detail-surface: var(--sem-surface-subtle); }",
    CH + " [data-hw-tile] { background-color: " + R('zinc-800') + " !important; } " + CH + " [data-hw-tile] button:hover { background-color: " + R('zinc-700') + " !important; }",
    CH + " [data-drawer] [data-kpi-fill], " + CH + " [data-tf-cards925] { background-color: " + R('zinc-800') + " !important; --page-background-color: " + R('zinc-800') + "; }",
    CH + " [data-drawer] [data-kpi=''] { --page-background-color: " + R('zinc-800') + "; background-color: " + R('zinc-800') + " !important; }",
    CH + "[data-tf-props='filled'] :is([data-onboarding='ticket-properties'], [data-props-panel]) :is(.rounded-lg, .rounded-\\[10px\\], .rounded-xl).border:not(button):not(.absolute):not(.fixed):not([data-popup]):not([class*='detail-accent-border']) { --page-background-color: " + R('zinc-800') + "; background-color: " + R('zinc-800') + " !important; }",
    CH + "[data-tf-tabcard='lower'] :is([data-task-card], [data-relation-card], [data-approval-card]) { background-color: " + R('zinc-800') + " !important; }",
    CH + " [data-prop-accent] { background-color: " + mix('blue-500', 7, 'zinc-850') + " !important; }",
    CH + " [data-drawer] button:is(.size-8, .h-8.w-8)[class*='border']:not([aria-pressed='true']):not([data-switch]):not(:is([data-onboarding='ticket-properties'], [data-props-panel], [data-popup]) *) { background-color: " + R('zinc-800') + " !important; } " + CH + " [data-drawer] button:is(.size-8, .h-8.w-8)[class*='border']:not([aria-pressed='true']):not([data-switch]):not(:is([data-onboarding='ticket-properties'], [data-props-panel], [data-popup]) *):hover { background-color: " + R('zinc-700') + " !important; }",
    CH + " input:is([type='search'],[placeholder*='earch' i]), " + CH + " [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])) { border-color: " + R('zinc-700') + " !important; }",
    CH + " input:is([type='search'],[placeholder*='earch' i]):hover, " + CH + " [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])):hover { border-color: " + R('zinc-600') + " !important; }",
    CH + " input:is([type='search'],[placeholder*='earch' i]):focus, " + CH + " [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])):focus-within { border-color: " + R('zinc-400') + " !important; }",
    CH + " [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])) input { border-color: transparent !important; }",
    CH + "[data-tf-ptrack='line'] .pill-track:not([data-seg]) { box-shadow: inset 0 0 0 1px " + R('zinc-700') + " !important; } " + CH + "[data-tf-ptrack='line'] .pill-track:not([data-seg]) > button[aria-pressed='true'] { background-color: " + R('zinc-600') + " !important; }",
    CH + " :is([data-grid-switch], td [role='switch'])[aria-checked='false'] { background-color: " + R('zinc-700') + " !important; }",
    CH + " [data-onboarding='right-sidebar'] [data-switch] { --switch-active-bg: " + R('zinc-800') + "; } " + CH + " [data-onboarding='right-sidebar'] button:not([data-switch]):hover { background-color: " + R('zinc-800') + " !important; }",
        /* Soft charcoal, pass 2 (Zeni, 20 Dec 2026): things that blended into the zinc-900 page */
    CH + "[data-tf-toolbar='filled'] [data-grid-toolbar] button:is([class*='border']):not([aria-pressed='true']), " + CH + "[data-tf-toolbar='filled'] [data-grid-toolbar] div.inline-flex.rounded.border { background-color: " + R('zinc-800') + " !important; }",
    CH + "[data-tf-toolbar='filled'] [data-grid-toolbar] button:is([class*='border']):not([aria-pressed='true']):hover, " + CH + "[data-tf-toolbar='filled'] [data-grid-toolbar] div.inline-flex.rounded.border > button:hover { background-color: " + R('zinc-700') + " !important; } " + CH + "[data-tf-toolbar='filled'] [data-grid-toolbar] div.inline-flex.rounded.border > * + * { border-left-color: " + R('zinc-700') + " !important; }",
    CH + " [data-drawer] :is([data-rec-grid], [data-dim-line]), " + CH + " [data-drawer] .overflow-x-clip.border-b.px-6, " + CH + " [data-drawer] .border-b:has(> .overflow-x-clip.px-6) { border-color: " + R('zinc-800') + " !important; }",
    CH + " :is([data-onboarding='ticket-properties'], [data-props-panel]) { --page-background-color: " + R('zinc-925') + "; background-color: " + R('zinc-925') + " !important; }",
    CH + " [data-rel-node] { background-color: " + R('zinc-800') + " !important; border-color: transparent !important; box-shadow: none !important; }",
    CH + " [data-sugg-card] { background-color: " + mix('zinc-700', 45, 'zinc-800') + " !important; } " + CH + " [data-sugg-card]:hover { background-color: " + R('zinc-700') + " !important; }",
'html[data-skin="shad"][data-tf-base="charcoal"][data-iris-theme="dark"] #aiPanel.aipanel:not(.aifs) { background-color: ' + R('zinc-850') + ' !important; }',
    /* BOM application Overview cards (Zeni, 20 Dec 2026): lines between rows = the main listing row line in Light (slate-100); the header line is unchanged. */
    LT + ' [data-bom-lines] { --detail-border-soft: ' + R('slate-100') + '; }',
    /* BOM one-line sub-text under a main line (Zeni, 20 Dec 2026): one step dimmer in Dark. */
    D + ' { --bom-sub: ' + R('zinc-500') + '; }',
    /* Requests listing pass (16 Dec 2026, Zeni). */
    LT + ' tr[data-row-id]:not([data-row-on]) { --detail-border-soft: ' + R('slate-100') + '; }',
    LT + " [data-grid-toolbar] button:is([class*='border']):not([aria-pressed='true']) { color: var(--detail-text-secondary) !important; }",
    SEL + " :is(input, textarea)[class*='bg-[color:var(--detail-surface'] { background-color: var(--page-background-color) !important; }",
    SEL + " label[class*='border-y'][class*='bg-[color:var(--detail-surface'] { background-color: transparent !important; border-top-color: transparent !important; }",
    SEL + " .unread-dot[style*='--avatar-requester-bg'] { background-color: " + R('blue-500') + ' !important; } ' + SEL + " .unread-dot[style*='--avatar-technician-bg'] { background-color: " + R('orange-500') + ' !important; }',
    /* Light field states (16 Dec 2026, Zeni): calmer lines, lighter placeholder. */
    LT + ' { --field-border-color: ' + R('slate-200') + '; --form-field-border: ' + R('slate-200') + '; --field-placeholder: ' + R('slate-400') + '; --input-placeholder-color: ' + R('slate-400') + '; }',
    /* Approval Status "Pending" tag (also Not Approved / Sent For Approval), Light only: amber-50 tile, amber-800 text (Zeni, 17 Dec 2026). Dark keeps the warning tag. */
    /* Iris AI chat panel on Theme Final (Zeni, 18 Dec 2026): its own tokens re-pointed at the approved component colours. The AI gradient colours stay. */
    'html[data-skin="shad"][data-iris-theme="dark"] :is(#aiPanel, #aiScrim, #aiPeek, #aiDockGhost, .iris-tip) { --bg: ' + R('zinc-950') + '; --header: ' + R('zinc-950') + '; --sidebar: ' + R('zinc-900') + '; --sidebar-panel: ' + R('zinc-900') + '; --card: ' + R('zinc-900') + '; --card-head: ' + R('zinc-900') + '; --panel: ' + R('zinc-900') + '; --panel-2: ' + R('zinc-800') + '; --border: ' + R('zinc-900') + '; --border-soft: ' + R('zinc-900') + '; --hover: ' + R('zinc-800') + '; --hover-side: ' + R('zinc-800') + '; --pop: ' + R('zinc-800') + '; --pop-item-hover: #313135; --chip: ' + R('zinc-800') + '; --chip-hover: ' + R('zinc-700') + '; --pop-line: ' + R('zinc-700') + '; --text: ' + R('zinc-300') + '; --text-dim: ' + R('zinc-400') + '; --muted: ' + R('zinc-500') + '; --faint: ' + R('zinc-600') + '; --white: ' + R('zinc-200') + '; --ink: ' + R('zinc-900') + '; --ai: ' + R('zinc-300') + '; --ai-2: ' + R('zinc-300') + '; --ai-3: ' + R('zinc-400') + '; --ai-soft: ' + R('zinc-800') + '; --ai-line: ' + R('zinc-700') + '; --ai-in-line: ' + R('zinc-900') + '; --ai-in-chip: ' + R('zinc-800') + '; --sel: ' + R('zinc-800') + '; --text-dim2: ' + R('zinc-500') + '; --sb-hover: ' + R('zinc-800') + '; --pill: ' + R('zinc-300') + '; --track: ' + R('zinc-600') + '; --primary-color: ' + R('blue-400') + '; --action: ' + R('zinc-300') + '; --action-fg: ' + R('zinc-900') + '; --action-h: ' + R('zinc-400') + '; --ai-fg: ' + R('zinc-900') + '; --ai-h: ' + R('zinc-200') + '; --red: ' + R('red-400') + '; --orange: ' + R('orange-400') + '; --yellow: ' + R('yellow-500') + '; --green: ' + R('emerald-500') + '; --blue: ' + R('blue-400') + '; --purple: ' + R('violet-400') + '; --cyan: ' + R('cyan-500') + '; --teal: ' + R('teal-500') + '; --teal-dim: ' + R('teal-600') + '; --dockc: ' + R('zinc-300') + '; --aigrip-c: ' + R('zinc-600') + '; --shadow: 0 0 0 1px rgba(255,255,255,.06), 0 0 24px rgba(255,255,255,.04); --pop-shadow: 0 2px 8px rgba(0,0,0,.5); }',
    'html[data-skin="shad"][data-iris-theme="light"] :is(#aiPanel, #aiScrim, #aiPeek, #aiDockGhost, .iris-tip) { --bg: ' + R('white') + '; --header: ' + R('white') + '; --sidebar: ' + R('slate-50') + '; --sidebar-panel: ' + R('white') + '; --card: ' + R('white') + '; --card-head: ' + R('slate-50') + '; --panel: ' + R('slate-50') + '; --panel-2: ' + R('slate-100') + '; --border: ' + R('slate-200') + '; --border-soft: ' + R('slate-200') + '; --hover: ' + R('slate-100') + '; --hover-side: ' + R('slate-100') + '; --pop: ' + R('white') + '; --pop-item-hover: ' + R('slate-100') + '; --chip: ' + R('slate-100') + '; --chip-hover: ' + R('slate-200') + '; --pop-line: ' + R('slate-200') + '; --text: ' + R('slate-800') + '; --text-dim: ' + R('slate-500') + '; --muted: ' + R('slate-500') + '; --faint: ' + R('slate-400') + '; --white: ' + R('slate-900') + '; --ink: ' + R('slate-50') + '; --ai: ' + R('slate-800') + '; --ai-2: ' + R('slate-800') + '; --ai-3: ' + R('slate-500') + '; --sel: ' + R('slate-100') + '; --text-dim2: ' + R('slate-500') + '; --sb-hover: ' + R('slate-100') + '; --pill: ' + R('slate-800') + '; --track: ' + R('slate-400') + '; --primary-color: ' + R('blue-600') + '; --action: ' + R('slate-900') + '; --action-fg: ' + R('white') + '; --action-h: ' + R('slate-800') + '; --ai-fg: ' + R('white') + '; --ai-h: ' + R('slate-900') + '; --red: ' + R('red-600') + '; --orange: ' + R('orange-600') + '; --yellow: ' + R('yellow-600') + '; --green: ' + R('emerald-600') + '; --blue: ' + R('blue-600') + '; --purple: ' + R('violet-600') + '; --cyan: ' + R('cyan-600') + '; --teal: ' + R('teal-600') + '; --teal-dim: ' + R('teal-700') + '; --dockc: ' + R('slate-800') + '; --aigrip-c: ' + R('slate-300') + '; }',
    /* Iris chat panel surface (Zeni, 20 Dec 2026): floating card and docked right sidebar = zinc-925 (Dark) / slate-75 (Light); the composer keeps its own card colour. Floating (Zeni, 20 Dec 2026, later): a zinc-700 edge + a deep drop shadow, so it no longer blends into a zinc-900 panel behind it. Docked: a deeper edge shadow that lifts it off the page without covering it. */
    "html[data-skin=\"shad\"][data-iris-theme=\"dark\"] #aiPanel.aipanel:not(.aifs) { background: linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 66%, var(--ai-wash-mid) 85%, var(--ai-wash) 100%), " + R('zinc-925') + " !important; }",
    "html[data-skin=\"shad\"][data-iris-theme=\"light\"] #aiPanel.aipanel:not(.aifs) { background: linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 66%, var(--ai-wash-mid) 85%, var(--ai-wash) 100%), " + R('slate-50') + " !important; }",
    "html[data-skin=\"shad\"][data-iris-theme=\"dark\"] #aiPanel.aipanel.aifloat { box-shadow: 0 0 0 1px " + R('zinc-700') + ", 0 14px 32px rgb(0 0 0 / 0.32), 0 0 22px rgb(255 255 255 / 0.04) !important; }",
    "html[data-skin=\"shad\"][data-iris-theme=\"light\"] #aiPanel.aipanel.aifloat { box-shadow: 0 16px 44px rgb(15 23 43 / 0.12), 0 2px 8px rgb(15 23 43 / 0.06) !important; }",
    "html[data-skin=\"shad\"][data-iris-theme=\"dark\"] body.aisplit #aiPanel.aipanel:not(.aifloat):not(.aifs) { box-shadow: -14px 0 36px rgb(0 0 0 / 0.6), -1px 0 0 rgb(255 255 255 / 0.04) !important; }",
    "html[data-skin=\"shad\"][data-iris-theme=\"light\"] body.aisplit #aiPanel.aipanel:not(.aifloat):not(.aifs) { box-shadow: -14px 0 36px rgb(15 23 43 / 0.14), -2px 0 6px rgb(15 23 43 / 0.06) !important; }",
    LT + ' { --approval-pending-bg: ' + R('amber-50') + '; --approval-pending-text: ' + R('amber-800') + '; }',
    LT + ' :is(input, textarea)::placeholder { color: var(--field-placeholder) !important; } ' + LT + ' [data-field-placeholder] { color: var(--field-placeholder) !important; }',
    /* Request detail pass 2 (16 Dec 2026, Zeni). */
    D + ' [data-person-name] { color: ' + R('zinc-300') + ' !important; }',
    D + " [data-drawer] button:is(.size-8, .h-8.w-8)[class*='border']:not([aria-pressed='true']):not([data-switch]):not(:is([data-onboarding='ticket-properties'], [data-props-panel], [data-popup]) *) { background-color: " + R('zinc-900') + ' !important; border-color: transparent !important; color: ' + R('zinc-300') + ' !important; }',
    D + " [data-drawer] button:is(.size-8, .h-8.w-8)[class*='border']:not([aria-pressed='true']):not([data-switch]):not(:is([data-onboarding='ticket-properties'], [data-props-panel], [data-popup]) *):hover { background-color: " + R('zinc-800') + ' !important; }',
    D + ' :is([data-task-card], [data-relation-card]) { background-color: ' + R('zinc-900') + ' !important; border-color: transparent !important; }',
    /* Tab cards (Tasks, Relations, Approvals) in Dark: options in review (Zeni, 18 Dec 2026). The filled zinc-900 card competed with the properties panel cards, which are the same zinc-900. */
    D + "[data-tf-tabcard='lower'] :is([data-task-card], [data-relation-card], [data-approval-card]) { background-color: " + R('zinc-925') + " !important; border-color: transparent !important; } " + D + "[data-tf-tabcard='lower'] :is([data-task-card], [data-relation-card], [data-approval-card]):hover { background-color: #141416 !important; border-color: transparent !important; } /* final (Zeni, 18 Dec 2026): hover keeps only the fill, no outline */",
    /* Vulnerability (Zeni, 18 Dec 2026), Dark: the "How to fix it" card has no outline and a lighter blue fill (blue-500 12% over the zinc-900 panel cards). */
    D + ' [data-prop-accent] { background-color: ' + mix('blue-500', 7, 'zinc-925') + ' !important; border-color: transparent !important; }',
    /* Vulnerability CVE Overview tiles (zero-day banner, EPSS / CVSS score tiles, the peak label), Dark: the status-pill accent — 500 at 12% tile, pill text, no outline. */
    ...['red', 'orange', 'yellow', 'green'].map(t => D + " [data-tf-tone='" + t + "'] { background-color: var(--tf-tile-" + t + ") !important; border-color: transparent !important; --tone-ink: var(--tf-ink-" + t + "); }"),
    /* Right rail on every detail page, Dark (Zeni, 18 Dec 2026): icons one step lighter so they do not blend in; the bottom buttons (guide, keyboard shortcuts) look like the other rail icons: zinc-800 outline, no fill. */
    D + " [data-onboarding='right-sidebar'] [data-switch] { --switch-border: " + R('zinc-700') + "; --switch-active-border: " + R('zinc-500') + "; --switch-active-text: " + R('zinc-100') + "; --switch-hover-border: " + R('zinc-600') + "; } " + D + " [data-onboarding='right-sidebar'] [data-switch]:not([aria-pressed='true']) { --switch-text: " + R('zinc-400') + "; } " + D + " [data-onboarding='right-sidebar'] [data-switch] svg { color: inherit !important; }",
    D + " [data-onboarding='right-sidebar'] button:not([data-switch]) { background-color: transparent !important; border: 1px solid " + R('zinc-700') + " !important; color: " + R('zinc-400') + " !important; } " + D + " [data-onboarding='right-sidebar'] button:not([data-switch]):hover { background-color: " + R('zinc-925') + " !important; border-color: " + R('zinc-600') + " !important; } " + D + " [data-onboarding='right-sidebar'] button:not([data-switch]) svg { color: inherit !important; }",
    /* Vulnerability (New) priority (Zeni, 20 Dec 2026): P0 critical, P1 red, P2 orange, P3 yellow, P4 green — bars and code one colour, each readable as text (AA). */
    /* VM priority + severity = the SAME shades as the Severity column in every other module (Zeni, 22 Dec 2026): P0 = Critical, P2 = High, P3 = Medium, P4 = Low. */
    /* Zeni, 22 Dec 2026: P0 = Critical, P1 = High, P2 = Medium, P3 = Low (the Severity shades), P4 = grey pill text. */
    LT + ' { --vm-p0: ' + R('red-700') + '; --vm-p1: ' + R('orange-700') + '; --vm-p2: ' + R('yellow-700') + '; --vm-p3: ' + R('emerald-700') + '; --vm-p4: ' + R('slate-600') + '; }',
    /* Dark severity (Zeni, 22 Dec 2026): Critical red-500, High orange-500, Medium yellow-400, Low emerald-500 — the Severity column, the VM priorities and the Priority flags share them. */
    D + ' { --sev-ink-4: ' + R('red-500') + '; --sev-ink-3: ' + R('orange-500') + '; --sev-ink-2: ' + R('yellow-400') + '; --sev-ink-1: ' + R('emerald-500') + '; }',
    D + ' body { --flag-urgent: ' + R('red-500') + '; --flag-high: ' + R('orange-500') + '; --flag-medium: ' + R('yellow-400') + '; --flag-low: ' + R('emerald-500') + '; }',
    D + ' { --vm-p0: ' + R('red-500') + '; --vm-p1: ' + R('orange-500') + '; --vm-p2: ' + R('yellow-400') + '; --vm-p3: ' + R('emerald-500') + '; --vm-p4: ' + R('zinc-400') + '; }',
    /* Hardware Overview (Zeni, 20 Dec 2026): Warranty / End of Service Lifecycle timeline bars — Light 500 shades (bars are not text), Dark one step dimmer (600); the inner tiles of the Users, Location, Financial and Contracts cards are zinc-925 in Dark. */
    LT + ' { --lc-bar-green: ' + R('emerald-500') + '; --lc-bar-amber: ' + R('yellow-500') + '; }',
    D + ' { --lc-bar-green: ' + R('emerald-600') + '; --lc-bar-amber: ' + R('yellow-600') + '; }',
    D + ' [data-hw-tile] { background-color: ' + R('zinc-925') + ' !important; }',
    /* Light (Zeni, 20 Dec 2026): the right panel is outlined, so the left filled cards take one step darker — slate-100 (were slate-50). */
    LT + ' [data-hw-tile] { background-color: ' + R('slate-50') + ' !important; }',
    LT + ' button[data-hw-tile]:hover { background-color: ' + R('slate-100') + ' !important; }',
    LT + ' [data-hw-tile] [data-hw-pin] { background-color: ' + R('white') + ' !important; }',
    D + ' button[data-hw-tile]:hover { background-color: ' + R('zinc-900') + ' !important; }',
    /* Progress bars in Dark (Zeni, 20 Dec 2026, in Review): one set for lifecycle bars, Score columns and Overview bar cards. Palette shades only. */
    D + "[data-tf-pbar='mix'] { --bar-good: " + R('emerald-700') + "; --bar-warn: " + R('yellow-600') + "; --bar-bad: " + R('red-700') + "; --lc-bar-green: var(--bar-good); --lc-bar-amber: var(--bar-warn); --score-good: var(--bar-good); --score-mid: var(--bar-warn); --score-low: var(--bar-bad); }",
    D + "[data-tf-pbar='s700'] { --bar-good: " + R('emerald-700') + "; --bar-warn: " + R('yellow-700') + "; --bar-bad: " + R('red-700') + "; --lc-bar-green: var(--bar-good); --lc-bar-amber: var(--bar-warn); --score-good: var(--bar-good); --score-mid: var(--bar-warn); --score-low: var(--bar-bad); }",
    D + "[data-tf-pbar='s800'] { --bar-good: " + R('emerald-800') + "; --bar-warn: " + R('yellow-800') + "; --bar-bad: " + R('red-800') + "; --lc-bar-green: var(--bar-good); --lc-bar-amber: var(--bar-warn); --score-good: var(--bar-good); --score-mid: var(--bar-warn); --score-low: var(--bar-bad); }",
    D + "[data-tf-pbar='s600'] { --bar-good: " + R('emerald-600') + "; --bar-warn: " + R('yellow-600') + "; --bar-bad: " + R('red-600') + "; --lc-bar-green: var(--bar-good); --lc-bar-amber: var(--bar-warn); --score-good: var(--bar-good); --score-mid: var(--bar-warn); --score-low: var(--bar-bad); }",
    /* Overview charts (Patches details, 20 Dec 2026): donuts, columns and bar lists share the approved bar shades; In Progress is blue; Light = the 500 shades chosen for the score bars. */
    LT + " { --bar-good: " + R('emerald-500') + "; --bar-warn: " + R('yellow-500') + "; --bar-bad: " + R('red-500') + "; --bar-info: " + R('blue-500') + "; --bar-none: " + R('slate-400') + "; --bar-dot-good: " + R('emerald-500') + "; --bar-dot-warn: " + R('yellow-500') + "; --tf-grid-line: " + R('slate-200') + "; }",
    D + " { --bar-info: " + R('blue-700') + "; --bar-none: " + R('zinc-600') + "; --bar-l4: " + R('red-700') + "; --bar-l3: " + R('orange-600') + "; --bar-l2: " + R('yellow-600') + "; --bar-l1: " + R('emerald-700') + "; --tf-grid-line: " + R('zinc-800') + "; }",
    /* Search field = variant A "Outline" (Zeni, 20 Dec 2026), Dark: no fill, a palette line, focus = brighter line, no ring. Line steps up on lighter surfaces. Covers searches whose line is on the input or on its wrapper. */
    D + " input:is([type='search'],[placeholder*='earch' i]), " + D + " [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])) { border-color: " + R('zinc-800') + " !important; background-color: transparent !important; box-shadow: none !important; }",
    D + " input:is([type='search'],[placeholder*='earch' i]):hover, " + D + " [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])):hover { border-color: " + R('zinc-700') + " !important; }",
    D + " input:is([type='search'],[placeholder*='earch' i]):focus, " + D + " [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])):focus-within { border-color: " + R('zinc-400') + " !important; box-shadow: none !important; outline: none !important; }",
    D + " [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])) input:is([type='search'],[placeholder*='earch' i]) { border-color: transparent !important; }",
    D + " input:is([type='search'],[placeholder*='earch' i])::placeholder { color: " + R('zinc-500') + " !important; }",
    D + " :is([data-onboarding='ticket-properties'], [data-props-panel]) input:is([type='search'],[placeholder*='earch' i]), " + D + " :is([data-onboarding='ticket-properties'], [data-props-panel]) [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])) { border-color: " + R('zinc-700') + " !important; background-color: transparent !important; box-shadow: none !important; }",
    D + " :is([data-onboarding='ticket-properties'], [data-props-panel]) input:is([type='search'],[placeholder*='earch' i]):hover, " + D + " :is([data-onboarding='ticket-properties'], [data-props-panel]) [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])):hover { border-color: " + R('zinc-600') + " !important; }",
    D + " :is([data-onboarding='ticket-properties'], [data-props-panel]) input:is([type='search'],[placeholder*='earch' i]):focus, " + D + " :is([data-onboarding='ticket-properties'], [data-props-panel]) [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])):focus-within { border-color: " + R('zinc-400') + " !important; box-shadow: none !important; outline: none !important; }",
    D + " :is([data-onboarding='ticket-properties'], [data-props-panel]) [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])) input:is([type='search'],[placeholder*='earch' i]) { border-color: transparent !important; }",
    D + " :is([data-onboarding='ticket-properties'], [data-props-panel]) input:is([type='search'],[placeholder*='earch' i])::placeholder { color: " + R('zinc-500') + " !important; }",
    D + " :is([data-popup], [role='dialog'], [role='menu'], .app-menu) input:is([type='search'],[placeholder*='earch' i]), " + D + " :is([data-popup], [role='dialog'], [role='menu'], .app-menu) [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])) { border-color: " + R('zinc-700') + " !important; background-color: transparent !important; box-shadow: none !important; }",
    D + " :is([data-popup], [role='dialog'], [role='menu'], .app-menu) input:is([type='search'],[placeholder*='earch' i]):hover, " + D + " :is([data-popup], [role='dialog'], [role='menu'], .app-menu) [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])):hover { border-color: " + R('zinc-600') + " !important; }",
    D + " :is([data-popup], [role='dialog'], [role='menu'], .app-menu) input:is([type='search'],[placeholder*='earch' i]):focus, " + D + " :is([data-popup], [role='dialog'], [role='menu'], .app-menu) [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])):focus-within { border-color: " + R('zinc-400') + " !important; box-shadow: none !important; outline: none !important; }",
    D + " :is([data-popup], [role='dialog'], [role='menu'], .app-menu) [class*='border']:has(> input:is([type='search'],[placeholder*='earch' i])) input:is([type='search'],[placeholder*='earch' i]) { border-color: transparent !important; }",
    D + " :is([data-popup], [role='dialog'], [role='menu'], .app-menu) input:is([type='search'],[placeholder*='earch' i])::placeholder { color: " + R('zinc-400') + " !important; }",
    /* Light, every detail page (Zeni, 20 Dec 2026): filled cards on the left main screen = slate-50 (Zeni chose slate-50 over slate-75, 20 Dec 2026). Outlined cards unchanged; the properties panel and popups keep slate-50. */
    LT + " [data-drawer] { --detail-surface: " + R('slate-50') + "; }",
    LT + " [data-drawer] :is([data-onboarding='ticket-properties'], [data-props-panel], [data-popup], [role='dialog'], [role='menu'], .app-menu) { --detail-surface: var(--sem-surface-subtle); }",
    /* Dark, every detail page (Zeni, 20 Dec 2026): filled cards on the left main screen = zinc-925; the right properties panel stays zinc-900. Outlined cards unchanged. Popups keep their own surface. */
    D + " [data-drawer] { --detail-surface: " + R('zinc-925') + "; }",
    D + " [data-drawer] :is([data-onboarding='ticket-properties'], [data-props-panel]) { --detail-surface: var(--sem-surface-subtle); }",
    /* Score bars in Light (Zeni, 20 Dec 2026, options in Review): bar colours only (the score number keeps its readable text colour). 'now' = no override. */
    LT + "[data-tf-lscore='soft'] { --score-good: " + R('emerald-500') + "; --score-mid: " + R('yellow-400') + "; --score-low: " + R('red-500') + "; }",
    LT + "[data-tf-lscore='light'] { --score-good: " + R('emerald-400') + "; --score-mid: " + R('yellow-300') + "; --score-low: " + R('red-400') + "; }",
    LT + "[data-tf-lscore='amber'] { --score-good: " + R('emerald-500') + "; --score-mid: " + R('amber-400') + "; --score-low: " + R('red-500') + "; }",
    /* Enable switch in listings, Light (Zeni, 20 Dec 2026): ON green, OFF light grey (was the black main colour). */
    LT + " :is([data-grid-switch], td [role='switch'])[aria-checked='true'] { background-color: " + R('emerald-500') + " !important; }",
    LT + " :is([data-grid-switch], td [role='switch'])[aria-checked='false'] { background-color: " + R('slate-200') + " !important; }",
    /* Enable switch in listings, Dark (Zeni, 20 Dec 2026, options in Review). */
    D + "[data-tf-dswitch='green'] :is([data-grid-switch], td [role='switch'])[aria-checked='true'] { background-color: " + R('emerald-600') + " !important; }",
    D + "[data-tf-dswitch='green'] :is([data-grid-switch], td [role='switch'])[aria-checked='false'] { background-color: " + R('zinc-700') + " !important; }",
    D + "[data-tf-dswitch='green'] :is([data-grid-switch], td [role='switch']) > span { background-color: " + R('zinc-950') + " !important; }",
    D + "[data-tf-dswitch='deep'] :is([data-grid-switch], td [role='switch'])[aria-checked='true'] { background-color: " + R('emerald-700') + " !important; }",
    D + "[data-tf-dswitch='deep'] :is([data-grid-switch], td [role='switch'])[aria-checked='false'] { background-color: " + R('zinc-800') + " !important; }",
    D + "[data-tf-dswitch='deep'] :is([data-grid-switch], td [role='switch']) > span { background-color: " + R('zinc-950') + " !important; }",
    D + "[data-tf-dswitch='bright'] :is([data-grid-switch], td [role='switch'])[aria-checked='true'] { background-color: " + R('emerald-500') + " !important; }",
    D + "[data-tf-dswitch='bright'] :is([data-grid-switch], td [role='switch'])[aria-checked='false'] { background-color: " + R('zinc-700') + " !important; }",
    D + "[data-tf-dswitch='bright'] :is([data-grid-switch], td [role='switch']) > span { background-color: " + R('zinc-950') + " !important; }",
    D + "[data-tf-dswitch='lightknob'] :is([data-grid-switch], td [role='switch'])[aria-checked='true'] { background-color: " + R('emerald-600') + " !important; }",
    D + "[data-tf-dswitch='lightknob'] :is([data-grid-switch], td [role='switch'])[aria-checked='false'] { background-color: " + R('zinc-700') + " !important; }",
    D + "[data-tf-dswitch='lightknob'] :is([data-grid-switch], td [role='switch']) > span { background-color: " + R('zinc-100') + " !important; }",
    /* Asset-type details pages (Zeni, 20 Dec 2026). KPI numbers (`--kpi-ink-*`, accentTile.ts), Settlements cards, note actions, track-style switchers. */
    LT + ' { ' + ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'teal'].map(f => '--kpi-ink-' + f + ': var(--tf-ink-' + f + ')').join('; ') + '; }',
    ...(() => { const K = { calm: { red: 'red-500', orange: 'amber-600', yellow: 'yellow-600', green: 'emerald-600', blue: 'blue-600', purple: 'purple-500', teal: 'teal-600' } };
      K.neutral = Object.fromEntries(Object.keys(K.calm).map(f => [f, 'zinc-200']));
      const out = Object.entries(K).map(([o, m]) => D + "[data-tf-akpi='" + o + "'] [data-drawer] { " + Object.entries(m).map(([f, v]) => '--kpi-ink-' + f + ': ' + R(v)).join('; ') + '; }');
      out.push(D + "[data-tf-akpi='accent'] [data-drawer] { " + Object.keys(K.calm).map(f => '--kpi-ink-' + f + ': var(--tf-ink-' + f + ')').join('; ') + '; }');
      out.push(D + ' [data-drawer] [data-kpi-fill] { background-color: ' + R('zinc-925') + ' !important; border-color: transparent !important; }');
      const N = { neutral: [['zinc-800', 'zinc-300', 'zinc-700'], ['white', 'slate-600', 'slate-100']], tint: [['orange-900', 'orange-200', 'orange-800'], ['amber-100', 'amber-800', 'amber-200']], page: [['zinc-950', 'zinc-300', 'zinc-800'], ['slate-100', 'slate-600', 'slate-200']] };
      for (const [o, m] of Object.entries(N)) m.forEach(([bg, ink, hov], i) => { const q = (i ? LT + "[data-tf-noteactl='" : D + "[data-tf-noteact='") + o + "'] [data-note-actions]";
        out.push(q + ' { background-color: ' + R(bg) + ' !important; ' + (i && o === 'neutral' ? 'box-shadow: 0 0 0 1px ' + R('slate-200') + '; ' : '') + '}', q + ' button { color: ' + R(ink) + ' !important; }', q + ' button:hover { background-color: ' + R(hov) + ' !important; }', q + " button[title='Delete']:hover { color: " + R(i ? 'red-600' : 'red-400') + ' !important; }'); });
      /* [track fill, track line, gap, chosen fill, chosen line, chosen text, other fill line, other text] */
      const S = { pill: [['', '', 6, 'zinc-900', 'zinc-700', 'zinc-200', 'zinc-800', 'zinc-400'], ['', '', 6, 'slate-100', 'slate-900', 'slate-900', 'slate-200', 'slate-800']],
        track: [['zinc-900', '', 2, 'zinc-800', '', 'zinc-200', '', 'zinc-400'], ['slate-100', '', 2, 'white', '', 'slate-900', '', 'slate-500']],
        line: [['', 'zinc-800', 2, 'zinc-800', '', 'zinc-200', '', 'zinc-400'], ['', 'slate-200', 2, 'slate-100', '', 'slate-900', '', 'slate-500']],
        quiet: [['', '', 4, 'zinc-900', '', 'zinc-200', '', 'zinc-400'], ['', '', 4, 'slate-100', '', 'slate-900', '', 'slate-500']] };
      const c = v => v ? R(v) : 'transparent';
      for (const [o, m] of Object.entries(S)) m.forEach(([tf, tl, gap, cf, cl, ct, ol, ot], i) => { const q = (i ? LT + "[data-tf-segl='" : D + "[data-tf-seg='") + o + "'] [data-seg]";
        out.push(q + ' { background-color: ' + c(tf) + ' !important; border-color: ' + c(tl) + ' !important; gap: ' + gap + 'px !important; ' + (tf || tl ? '' : 'padding: 0 !important; border-width: 0 !important; ') + '}',
          q + ' button { background-color: transparent !important; color: ' + c(ot) + ' !important; box-shadow: ' + (ol ? 'inset 0 0 0 1px ' + c(ol) : 'none') + ' !important; }', q + ' button:hover { color: ' + R(i ? 'slate-900' : 'zinc-200') + ' !important; }',
          q + " button[aria-pressed='true'] { background-color: " + c(cf) + ' !important; color: ' + c(ct) + ' !important; box-shadow: ' + (cl ? 'inset 0 0 0 1px ' + c(cl) : i && o === 'track' ? '0 1px 2px ' + R('slate-900/12') : 'none') + ' !important; }'); });
      /* Pill tabs (.pill-track, e.g. All | CVEs in BOM), Dark — options in Review (Zeni, 20 Dec 2026). 'now' = no override. */
      /* APPROVED 20 Dec 2026 (Zeni): Outlined track, chosen tab zinc-700, whole set as tall as the search field, 2px breathing room around the filled tab (Zeni, 20 Dec 2026). */
      const P = { line: ['', 'zinc-800', 0, 'zinc-700', '', 'zinc-100', '', 'zinc-400'] };
      for (const [o, [tf, tl, gap, cf, cl, ct, ol, ot]] of Object.entries(P)) { const q = D + "[data-tf-ptrack='" + o + "'] .pill-track:not([data-seg])";
        out.push(q + ' { background-color: ' + c(tf) + ' !important; box-shadow: ' + (tl ? 'inset 0 0 0 1px ' + c(tl) : 'none') + ' !important; gap: ' + gap + 'px !important; ' + 'padding: 4px !important; height: 32px !important; box-sizing: border-box !important; border-radius: 4px !important; }',
          q + ' > button { height: 24px !important; border-radius: 3px !important; background-color: transparent !important; color: ' + c(ot) + ' !important; box-shadow: ' + (ol ? 'inset 0 0 0 1px ' + c(ol) : 'none') + ' !important; }', q + ' > button:hover { color: ' + R('zinc-200') + ' !important; }',
          q + " > button[aria-pressed='true'] { background-color: " + c(cf) + ' !important; color: ' + c(ct) + ' !important; box-shadow: ' + (cl ? 'inset 0 0 0 1px ' + c(cl) : 'none') + ' !important; }'); }
      return out; })(),
    /* Canvases with nodes (Zeni, 20 Dec 2026, options in Review): Relationship / Dependency map, Superseded, Deployment topology,
       View Configuration, project Dependencies, Workflow. Ground, dots, lines = `--canvas-*`; node families = `--cn-*`. 'now' = no override. */
    ...(() => { const mix = (a, p, b) => '#' + PAL[a].rgb.map((v, i) => Math.round(v * p + PAL[b].rgb[i] * (1 - p)).toString(16).padStart(2, '0')).join('');
      const out = [], WRAP = ":is(.react-flow, :has(> .react-flow))";
      const ground = (sel, bg, dot, edge, halo, node) => { out.push(sel + ' { --canvas-bg: ' + R(bg) + '; --canvas-dot: ' + R(dot) + '; --canvas-edge: ' + R(edge) + '; --canvas-halo: ' + R(halo) + '; }');
        out.push(sel + ' .react-flow { background-color: var(--canvas-bg) !important; }');
        if (node) out.push(sel + ' .react-flow__node { --page-background-color: ' + R(node) + '; --detail-surface: ' + R(node) + '; }'); };
      ground(D + "[data-tf-canvasd='z950']", 'zinc-950', 'zinc-700', 'zinc-600', 'zinc-400/15', 'zinc-900');
      ground(D + "[data-tf-canvasd='z925']", 'zinc-925', 'zinc-700', 'zinc-600', 'zinc-400/15', 'zinc-900');
      ground(D + "[data-tf-canvasd='z900']", 'zinc-900', 'zinc-600', 'zinc-600', 'zinc-400/15', 'zinc-800');
      ground(LT + "[data-tf-canvasl='s75']", 'slate-75', 'slate-300', 'slate-300', 'slate-400/25');
      ground(LT + "[data-tf-canvasl='s50']", 'slate-50', 'slate-300', 'slate-300', 'slate-400/25');
      ground(LT + "[data-tf-canvasl='s100']", 'slate-100', 'slate-300', 'slate-400', 'slate-400/30');
      ground(LT + "[data-tf-canvasl='white']", 'white', 'slate-200', 'slate-300', 'slate-400/25');
      /* Workflow builder is light only, so its ground follows the Light pick in both modes. */
      for (const [v, bg, dot] of [['s75', 'slate-75', 'slate-300'], ['s50', 'slate-50', 'slate-300'], ['s100', 'slate-100', 'slate-300'], ['white', 'white', 'slate-200']]) out.push(SEL + "[data-tf-canvasl='" + v + "'] { --canvas-wf-bg: " + R(bg) + '; --canvas-wf-dot: ' + R(dot) + '; }');
      /* family: [icon + line work, ring] — every value a palette shade; the fill is the 500 at 12% on the node surface. */
      const FAM = { yellow: ['yellow-60'], blue: ['blue-65', 'blue-40'], magenta: ['magenta-50'], green: ['green-50', 'green-60'], purple: ['purple-60'], orange: ['orange-50'], red: ['red-60'], cyan: ['cyan-50'] };
      const TONE = { calm: { yellow: ['yellow-600', 'yellow-700'], blue: ['blue-500', 'blue-700'], magenta: ['fuchsia-500', 'fuchsia-700'], green: ['emerald-600', 'emerald-700'], purple: ['purple-500', 'purple-700'], orange: ['amber-600', 'amber-700'], red: ['red-500', 'red-700'], cyan: ['cyan-600', 'cyan-700'] },
        soft: { yellow: ['yellow-700', 'yellow-800'], blue: ['blue-600', 'blue-800'], magenta: ['fuchsia-600', 'fuchsia-800'], green: ['emerald-700', 'emerald-800'], purple: ['purple-600', 'purple-800'], orange: ['amber-700', 'amber-800'], red: ['red-600', 'red-800'], cyan: ['cyan-700', 'cyan-800'] } };
      TONE.grey = Object.fromEntries(Object.entries(TONE.calm).map(([f, v]) => [f, [v[0], 'zinc-600']]));
      const HUE = { yellow: 'yellow', blue: 'blue', magenta: 'fuchsia' , green: 'emerald', purple: 'purple', orange: 'orange', red: 'red', cyan: 'cyan' };
      for (const [o, T] of Object.entries(TONE)) { const v = [];
        for (const [fam, [ink, line]] of Object.entries(T)) { for (const n of FAM[fam]) v.push('--' + n + ': ' + R(ink)); v.push('--cn-' + fam + '-line: ' + R(line), '--cn-' + fam + '-bg: ' + (o === 'grey' ? R('zinc-900') : R(HUE[fam] + '-950')) /* solid: the family's 950, nearest shade to the old 12% tint that keeps the colour (Zeni, 25 Dec 2026) */); }
        v.push('--cn-issue-bg: ' + R(o === 'soft' ? 'red-950' : 'red-900'), '--cn-issue-line: ' + R('red-700'), '--cn-issue-ink: ' + R(o === 'soft' ? 'red-400' : 'red-200'), '--cn-issue-halo: ' + R('red-700/20'), '--canvas-muted: ' + R('zinc-500'), '--canvas-node-grey: ' + R('zinc-400'));
        out.push(D + "[data-tf-cnode='" + o + "'] " + WRAP + ' { ' + v.join('; ') + '; }'); }
      return out; })(),
    /* Clickable numbers (NumLink, Zeni 20 Dec 2026): Light hover pill one step darker, slate-200, so it shows on the slate-50 row hover. Dark unchanged. */
    LT + ' .group:hover [data-num-pill="accent"], ' + LT + ' [data-num-pill="accent"]:hover { background-color: ' + R('slate-200') + ' !important; }',
    /* Switchers (Zeni, 18 Dec 2026): ONE look = the Relations tab's pills (bordered, chosen one outlined, count badge). Colour variants in review, Dark (tweak switchbg); 'now' sets nothing. */
    D + "[data-tf-switchbg='soft'] { --switch-active-bg: " + R('zinc-800') + "; --switch-active-border: " + R('zinc-600') + "; --switch-active-text: " + R('zinc-100') + "; --switch-bg: " + 'transparent' + "; --switch-border: " + R('zinc-800') + "; --switch-text: " + R('zinc-300') + "; --switch-hover-bg: " + R('zinc-900') + "; --switch-hover-border: " + R('zinc-600') + "; --switch-count-on-bg: " + R('zinc-600') + "; --switch-count-on-text: " + R('zinc-100') + "; --switch-count-bg: " + R('zinc-800') + "; --switch-count-text: " + R('zinc-400') + "; }",
    D + "[data-tf-switchbg='fill'] { --switch-active-bg: " + R('zinc-800') + "; --switch-active-border: " + R('zinc-800') + "; --switch-active-text: " + R('zinc-100') + "; --switch-bg: " + 'transparent' + "; --switch-border: " + R('zinc-800') + "; --switch-text: " + R('zinc-300') + "; --switch-hover-bg: " + R('zinc-900') + "; --switch-hover-border: " + R('zinc-700') + "; --switch-count-on-bg: " + R('zinc-600') + "; --switch-count-on-text: " + R('zinc-100') + "; --switch-count-bg: " + R('zinc-800') + "; --switch-count-text: " + R('zinc-400') + "; }",
    D + "[data-tf-switchbg='dim'] { --switch-active-bg: " + R('zinc-900') + "; --switch-active-border: " + R('zinc-700') + "; --switch-active-text: " + R('zinc-200') + "; --switch-bg: " + 'transparent' + "; --switch-border: " + R('zinc-800') + "; --switch-text: " + R('zinc-400') + "; --switch-hover-bg: " + R('zinc-925') + "; --switch-hover-border: " + R('zinc-700') + "; --switch-count-on-bg: " + R('zinc-700') + "; --switch-count-on-text: " + R('zinc-100') + "; --switch-count-bg: " + R('zinc-900') + "; --switch-count-text: " + R('zinc-400') + "; }",
    D + "[data-tf-switchbg='quiet'] { --switch-active-bg: " + 'transparent' + "; --switch-active-border: " + R('zinc-600') + "; --switch-active-text: " + R('zinc-100') + "; --switch-bg: " + 'transparent' + "; --switch-border: " + 'transparent' + "; --switch-text: " + R('zinc-400') + "; --switch-hover-bg: " + R('zinc-925') + "; --switch-hover-border: " + R('zinc-800') + "; --switch-count-on-bg: " + R('zinc-700') + "; --switch-count-on-text: " + R('zinc-100') + "; --switch-count-bg: " + R('zinc-800') + "; --switch-count-text: " + R('zinc-400') + "; }",
    /* zinc-925 cards, Dark (Zeni, 18 Dec 2026): ONLY where she asked — the Patch Overview gauge cards and the Vulnerability (New) CVE Overview (marked data-tf-cards925). Every other detail page keeps its cards as they were. */
    ...(() => {
      const ctx = ":not(:is([data-props-panel], [data-onboarding='ticket-properties'], [data-onboarding='right-sidebar'], [data-popup], .app-menu, [role='dialog'], [data-ai-card], [data-prop-accent]) *)";
      const A = ":is(div, section, article, li, a)[class~='border'][class*='border-[color:var(--detail-border'][class*='bg-[color:var(--page-background-color']:is(.rounded-lg, .rounded-xl):not(.shadow-lg, .shadow-md, .shadow-xl, .border-dashed, [data-ai-card], [data-tf-tone], [data-prop-accent], [data-kpi], [data-task-card], [data-relation-card], [data-approval-card])";
      const B = ":is(div, section, article, li, a):is([class^='bg-[color:var(--detail-surface'], [class*=' bg-[color:var(--detail-surface']):is(.rounded, .rounded-lg, .rounded-xl):not([class*='border-2'], [class*='detail-accent'], .shadow-lg)";
      return [
        /* Every plain outlined card on a details page wears the same dimmer line, and every KPI card there the 925 fill (Zeni, 20 Dec 2026). */
        D + ' :where([data-drawer]) ' + A + ctx + ':not(:hover):not(.react-flow *) { border-color: ' + R('zinc-900') + '; }',
        D + " [data-drawer] [data-kpi='']" + ctx + ' { --page-background-color: ' + R('zinc-925') + '; background-color: ' + R('zinc-925') + ' !important; }',
        D + ' ' + A + '[data-tf-cards925]' + ctx + ' { --page-background-color: ' + R('zinc-925') + '; background-color: ' + R('zinc-925') + ' !important; border-color: transparent !important; }',
        D + ' [data-tf-cards925] ' + A + ctx + ' { --page-background-color: ' + R('zinc-925') + '; background-color: ' + R('zinc-925') + ' !important; border-color: transparent !important; }',
        D + ' [data-tf-cards925] ' + B + ctx + ':not(' + A + ' *):not([data-kpi] *) { background-color: ' + R('zinc-925') + ' !important; }',
        D + ' [data-tf-cards925] [data-kpi]' + ctx + ' { --page-background-color: ' + R('zinc-925') + '; background-color: ' + R('zinc-925') + ' !important; border-color: transparent !important; }',
      ];
    })(),
    /* Card types, Dark only (Zeni, 25 Dec 2026). Light untouched, no hover touched. */
    // #5 #7 #18 #43 icon KPI cards (icon tile + label + big value) on every asset / procurement page: filled zinc-925, no line.
    D + " [data-drawer] :is(div, button).rounded-xl.p-4[class~='border']:has(> div > span.size-7[style]) { --page-background-color: " + R('zinc-925') + "; background-color: " + R('zinc-925') + " !important; border-color: transparent !important; }",
    // #28 option 1 + #32 preview cards (Affected Products / Files, BOM Vulnerable components / Licences …): outlined outside, inner rows stay filled.
    D + " [data-drawer] [data-tf-cards925][data-preview-card][data-preview-card][data-preview-card][data-preview-card][data-preview-card][data-preview-card][data-preview-card][data-preview-card] { --page-background-color: " + R('zinc-950') + "; background-color: transparent !important; border-color: " + R('zinc-900') + " !important; }",
    // #44 #46 chart cards with data inside (gauges, bars, Packages / Registry lists): outlined like Light, no fill.
    D + " [data-drawer] :is([data-kpi][data-tf-chart], [data-tf-cards925][data-chart-card][data-chart-card][data-chart-card][data-chart-card][data-chart-card][data-chart-card][data-chart-card][data-chart-card]) { --page-background-color: " + R('zinc-950') + "; background-color: transparent !important; border-color: " + R('zinc-900') + " !important; }",
    // Record card hover outline, every card-view card (Endpoint / Deployment / Remediation / Installation / Software tabs, all modules) — Zeni, 25–26 Dec 2026: two steps dimmer than zinc-200. Selected outline unchanged.
    D + " div.rounded-xl[class*='hover:border-[color:var(--detail-accent']:hover { border-color: " + R('zinc-400') + " !important; }",
    // #10 #12 Audit Trail entry hover (Zeni, 26 Dec 2026): zinc-800 instead of zinc-700 at 40%.
    D + " div.relative.flex.gap-3.rounded-lg[class*='-mx-2'][class*='hover:bg-[color:var(--dropdown-hover-background']:hover { background-color: " + R('zinc-900') + " !important; }", /* zinc-800 -> zinc-900 (Zeni, 27 Dec 2026) */
    // Properties panel, every module (Zeni, 26 Dec 2026): editable field hover zinc-800 (was zinc-700); card header icon zinc-300, same as its title (was zinc-400).
    D + " :is([data-onboarding='ticket-properties'], [data-props-panel]) [class*='hover:bg-[color:var(--detail-segment-active-bg']:hover { background-color: " + R('zinc-800') + " !important; }",
    D + " :is([data-onboarding='ticket-properties'], [data-props-panel]) svg[class*='text-[color:var(--detail-text,']:has(+ :is(h3, h4, span:not(:empty))) { color: " + R('zinc-300') + " !important; }",
    // Purchase › Purchase Details › Received Quantity chip value (Zeni, 26 Dec 2026): zinc-400 like other grid values.
    D + " table td span[class*='min-w-[24px]'][class*='text-[color:var(--detail-text-muted'] { color: " + R('zinc-400') + " !important; }",
    // #31 BOM application Description: filled zinc-925, no line.
    D + " [data-bom-desc] { background-color: " + R('zinc-925') + " !important; border-color: transparent !important; }",
    /* Calm record cards, Dark (Zeni, 20 Dec 2026), every details page: card outline, its divider, the inline tab line and the lifecycle divider one step dimmer (zinc-900); the small label over each value zinc-400 at 75% — dimmer, still 4.5:1. */
    D + ' [data-drawer] :has(> [data-rec-grid]):not(:hover) { border-color: ' + R('zinc-900') + ' !important; }',
    D + ' [data-drawer] :is([data-rec-grid], [data-dim-line]), ' + D + ' [data-drawer] .overflow-x-clip.border-b.px-6, ' + D + ' [data-drawer] .border-b:has(> .overflow-x-clip.px-6) { border-color: ' + R('zinc-900') + ' !important; }',
    D + ' [data-drawer] :is([data-rec-grid] > * > div:first-child, [data-dim-label]) { color: ' + R('zinc-500') + ' !important; }',
    /* Endpoint › Deployment: the same outlined View Configuration button as the Patch pages. */
    SEL + ' [data-view-config] { background-color: transparent !important; border: 1px solid var(--default-button-border); } ' + SEL + ' [data-view-config]:hover { background-color: var(--dropdown-hover-background) !important; }',
    D + ' { --checkbox-line: ' + R('zinc-600') + '; }',
    /* The icon tile at the top of those record cards, one step dimmer too: zinc-800 → zinc-900 (Zeni, 20 Dec 2026). */
    D + ' [data-drawer] :has(> [data-rec-grid]) > :not([data-rec-grid]) :is(.size-8, .size-9, .size-10):not(button, .rounded-full, [data-os-tint]) { background-color: ' + R('zinc-900') + ' !important; }',
    /* Zeni, 22 Dec 2026 (Dark only). (1) Grid ACTION icons in the last column, every grid (listings, admin, detail tabs): one step
       brighter, zinc-400 → zinc-300 — only the grey ones (a red delete keeps its red; hover keeps its own colour). */
    D + " tbody td:last-child :is(button, a):has(svg):not(:hover):not(:disabled):is([class^='text-[color:var(--detail-text-'], [class*=' text-[color:var(--detail-text-']) { color: " + R('zinc-300') + ' !important; }',
    /* (2) Filled like the listing filter buttons (zinc-900, no outline, zinc-300 icon, hover zinc-800): the Support Portal card's
       action buttons, and a detail page header's Status and Add Relation split buttons (its square icon buttons already are). */
    D + " [data-card-actions] button[class*='border'] { background-color: " + R('zinc-900') + ' !important; border-color: transparent !important; } ' + D + " [data-card-actions] button[class*='border']:not([class*='danger']) { color: " + R('zinc-300') + ' !important; } ' + D + " [data-card-actions] button[class*='border']:not(:disabled):hover { background-color: " + R('zinc-800') + ' !important; }',
    D + " [data-drawer] div.inline-flex.items-stretch.h-8:not(:is([data-props-panel], [data-popup]) *) > button[class*='border'] { background-color: " + R('zinc-900') + ' !important; border-color: transparent !important; color: ' + R('zinc-300') + ' !important; } ' + D + " [data-drawer] div.inline-flex.items-stretch.h-8:not(:is([data-props-panel], [data-popup]) *) > button[class*='border'] + button { border-left-color: " + R('zinc-800') + ' !important; } ' + D + " [data-drawer] div.inline-flex.items-stretch.h-8:not(:is([data-props-panel], [data-popup]) *) > button[class*='border']:hover { background-color: " + R('zinc-800') + ' !important; }',
    D + " [data-drawer] div.inline-flex.items-stretch.h-8.border:not(:is([data-props-panel], [data-popup]) *) { background-color: " + R('zinc-900') + ' !important; border-color: transparent !important; } ' + D + " [data-drawer] div.inline-flex.items-stretch.h-8.border:not(:is([data-props-panel], [data-popup]) *) > * + * { border-left-color: " + R('zinc-800') + ' !important; } ' + D + " [data-drawer] div.inline-flex.items-stretch.h-8.border:not(:is([data-props-panel], [data-popup]) *) > button:hover { background-color: " + R('zinc-800') + ' !important; }',
    /* Severity High vs Medium in Dark, APPROVED (Zeni, 22 Dec 2026): High orange-500, Medium yellow-400 (were orange-400 / yellow-500, too alike). Severity values only (SeverityShield reads --sev-ink-N); Critical, Low, status pills and priority flags stay as they are. */
    D + ' { --sev-ink-3: ' + R('orange-500') + '; --sev-ink-2: ' + R('yellow-400') + '; }',
    /* Small status dots that were yellow-700 (brownish) in Light → yellow-500, on every page. */
    /* ⚠️ Only when yellow IS the colour: a status whose own variable (--status-progress …) merely falls back to yellow keeps its dot (In Progress is blue, Zeni 22 Dec 2026). */
    LT + " span.rounded-full:empty:is(.size-1\\.5, .size-2, .size-2\\.5)[style*='--yellow-60']:not([style*='--status-']) { background-color: " + R('yellow-500') + " !important; }",
    D + "[data-tf-tabcard='rows'] :is([data-task-card], [data-relation-card], [data-approval-card]) { background-color: transparent !important; border-color: transparent !important; border-bottom-color: #1e1e21 !important; border-radius: 0 !important; } " + D + "[data-tf-tabcard='rows'] :is([data-task-card], [data-relation-card], [data-approval-card]):hover { background-color: #141416 !important; border-color: transparent !important; border-bottom-color: #1e1e21 !important; }",
    D + "[data-tf-tabcard='soft'] :is([data-task-card], [data-relation-card], [data-approval-card]) { background-color: transparent !important; border-color: #1e1e21 !important; } " + D + "[data-tf-tabcard='soft'] :is([data-task-card], [data-relation-card], [data-approval-card]):hover { background-color: " + R('zinc-925') + " !important; border-color: #27272a !important; }",
    D + "[data-tf-tabcard='rail'] :is([data-task-card], [data-relation-card], [data-approval-card]) { background-color: " + R('zinc-925') + " !important; border-color: transparent !important; box-shadow: inset 2px 0 0 #3f3f46 !important; } " + D + "[data-tf-tabcard='rail'] :is([data-task-card], [data-relation-card], [data-approval-card]):hover { background-color: #141416 !important; border-color: transparent !important; box-shadow: inset 2px 0 0 #71717b !important; }",
    D + ' :is([data-task-card], [data-relation-card]):hover { border-color: ' + R('zinc-700') + ' !important; }',
    LT + ' [data-approval-card]:hover { border-color: ' + R('slate-300') + ' !important; }',
    D + ' [data-approval-card]:hover { border-color: ' + R('zinc-700') + ' !important; }',
    D + " [data-approval-card] > div[class*='hover:bg-']:hover { background-color: " + R('zinc-900') + ' !important; }',
    /* Avatars in Light (Theme Final): the soft tile of the person's hue, letters in its 700 shade (800 for the warm light hues). */
    ...['red','orange','amber','yellow','lime','emerald','teal','cyan','sky','blue','indigo','violet','purple','fuchsia','pink','rose'].map(h => LT + " [data-av-hue='" + h + "'] { background-color: " + R(h + '-100') + ' !important; color: ' + R(h + (['amber','yellow','lime'].includes(h) ? '-800' : '-700')) + ' !important; }'),
    /* Status colours everywhere match the grid (17 Dec 2026, Zeni): In Progress blue, Pending and On Hold orange. */
    SEL + ' { --status-progress: var(--info-color); --status-pending: var(--orange-50); --status-hold: var(--orange-50); --status-done: var(--green-50); }',
    /* Request detail pass 3 (16 Dec 2026, Zeni). */
    SEL + ' [data-tf-only] { display: inline-flex !important; } ' + SEL + ' [data-tf-hide] { display: none !important; }',
    /* Urgency and Impact (17 Dec 2026, Zeni): a small 6px dot in the level colour (same as priority), neutral text. */
    SEL + " body { --lvl-1: var(--flag-low, var(--green-50)); --lvl-2: var(--flag-medium, var(--yellow-60)); --lvl-3: var(--flag-high, var(--orange-50)); --lvl-4: var(--flag-urgent, var(--red-60)); }",
    SEL + ' [data-lvl-dot] { width: 6px !important; height: 6px !important; }',
    D + ' [data-sub-line] { color: ' + R('zinc-500') + ' !important; }',
    SEL + " [class*='-space-x-'] > [data-av-hue]:not(:last-child) { margin-inline-end: -5px !important; } " + SEL + " [class*='-space-x-'] > [data-av-hue] { font-size: 8px !important; letter-spacing: 0; border: 2px solid var(--page-background-color) !important; box-sizing: content-box; }",
    D + ' [data-page-info] { --detail-text-secondary: ' + R('zinc-500') + '; --detail-text: ' + R('zinc-400') + '; }',
    /* Light accent decisions, in review (17 Dec 2026, Zeni). Palette shades only (a "400 at 12%" tile is written as a solid hex).
       Every text shade is the LIGHTEST that still reaches 4.5:1 on its own tile. Tiles: s50 = the 50 shade (like the SLA pills;
       grey uses slate-100 as SLA Met does) · s100 = the 100 shade · safe = 400 at 12%. */
    ...(() => {
      const F = { red: 'red', orange: 'orange', yellow: 'yellow', green: 'emerald', blue: 'blue', purple: 'violet', indigo: 'indigo', teal: 'teal', cyan: 'cyan', magenta: 'fuchsia', lime: 'lime', grey: 'slate', open: 'violet' };
      const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      const L = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
      const cr = (x, y) => { const p = L(x), q = L(y); return (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05); };
      const hx = (c) => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
      const tile = (f, k) => k === 'safe' ? PAL[f + '-400'].rgb.map(v => Math.round(v * 0.12 + 255 * 0.88)) : PAL[f + '-' + (k === 's50' && f === 'slate' ? '100' : k.slice(1))].rgb;
      const pick = (f, k, steps) => steps.find(st => cr(PAL[f + '-' + st].rgb, tile(f, k)) >= 4.5) || steps[steps.length - 1];
      const tiles = (k) => Object.entries(F).map(([n, f]) => '--tf-tile-' + n + ': ' + hx(tile(f, k)) + ';').join(' ');
      const ink = (k) => Object.entries(F).map(([n, f]) => '--tf-ink-' + n + ': ' + PAL[f + '-' + pick(f, k, ['600', '700', '800'])].hex + ';').join(' ');
      const dots = Object.entries(F).map(([n, f]) => '--tf-dot-' + n + ': ' + PAL[f + '-500'].hex + ';').join(' ');
      const K = (v) => LT + "[data-tf-lightpill='" + v + "'] body";
      const AV = ['red','orange','amber','yellow','lime','emerald','teal','cyan','sky','blue','indigo','violet','purple','fuchsia','pink','rose'];
      const av = (v, k) => AV.map(h => LT + "[data-tf-lightav='" + v + "'] [data-av-hue='" + h + "'] { background-color: " + hx(tile(h, k)) + ' !important; color: ' + PAL[h + '-' + pick(h, k, ['600', '700', '800'])].hex + ' !important; }');
      const out = [
        K('s50') + ' { ' + tiles('s50') + ' ' + ink('s50') + ' }',
        K('s50n') + ' { ' + tiles('s50') + ' ' + dots + ' }', LT + "[data-tf-lightpill='s50n'] [data-tf-pill] { color: " + R('slate-700') + ' !important; }',
        K('s100') + ' { ' + tiles('s100') + ' ' + ink('s100') + ' }',
        K('safe') + ' { ' + tiles('safe') + ' ' + ink('safe') + ' }',
        ...av('a50', 's50'), ...av('tile', 'safe'),
      ];
      for (const k of ['s50', 's100', 'safe']) console.log('Light pills ' + k + ': ' + Object.entries(F).map(([n, f]) => n + ' ' + pick(f, k, ['600', '700', '800'])).join(', '));
      return out; })(),
    /* Service request details pass (17 Dec 2026, Zeni). */
    ...(() => { const B = "[data-ai-card] button[style*='0.12) 0%'][style*='249, 17, 227']";
      const g = (p, base) => 'linear-gradient(90deg, ' + mix('blue-400', p, base) + ', ' + mix('violet-400', p, base) + ', ' + mix('fuchsia-400', p - 2, base) + ')';
      return [
        // stage / level badges: same box for selected and not; Dark selected = outlined, no fill
        SEL + ' [data-stage-badge] { border: 1px solid transparent; box-sizing: border-box; }',
        D + " [data-stage-badge='on'] { background: transparent !important; border-color: " + R('zinc-500') + ' !important; color: ' + R('zinc-200') + ' !important; }',
        // drag grip: quieter in both modes
        D + ' [data-grip] { color: ' + R('zinc-700') + ' !important; } ' + D + ' .group:hover > * > [data-grip], ' + D + ' [data-grip]:hover { color: ' + R('zinc-500') + ' !important; }',
        LT + ' [data-grip] { color: ' + R('slate-300') + ' !important; } ' + LT + ' [data-grip]:hover { color: ' + R('slate-400') + ' !important; }',
        // task meta line (Dark): one step brighter
        D + ' [data-task-meta] :is(span, button) { color: ' + R('zinc-300') + '; }',
        // service request item card (Dark): header filled, body on the page colour, section titles brighter
        D + ' [data-item-head] { background-color: ' + R('zinc-900') + '; border-radius: 8px 8px 0 0; } ' + D + ' [data-item-body] { background-color: transparent !important; } ' + D + ' [data-item-title] { color: ' + R('zinc-200') + ' !important; }',
        // dimmed page behind dialogs + side panels (Dark): strength in review
        ...[['v85', 0.85], ['v90', 0.9], ['v95', 0.95]].map(([k, a]) => D + "[data-tf-veil='" + k + "'] { --tf-veil: " + a + '; }'),
        // approval level / stage tab hover (Light), in review
        ...[['h50', R('slate-50')], ['h100', R('slate-100')], ['hwhite', '#ffffff']].map(([k, c]) => LT + "[data-tf-lvlhover='" + k + "'] [data-level-tab='']:hover { background-color: " + c + ' !important;' + (k === 'hwhite' ? ' border-color: ' + R('slate-200') + ' !important;' : '') + ' }'),
        // AI Summary filled buttons in Light, in review
        ...[['g10', 10, 16], ['g14', 14, 20], ['g18', 18, 24], ['g24', 24, 30]].map(([k, p, h]) => LT + "[data-tf-aibtn='" + k + "'] " + B + ' { background: ' + g(p, 'white') + ' !important; } ' + LT + "[data-tf-aibtn='" + k + "'] " + B + ':hover { background: ' + g(h, 'white') + ' !important; }'),
        // field states in Light, in review
        LT + "[data-tf-lfield='firm'] { --form-field-border: " + R('slate-300') + '; --field-border-color: ' + R('slate-300') + '; --field-border-hover: ' + R('slate-400') + '; --focus-color: ' + R('slate-500') + '; --field-ring: ' + R('slate-500/15') + '; }',
        LT + "[data-tf-lfield='blue'] { --field-border-hover: " + R('slate-300') + '; --focus-color: ' + R('blue-500') + '; --field-ring: ' + R('blue-500/15') + '; }',
      ]; })(),
    /* Detail drawers read as a side drawer (17 Dec 2026, Zeni): a line on the left edge and a soft dim over everything outside
       the drawer (a spread shadow, so the listing behind stays clickable). Dark strength in review (tweak ddim). */
    SEL + ' .fixed.right-0[data-drawer] { border-left: 1px solid var(--tf-dline) !important; box-shadow: 0 0 0 100vmax rgb(0 0 0 / var(--tf-ddim)), -12px 0 32px rgb(0 0 0 / 0.25) !important; }',
    LT + ' { --tf-dline: ' + R('slate-200') + '; --tf-ddim: 0.12; }',
    D + ' { --tf-dline: ' + R('zinc-700') + '; } ' + [['d30', 0.3], ['d45', 0.45], ['d60', 0.6]].map(([k, a]) => D + "[data-tf-ddim='" + k + "'] { --tf-ddim: " + a + '; }').join(' '),
    /* Dashboard in Light (17 Dec 2026, Zeni): no line under the section bar; widget header and border share one colour (in review). */
    LT + ' .dash-root .group > .grp-head { border-bottom-color: transparent !important; }',
    LT + ' .dash-root .dc-WidgetCard.tile.card:not(.note) { border-color: ' + R('slate-200') + ' !important; } ' + LT + ' .dash-root .dc-WidgetCard.tile.card:not(.note) .thead { background: ' + R('slate-75') + ' !important; border-bottom-color: transparent !important; box-shadow: none !important; }',
    /* Empty-state pictures on create forms, drawn for Dark (17 Dec 2026, Zeni): each light colour maps to its zinc step. */
    ...(() => { const E = D + ' [data-empty-art] '; const m = { '#F3F7FC': 'zinc-900', '#FFFFFF': 'zinc-800', '#F8FAFC': 'zinc-900', '#EBF5FF': 'zinc-800', '#E2E8F0': 'zinc-700', '#EEF2F6': 'zinc-700', '#CBD5E1': 'zinc-600' };
      return [...Object.entries(m).map(([h, z]) => E + "[fill='" + h + "'] { fill: " + R(z) + ' !important; }'),
        ...[['#CBD5E1', 'zinc-600'], ['#E2E8F0', 'zinc-700']].map(([h, z]) => E + "[stroke='" + h + "'] { stroke: " + R(z) + ' !important; }'),
        E + "circle[fill='#FFFFFF'] { fill: " + R('zinc-800') + ' !important; }',
        /* the + badge and other accent marks: a light zinc, not blue and not white (Zeni) */
        E + "[stroke*='chart-blue'], " + E + "[stroke*='blue-20'] { stroke: " + R('zinc-400') + ' !important; }', E + "[fill*='chart-blue'] { fill: " + R('zinc-400') + ' !important; }']; })(),
    /* ID pill in Light, one palette step darker (in review, 17 Dec 2026): slate-200; on a selected row slate-300 so it still shows. */
    LT + "[data-tf-idpill='fill2'] .tf-idpill { background-color: " + R('slate-200') + ' !important; } ' + LT + "[data-tf-idpill='fill2'] tr[data-row-on] .tf-idpill { background-color: " + R('slate-300') + ' !important; }',
    SEL + "[data-tf-idpill='outline'] .tf-idpill { background-color: transparent; box-shadow: inset 0 0 0 1px var(--default-button-border); }",
    SEL + "[data-tf-idpill='text'] .tf-idpill { background-color: transparent; padding-left: 0; padding-right: 0; }",
    SEL + "[data-tf-idpill='text'] .tf-idpill:hover { text-decoration: underline; text-underline-offset: 3px; }",
    SEL + "[data-tf-pages='outline'] button[aria-current='page'] { background-color: transparent; box-shadow: inset 0 0 0 1px var(--border-color-hover); }",
    SEL + "[data-tf-pages='solid'] button[aria-current='page'] { background-color: var(--primary-button-bg); color: var(--primary-button-text); }",
  ].join('\n');
})()}
/* ID pill text in Dark: one step calmer than the main action colour (Zeni). */
${D} { --id-pill-text: ${R('zinc-300')}; }
/* SLA pill looks (tweak panel). */
${SEL}[data-tf-sla='small'] [data-sla-pill] svg { width: 8px; height: 10px; opacity: .75; }
${SEL}:is([data-tf-sla='none'], [data-tf-sla='plain']) [data-sla-pill] svg { display: none; }
${SEL}[data-tf-sla='plain'] [data-sla-pill] { background-color: transparent !important; padding-left: 0; padding-right: 0; }
/* Left panel tone in Dark (tweak panel): 'subtle' puts it back one step darker. */
${D}[data-tf-rail='subtle'] { --nav-panel-bg: ${R('zinc-900')}; --nav-pill-selected: ${R('zinc-700')}; --nav-pill-hover: ${R('zinc-800')}; }
`;
css = css.replace('/* tier 1: primitives */\n' + prim, '/* tier 1: primitives */\n' + [...USED].filter(k => k !== 'white' && k !== 'black').sort((a, b) => { const [fa, sa] = a.split('-'), [fb, sb] = b.split('-'); return fa === fb ? sa - sb : fa.localeCompare(fb); }).map(k => '  --tw-' + k + ': ' + PAL[k].hex + ';').join('\n')) + extra;
{ const toMap = txt => Object.fromEntries(txt.split('\n').filter(l => l.includes(':')).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  const diff = (a, b) => { const A = toMap(a), B = toMap(b); return Object.entries(B).filter(([k, v]) => A[k] !== v).map(([k, v]) => '  ' + k + ': ' + v).join('\n'); };
  /* Declared on <body>, not <html>: chart code reads <html>, so it never sees these. Graphics drawn in the page (dashboards, KPI charts,
   * non-icon SVG outside a grid) are put back to today's values. Charts get their own colours later. Dark only. */
  const A0 = { ...toMap(semD), ...toMap(blocks.dark.join('\n')) };
  for (const [t, c] of ALT) { const q = D + "[data-tf-accent='" + t + "'] "; const B0 = { ...toMap(c.semD), ...toMap(c.blocks.dark.join('\n')) };
    const ch = new Set(Object.keys(B0).filter(k => A0[k] !== B0[k])); for (let i = 0; i < 3; i++) for (const k in B0) if (!ch.has(k) && [...ch].some(x => B0[k].includes('var(' + x + ')'))) ch.add(k);
    const put = M => [...ch].filter(k => M[k]).map(k => '  ' + k + ': ' + M[k]).join('\n');
    const tiles = Object.entries({ red: 'red', orange: 'orange', yellow: 'yellow', green: 'emerald', blue: 'blue', purple: 'violet', indigo: 'indigo', teal: 'teal', cyan: 'cyan', magenta: 'fuchsia', lime: 'lime' }).map(([n, f]) => '  --tf-tile-' + n + ': ' + ref(f + '-500', TILE[t]) + ';').join('\n')
      + '\n' + Object.entries({ red: 'red', orange: 'orange', yellow: 'yellow', green: 'emerald', blue: 'blue', purple: 'violet', indigo: 'indigo', teal: 'teal', cyan: 'cyan', magenta: 'fuchsia', lime: 'lime' }).map(([n, f]) => '  --tf-ink-' + n + ': ' + ref(f + '-' + SHADE[t][f]) + ';').join('\n')
      + '\n  --tf-tile-grey: ' + ref('zinc-500', TILE[t]) + ';\n  --tf-ink-grey: ' + ref('zinc-400') + ';'
      /* CVSS score and severity columns (were fixed colours) */
      + '\n' + Object.entries({ critical: 'red', high: 'orange', medium: 'yellow', low: 'emerald' }).map(([n, f]) => '  --sev-' + n + ': ' + ref(f + '-' + SHADE[t][f]) + ';').join('\n');
    css += '\n/* accent option ' + t + ' */\n' + q + 'body {\n' + put(B0) + '\n' + tiles + '\n}\n' + q + ':is(.dash-root, .recharts-wrapper, [data-tf-chart], svg:not(.lucide):not(tbody svg)) {\n' + put(A0) + '\n}\n'; } }
/* Solid shades instead of opacity (Zeni, 27 Dec 2026 — Review "Lines and fills, solid (Dark)" and "Lines and rings, solid (Light)").
 * Last in the file, so it wins. Dropdown / popup hover is ONE STEP LIGHTER than the popup fill (zinc-800 -> zinc-700). */
{ const P = " :is([class*='--dropdown-background'], .app-menu, [role='menu'], [role='listbox'], [data-radix-popper-content-wrapper] > *, [data-popup])";
  css += '\n/* solid shades, 27 Dec 2026 */\n'
    + D + ' { --dropdown-hover-background: var(--tw-zinc-700); --sem-surface-overlay-hover: var(--tw-zinc-700); --sem-surface-hover: var(--tw-zinc-800); --border: var(--tw-zinc-800); --field-ring: var(--tw-zinc-700) !important; --ai-p-line: var(--tw-zinc-800); --canvas-halo: var(--tw-zinc-800) !important; --field-disabled-bg: var(--tw-zinc-800); }\n'
    + D + P + ' { --dropdown-hover-background: var(--tw-zinc-700); --grid-row-hover: var(--tw-zinc-700); --detail-surface: var(--tw-zinc-700); }\n' /* popup hover = 1 step lighter than the zinc-800 popup (Zeni, 28 Dec 2026, final) */
    + D + P + " :is(input[type='checkbox']:not(:checked):not(:indeterminate), [data-cb='']) { border-color: var(--tw-zinc-500) !important; }\n" /* unchecked box outline in popups zinc-500 (Zeni) */
    + D + ' [data-dp] [data-dp-divider] { border-color: var(--tw-zinc-700) !important; }\n'
    + SEL + ":not([data-theme='dark-theme']) { --border: var(--tw-slate-200); --field-ring: var(--tw-slate-200) !important; --ai-p-line: var(--tw-slate-200); --canvas-halo: var(--tw-slate-200) !important; --nav-pill-hover: var(--tw-slate-100); }\n";
}
/* 27 Dec 2026 (Zeni), later: Light agent card on the asset properties panel slate-75 (icon tile stays slate-100);
 * Dark icon buttons (filled or outlined, every page) draw their icon zinc-300, not zinc-500. Coloured icons keep their colour. */
css += '\n/* 27 Dec 2026 later */\n'
  + SEL + ":not([data-theme='dark-theme']) [data-agent-card] { background-color: var(--tw-slate-75) !important; }\n"
  /* Support Portal builder rail, Dark: hover tile zinc-900 (Zeni, 28 Dec 2026). */
  + D + " [data-sp-rail] > button:not([aria-pressed='true']):hover { background-color: var(--tw-zinc-900) !important; }\n"
  /* Light: ID pills everywhere use the listing's ID pill text (slate-900), never link blue (Zeni, 27 Dec 2026). */
  + SEL + ":not([data-theme='dark-theme']) { --id-pill-text: var(--tw-slate-900); }\n"
  + D + " button:is(.size-7, .size-8, .size-9, .h-8.w-8, .h-9.w-9):not(:disabled):not([class*='red']):not([class*='green']):not([class*='amber']):not([class*='page-link']) > svg.lucide:not([class*='red']):not([class*='green']):not([class*='amber']):not([class*='yellow']):not([class*='orange']):not([class*='page-link']) { color: var(--tw-zinc-300) !important; }\n";
/* Form Rule editor, Dark (Zeni, 28 Dec 2026). Hover colours are left alone (rest-state rules use :not(:hover)).
 * 1 step panels (Rule details / When / Check if / Then / Reverse) and the Help guide panel = zinc-925;
 * 2 Help guide topic cards = zinc-925 (the Example block keeps the page colour);
 * 3 summary cards = their title family's 500 at 12% (Similar: yellow, Conflict: red);
 * 4 the info popup under a card = zinc-900;
 * 5 Similar rules / Resolve conflicts drawers: second-layer panels zinc-900 -> zinc-925;
 * 6 the action-row conflict button draws its icon in the delete icon's red. */
css += '\n/* Form Rule editor, 28 Dec 2026 */\n'
  + D + ' [data-fr-panel] { background-color: var(--tw-zinc-925) !important; }\n'
  + D + ' [data-fr-help], ' + D + ' [data-fr-help] section > .sticky { background-color: var(--page-background-color) !important; }\n' /* panel = page colour, cards 925 (Zeni) */
  + D + ' [data-fr-topic]:not(:hover) { background-color: var(--tw-zinc-925) !important; }\n'
  + D + " [data-fr-card='similar']:not(:hover) { background-color: color-mix(in srgb, var(--tw-yellow-500) 12%, transparent) !important; }\n"
  + D + " [data-fr-card='similar']:hover { background-color: color-mix(in srgb, var(--tw-yellow-500) 15%, transparent) !important; }\n" /* hover lighter than the old solid yellow-900 (Zeni) */
  + D + " [data-fr-card='conflicts']:not(:hover) { background-color: color-mix(in srgb, var(--tw-red-500) 12%, transparent) !important; }\n"
  + D + ' :is([data-fr-intro], [data-fr-intro-caret]) { background-color: var(--tw-zinc-900) !important; }\n'
  /* its words were white / white at 80% and its dots page-colour at 50% (invisible on zinc-900): solid shades instead */
  + D + ' [data-fr-intro] [data-fr-intro-title] { color: var(--tw-zinc-200) !important; }\n'
  + D + ' [data-fr-intro] [data-fr-intro-text] { color: var(--tw-zinc-300) !important; }\n'
  + D + ' [data-fr-intro] [data-fr-intro-dot] { background-color: var(--tw-zinc-500) !important; }\n'
  + D + ' [data-fr-intro] [data-fr-intro-ok] { background-color: var(--primary-button-bg) !important; color: var(--primary-button-text) !important; }\n' /* Got it = primary (Zeni) */
  + SEL + ' [data-fr-simbanner] { background-color: var(--yellow-05) !important; border-color: var(--yellow-30) !important; } ' + SEL + ' [data-fr-simbanner] :is(div, p, svg) { color: var(--yellow-90) !important; }\n' /* similar-rules banner = the Similar card's yellow (Zeni, 28 Dec 2026) */
  + D + " [data-fr-simbanner] { background-color: color-mix(in srgb, var(--tw-yellow-500) 12%, transparent) !important; }\n"
  + SEL + ":not([data-theme='dark-theme']) .pill-track:not([data-seg]) { border-radius: 4px !important; } " + SEL + ":not([data-theme='dark-theme']) .pill-track:not([data-seg]) > button { border-radius: 3px !important; }\n" /* Light pill track corners 4px like Dark (Zeni, 28 Dec 2026) */
  + D + " .dash-root button.listing-toggle { border-color: transparent !important; color: var(--tw-zinc-300) !important; } " + D + " .dash-root button.listing-toggle:not(:hover) { background-color: var(--tw-zinc-925) !important; } " + D + " .dash-root .bhead .bh-right button:not(.ai-chip) { border-color: transparent !important; color: var(--tw-zinc-300) !important; border-radius: 4px !important; } " + D + " .dash-root .bhead .bh-right button:not(.ai-chip):not(:hover) { background-color: var(--tw-zinc-925) !important; } " + D + " .dash-root .bhead .bh-right button:not(.ai-chip) svg { color: var(--tw-zinc-300) !important; }\n" /* dashboard header buttons = the listing toolbar buttons (Dark, Zeni 28 Dec 2026) */
  + D + " :is([data-admin-scroll], [data-admin-nav-panel]) { --detail-text-muted: var(--tw-zinc-400); --detail-text-secondary: var(--tw-zinc-400); }\n" /* admin pages, Dark: muted text zinc-400 for AA (Zeni, 28 Dec 2026) */
  + SEL + " [data-tpl-hover] { background-color: rgb(0 0 0 / 0.45) !important; } " + SEL + " [data-tpl-hover] [data-tpl-use] { background-color: #ffffff !important; color: var(--tw-zinc-900) !important; box-shadow: 0 1px 3px rgb(0 0 0 / 0.3) !important; } " + SEL + " [data-tpl-hover] [data-tpl-use]:hover { background-color: var(--tw-slate-100) !important; }\n" /* template hover: dim the picture, white button, any theme (Zeni, 28 Dec 2026) */
  + D + ' [data-fr-l2] { background-color: var(--tw-zinc-925) !important; }\n'
  /* :is(#…, svg) lends ID weight so it beats the every-icon-button zinc-300 rule above. */
  + D + ' [data-fr-warn] > svg:is(#fr-warn, svg) { color: var(--detail-tag-danger-text) !important; }\n';
/* Listing grid hovers, Dark (Zeni, 29 Dec 2026): the editable value in a cell = zinc-800 (was zinc-700),
 * a column header = zinc-900 (was zinc-700). Grid only; popups keep zinc-700. */
css += '\n/* grid hovers, 29 Dec 2026 */\n'
  + D + " table:has(> thead[data-grid-head]) > tbody [class~='group/cell'] > button:hover { background-color: var(--tw-zinc-800) !important; }\n"
  + D + " thead[data-grid-head] th:hover { background-color: var(--tw-zinc-900) !important; }\n";
fs.writeFileSync(OUT, css); fs.writeFileSync(path.join(__dirname, 'report.json'), JSON.stringify(report));
console.log('written', OUT, 'primitives', USED.size, 'light', blocks.light.length, 'dark', blocks.dark.length, 'dash', blocks.dashLight.length, blocks.dashDark.length);
// contrast of the semantic text tokens on the semantic surfaces
const rgbOf = spec => PAL[spec.split('/')[0]].rgb;
for (const i of [0, 1]) for (const tx of ['text-primary', 'text-secondary', 'text-muted', 'text-faint', 'text-link']) console.log(i ? 'Dark ' : 'Light', tx.padEnd(15), ['surface-canvas', 'surface-nav', 'surface-fill'].map(sf => sf.slice(8) + ' ' + contrast(rgbOf(SEM[tx][i]), rgbOf(SEM[sf][i])).toFixed(1)).join('  '));
for (const i of [0, 1]) for (const st of ['danger', 'warning', 'success', 'info', 'neutral']) console.log(i ? 'Dark ' : 'Light', ('tag ' + st).padEnd(15), contrast(rgbOf(SEM['status-' + st + '-text'][i]), rgbOf(SEM['status-' + st + '-bg'][i])).toFixed(1));

for (const i of [0, 1]) console.log(i ? 'Dark  chart' : 'Light chart', Object.entries(CHART).filter(([k]) => /cat|status/.test(k)).map(([k, v]) => k.replace('status-', 's:') + ' ' + v[i] + ' ' + contrast(rgbOf(v[i]), rgbOf(SEM['surface-canvas'][i])).toFixed(1)).join(' | '));
