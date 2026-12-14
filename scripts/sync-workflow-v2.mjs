#!/usr/bin/env node
/* Copies the Linear + Node workflow builder (D:\Motadata\Workflow_Sidebar_scroll) into
 * public/workflow-v2/, unchanged, and adds ONE link + ONE script to the head of its two pages:
 * serviceops-host.css / serviceops-host.js, which give it this product's font and theme colours
 * and hide the parts our own chrome replaces. Nothing else in the copy is edited, so every
 * behaviour is the source's. Re-run after the source changes:
 *
 *   node scripts/sync-workflow-v2.mjs [sourceDir]
 *
 * The two host files live in public/workflow-v2/ and are never overwritten by this script. */
import fs from 'node:fs';
import path from 'node:path';

const SRC = process.argv[2] || 'D:/Motadata/Workflow_Sidebar_scroll';
const OUT = path.resolve('public/workflow-v2');
const FILES = [
  'workflow-canvas.html', 'workflow-app.js', 'workflow-chrome.js', 'workflow-chrome.css',
  'workflow-nodes.css', 'workflow-popover.js', 'workflow-popover.css', 'workflow-reshape.js',
  'workflow-skeleton.js', 'workflow-skeleton.css',
];
const DIRS = ['assets', 'linear'];

fs.mkdirSync(OUT, { recursive: true });
for (const f of FILES) fs.copyFileSync(path.join(SRC, f), path.join(OUT, f));
for (const d of DIRS) fs.cpSync(path.join(SRC, d), path.join(OUT, d), { recursive: true });

/* Colour only: the source hard-codes its accent blue (#3d8bd0, its hover #3279ba and rgba tints of it) in
   its stylesheets. Point each at a variable whose fallback is that same blue, so the Blue theme is
   pixel-identical and serviceops-host.css can give it the product's accent. Stylesheets only — scripts
   and markup are not touched. */
const recolour = (file) => {
  const p = path.join(OUT, file);
  let css = fs.readFileSync(p, 'utf8');
  css = css
    .replace(/#3d8bd0\b/gi, 'var(--so-accent,#3d8bd0)')
    .replace(/#3279ba\b/gi, 'var(--so-accent-2,#3279ba)')
    .replace(/rgba\(\s*61\s*,\s*139\s*,\s*208\s*,\s*([0-9.]+)\s*\)/g,
      (_, a) => `color-mix(in srgb,var(--so-accent,#3d8bd0) ${Math.round(parseFloat(a) * 1000) / 10}%,transparent)`);
  fs.writeFileSync(p, css);
};
for (const f of ['workflow-nodes.css', 'workflow-popover.css', 'workflow-chrome.css', 'workflow-skeleton.css', 'linear/node-skin.css']) recolour(f);

const inject = (file, prefix) => {
  const p = path.join(OUT, file);
  let html = fs.readFileSync(p, 'utf8');
  const tag = `<link rel="stylesheet" href="${prefix}serviceops-host.css"><script src="${prefix}serviceops-host.js"></script>`;
  if (!html.includes('</head>')) throw new Error(`no </head> in ${file}`);
  html = html.replace('</head>', `${tag}\n</head>`);
  fs.writeFileSync(p, html);
};
inject('workflow-canvas.html', '');
inject('linear/index.html', '../');

for (const f of ['serviceops-host.css', 'serviceops-host.js'])
  if (!fs.existsSync(path.join(OUT, f))) console.warn(`⚠ ${f} is missing from public/workflow-v2/`);
console.log(`Copied ${SRC} → ${OUT}`);
