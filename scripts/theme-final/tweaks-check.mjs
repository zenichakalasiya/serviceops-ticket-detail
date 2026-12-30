// Opens the Tweaks panel on Theme Final and clicks every option once; reports page errors. Screenshots a few states.
import { chromium } from 'file:///C:/Users/Zeni%20Chakalasiya/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright-core/index.mjs';
const DIR = 'C:/Users/Zeni Chakalasiya/AppData/Local/Temp/claude/s/693923300707/scratchpad/tf/shots/';
const b = await chromium.launch({ channel: 'chrome', headless: true }); let errs = 0;
for (const theme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(t => { localStorage.setItem('appPalette', 'theme-final'); localStorage.setItem('appTheme', t); localStorage.removeItem('themeFinalTweaks2'); }, theme);
  const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('PAGEERR', e.message.slice(0, 160)); });
  await p.goto('http://localhost:5200/serviceops-ticket-detail/#/request', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
  // profile menu: is the theme track cut?
  await p.locator('header button, [class*="avatar"]').last().click().catch(() => {});
  await p.getByText('Colour theme').waitFor({ timeout: 4000 }).catch(() => {});
  const cut = await p.evaluate(() => { const t = document.querySelector('[aria-label="Colour theme"]'); if (!t) return 'menu not found'; const r = t.getBoundingClientRect(); return [...t.children].map(c => { const k = c.getBoundingClientRect(); return c.textContent + (k.right > r.right + 1 || c.scrollWidth > c.clientWidth ? ' CUT' : ' ok'); }).join(' | '); });
  console.log(theme, 'theme track:', cut); await p.screenshot({ path: DIR + `tw-${theme}-profile.png` }); await p.keyboard.press('Escape'); await p.mouse.click(700, 500);
  await p.getByRole('button', { name: 'Tweaks' }).click(); await p.waitForTimeout(400);
  const groups = await p.locator('[role=radiogroup][aria-label]').evaluateAll(els => els.filter(e => e.closest('.fixed')).map(e => e.getAttribute('aria-label') + ': ' + e.children.length));
  console.log(theme, 'groups', groups.join(' | '));
  await p.screenshot({ path: DIR + `tw-${theme}-panel.png` });
  const n = await p.locator('.fixed [role=radio]').count();
  for (let i = 0; i < n; i++) { await p.locator('.fixed [role=radio]').nth(i).click(); await p.waitForTimeout(120); }
  console.log(theme, 'clicked', n, 'options, errors so far', errs);
  // one alternative set for a screenshot
  for (const name of ['Tint, coloured text', 'Bars on tint', 'Small icon', 'Soft pill']) await p.locator('.fixed [role=radio]', { hasText: name }).first().click().catch(() => {});
  await p.getByRole('button', { name: 'Close tweaks' }).click(); await p.waitForTimeout(300); await p.screenshot({ path: DIR + `tw-${theme}-alt.png` });
  for (const pg of ['change', 'vm-cves']) { await p.goto('http://localhost:5200/serviceops-ticket-detail/#/' + pg, { waitUntil: 'networkidle' }); await p.waitForTimeout(2000); }
  await ctx.close();
}
console.log('page errors', errs); await b.close();
