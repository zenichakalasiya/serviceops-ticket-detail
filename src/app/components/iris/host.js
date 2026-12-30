/**
 * Iris host — the ONE seam between the transplanted Iris panel and this app.
 *
 * Iris (src/iris/iris-core.js) is the reference build's own AI panel, kept as the plain
 * script it was written as: global functions, inline `onclick=` handlers, innerHTML
 * rendering. It reads the dashboard through a handful of globals the reference page
 * used to own (`WIDGETS`, `dashState`, `DASH_GROUPS`…) and calls a few host functions
 * (`pickDash`, `awAdd`, `toast`…). This module provides exactly those, live, from our
 * store and router — so Iris answers about the board in front of you, and what it
 * builds lands on that board.
 *
 * Everything ServiceOps-specific Iris SAYS is grounded here (`IRIS.facts()`): numbers
 * are read off the board's own tiles, never invented in the copy.
 *
 * IN THIS PRODUCT (17 Dec 2026, Zeni): copied from the Dashboard v2 prototype
 * (zenichakalasiya/ServiceOps_Dashboard_v2, src/iris/). iris-core.js and iris-markup.html are
 * UNCHANGED; iris.css only had `data-theme` renamed to `data-iris-theme`, because our
 * <html data-theme> holds the dev's "dark-theme" value. This file is that prototype's host.js,
 * re-pointed at our ported Dashboard store and our HASH routes. Change things here, never in
 * the three copied files, so a re-copy from the prototype stays a plain copy.
 */
import { store, toast, createDashboard, addBuiltTile } from '../dashboard/store.js'
import { chart, kpi, shortcut } from '../dashboard/data/mock.js'
import { chartData } from '../dashboard/data/records.js'
import css from './iris.css?inline'
import markup from './iris-markup.html?raw'
import core from './iris-core.js?raw'

