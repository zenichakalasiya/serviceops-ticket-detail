// Reads every colour variable the Black Final theme defines, with its resolved value in Light and Dark.
import { chromium } from 'file:///C:/Users/Zeni%20Chakalasiya/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const BASE = 'http://localhost:5200/serviceops-ticket-detail/';
const b = await chromium.launch({ channel: 'chrome', headless: true });
const out = {};
for (const theme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(t => { localStorage.setItem('appPalette', 'black-final'); localStorage.setItem('appTheme', t); }, theme);
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('PAGEERR', e.message.slice(0, 120)));
  await p.goto(BASE + '#/dashboard', { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(4000);
  await p.goto(BASE + '#/request', { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(2500);
  out[theme] = await p.evaluate((theme) => {
    const html = new Set(), dash = new Set(), hard = [];
    const walk = rules => { for (const r of rules) { if (r.cssRules && !r.selectorText) { walk(r.cssRules); continue; } const sel = r.selectorText || ''; if (!/data-palette=.mono/.test(sel)) { if (r.cssRules) walk(r.cssRules); continue; }
      const isDash = /\.dash-root/.test(sel);
      for (let i = 0; i < r.style.length; i++) { const n = r.style[i]; const v = r.style.getPropertyValue(n); if (n.startsWith('--')) (isDash ? dash : html).add(n); else if (/#[0-9a-f]{3,8}\b|rgba?\(/i.test(v)) hard.push(sel.slice(0, 140) + ' { ' + n + ': ' + v + ' }'); } } };
    for (const ss of document.styleSheets) { try { walk(ss.cssRules); } catch (e) {} }
    const cs = getComputedStyle(document.documentElement); const H = {}; for (const n of html) H[n] = cs.getPropertyValue(n).trim();
    const probe = document.createElement('div'); probe.className = 'dash-root'; if (theme === 'dark') probe.setAttribute('data-theme', 'dark'); probe.style.display = 'none'; document.body.appendChild(probe);
    const ds = getComputedStyle(probe); const D = {}; for (const n of dash) D[n] = ds.getPropertyValue(n).trim();
    return { attrs: [...document.documentElement.attributes].map(a => a.name + '=' + a.value).join(' '), H, D, hard };
  }, theme);
  console.log(theme, out[theme].attrs, 'html vars', Object.keys(out[theme].H).length, 'dash vars', Object.keys(out[theme].D).length, 'hard', out[theme].hard.length);
  await ctx.close();
}
fs.writeFileSync(new URL('./dump.json', import.meta.url), JSON.stringify(out, null, 1));
await b.close();
