// node shots.mjs <palette> <pagesCsv|all> : screenshots + a text-contrast scan of each page, Light and Dark.
import { chromium } from 'file:///C:/Users/Zeni%20Chakalasiya/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const DIR = 'C:/Users/Zeni Chakalasiya/AppData/Local/Temp/claude/s/693923300707/scratchpad/tf/';
const palette = process.argv[2] || 'theme-final';
const ALL = ['request', 'problem', 'change', 'release', 'hardware-assets', 'software-assets', 'non-it-assets', 'consumable-assets', 'software-licenses', 'contracts', 'purchases', 'cmdb', 'patches', 'patch-deployments', 'endpoints', 'vulnerabilities', 'detected-cves', 'vm-dashboard', 'vm-endpoints', 'vm-cves', 'vm-vulnerabilities', 'bom-dashboard', 'bom-applications', 'bom-software', 'bom-ai', 'bom-vulnerabilities', 'software-meter', 'projects', 'my-approvals', 'automatic-patch-tests', 'automatic-patch-deployments', 'package-deployments', 'registry-deployments', 'knowledge', 'tasks', 'reports', 'my-team', 'compliance-dashboard', 'compliance-rules', 'compliance-policies', 'compliance-endpoints', 'dashboard', 'dashboards'];
const pages = !process.argv[3] || process.argv[3] === 'all' ? ALL : process.argv[3].split(',');
const shot = process.argv[4] !== 'noshot'; const mode = process.argv[5] || 'page';
fs.mkdirSync(DIR + 'shots', { recursive: true });
const b = await chromium.launch({ channel: 'chrome', headless: true }); const res = {};
for (const theme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(([p, t]) => { localStorage.setItem('appPalette', p); localStorage.setItem('appTheme', t); }, [palette, theme]);
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('PAGEERR', theme, e.message.slice(0, 140)));
  for (const pg of pages) {
    await p.goto('http://localhost:5200/serviceops-ticket-detail/#/' + pg, { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.reload({ waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(2200);
    let tag = pg; if (mode === 'drawer') { const c = p.locator('tbody tr').first().locator('td').nth(2); if (await c.count()) { await c.click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(2500); } tag = pg + '-drawer'; }
    if (mode === 'popups') { tag = pg + '-popups'; await p.getByRole('button', { name: /Filters/ }).first().click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(900); }
    if (shot) await p.screenshot({ path: `${DIR}shots/${palette}-${theme}-${tag}.png` });
    res[theme + ':' + pg] = await p.evaluate(() => {
      const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (m) { const a = m[1].split(/[,\s/]+/).map(Number); return [a[0], a[1], a[2], a[3] == null || isNaN(a[3]) ? 1 : a[3]]; } const k = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?/); if (k) return [k[1] * 255, k[2] * 255, k[3] * 255, k[4] == null ? 1 : +k[4]]; return null; };
      const over = (f, bg) => [0, 1, 2].map(i => f[i] * f[3] + bg[i] * (1 - f[3]));
      const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const bgOf = el => { const st = []; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage && s.backgroundImage !== 'none') return null; const c = parse(s.backgroundColor); if (c && c[3] > 0) { st.push(c); if (c[3] >= 0.999) break; } } let base = [255, 255, 255]; for (let i = st.length - 1; i >= 0; i--) base = over(st[i], base); return base; };
      const fails = {}; let n = 0, bad = 0; const hx = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const t = w.currentNode; if (!t.nodeValue.trim()) continue; const el = t.parentElement; const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight) continue; const s = getComputedStyle(el); if (s.visibility === 'hidden' || +s.opacity < 0.3) continue; if (el.closest('[disabled],[aria-disabled=true]')) continue;
        const bg = bgOf(el); const f = parse(s.color); if (!bg || !f) continue; const fg = over(f, bg); const a = lum(fg), c = lum(bg); const cr = (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05); const px = parseFloat(s.fontSize); const big = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700); n++;
        if (cr < (big ? 3 : 4.5)) { bad++; const k = hx(fg) + ' on ' + hx(bg); (fails[k] = fails[k] || { n: 0, cr: cr.toFixed(2), eg: t.nodeValue.trim().slice(0, 28) }).n++; } }
      return { n, bad, fails };
    });
  }
  await ctx.close();
}
await b.close();
fs.writeFileSync(`${DIR}scan-${palette}.json`, JSON.stringify(res, null, 1));
for (const theme of ['light', 'dark']) { let n = 0, bad = 0; const agg = {}; for (const [k, v] of Object.entries(res)) { if (!k.startsWith(theme)) continue; n += v.n; bad += v.bad; for (const [pair, o] of Object.entries(v.fails)) { (agg[pair] = agg[pair] || { n: 0, cr: o.cr, eg: o.eg, pg: k.split(':')[1] }).n += o.n; } }
  console.log(`\n${palette} ${theme}: ${bad} of ${n} text runs below AA (${(bad / n * 100).toFixed(1)}%)`); console.log(Object.entries(agg).sort((a, b) => b[1].n - a[1].n).slice(0, 14).map(([k, o]) => `  ${String(o.n).padStart(4)}  ${k}  ${o.cr}:1  "${o.eg}" (${o.pg})`).join('\n')); }