/* our routes are hash routes: #/dashboard/<id> */
const routeDashId = () => (location.hash.match(/^#\/dashboard\/([^/?#]+)/) || [])[1] || null
const goHash = (h) => { if (location.hash !== h) location.hash = h }

/* ── the board in front of you ───────────────────────────────────────────────────── */
function board() {
  const id = routeDashId()
  return store.dashboards.find((d) => d.id === id)
    || store.dashboards.find((d) => d.default && !d.archived)
    || store.dashboards.find((d) => !d.archived)
}
const tiles = () => (board()?.tiles || [])
const live = () => store.dashboards.filter((d) => !d.archived && d.enabled !== false)

/* A tile's labelled values, whatever kind it is: legacy charts carry labels+series,
   spec-driven kinds recompute from records, KPIs are one number. */
function itemsOf(t) {
  if (t.type === 'kpi') return [[t.title, Number(t.value) || 0]]
  if (t.type !== 'chart') return []
  let c = t.chart || {}
  if (c.spec) { try { c = { ...c, ...chartData(c.spec) } } catch { /* a spec this engine cannot read */ } }
  const labels = c.labels || [], s0 = (c.series || [])[0]
  if (!s0 || !Array.isArray(s0.values)) return []
  return labels.map((l, i) => [String(l), Number(s0.values[i]) || 0])
}
const KIND = (t) => t.type === 'kpi' ? 'kpi' : t.type === 'shortcut' ? 'list' : t.type === 'text' ? 'note'
  : (t.chart?.spec?.kind || t.chart?.kind || 'chart')
const plain = (s) => String(s || '').replace(/<[^>]*>/g, '')

/* The board's facts, computed once per question. Field names say what they are; the
   copy in iris-core.js only phrases them. */
function facts() {
  const ts = tiles().filter((t) => t.type !== 'text')
  const k = ts.filter((t) => t.type === 'kpi')
  const find = (re) => k.find((t) => re.test(t.title))
  const val = (t) => (t ? `${t.value}${t.unit || ''}` : null)
  const num = (t) => (t ? Number(t.value) : null)
  const SEV = { bad: 0, warn: 1, good: 2 }
  // every KPI that moved, worst first — the "counters" the reference ranks
  const metrics = k.filter((t) => t.delta).map((t) => ({
    n: plain(t.title), v: val(t), d: (t.delta.dir === 'down' ? -1 : 1) * (Number(t.delta.pct) || 0),
    bad: t.status === 'bad' || t.status === 'warn', status: t.status || 'good',
    def: t.info ? t.info.replace(/\.$/, '').replace(/^./, (c) => c.toLowerCase()) : 'a counter on this dashboard',
    src: plain(t.title),
  })).sort((a, b) => (SEV[a.status] ?? 3) - (SEV[b.status] ?? 3) || Math.abs(b.d) - Math.abs(a.d))
  // the biggest single slice/bar on any chart
  let top = null
  ts.filter((t) => t.type === 'chart').forEach((t) => {
    const best = itemsOf(t).slice().sort((a, b) => b[1] - a[1])[0]
    if (best && (!top || best[1] > top.v)) top = { w: plain(t.title), n: best[0], v: best[1] }
  })
  const open = find(/^open requests$|^open requests?\b(?!.*by)/i)
  const overdue = find(/overdue/i), unassigned = find(/unassigned/i), sla = find(/sla/i)
  return {
    dash: board()?.name || 'Dashboard', cat: board()?.category || '', n: ts.length,
    time: store.timeFilter?.label || 'Today',
    open: num(open), overdue: num(overdue), unassigned: num(unassigned),
    sla: val(sla), slaBad: !!sla && sla.status !== 'good',
    kpis: k.map((t) => ({ n: plain(t.title), v: val(t), status: t.status || 'good' })),
    metrics, top,
    widget: (ts[Math.min(2, ts.length - 1)] || {}).title || null,
  }
}

/* ── things Iris can DO ──────────────────────────────────────────────────────────── */
function go(name) {
  const d = live().find((x) => x.name === name)
  if (!d) return false
  goHash(`#/dashboard/${d.id}`)
  return true
}
function createDash({ name, cat, sec }) {
  const d = createDashboard({ name, access: sec === 'Private' ? 'private' : 'public', category: cat })
  return d
}
function deleteDash(name) {
  const i = store.dashboards.findIndex((d) => d.name === name && d.mine)
  if (i < 0) return false
  const [d] = store.dashboards.splice(i, 1)
  if (routeDashId() === d.id) goHash('#/dashboard')
  return true
}

/* What a built widget becomes on OUR board. `vis` is the reference's visual name
   (hbars · line · donut · big · rows); `series` is optional named lines. */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const seeded = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 9973; return () => (h = (h * 16807) % 2147483647) / 2147483647 }
const GROUPS = {
  priority: ['Urgent', 'High', 'Medium', 'Low'], status: ['Open', 'In Progress', 'Pending', 'Resolved'],
  technician: ['Priya Nair', 'Rahul Shah', 'Sneha Iyer', 'Vikram D.', 'Aarav Mehta'],
  'technician group': ['Service Desk', 'Network', 'Hardware', 'Access'],
  category: ['Hardware', 'Software', 'Network', 'Access', 'Email'], site: ['Mumbai', 'Pune', 'Bengaluru', 'Delhi'],
}
const addedIds = []
function addWidget(title, vis, opt = {}) {
  const d = board(); if (!d) return null
  const r = seeded(title)
  const g = String(opt.group || '').toLowerCase().replace(/^by\s+/, '')
  const labels = GROUPS[g] || GROUPS.priority
  let t
  if (vis === 'big') t = kpi(title, Math.round(8 + r() * 40), '', { dir: 'up', pct: Math.round(r() * 20) }, 'warn', `Built by Iris — ${title}.`)
  else if (vis === 'rows') t = shortcut(title, ['Request', 'Subject', 'Priority', 'Status'],
    Array.from({ length: 6 }, (_, i) => [`#REQ-${4800 + i}`, ['VPN drops on Wi-Fi', 'Laptop battery swelling', 'Shared drive access', 'Email bounce', 'New joiner kit', 'Printer offline'][i], labels[i % labels.length], 'Open']))
  else if (vis === 'line' || opt.series) {
    const names = opt.series || ['Requests']
    t = chart(title, { kind: 'line', labels: DAYS, series: names.map((n) => ({ name: n, values: DAYS.map(() => Math.round(10 + r() * 50)) })) }, `Built by Iris — ${title}.`)
  } else {
    const kind = vis === 'donut' ? 'donut' : vis === 'hbar' ? 'hbar' : 'bar'
    t = chart(title, { kind, labels, series: [{ name: 'Requests', values: labels.map(() => Math.round(6 + r() * 60)) }] }, `Built by Iris — ${title}.`)
  }
  addBuiltTile(d, t)
  addedIds.push({ board: d.id, id: t.id })
  setTimeout(() => {
    const el = document.querySelector(`[data-tile="${t.id}"]`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, 120)
  return t
}
function undoAdd() {
  const last = addedIds.pop(); if (!last) return false
  const d = store.dashboards.find((x) => x.id === last.board)
  if (d) d.tiles = d.tiles.filter((t) => t.id !== last.id)
  return true
}
function investigate(title) {
  const t = tiles().find((x) => plain(x.title) === title)
  if (!t) { toast(`“${title}” is not on this dashboard`); return false }
  const el = document.querySelector(`[data-tile="${t.id}"]`)
  if (!el) { toast('Could not locate that widget'); return false }
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  el.classList.add('aiflash')
  setTimeout(() => el.classList.remove('aiflash'), 1800)
  toast(`Jumped to “${title}”`)
  return true
}

/* ── the globals the reference panel reads ───────────────────────────────────────── */
function installGlobals() {
  const def = (k, get, set) => Object.defineProperty(window, k, { configurable: true, get, set: set || (() => {}) })
  def('WIDGETS', () => [tiles().map((t) => ({ t: KIND(t), title: plain(t.title), items: itemsOf(t) }))])
  let curG = 0
  def('curG', () => curG, (v) => { curG = 0 })
  def('TABS', () => [''])
  def('ungrouped', () => true)
  def('dashState', () => ({ cur: board()?.name || '' }))
  def('DASH_GROUPS', () => {
    const by = new Map()
    live().forEach((d) => {
      const g = d.category || 'Other'
      if (!by.has(g)) by.set(g, { name: g, items: [] })
      by.get(g).items.push([d.name, d.mine ? 'mine' : 'pmg', d.access === 'private' ? 1 : 0])
    })
    return [...by.values()]
  })
  def('DASH_INDEX', () => Object.fromEntries(live().map((d) => [d.name, { n: d.name, t: d.mine ? 'mine' : 'pmg', p: d.access === 'private' ? 1 : 0, g: d.category }])))
  window.W_USER = []
  window.IRIS = {
    board, tiles, facts, go, createDash, deleteDash, addWidget, undoAdd, investigate,
    user: () => String(store.currentUser || '').split(/\s+/)[0] || 'there',
    cats: () => store.categories.slice(),
    openAddWidget: () => {
      // the Add-widget drawer lives on the board, so go there first when Iris is opened elsewhere
      const here = !!routeDashId(); if (!here && board()) goHash(`#/dashboard/${board().id}`)
      setTimeout(() => { store.ui.irisAddWidget = true }, here ? 0 : 500)
    },
    toast: (m) => toast(m),
  }
}

/* ── host layout for the DOCKED drawer (2026-12-17, user) ────────────────────────────
   Dropping the floating card at the right edge turns it into the panel's "sidebar" layout
   (body.aisplit). The reference pinned that from the very top and made ITS shell yield; here
   it sits under OUR topbar like the app's other right drawers, flush right, square, and it
   OVERLAYS the page (user, 2026-12-17: "overlap over dashboard as our sidebar opens, no need
   to take the right space") — the board keeps its full width; the panel's own shadow lifts it
   off the page. The header is the handle that pulls it back out. The dock preview shows the
   drawer's own footprint, so the drop target reads as "this becomes a drawer", not a strip. */
const HOST_CSS = `
/* ── IN THIS PRODUCT (17 Dec 2026, Zeni): DOCKED = the page MAKES ROOM. ─────────────────────
   Docking (dropping the card on the right edge, or a launcher that opens docked) narrows the
   whole screen by the panel's width instead of covering it: the page (#root), every right-side
   drawer and side panel, and the full-screen create / builder shells all end where the panel
   starts. The panel runs the FULL height — our top bar lives inside each page, so it narrows
   with the page rather than staying wide above the panel (Monday keeps its top bar wide; its
   bar is outside the page). --ai-dock-w is written by watchDock() below. */
#aiPanel.aipanel { z-index: 9500; }
#aiScrim.aiscrim { z-index: 9490; }
#aiDockGhost.aidockghost { z-index: 9495; }
.iris-tip { z-index: 10300 !important; }
html.ai-docked #root { padding-right: var(--ai-dock-w, 0px); box-sizing: border-box; }
html.ai-anim #root { transition: padding-right .22s ease; }
html.ai-docked [data-drawer] { right: var(--ai-dock-w) !important;
  max-width: calc(100vw - 54px - var(--ai-dock-w)) !important; }
html.ai-anim [data-drawer] { transition: right .22s ease, max-width .22s ease; }
html.ai-docked .fixed.right-0:not([data-drawer]):not(#aiPanel),
html.ai-docked .fixed[class*="z-[9000]"],
html.ai-docked .fixed[class*="z-[9001]"],
html.ai-docked [data-ai-fullscreen] { right: var(--ai-dock-w) !important; }
/* a side drawer inside a full-screen shell (the create pages' V2 layout) is sized off 100vw */
html.ai-docked .fixed[class*="z-[9000]"] > .absolute.right-0 { max-width: calc(100vw - 72px - var(--ai-dock-w)); }
body.aisplit #aiPanel.aipanel { top: 0; border-radius: 0; box-shadow: none;
  border-left: 1px solid var(--border); }
body.aisplit #aiPanel .aihd { cursor: grab; }
body.aisplit #aiPanel .aihd button, body.aisplit #aiPanel .aihd .aihttl { cursor: pointer; }
body.aidockr #aiDockGhost.aidockghost { top: 0; right: 0; bottom: 0; left: auto;
  width: var(--ai-w); border: 0; border-left: 2px dashed color-mix(in srgb, var(--dockc) 90%, transparent);
  border-radius: 0; box-shadow: none; background: color-mix(in srgb, var(--dockc) 22%, transparent); }

/* ── where the FLOATING card first appears, per placement option (html[data-ai-place]) ─────
   The prototype's card sat 20px from the top right and covered our top bar's icons (profile,
   admin, search). It now starts UNDER the top bar when one is showing (--ai-float-top, measured
   by watchTopbar), and each launcher puts it next to itself. Once dragged, the card keeps the
   place it was dragged to (the prototype's own inline left/top win over these). */
/* Zeni, 18 Dec 2026: in EVERY option the chat first opens as a SMALL card, about half the screen
   tall, next to the way you opened it. Dragging it onto the right edge docks it full height and
   the page makes room. */
.aipanel.aifloat { top: auto; bottom: 16px; right: 16px; height: clamp(420px, 52vh, 600px); }
html[data-ai-place="v2"] .aipanel.aifloat { top: var(--ai-float-top, 64px); bottom: auto; }
html[data-ai-place="v4"] .aipanel.aifloat { bottom: 84px; right: 20px; }
html[data-ai-place="v5"] .aipanel.aifloat { top: var(--ai-float-top, 64px); bottom: auto; left: 66px; right: auto; }

/* our left rail's Ask AI tile (option V5): the prototype's 32px square, centred in our 54px rail */
#sbAI.iris-rail { position: relative; display: flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; padding: 0; margin: 8px auto 6px; cursor: pointer;
  background: linear-gradient(90deg,rgba(76,177,254,.1) 0%,rgba(115,30,251,.1) 55%,rgba(249,17,227,.1) 100%), var(--nav-panel-bg, #f9fafb); }
#sbAI.iris-rail:hover { background: linear-gradient(90deg,rgba(76,177,254,.15) 0%,rgba(115,30,251,.15) 55%,rgba(249,17,227,.15) 100%), var(--nav-panel-bg, #f9fafb); }
#sbAI.iris-rail .ic { width: 16px; height: 16px; flex: 0 0 16px; }
/* ── blurred light behind the chat's MESSAGE BOX, V1 options G1…G6 (html[data-ai-glow]) ─────
   Zeni, 17 Dec 2026: soft, blurry light shades behind the box you type in (.aiinbox), not
   around the whole panel. One pseudo-element sits BEHIND the box (z-index -1 inside .aicomp,
   which is the stacking context), so the box stays solid and the light only shows round its
   edges. Quiet on purpose. */
@property --ai-ang { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
@keyframes ai-spin { to { --ai-ang: 360deg; } }
@keyframes ai-drift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
html[data-ai-place="v1"]:not([data-ai-glow="g1"]) #aiPanel .aiinbox::before {
  content: ''; position: absolute; z-index: -1; pointer-events: none; }
html[data-ai-place="v1"][data-ai-glow="g2"] #aiPanel .aiinbox::before {
  inset: -12px -8px; border-radius: 28px; filter: blur(18px); opacity: .8;
  background: radial-gradient(60% 90% at 12% 50%, rgba(76,177,254,.9), transparent 70%),
    radial-gradient(55% 90% at 50% 40%, rgba(115,30,251,.8), transparent 70%),
    radial-gradient(60% 90% at 88% 60%, rgba(249,17,227,.75), transparent 70%); }
html[data-ai-place="v1"][data-ai-glow="g3"] #aiPanel .aiinbox::before {
  inset: -12px -8px; border-radius: 28px; filter: blur(18px); opacity: .8;
  background: linear-gradient(90deg, rgba(76,177,254,.9), rgba(115,30,251,.85), rgba(249,17,227,.8), rgba(115,30,251,.85), rgba(76,177,254,.9));
  background-size: 300% 100%; animation: ai-drift 9s ease-in-out infinite; }
html[data-ai-place="v1"][data-ai-glow="g4"] #aiPanel .aiinbox::before {
  inset: -56px -14px -14px; border-radius: 30px; filter: blur(22px); opacity: .75;
  background: radial-gradient(70% 80% at 25% 100%, rgba(76,177,254,.75), transparent 70%),
    radial-gradient(70% 80% at 75% 100%, rgba(249,17,227,.6), transparent 70%),
    linear-gradient(0deg, rgba(115,30,251,.55), transparent 85%); }
html[data-ai-place="v1"][data-ai-glow="g5"] #aiPanel .aiinbox::before {
  inset: -1px; border-radius: 17px; filter: blur(5px); opacity: .38;
  background: conic-gradient(from var(--ai-ang), rgba(76,177,254,.75), rgba(115,30,251,.65), rgba(249,17,227,.55), rgba(76,177,254,.75));
  animation: ai-spin 10s linear infinite; }
html[data-ai-place="v1"][data-ai-glow="g6"] #aiPanel .aiinbox {
  background-image: linear-gradient(115deg, rgba(76,177,254,.07), rgba(115,30,251,.05) 50%, rgba(249,17,227,.06)); }
html[data-ai-place="v1"][data-ai-glow="g6"] #aiPanel .aiinbox::before {
  left: 12%; right: 12%; bottom: -10px; height: 26px; border-radius: 50%; filter: blur(14px); opacity: .55;
  background: linear-gradient(90deg, rgba(76,177,254,.9), rgba(115,30,251,.85), rgba(249,17,227,.8)); }
@media (prefers-reduced-motion: reduce) { #aiPanel .aiinbox::before { animation: none !important; } }
/* ── the message box while you type in it (Zeni, 18 Dec 2026), every option ────────────────
   No grey "selected field" ring. Instead: one continuous line in the AI colours that slowly turns
   round the box, a faint glow off it, and soft blurred light spreading behind the box. */
#aiPanel .aiinbox::before { content: ''; position: absolute; z-index: -1; pointer-events: none; }
#aiPanel .aiinbox:focus-within, #aiPanel .aiinbox:hover:focus-within { border-color: transparent;
  box-shadow: 0 0 10px rgba(115,30,251,.07), 0 0 3px rgba(76,177,254,.05), var(--ai-in-shadow); }
#aiPanel .aiinbox::after { content: ''; position: absolute; inset: -1px; border-radius: inherit; padding: 1px;
  pointer-events: none; z-index: 2; opacity: 0; transition: opacity .25s ease; padding: 1px;
  background: conic-gradient(from var(--ai-ang), #4CB1FE, #731EFB, #F911E3, #731EFB, #4CB1FE);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); mask-composite: exclude;
  animation: ai-spin 6s linear infinite; }
#aiPanel .aiinbox:focus-within::after { opacity: .34; }
html[data-iris-theme="light"] #aiPanel .aiinbox:focus-within::after { opacity: .42; }
html[data-ai-place][data-ai-glow] #aiPanel .aiinbox:focus-within::before {
  inset: -30px -18px -20px; border-radius: 36px; filter: blur(28px); opacity: .2; animation: none;
  background: radial-gradient(55% 80% at 10% 40%, rgba(249,17,227,.85), transparent 70%),
    radial-gradient(55% 80% at 90% 40%, rgba(76,177,254,.9), transparent 70%),
    radial-gradient(60% 70% at 50% 10%, rgba(115,30,251,.8), transparent 70%); }
html[data-iris-theme="light"][data-ai-place][data-ai-glow] #aiPanel .aiinbox:focus-within::before { opacity: .14; }
@media (prefers-reduced-motion: reduce) { #aiPanel .aiinbox::after { animation: none; } }
/* ── the chat wears the PAGE's own background (Zeni, 18 Dec 2026), every option ─────────────
   Its surfaces take the page colour of the current theme, so it reads as part of the product;
   the floating card is told apart by its border and drop shadow, the docked panel by its
   left border. */
html[data-iris-theme] #aiPanel.aipanel { --card: var(--page-background-color, #fff); --bg: var(--page-background-color, #fff);
  --header: var(--page-background-color, #fff); --panel: var(--page-background-color, #fff); }
/* Lighter shadow plus a faint light rim (Zeni, 18 Dec 2026): a dark shadow on a dark page blends
   into it, so in dark the card is lifted by a thin light edge instead of by darkness. */
html[data-iris-theme] #aiPanel.aipanel.aifloat { border-color: rgba(255,255,255,.12);
  box-shadow: 0 0 0 1px rgba(255,255,255,.04), 0 12px 30px rgba(0,0,0,.28), 0 0 24px rgba(160,180,220,.06); }
html[data-iris-theme="light"] #aiPanel.aipanel.aifloat { border-color: rgba(16,24,40,.1);
  box-shadow: 0 10px 28px rgba(16,24,40,.1), 0 1px 4px rgba(16,24,40,.06); }

/* The header is the handle: on hover it tints, shows the grab hand and a small grip mark at
   the top, so the card reads as something you can drag. Buttons keep the pointing hand. */
#aiPanel.aifloat .aihd { cursor: grab; position: relative; transition: background-color .15s ease;
  border-radius: var(--aifloat-r, 14px) var(--aifloat-r, 14px) 0 0; }
#aiPanel.aifloat .aihd:hover { background-color: color-mix(in srgb, var(--text, #cad3e2) 6%, transparent); }
#aiPanel.aifloat .aihd:active { cursor: grabbing; }
#aiPanel.aifloat .aihd::before { content: ''; position: absolute; left: 50%; top: 4px; width: 32px; height: 4px;
  border-radius: 4px; transform: translateX(-50%); background: var(--text-dim, #8e9fbc); opacity: 0;
  transition: opacity .15s ease; pointer-events: none; }
#aiPanel.aifloat .aihd:hover::before { opacity: .45; }
#aiPanel.aifloat .aihd button, #aiPanel.aifloat .aihd .aihttl { cursor: pointer; }

/* ── soft light behind the message box, even at rest (Zeni, 18 Dec 2026, every option) ─────
   A wide, very soft wash on the composer area (.aicomp, behind the box), like Monday and
   ClickUp; it brightens a little while you type. The box itself stays solid. */
#aiPanel .aicomp::before { content: ''; position: absolute; z-index: -1; pointer-events: none;
  left: 4px; right: 4px; bottom: 0; height: 120px; border-radius: 40px; filter: blur(26px); opacity: .1;
  transition: opacity .3s ease;
  background: radial-gradient(55% 70% at 15% 70%, rgba(249,17,227,.9), transparent 70%),
    radial-gradient(55% 70% at 85% 70%, rgba(76,177,254,.95), transparent 70%),
    radial-gradient(60% 60% at 50% 30%, rgba(115,30,251,.85), transparent 70%); }
#aiPanel .aicomp:focus-within::before { opacity: .12; }
html[data-iris-theme="light"] #aiPanel .aicomp::before { opacity: .08; }
html[data-iris-theme="light"] #aiPanel .aicomp:focus-within::before { opacity: .1; }
html[data-ai-place][data-ai-glow] #aiPanel .aiinbox:focus-within::before { opacity: 0; }
/* G1 (Zeni, 21 Dec 2026): G2's blue-purple-pink light round the box at about 40% of its strength and STILL
   (no drift, no turning): a calm glow, never the brightness of G3 or G4. A little brighter while typing. */
html[data-ai-place="v1"][data-ai-glow="g1"] #aiPanel .aiinbox::before { content: ''; position: absolute; z-index: -1; pointer-events: none;
  inset: -10px -8px; border-radius: 28px; filter: blur(16px); opacity: .32;
  background: radial-gradient(60% 90% at 12% 50%, rgba(76,177,254,.9), transparent 70%),
    radial-gradient(55% 90% at 50% 40%, rgba(115,30,251,.8), transparent 70%),
    radial-gradient(60% 90% at 88% 60%, rgba(249,17,227,.75), transparent 70%); }
html[data-iris-theme="light"][data-ai-place="v1"][data-ai-glow="g1"] #aiPanel .aiinbox::before { opacity: .26; }
html[data-ai-place="v1"][data-ai-glow="g1"] #aiPanel .aiinbox:focus-within::before { inset: -12px -9px; opacity: .3; filter: blur(18px); animation: none;
  background: radial-gradient(60% 90% at 12% 50%, rgba(76,177,254,.9), transparent 70%),
    radial-gradient(55% 90% at 50% 40%, rgba(115,30,251,.8), transparent 70%),
    radial-gradient(60% 90% at 88% 60%, rgba(249,17,227,.75), transparent 70%); }
html[data-iris-theme="light"][data-ai-place="v1"][data-ai-glow="g1"] #aiPanel .aiinbox:focus-within::before { opacity: .24; }

/* ── the panel's look, P1…P4 (html[data-ai-panel]) — colour only, floating and docked ────────
   The chat should read as its own surface without shouting. --ai-p-bg is the panel, --ai-p-box
   the message box, --ai-p-line its edges and the header divider. */
html[data-ai-panel] #aiPanel.aipanel { --card: var(--ai-p-bg); --bg: var(--ai-p-bg); --header: var(--ai-p-bg); --panel: var(--ai-p-bg);
  background: var(--ai-p-img, none), var(--ai-p-bg); border-color: var(--ai-p-line); }
html[data-ai-panel] #aiPanel .aiinbox { background-color: var(--ai-p-box); }
html[data-ai-panel] body.aisplit #aiPanel.aipanel { border-left: 1px solid var(--ai-p-line); }
/* P1 Tinted: one quiet step away from the page; the box keeps the page colour */
html[data-ai-panel="p1"] { --ai-p-bg: color-mix(in srgb, var(--page-background-color,#fff) 96%, #5b6b85); --ai-p-box: var(--page-background-color,#fff); --ai-p-line: rgba(16,24,40,.10); }
html[data-ai-panel="p1"][data-iris-theme="dark"] { --ai-p-bg: color-mix(in srgb, var(--page-background-color,#09090b) 92%, #ffffff); --ai-p-box: var(--page-background-color,#09090b); --ai-p-line: rgba(255,255,255,.10); }
/* P2 Soft wash: the page colour with a faint AI tint pooling at the top */
html[data-ai-panel="p2"] { --ai-p-bg: var(--page-background-color,#fff); --ai-p-box: var(--page-background-color,#fff); --ai-p-line: rgba(16,24,40,.10);
  --ai-p-img: radial-gradient(80% 160px at 20% 0%, rgba(76,177,254,.07), transparent), radial-gradient(70% 160px at 85% 0%, rgba(115,30,251,.06), transparent); }
html[data-ai-panel="p2"][data-iris-theme="dark"] { --ai-p-bg: var(--page-background-color,#09090b); --ai-p-box: color-mix(in srgb, var(--page-background-color,#09090b) 94%, #fff); --ai-p-line: rgba(255,255,255,.10);
  --ai-p-img: radial-gradient(80% 180px at 20% 0%, rgba(76,177,254,.10), transparent), radial-gradient(70% 180px at 85% 0%, rgba(115,30,251,.10), transparent); }
/* P3 Frosted: a see-through glass panel over the page */
html[data-ai-panel="p3"] { --ai-p-bg: color-mix(in srgb, var(--page-background-color,#fff) 84%, transparent); --ai-p-box: var(--page-background-color,#fff); --ai-p-line: rgba(16,24,40,.12); }
html[data-ai-panel="p3"][data-iris-theme="dark"] { --ai-p-bg: color-mix(in srgb, color-mix(in srgb, var(--page-background-color,#09090b) 92%, #fff) 82%, transparent); --ai-p-box: var(--page-background-color,#09090b); --ai-p-line: rgba(255,255,255,.12); }
html[data-ai-panel="p3"] #aiPanel.aipanel { backdrop-filter: blur(18px) saturate(1.15); -webkit-backdrop-filter: blur(18px) saturate(1.15); }
/* P4 Framed: the page colour, told apart by a clear edge and a divider under the header */
html[data-ai-panel="p4"] { --ai-p-bg: var(--page-background-color,#fff); --ai-p-box: color-mix(in srgb, var(--page-background-color,#fff) 97%, #5b6b85); --ai-p-line: rgba(16,24,40,.16); }
html[data-ai-panel="p4"][data-iris-theme="dark"] { --ai-p-bg: var(--page-background-color,#09090b); --ai-p-box: color-mix(in srgb, var(--page-background-color,#09090b) 94%, #fff); --ai-p-line: rgba(255,255,255,.16); }
html[data-ai-panel="p4"] #aiPanel .aihd { border-bottom: 1px solid var(--ai-p-line); }

/* ── AI themes for the chat panel, T0…T4 (Zeni, 21 Dec 2026; html[data-ai-theme]) ─────────────────────────
   Each theme gives the whole panel its own atmosphere (a layer painted over the page colour), turns the prompt
   cards into glass, and gives them a hover. T0 is the plain panel. --mx/--my are written by the pointer
   watcher in this file, so the spotlight hovers follow the cursor inside the card. */
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aihd,
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aicomp,
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aibody { background: transparent; }
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel.aipanel { background-color: var(--page-background-color,#09090b);
  background-image: var(--ai-th-img); background-repeat: no-repeat; background-size: var(--ai-th-size, 100% 100%); }
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aicta,
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aiempty .aifu { position: relative; overflow: hidden; isolation: isolate;
  background: var(--ai-card-bg); border: 1px solid var(--ai-card-line); color: var(--text);
  backdrop-filter: blur(10px) saturate(1.2); -webkit-backdrop-filter: blur(10px) saturate(1.2);
  box-shadow: var(--ai-card-shadow, none); transition: border-color .18s, transform .18s, box-shadow .18s; }
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aicta::before,
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aiempty .aifu::before { content: ''; position: absolute; inset: 0; z-index: -1;
  border-radius: inherit; opacity: 0; transition: opacity .2s; pointer-events: none; background: var(--ai-card-hover); }
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aicta:hover,
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aiempty .aifu:hover { background: var(--ai-card-bg); border-color: var(--ai-card-line-h); }
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aicta:hover::before,
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aiempty .aifu:hover::before { opacity: 1; }
/* stars: two layers of tiny dots */
html { --ai-stars-d: radial-gradient(1px 1px at 20px 30px, rgba(255,255,255,.6), transparent 60%), radial-gradient(1px 1px at 120px 80px, rgba(255,255,255,.4), transparent 60%), radial-gradient(1.5px 1.5px at 70px 150px, rgba(255,255,255,.18), transparent 60%);
  --ai-stars-l: radial-gradient(1px 1px at 20px 30px, rgba(60,70,120,.3), transparent 60%), radial-gradient(1px 1px at 120px 80px, rgba(60,70,120,.2), transparent 60%), radial-gradient(1.5px 1.5px at 70px 150px, rgba(60,70,120,.1), transparent 60%); }

/* T1 Nebula — a soft indigo glow in the upper left with faint stars (the Datadog direction); clear glass cards;
   hover = a spotlight that follows the cursor and a brighter edge */
html[data-ai-theme="t1"] { --ai-th-img: radial-gradient(95% 55% at 8% 28%, rgba(88,92,246,.5), transparent 72%), radial-gradient(60% 38% at 95% 4%, rgba(115,30,251,.26), transparent 70%), radial-gradient(70% 30% at 50% 100%, rgba(60,70,200,.18), transparent 70%), var(--ai-stars-d), var(--ai-stars-d);
  --ai-th-size: 100% 100%, 100% 100%, 100% 100%, 190px 190px, 260px 260px;
  --ai-card-bg: rgba(255,255,255,.035); --ai-card-line: rgba(255,255,255,.09); --ai-card-line-h: rgba(255,255,255,.2);
  --ai-card-hover: radial-gradient(180px circle at var(--mx,50%) var(--my,50%), rgba(110,110,255,.22), transparent 70%); }
html[data-iris-theme="light"][data-ai-theme="t1"] { --ai-th-img: radial-gradient(95% 55% at 8% 28%, rgba(99,102,241,.24), transparent 72%), radial-gradient(60% 38% at 95% 4%, rgba(115,30,251,.14), transparent 70%), radial-gradient(70% 30% at 50% 100%, rgba(99,102,241,.1), transparent 70%), var(--ai-stars-l), var(--ai-stars-l);
  --ai-card-bg: rgba(255,255,255,.62); --ai-card-line: rgba(16,24,40,.08); --ai-card-line-h: rgba(99,102,241,.3);
  --ai-card-hover: radial-gradient(180px circle at var(--mx,50%) var(--my,50%), rgba(99,102,241,.12), transparent 70%); --ai-card-shadow: 0 1px 2px rgba(16,24,40,.04); }

/* T2 Aurora — blue, violet and pink light along the top that fades down; tinted glass cards;
   hover = the brand gradient appears as the card's edge */
html[data-ai-theme="t2"] { --ai-th-img: radial-gradient(55% 42% at 15% 0%, rgba(76,177,254,.42), transparent 72%), radial-gradient(55% 48% at 55% 0%, rgba(115,30,251,.42), transparent 72%), radial-gradient(50% 42% at 95% 0%, rgba(249,17,227,.3), transparent 72%);
  --ai-card-bg: linear-gradient(110deg, rgba(76,177,254,.06), rgba(115,30,251,.06) 55%, rgba(249,17,227,.05)), rgba(255,255,255,.02);
  --ai-card-line: rgba(255,255,255,.08); --ai-card-line-h: transparent;
  --ai-card-hover: linear-gradient(110deg, rgba(76,177,254,.08), rgba(115,30,251,.08) 55%, rgba(249,17,227,.07)); }
html[data-ai-theme="t2"] #aiPanel .aicta::after, html[data-ai-theme="t2"] #aiPanel .aiempty .aifu::after { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
  background: linear-gradient(110deg, rgba(76,177,254,.8), rgba(115,30,251,.75) 55%, rgba(249,17,227,.7));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); mask-composite: exclude;
  opacity: 0; transition: opacity .2s; }
html[data-ai-theme="t2"] #aiPanel .aicta:hover::after, html[data-ai-theme="t2"] #aiPanel .aiempty .aifu:hover::after { opacity: .75; }
html[data-iris-theme="light"][data-ai-theme="t2"] { --ai-th-img: radial-gradient(55% 42% at 15% 0%, rgba(76,177,254,.24), transparent 72%), radial-gradient(55% 48% at 55% 0%, rgba(115,30,251,.18), transparent 72%), radial-gradient(50% 42% at 95% 0%, rgba(249,17,227,.15), transparent 72%);
  --ai-card-bg: linear-gradient(110deg, rgba(76,177,254,.05), rgba(115,30,251,.04) 55%, rgba(249,17,227,.035)), rgba(255,255,255,.7); --ai-card-line: rgba(16,24,40,.07); }

/* T3 Circuit — a fine dot grid fading in from the top with a violet glow rising from the bottom; outlined dark
   glass cards; hover = a light sweep across the card */
html[data-ai-theme="t3"] { --ai-th-img: radial-gradient(85% 45% at 50% 108%, rgba(115,30,251,.42), transparent 72%), linear-gradient(to bottom, transparent 0, var(--page-background-color,#09090b) 92%), radial-gradient(circle, rgba(255,255,255,.22) 1px, transparent 1.4px);
  --ai-th-size: 100% 100%, 100% 100%, 16px 16px; --ai-card-bg: rgba(255,255,255,.025); --ai-card-line: rgba(255,255,255,.1); --ai-card-line-h: rgba(167,139,250,.45);
  --ai-card-hover: linear-gradient(100deg, transparent 20%, rgba(167,139,250,.14) 45%, rgba(76,177,254,.1) 55%, transparent 80%); }
html[data-ai-theme="t3"] #aiPanel .aicta:hover::before, html[data-ai-theme="t3"] #aiPanel .aiempty .aifu:hover::before { background-size: 250% 100%; animation: ai-sweep 1.4s ease-out 1 both; }
@keyframes ai-sweep { from { background-position: 120% 0; } to { background-position: -20% 0; } }
html[data-iris-theme="light"][data-ai-theme="t3"] { --ai-th-img: radial-gradient(85% 45% at 50% 108%, rgba(115,30,251,.2), transparent 72%), linear-gradient(to bottom, transparent 0, var(--page-background-color,#fff) 92%), radial-gradient(circle, rgba(30,41,59,.2) 1px, transparent 1.4px);
  --ai-card-bg: rgba(255,255,255,.75); --ai-card-line: rgba(16,24,40,.1); --ai-card-line-h: rgba(115,30,251,.35);
  --ai-card-hover: linear-gradient(100deg, transparent 20%, rgba(115,30,251,.08) 45%, rgba(76,177,254,.06) 55%, transparent 80%); }

/* T4 Mesh — soft colour in three corners (blue, violet, pink); cards keep the brand gradient but as glass with a
   light top edge; hover = the card lifts and its gradient deepens */
html[data-ai-theme="t4"] { --ai-th-img: radial-gradient(75% 50% at 0% 0%, rgba(76,177,254,.36), transparent 70%), radial-gradient(70% 55% at 100% 45%, rgba(115,30,251,.34), transparent 70%), radial-gradient(75% 50% at 10% 100%, rgba(249,17,227,.24), transparent 70%);
  --ai-card-bg: linear-gradient(90deg, rgba(76,177,254,.1), rgba(115,30,251,.1) 55%, rgba(249,17,227,.09)), rgba(255,255,255,.02);
  --ai-card-line: rgba(255,255,255,.07); --ai-card-line-h: rgba(255,255,255,.16); --ai-card-shadow: inset 0 1px 0 rgba(255,255,255,.06);
  --ai-card-hover: linear-gradient(90deg, rgba(76,177,254,.08), rgba(115,30,251,.08) 55%, rgba(249,17,227,.07)); }
html[data-ai-theme="t4"] #aiPanel .aicta:hover, html[data-ai-theme="t4"] #aiPanel .aiempty .aifu:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 8px 18px rgba(0,0,0,.35); }
html[data-iris-theme="light"][data-ai-theme="t4"] { --ai-th-img: radial-gradient(75% 50% at 0% 0%, rgba(76,177,254,.2), transparent 70%), radial-gradient(70% 55% at 100% 45%, rgba(115,30,251,.16), transparent 70%), radial-gradient(75% 50% at 10% 100%, rgba(249,17,227,.12), transparent 70%);
  --ai-card-bg: linear-gradient(90deg, rgba(76,177,254,.07), rgba(115,30,251,.055) 55%, rgba(249,17,227,.05)), rgba(255,255,255,.7); --ai-card-line: rgba(16,24,40,.07); --ai-card-line-h: rgba(115,30,251,.22); --ai-card-shadow: inset 0 1px 0 rgba(255,255,255,.8); }
html[data-iris-theme="light"][data-ai-theme="t4"] #aiPanel .aicta:hover, html[data-iris-theme="light"][data-ai-theme="t4"] #aiPanel .aiempty .aifu:hover { box-shadow: inset 0 1px 0 rgba(255,255,255,.8), 0 8px 18px rgba(16,24,40,.1); }
/* FINAL (Zeni, 21 Dec 2026): NO background effect on the panel, a clean plain colour. The T1–T4 atmospheres above
   stay built but are switched off here; only T2's glass cards remain. Remove this line to bring them back. */
html[data-ai-theme] { --ai-th-img: none !important; }
/* Theme Final paints the panel with !important (theme-final.css, generated), which hid every theme's background.
   These win by being more specific, and keep Theme Final's own base colour under the theme. */
html[data-skin][data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel.aipanel { background-image: var(--ai-th-img) !important;
  background-size: var(--ai-th-size, 100% 100%) !important; background-repeat: no-repeat !important; }
html[data-skin="shad"][data-iris-theme="dark"][data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel.aipanel { background-color: var(--tw-zinc-925, #111113) !important; }
html[data-skin="shad"][data-iris-theme="light"][data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel.aipanel { background-color: var(--tw-slate-50, #f8fafc) !important; }
/* CARDS ARE T2'S IN EVERY THEME (Zeni, 21 Dec 2026): the brand gradient as tinted glass, and on hover the gradient
   appears as the card's outline. The themes differ only in their background now; the per-theme card values above
   are overridden here (the selectors below are more specific) and kept for reference. */
html[data-ai-theme]:not([data-ai-theme="t0"]) { --ai-card-bg: linear-gradient(110deg, rgba(76,177,254,.06), rgba(115,30,251,.06) 55%, rgba(249,17,227,.05)), rgba(255,255,255,.02);
  --ai-card-line: rgba(255,255,255,.08); --ai-card-line-h: transparent; --ai-card-shadow: none;
  --ai-card-hover: linear-gradient(110deg, rgba(76,177,254,.08), rgba(115,30,251,.08) 55%, rgba(249,17,227,.07)); }
html[data-iris-theme="light"][data-ai-theme]:not([data-ai-theme="t0"]) { --ai-card-bg: linear-gradient(110deg, rgba(76,177,254,.05), rgba(115,30,251,.04) 55%, rgba(249,17,227,.035)), rgba(255,255,255,.7);
  --ai-card-line: rgba(16,24,40,.07); --ai-card-line-h: transparent; --ai-card-shadow: none;
  --ai-card-hover: linear-gradient(110deg, rgba(76,177,254,.06), rgba(115,30,251,.05) 55%, rgba(249,17,227,.045)); }
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aicta::after, html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aiempty .aifu::after { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
  background: linear-gradient(110deg, rgba(76,177,254,.8), rgba(115,30,251,.75) 55%, rgba(249,17,227,.7));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); mask-composite: exclude;
  opacity: 0; transition: opacity .2s; }
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aicta:hover::after, html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aiempty .aifu:hover::after { opacity: .75; }
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aicta:hover::before, html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aiempty .aifu:hover::before { animation: none; background-size: auto; }
html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aicta:hover, html[data-ai-theme]:not([data-ai-theme="t0"]) #aiPanel .aiempty .aifu:hover { transform: none; box-shadow: none; }
@media (prefers-reduced-motion: reduce) { html[data-ai-theme] #aiPanel .aicta, html[data-ai-theme] #aiPanel .aicta::before { transition: none; animation: none; transform: none; } }

`

/* Iris has a light and a dark look. Ours: <html data-theme="dark-theme"> is dark, anything
   else (Blue, or the mono themes in Light) is light. */
function syncTheme() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark-theme'
  document.documentElement.setAttribute('data-iris-theme', dark ? 'dark' : 'light')
}

/* ── mount once: styles, markup, then the panel's own script ─────────────────────── */
/* The flag lives on window, not in this module: a hot reload re-runs this module with a fresh
   `let`, and injecting the classic script twice throws ("Identifier … has already been
   declared"). A re-run only refreshes the stylesheet. */
export function mountIris() {
  if (window.__irisMounted) {
    const st = document.getElementById('iris-css'); if (st) st.textContent = css + HOST_CSS
    return
  }
  window.__irisMounted = true
  syncTheme()
  new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  installGlobals()
  watchDock()
  watchCardPointer()
  watchTopbar()
  const st = document.createElement('style'); st.id = 'iris-css'; st.textContent = css + HOST_CSS
  document.head.appendChild(st)
  const host = document.createElement('div'); host.id = 'iris-root'; host.innerHTML = markup
  document.body.appendChild(host)
  const sc = document.createElement('script'); sc.id = 'iris-core'; sc.textContent = core
  document.body.appendChild(sc)
  /* The rail tile's <svg data-aispark> is EMPTY in ModuleRail's markup: Iris paints the star
     into it once, when its script first runs. Anything that re-renders the rail (a hot reload
     of the shell) brings back a fresh, EMPTY svg and the star vanished from the rail
     (2026-12-17). Watch for an empty spark and repaint it, whenever and however it appears. */
  new MutationObserver(() => {
    if (window.aiSparkPaint && document.querySelector('svg[data-aispark]:empty')) window.aiSparkPaint()
  }).observe(document.body, { childList: true, subtree: true })
  // the rail width the panel clamps its floating card against
  const syncRail = () => {
    const r = document.querySelector('[data-nav-rail]')
    document.body.style.setProperty('--rail-w', (r ? r.getBoundingClientRect().width : 56) + 'px')
  }
  syncRail(); new ResizeObserver(syncRail).observe(document.querySelector('[data-nav-rail]') || document.body)
}
/* ── docking makes room (see HOST_CSS) ───────────────────────────────────────────────
   The prototype marks a docked panel with body.aisplit and sizes it with --ai-w. Mirror that
   onto <html> as .ai-docked + --ai-dock-w, which the push rules read. .ai-anim is on only
   around a change, so a page that is merely re-rendering never animates. */
/* On a laptop screen a docked chat leaves the dashboard too little room for its widgets, so
   docking also folds the dashboard's own list panel (the board keeps the width), and undocking
   puts it back — only if the AI folded it. */
let listingFoldedByAi = false
function foldDashboardList(dock) {
  if (dock) {
    if (innerWidth < 1600 && store.ui.listingOpen && /^#\/dashboard/.test(location.hash)) {
      store.ui.listingOpen = false; listingFoldedByAi = true
    }
  } else if (listingFoldedByAi) { store.ui.listingOpen = true; listingFoldedByAi = false }
}
/* the theme cards' spotlight hover follows the cursor (T1): one listener, writes --mx/--my on the hovered card */
function watchCardPointer() {
  document.addEventListener('pointermove', (e) => {
    const c = e.target && e.target.closest && e.target.closest('#aiPanel .aicta, #aiPanel .aiempty .aifu');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
}
function watchDock() {
  const html = document.documentElement
  let docked = false, t = 0
  const paint = () => {
    const now = document.body.classList.contains('aisplit')
    const w = getComputedStyle(html).getPropertyValue('--ai-w').trim() || '384px'
    html.style.setProperty('--ai-dock-w', now ? w : '0px')
    if (now === docked) return
    docked = now
    html.classList.add('ai-anim'); clearTimeout(t)
    t = setTimeout(() => html.classList.remove('ai-anim'), 320)
    html.classList.toggle('ai-docked', now)
    // Zeni, 17 Dec 2026: a record drawer stays in its FULL view and only gives up the chat's
    // width (the max-width rule in HOST_CSS); it is no longer switched to its small view.
    foldDashboardList(now)
    window.dispatchEvent(new Event('ai-dock-change'))
    window.dispatchEvent(new Event('resize'))
  }
  new MutationObserver(paint).observe(document.body, { attributes: true, attributeFilter: ['class'] })
  new MutationObserver(paint).observe(html, { attributes: true, attributeFilter: ['style'] })
  paint()
}

/* Where the floating card can start without covering the top bar: under it when a top bar is
   actually on show at the top of the screen, else 16px from the top (a record drawer or a
   full-screen page covers our top bar). */
export function topbarVisible() {
  // the first thing under that point that is not the chat itself, its tooltips or a toast
  const el = document.elementsFromPoint(Math.max(80, innerWidth - 260), 28)
    .find((e) => !e.closest('#iris-root, .iris-tip, [data-sonner-toaster], [data-ai-launcher]'))
  return !!(el && el.closest('[data-topbar]'))
}
let paintTopbar = () => {}
function watchTopbar() {
  const paint = paintTopbar = () => {
    const on = topbarVisible()
    document.documentElement.style.setProperty('--ai-float-top', on ? '64px' : '16px')
    document.documentElement.toggleAttribute('data-topbar-covered', !on)
  }
  let q = 0
  const soon = () => { cancelAnimationFrame(q); q = requestAnimationFrame(paint) }
  // a drawer minimising or a full-screen page closing is often only a class or style change
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] })
  addEventListener('resize', soon); addEventListener('hashchange', soon)
  paint()
}

/* Open the chat from anywhere. layout: 'floating' | 'sidebar' (docked) | 'full'; leave it out
   to keep whatever the user last chose. ask: a question to send straight away. */
export function openIris(opts = {}) {
  if (typeof opts === 'string') opts = { where: opts }
  mountIris()
  const go = () => {
    if (!window.aiOpen) return setTimeout(go, 30)
    paintTopbar()
    /* Zeni, 18 Dec 2026: every time the chat opens it is a NEW session (the last one is kept in
       history) and it opens as a floating popup; the user docks it by dragging it to the edge. */
    if (!irisOpen()) {
      try {
        if (window.eval('aiThread.length') && window.aiNewChat) {
          const t = window.IRIS.toast; window.IRIS.toast = () => {}
          window.aiNewChat(); window.IRIS.toast = t
        }
      } catch { /* the chat changed shape: open as it is */ }
      if (!opts.layout) opts = { ...opts, layout: 'floating' }
    }
    if (opts.layout && window.aiLaySet) window.aiLaySet(opts.layout)
    window.aiOpen(opts.where)
    if (opts.layout && window.aiLaySet) window.aiLaySet(opts.layout)
    if (opts.ask && window.aiPush) setTimeout(() => window.aiPush(opts.ask), 160)
  }
  go()
}
export function closeIris() { window.aiClose && window.aiClose() }
export function irisOpen() { return !!window.aiPanelOpen && window.aiPanelOpen() }
export function toggleIris(opts = {}) { irisOpen() ? closeIris() : openIris(opts) }

