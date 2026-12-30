import { chromium } from 'file:///C:/Users/Zeni%20Chakalasiya/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright-core/index.mjs';
const D = 'C:/Users/Zeni Chakalasiya/AppData/Local/Temp/claude/s/693923300707/scratchpad/tf/gallery2/';
const b = await chromium.launch({ channel: 'chrome', headless: true }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto('file:///' + encodeURI(D) + 'index.html'); await p.waitForTimeout(1000); await p.screenshot({ path: D + 'look-lab.png' });
await p.click('[data-f="listing--change"]'); await p.waitForSelector('.shot img'); await p.click('[data-view=two]'); await p.waitForFunction(() => document.querySelectorAll('.shot img').length === 2); console.log('images ok');
await b.close();
