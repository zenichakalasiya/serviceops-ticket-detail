import { useEffect, useRef, useState } from 'react';
import { ArrowUp, GripVertical, Minimize2, PanelRight, Plus } from 'lucide-react';
import { AiSparkle } from '../AiSparkle';
import { openAi, setAiRailDock, toggleAi, useAiGlow, useAiPill, useAiTheme, useAiPanel, useAiPlacement, type AiPlacement } from './aiPlacementUi';
import { AiMascot, Buddy, BuddyPicker, useBuddy } from './AiMascot';
import { parseHash, titleFor } from '../../routes';
import { useTweaks } from '../tfTweaks';

/**
 * The ways INTO the global AI chat (Iris) that live outside the top bar and the rail, for the
 * placement option chosen on the V1…V5 pill (see aiPlacementUi.ts). Mounted once by App.
 * Also, in every option:
 *  - Ctrl+J opens / closes the chat;
 *  - the product's existing AI buttons on a record (Investigate with AI, Find similar requests,
 *    Suggest KB, Reply with AI, and the right panel's "Ask AI" box) open THIS chat docked beside
 *    the record with that request already asked (Zeni, 17 Dec 2026: one AI in the product).
 */

/* What the first open of each option looks like. Later opens keep whatever the user last chose
   (floating, docked or full screen), the way Monday remembers it. */
const FIRST_LAYOUT: Record<AiPlacement, 'floating' | 'sidebar'> = {
  v1: 'floating', v2: 'floating', v3: 'floating', v4: 'floating', v5: 'floating',
};
const opened = new Set<AiPlacement>();
export function openForPlacement(p: AiPlacement, ask?: string) {
  const layout = FIRST_LAYOUT[p]; // always a fresh floating popup (Zeni, 18 Dec 2026)
  opened.add(p);
  openAi({ layout, ask });
}

/* ── live facts about the screen, read from the DOM ───────────────────────────────────── */
function useScreenState() {
  const read = () => {
    const b = document.body.classList;
    const drawer = Array.from(document.querySelectorAll<HTMLElement>('[data-drawer]'))
      .find((d) => d.getBoundingClientRect().width > 200) || null;
    return {
      open: b.contains('aisplit') || b.contains('aifloat') || !!document.querySelector('#aiPanel.on'),
      covered: document.documentElement.hasAttribute('data-topbar-covered'),
      drawer: drawer ? drawer.getBoundingClientRect() : null,
      hash: location.hash,
      dashboard: !!document.querySelector('.dash-root'),
      // a listing's pagination bar along the bottom: the pill sits just above it
      // a record's reply bar (Reply with AI · Reply · Forward · Collaborate · Note): the pill lines up with it (Zeni, 18 Dec 2026)
      bar: (() => {
        const btn = Array.from(document.querySelectorAll<HTMLElement>('[data-drawer] button')).find((x) => /^\s*Reply with AI/.test(x.textContent || '') && x.getBoundingClientRect().height > 0);
        const box = btn?.closest<HTMLElement>('.rounded-xl'); if (!box) return null;
        const r = box.getBoundingClientRect(); const end = Math.max(...Array.from(box.querySelectorAll('button')).map((x) => x.getBoundingClientRect().right));
        return { right: r.right, mid: r.top + r.height / 2, free: end };
      })(),
      pager: (() => { const el = document.querySelector('[data-page-info]'); const r = el?.getBoundingClientRect(); return r && r.height ? r.top : null; })(),
    };
  };
  const [s, setS] = useState(read);
  useEffect(() => {
    let q = 0;
    /* Save only a REAL change. This watches the whole page, and a save on every DOM change kept restarting a page's
     * first draw: the Vulnerability dashboard adds and removes a hidden colour probe while drawing, so opening its
     * link directly looped on the loading spinner for ever (30 Dec 2026). */
    let last = '';
    const soon = () => {
      cancelAnimationFrame(q);
      q = requestAnimationFrame(() => { const next = read(), key = JSON.stringify(next); if (key !== last) { last = key; setS(next); } });
    };
    const mo = new MutationObserver(soon);
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
    mo.observe(document.documentElement, { attributes: true });
    addEventListener('resize', soon); addEventListener('hashchange', soon);
    return () => { mo.disconnect(); removeEventListener('resize', soon); removeEventListener('hashchange', soon); };
  }, []);
  return s;
}

/* The record a drawer has open, as "INC-30 Outlook keeps crashing…", or null. */
function openRecord(): string | null {
  const h = document.querySelector('[data-drawer] h1');
  // the ID pill and the title are separate spans with no space between them
  const t = (h as HTMLElement | null)?.innerText?.replace(/\s+/g, ' ').trim();
  return t ? t.replace(/^([A-Z]{2,}-\d+)(?=[^\s\d])/, '$1 ') : null;
}

/* Suggestions the bottom pill cycles through, for the screen you are on. */
function suggestionsFor(hash: string): string[] {
  const rec = openRecord();
  if (rec) {
    const id = rec.split(' ')[0];
    return [`Summarize ${id}`, `Find requests similar to ${id}`, `Draft a reply for ${id}`];
  }
  if (hash.startsWith('#/dashboard')) return ['Summarize this dashboard', 'What should I work on first?', 'Build a line chart of requests created for the last 30 days'];
  if (hash.startsWith('#/admin')) return ['How do I set up a form rule?', 'Which workflows run on new requests?', 'Create a new dashboard'];
  return listingSuggestions(hash);
}

/* A listing gets prompts about ITS records (Zeni, 18 Dec 2026): the pill and the box it expands into read the same words. */
const LISTING_PROMPTS: Record<string, string[]> = {
  request: ['Show overdue requests assigned to me', 'Summarize requests created today', 'Find requests about to breach SLA'],
  problem: ['Show open problems without a root cause', 'Summarize problems created this week', 'Find problems linked to recurring incidents'],
  change: ['Show changes scheduled this week', 'Find high-risk changes waiting for approval', 'Summarize changes created today'],
  release: ['Show releases going live this month', 'Find releases behind schedule', 'Summarize releases in progress'],
};
function listingSuggestions(hash: string): string[] {
  const route = parseHash(hash);
  if (LISTING_PROMPTS[route.page]) return LISTING_PROMPTS[route.page];
  const name = titleFor(route).split(' · ')[0].replace(/\s*\(.*?\)\s*/g, ' ').trim();
  const lc = name.split(' ').map(w => (/^[A-Z0-9]{2,}$/.test(w) ? w : w.toLowerCase())).join(' ');
  if (!name || /motadata/i.test(name)) return ['Show overdue requests assigned to me', 'What changed in the last 24 hours?', 'Summarize this page'];
  return [`Summarize these ${lc}`, `Show ${lc} changed in the last 24 hours`, `Find ${lc} that need attention`];
}

const RING = 'linear-gradient(var(--page-background-color,#fff), var(--page-background-color,#fff)) padding-box, linear-gradient(90deg, rgba(76,177,254,.85) 0%, rgba(115,30,251,.85) 45%, rgba(249,17,227,.85) 100%) border-box';

/* ── V1: the AI box (Monday's "Ask, create, analyze", made part of the page) ────────────────
   Zeni, 17 Dec 2026. Three shapes of ONE element, so every change is a morph, never a swap:
    - WIDE: the writing box, bottom centre of the page (or of the open record). A slow moving
      gradient edge and a soft glow say "AI" without shouting.
    - SMALL: when you are done with it (Esc, click away, or after sending) it shrinks into a
      small pill that keeps the placeholder. Drag it anywhere; each page remembers its spot.
    - TUCKED: drop it within 48px of the left or right edge and it tucks into that edge as a
      tab with only the star showing; hovering slides it out.
   Finding it again: Ctrl+J, or double-click the pill, brings it back to the bottom centre, wide,
   with one glow ping. */
type Tuck = 'left' | 'right' | 'top' | 'rail' | 'corner' | null;
/* The CORNER dock (Zeni, 22 Dec 2026, Tweaks `aidock`): dropped near any edge, the small AI becomes a whole 44px
   square icon, never cut by the edge, snapped to the nearest corner of the PAGE (below the top bar, right of the
   left menu, 12px in). The corner is worked out from where it was dropped, so it can sit in any of the four. */
const CORNER = 44, CORNER_GAP = 12;
function cornerAt(p: { x: number; y: number }, floor?: number | null) { // floor = the top of a listing's pagination bar, which a bottom corner sits above
  const top = (document.querySelector('header')?.getBoundingClientRect().bottom ?? 48) + CORNER_GAP + CORNER / 2;
  const left = 54 + CORNER_GAP + CORNER / 2, right = innerWidth - CORNER_GAP - CORNER / 2, bottom = (floor ? Math.min(innerHeight, floor) - 8 : innerHeight - CORNER_GAP) - CORNER / 2;
  return { x: p.x < innerWidth / 2 ? left : right, y: p.y < innerHeight / 2 ? top : bottom };
}
type PillPos = { x: number; y: number }; // the pill's CENTRE, as fractions of the viewport
const POS_KEY = 'aiPillPos:';
function pageKey(hash: string) {
  if (document.querySelector('[data-drawer]')) return 'record2'; // record2: a position saved under the old record home is not reused
  return (hash.replace(/^#\/?/, '').split(/[/?]/)[0] || 'home');
}
function readPos(k: string): PillPos | null {
  try { const v = JSON.parse(localStorage.getItem(POS_KEY + k) || 'null'); return v && typeof v.x === 'number' ? v : null; } catch { return null; }
}
function savePos(k: string, p: PillPos | null) {
  try { p ? localStorage.setItem(POS_KEY + k, JSON.stringify(p)) : localStorage.removeItem(POS_KEY + k); } catch { /* private mode */ }
}
const PILL_CSS = `
@property --ai-ang { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
@keyframes ai-spin { to { --ai-ang: 360deg; } }
@keyframes ai-ping { 0% { box-shadow: 0 0 0 0 rgba(115,30,251,.25), 0 6px 20px rgba(16,24,40,.12); }
  100% { box-shadow: 0 0 0 12px rgba(115,30,251,0), 0 6px 20px rgba(16,24,40,.12); } }
@keyframes ai-twinkle { 0%,100% { transform: scale(1) rotate(0); } 50% { transform: scale(1.06) rotate(6deg); } }
@keyframes ai-in { from { opacity: 0; transform: translate(-50%,-50%) scale(.92); } to { opacity: 1; transform: translate(-50%,-50%) scale(1); } }
.ai-pill { position: fixed; z-index: 9480; transform: translate(-50%,-50%); border: 1.5px solid transparent;
  background: linear-gradient(color-mix(in srgb, var(--page-background-color,#fff) 88%, transparent),
    color-mix(in srgb, var(--page-background-color,#fff) 88%, transparent)) padding-box,
    conic-gradient(from var(--ai-ang), rgba(76,177,254,.55), rgba(115,30,251,.5), rgba(249,17,227,.45), rgba(76,177,254,.55)) border-box;
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 6px 20px rgba(16,24,40,.12);
  animation: ai-spin 6s linear infinite, ai-in .28s ease-out backwards;
  transition: width .38s cubic-bezier(.2,.9,.25,1.08), height .3s ease, border-radius .3s ease,
    left .45s cubic-bezier(.2,.9,.25,1), top .45s cubic-bezier(.2,.9,.25,1), box-shadow .2s ease; }
.ai-pill:hover { box-shadow: 0 8px 24px rgba(16,24,40,.16); }
.ai-pill.dragging { transition: none; cursor: grabbing; box-shadow: 0 12px 30px rgba(16,24,40,.22); }
.ai-pill.ping { animation: ai-spin 6s linear infinite, ai-ping 1s ease-out 1; }
.ai-pill .ai-star { animation: ai-twinkle 4.5s ease-in-out infinite; }
.ai-pill .ai-fade { transition: opacity .2s ease .12s; }
.ai-pill.tucked-left { transform: translate(0,-50%); border-radius: 0 999px 999px 0 !important; border-left: 0; }
.ai-pill.tucked-right { transform: translate(-100%,-50%); border-radius: 999px 0 0 999px !important; border-right: 0; }
.ai-pill.tucked-top { transform: translate(-50%,0); border-radius: 0 0 14px 14px !important; border-top: 0; }
.ai-pill.tucked-rail { border-radius: 10px !important; }
.ai-pill.tucked-corner { border-radius: 12px !important; }
.ai-pill.tucked-corner:hover { transform: translate(-50%,-50%) scale(1.06); }
.ai-dock-ghost { position: fixed; z-index: 9479; pointer-events: none; border: 1.5px dashed rgba(115,30,251,.55); background: rgba(115,30,251,.06); }
/* S2…S5: the small box's own surface (html[data-ai-pill]); S1 keeps the original look above */
html[data-ai-pill="s2"] .ai-pill, html[data-ai-pill="s4"] .ai-pill { --ai-surf: #ffffff; --ai-line: rgba(16,24,40,.12);
  box-shadow: 0 1px 2px rgba(16,24,40,.06), 0 8px 24px rgba(16,24,40,.12); backdrop-filter: none; }
html[data-theme="dark-theme"][data-ai-pill="s2"] .ai-pill, html[data-theme="dark-theme"][data-ai-pill="s4"] .ai-pill {
  --ai-surf: color-mix(in srgb, var(--page-background-color,#09090b) 84%, #ffffff); --ai-line: rgba(255,255,255,.13);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.06), 0 10px 28px rgba(0,0,0,.55); }
html[data-ai-pill="s2"] .ai-pill { background: var(--ai-surf); border: 1px solid var(--ai-line); }
html[data-ai-pill="s2"] .ai-pill:hover, html[data-ai-pill="s2"] .ai-pill:focus-within { border: 1.5px solid transparent;
  background: linear-gradient(var(--ai-surf), var(--ai-surf)) padding-box,
    conic-gradient(from var(--ai-ang), rgba(76,177,254,.6), rgba(115,30,251,.55), rgba(249,17,227,.5), rgba(76,177,254,.6)) border-box; }
html[data-ai-pill="s4"] .ai-pill { border: 1.5px solid transparent; animation: ai-in .28s ease-out backwards;
  background: linear-gradient(var(--ai-surf), var(--ai-surf)) padding-box,
    linear-gradient(100deg, rgba(76,177,254,.75), rgba(115,30,251,.7) 50%, rgba(249,17,227,.6)) border-box; }
html[data-ai-pill="s3"] .ai-pill { border: 1px solid rgba(115,30,251,.2); backdrop-filter: none;
  background: linear-gradient(110deg, #eef6ff, #f2edff 55%, #fbefff);
  box-shadow: 0 1px 2px rgba(16,24,40,.05), 0 8px 22px rgba(70,40,160,.12); }
html[data-theme="dark-theme"][data-ai-pill="s3"] .ai-pill { border-color: rgba(167,139,250,.3);
  background: linear-gradient(110deg, color-mix(in srgb, var(--page-background-color,#09090b) 85%, #4cb1fe), color-mix(in srgb, var(--page-background-color,#09090b) 82%, #731efb) 55%, color-mix(in srgb, var(--page-background-color,#09090b) 87%, #f911e3));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.06), 0 10px 28px rgba(0,0,0,.5); }
html[data-ai-pill="s5"] .ai-pill { border: 1px solid rgba(16,24,40,.12);
  background: color-mix(in srgb, #ffffff 62%, transparent); backdrop-filter: blur(16px) saturate(1.4); -webkit-backdrop-filter: blur(16px) saturate(1.4);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.7), 0 8px 24px rgba(16,24,40,.12); }
html[data-theme="dark-theme"][data-ai-pill="s5"] .ai-pill { border-color: rgba(255,255,255,.14);
  background: color-mix(in srgb, color-mix(in srgb, var(--page-background-color,#09090b) 80%, #ffffff) 55%, transparent);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 10px 28px rgba(0,0,0,.5); }
/* S6–S9 (Zeni, 21 Dec 2026): S4's direction, one step QUIETER, because the page already carries AI elsewhere
   (the listing's AI card). One dimmer surface for all four: light = a cool off-white, dark = barely above the page. */
html[data-ai-pill="s6"] .ai-pill, html[data-ai-pill="s7"] .ai-pill, html[data-ai-pill="s8"] .ai-pill, html[data-ai-pill="s9"] .ai-pill {
  --ai-surf: #f6f8fb; --ai-line: rgba(16,24,40,.1); backdrop-filter: none; animation: ai-in .28s ease-out backwards;
  box-shadow: 0 1px 2px rgba(16,24,40,.05), 0 6px 18px rgba(16,24,40,.08); }
html[data-theme="dark-theme"][data-ai-pill="s6"] .ai-pill, html[data-theme="dark-theme"][data-ai-pill="s7"] .ai-pill,
html[data-theme="dark-theme"][data-ai-pill="s8"] .ai-pill, html[data-theme="dark-theme"][data-ai-pill="s9"] .ai-pill {
  --ai-surf: color-mix(in srgb, var(--page-background-color,#09090b) 93%, #ffffff); --ai-line: rgba(255,255,255,.1);
  box-shadow: 0 8px 22px rgba(0,0,0,.45); }
/* S6 dimmer S4: the same still gradient outline */
html[data-ai-pill="s6"] .ai-pill { border: 1.5px solid transparent;
  background: linear-gradient(var(--ai-surf), var(--ai-surf)) padding-box, linear-gradient(100deg, rgba(76,177,254,.7), rgba(115,30,251,.65) 50%, rgba(249,17,227,.55)) border-box; }
/* S7 soft rim: the outline at about half strength, thinner */
html[data-ai-pill="s7"] .ai-pill { border: 1px solid transparent;
  background: linear-gradient(var(--ai-surf), var(--ai-surf)) padding-box, linear-gradient(100deg, rgba(76,177,254,.38), rgba(115,30,251,.34) 50%, rgba(249,17,227,.3)) border-box; }
/* S8 quiet: a neutral outline; the gradient outline only on hover or while typing */
html[data-ai-pill="s8"] .ai-pill { border: 1px solid var(--ai-line); background: var(--ai-surf); }
html[data-ai-pill="s8"] .ai-pill:hover, html[data-ai-pill="s8"] .ai-pill:focus-within { border: 1px solid transparent;
  background: linear-gradient(var(--ai-surf), var(--ai-surf)) padding-box, linear-gradient(100deg, rgba(76,177,254,.65), rgba(115,30,251,.6) 50%, rgba(249,17,227,.5)) border-box; }
/* S9 edge accent: a neutral outline, the gradient only as a short line along the bottom edge */
html[data-ai-pill="s9"] .ai-pill { border: 1px solid var(--ai-line);
  background: linear-gradient(90deg, transparent 18%, rgba(76,177,254,.75) 30%, rgba(115,30,251,.75) 50%, rgba(249,17,227,.7) 70%, transparent 82%) bottom / 100% 1.5px no-repeat, var(--ai-surf); }
.ai-pill.tucked:hover { box-shadow: 0 8px 24px rgba(16,24,40,.16); }
/* The SMALL tab (tucked) in Theme Final (Zeni, 21 Dec 2026): calmer than the open box. html[data-tf-aituck]. */
html { --aituck-line: #e2e8f0; } html[data-theme="dark-theme"] { --aituck-line: #27272a; }
html[data-tf-aituck="neutral"] .ai-pill.tucked { border-width: 1px; border-style: solid; border-color: var(--aituck-line); background: var(--ai-surf, var(--page-background-color)); }
html[data-tf-aituck="neutral"] .ai-pill.tucked:hover { border-color: transparent; background: linear-gradient(var(--ai-surf, var(--page-background-color)), var(--ai-surf, var(--page-background-color))) padding-box, linear-gradient(100deg, #4cb1fe, #731efb 50%, #f911e3) border-box; }
html[data-tf-aituck="soft"] .ai-pill.tucked { border-width: 1px; border-style: solid; border-color: transparent; background: linear-gradient(var(--ai-surf, var(--page-background-color)), var(--ai-surf, var(--page-background-color))) padding-box,
  linear-gradient(100deg, color-mix(in srgb, #4cb1fe 45%, var(--page-background-color)), color-mix(in srgb, #731efb 45%, var(--page-background-color)) 50%, color-mix(in srgb, #f911e3 40%, var(--page-background-color))) border-box; }
html[data-tf-aituck="tint"] .ai-pill.tucked { border-width: 1px; border-style: solid; border-color: color-mix(in srgb, #8b5cf6 28%, var(--page-background-color)); background: color-mix(in srgb, #8b5cf6 9%, var(--page-background-color)); }
html[data-tf-aituck] .ai-pill.tucked-right { border-right-width: 0; } html[data-tf-aituck] .ai-pill.tucked-left { border-left-width: 0; } html[data-tf-aituck] .ai-pill.tucked-top { border-top-width: 0; }
/* Theme Final DARK (Zeni, 22 Dec 2026): the AI's own colours from the palette — blue-400 → violet-400 → fuchsia-400, one step
   lighter than the product gradient so it reads clean on near-black — and a SLIGHT glow on the border and the sparkle.
   Border and icon share the three stops; the glow is violet at low strength. Light and other themes are unchanged. */
html[data-skin="shad"][data-theme="dark-theme"] .ai-pill { --ai-g1: #51a2ff; --ai-g2: #a684ff; --ai-g3: #ed6aff;
  border: 1.5px solid transparent !important;
  background: linear-gradient(var(--ai-surf, var(--page-background-color)), var(--ai-surf, var(--page-background-color))) padding-box,
    linear-gradient(100deg, var(--ai-g1), var(--ai-g2) 50%, var(--ai-g3)) border-box !important;
  box-shadow: 0 0 0 1px rgba(166,132,255,.08), 0 0 14px -2px rgba(142,81,255,.38), 0 8px 22px rgba(0,0,0,.45) !important; }
html[data-skin="shad"][data-theme="dark-theme"] .ai-pill:hover { box-shadow: 0 0 0 1px rgba(166,132,255,.12), 0 0 18px -2px rgba(142,81,255,.5), 0 8px 22px rgba(0,0,0,.45) !important; }
html[data-skin="shad"][data-theme="dark-theme"] .ai-pill .ai-star svg { filter: drop-shadow(0 0 3px rgba(166,132,255,.55)); }
html[data-skin="shad"][data-theme="dark-theme"] .ai-pill.tucked-right { border-right-width: 0 !important; }
html[data-skin="shad"][data-theme="dark-theme"] .ai-pill.tucked-left { border-left-width: 0 !important; }
html[data-skin="shad"][data-theme="dark-theme"] .ai-pill.tucked-top { border-top-width: 0 !important; }
@media (prefers-reduced-motion: reduce) { .ai-pill, .ai-pill .ai-star, .ai-pill.ping { animation: none; } .ai-pill { transition: none; } }
`;

function BottomPill({ s }: { s: ReturnType<typeof useScreenState> }) {
  // it arrives as the full writing box; the first click elsewhere shrinks it to the pill
  const [wide, setWide] = useState(() => !readPos(pageKey(location.hash))); // a pill the user has placed or docked comes back small, where they left it
  const userOpened = useRef(false);
  const buddy = useBuddy();
  const [picker, setPicker] = useState(false);
  const [text, setText] = useState('');
  const [hint, setHint] = useState(0);
  const [ping, setPing] = useState(false);
  const [drag, setDrag] = useState<PillPos | null>(null); // live px centre while dragging
  const key = pageKey(s.hash);
  const dock = useTweaks().aidock;
  const [saved, setSaved] = useState<PillPos | null>(() => readPos(key));
  useEffect(() => { setSaved(readPos(key)); }, [key]);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const moved = useRef(false);
  const sugg = suggestionsFor(s.hash);
  const tip = sugg[hint % sugg.length];

  // the place it lives when nobody moved it: bottom centre of what you are working in
  const area = s.drawer
    ? { left: s.drawer.left, width: s.drawer.width, bottom: 80 }
    : { left: 54, width: innerWidth - 54, bottom: s.pager ? Math.max(20, innerHeight - s.pager + 10) : 20 };
  const W = wide ? Math.min(560, innerWidth - 120) : 212;
  /* Zeni, 21 Dec 2026: a LISTING keeps it at the bottom centre of the page; a RECORD keeps it in the BOTTOM-RIGHT
     corner (where the Theme Final Tweaks button used to be; Tweaks moved to the bottom left), so it never sits beside
     the record's own Reply with AI button: two AI gradients side by side compete. Opened on a record, the box grows
     leftwards from that corner. A pill the user dragged somewhere keeps that place, per page, as before. */
  const H = wide ? 48 : 38;
  const home = s.drawer
    ? { x: innerWidth - W / 2 - 16, y: innerHeight - H / 2 - 16 }
    : { x: area.left + area.width / 2, y: innerHeight - area.bottom - 22 };
  let at = drag || (saved ? { x: saved.x * innerWidth, y: saved.y * innerHeight } : home);
  /* Zeni, 21 Dec 2026: the small pill docks to ANY edge. Let go of it with its edge near the left, right or top of
     the screen and it becomes a small tab on that edge; let go of it over the left menu and it becomes a tile inside
     the menu, in the menu's free gap. A dashed outline shows where it will dock while you drag. */
  const edgeZone = (p: PillPos): Tuck => p.x <= 54 ? 'rail' : p.x - 106 <= 54 + 24 ? 'left' : p.x + 106 >= innerWidth - 24 ? 'right' : p.y - 19 <= 24 ? 'top' : null;
  /* corner mode: the left / right / top edge zones and the BOTTOM edge all become the square corner icon; the left menu still docks */
  const zoneOf = (p: PillPos): Tuck => {
    const z = edgeZone(p);
    if (dock !== 'corner' || z === 'rail') return z;
    return z || p.y + 19 >= innerHeight - 24 ? 'corner' : null;
  };
  const tucked: Tuck = wide || drag ? null : saved ? zoneOf(at) : null;
  const zone: Tuck = drag && !wide ? zoneOf(drag) : null;
  if (tucked === 'corner') at = cornerAt(at, s.drawer ? undefined : s.pager);
  if (tucked === 'left') at = { x: 54, y: at.y };
  if (tucked === 'right') at = { x: innerWidth, y: at.y };
  if (tucked === 'top') at = { x: Math.min(innerWidth - 40, Math.max(80, at.x)), y: 0 };
  if (!tucked) at = drag ? { x: Math.min(innerWidth - 20, Math.max(20, at.x)), y: Math.min(innerHeight - 10, Math.max(10, at.y)) } : { // keep the whole box on screen, wide or small
    x: Math.min(innerWidth - W / 2 - 12, Math.max(54 + W / 2 + 12, at.x)),
    y: Math.min(innerHeight - H / 2 - 12, Math.max(H / 2 + 12, at.y)),
  };
  const tw = tucked === 'corner' ? CORNER : tucked === 'top' ? 48 : tucked === 'rail' ? 36 : 40, th = tucked === 'corner' ? CORNER : tucked === 'top' ? 30 : tucked === 'rail' ? 36 : 44;
  const ghost = zone === 'corner' ? (() => { const c = cornerAt(drag!, s.drawer ? undefined : s.pager); return { left: c.x - CORNER / 2, top: c.y - CORNER / 2, width: CORNER, height: CORNER, borderRadius: 12 }; })()
    : zone === 'rail' ? (() => { const g = document.querySelector('[data-nav-rail] > .mt-auto')?.getBoundingClientRect(); return { left: 9, top: (g ? g.top : innerHeight - 120) - 38, width: 36, height: 36, borderRadius: 10 }; })()
    : zone === 'left' ? { left: 54, top: drag!.y - 22, width: 40, height: 44, borderRadius: '0 999px 999px 0' }
    : zone === 'right' ? { left: innerWidth - 40, top: drag!.y - 22, width: 40, height: 44, borderRadius: '999px 0 0 999px' }
    : zone === 'top' ? { left: drag!.x - 24, top: 0, width: 48, height: 30, borderRadius: '0 0 14px 14px' } : null;

  // docked into the left menu: the menu shows the AI tile; the pill itself steps aside
  useEffect(() => { setAiRailDock(tucked === 'rail'); }, [tucked]);
  useEffect(() => {
    const on = (e: Event) => { const d = (e as CustomEvent<{ x: number; y: number }>).detail; const p = { x: d.x / innerWidth, y: d.y / innerHeight }; savePos(key, p); setSaved(p); setWide(false); };
    window.addEventListener('ai-pill-undock', on);
    return () => window.removeEventListener('ai-pill-undock', on);
  }, [key]);
  const surface = (open: boolean) => { // bring it back: home, wide, one glow ping
    savePos(key, null); setSaved(null); setWide(open); setPing(true);
    if (open) window.setTimeout(() => input.current?.focus(), 80); // also when it was already wide
    window.setTimeout(() => setPing(false), 2100);
  };
  useEffect(() => {
    const on = () => surface(true);
    window.addEventListener('ai-pill-surface', on);
    return () => window.removeEventListener('ai-pill-surface', on);
  }, [key]);
  // opening a record folds it to the small pill in the corner, so it never covers the record you just opened
  const onRecord = !!s.drawer;
  useEffect(() => { if (onRecord) setWide(false); }, [onRecord]);
  useEffect(() => { if (wide && userOpened.current) setTimeout(() => input.current?.focus(), 60); if (wide) userOpened.current = true; }, [wide]);
  useEffect(() => {
    if (!wide) return;
    const t = window.setInterval(() => setHint((h) => h + 1), 3200);
    const out = (e: MouseEvent) => { if (picker || (e.target as HTMLElement).closest?.('[data-ai-launcher]')) return; if (!box.current?.contains(e.target as Node) && !text) setWide(false); };
    document.addEventListener('mousedown', out);
    return () => { window.clearInterval(t); document.removeEventListener('mousedown', out); };
  }, [wide, text, picker]);
  useEffect(() => { // the small pill cycles its placeholder too, slower
    if (wide) return;
    const t = window.setInterval(() => setHint((h) => h + 1), 5200);
    return () => window.clearInterval(t);
  }, [wide]);

  const startDrag = (e: React.PointerEvent) => {
    const t = e.target as HTMLElement;
    // small: the whole pill drags. wide: only the grip and the empty edges, never the box or its buttons
    if (e.button !== 0 || t.closest('input') || (wide && t.closest('button'))) return;
    const sx = e.clientX, sy = e.clientY, ox = at.x - sx, oy = at.y - sy;
    moved.current = false;
    const move = (ev: PointerEvent) => {
      if (!moved.current && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return;
      moved.current = true;
      setDrag({ x: ev.clientX + ox, y: ev.clientY + oy });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      if (moved.current) {
        const p = { x: (ev.clientX + ox) / innerWidth, y: (ev.clientY + oy) / innerHeight };
        savePos(key, p); setSaved(p);
      }
      setDrag(null);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };

  if (s.open) return null;
  if (tucked === 'rail') return ghost ? <div className="ai-dock-ghost" style={ghost} /> : null;
  const send = (q: string) => { if (!q.trim()) return; setText(''); setWide(false); openForPlacement('v1', q.trim()); };
  const cls = `ai-pill ${drag ? 'dragging' : ''} ${ping ? 'ping' : ''} ${tucked ? `tucked tucked-${tucked}` : ''}`;

  return (
    <>
      <style>{PILL_CSS}</style>
      {/* the mascot lives behind the wide bar, peeking over its top edge near the left */}
      {wide && !drag && buddy.on && <AiMascot cfg={buddy} x={at.x - W / 2 + 46} y={at.y - H / 2} />}
      {ghost && <div className="ai-dock-ghost" style={ghost} />}
      {picker && <BuddyPicker x={at.x} y={at.y - H / 2} onClose={() => setPicker(false)} />}
      <div
        ref={box}
        data-ai-launcher=""
        data-onboarding="ai-launcher"
        className={cls}
        onPointerDown={startDrag}
        onDoubleClick={(e) => { if (!(e.target as HTMLElement).closest('input')) surface(true); }}
        style={{ left: at.x, top: at.y, width: tucked ? tw : W, height: tucked ? th : H, borderRadius: 999, cursor: wide ? 'default' : 'grab' }}
      >
        {!wide ? (
          <button
            type="button"
            onClick={() => { if (!moved.current) setWide(true); }}
            title={tucked ? 'Ask AI · drag it out to move it · double-click to bring it home' : 'Ask AI · drag to any edge or onto the left menu to dock it · double-click to bring it home · Ctrl+J'}
            className="flex h-full w-full items-center gap-2 overflow-hidden px-3 text-[13px] text-[color:var(--detail-text-secondary,#6b7280)]"
            style={{ cursor: 'inherit', justifyContent: tucked ? 'center' : undefined, padding: tucked ? 0 : undefined }}
          >
            <span className="ai-star flex-shrink-0"><AiSparkle size={16} /></span>
            {!tucked && <span className="ai-fade truncate">{tip}</span>}
            {!tucked && <GripVertical size={13} className="ml-auto flex-shrink-0 text-[color:var(--detail-text-muted,#98a2b3)]" />}
          </button>
        ) : (
          <div className="ai-fade flex h-full w-full items-center gap-1.5 pl-2 pr-1.5">
            <button type="button" title="Choose your AI buddy" onClick={() => setPicker((v) => !v)}
              className="flex size-8 flex-shrink-0 items-center justify-center rounded-full hover:bg-[color:var(--dropdown-hover-background,#f5f7fa)]">
              <Buddy cfg={buddy} size={22} still />
            </button>
            <button type="button" title="Add context" onClick={() => openForPlacement('v1')}
              className="flex size-8 flex-shrink-0 items-center justify-center rounded-full text-[color:var(--detail-text-secondary,#6b7280)] hover:bg-[color:var(--dropdown-hover-background,#f5f7fa)]">
              <Plus size={16} />
            </button>
            <div className="relative min-w-0 flex-1">
              <input
                ref={input}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Tab' && !text) { e.preventDefault(); setText(tip); }
                  else if (e.key === 'Enter') send(text);
                  else if (e.key === 'Escape') { setText(''); setWide(false); }
                }}
                className="h-9 w-full bg-transparent text-[13px] text-[color:var(--detail-text,#364658)] outline-none"
                aria-label="Ask AI"
              />
              {!text && (
                <span className="pointer-events-none absolute inset-y-0 left-0 flex min-w-0 items-center gap-2 text-[13px] text-[color:var(--detail-text-muted,#98a2b3)]">
                  <span className="truncate">{tip}</span>
                  <kbd className="flex-shrink-0 rounded bg-[color:var(--detail-pill-bg,#f1f5f9)] px-1.5 text-[10px]">Tab</kbd>
                </span>
              )}
            </div>
            <button type="button" title="Open the chat on the side" onClick={() => openAi({ layout: 'sidebar' })}
              className="flex size-8 flex-shrink-0 items-center justify-center rounded-full text-[color:var(--detail-text-secondary,#6b7280)] hover:bg-[color:var(--dropdown-hover-background,#f5f7fa)]">
              <PanelRight size={16} />
            </button>
            <button type="button" title="Shrink to a small pill (Esc)" onClick={() => { setText(''); setWide(false); }}
              className="flex size-8 flex-shrink-0 items-center justify-center rounded-full text-[color:var(--detail-text-secondary,#6b7280)] hover:bg-[color:var(--dropdown-hover-background,#f5f7fa)]">
              <Minimize2 size={15} />
            </button>
            {text ? (
              <button type="button" title="Send" onClick={() => send(text)}
                className="flex size-8 flex-shrink-0 items-center justify-center rounded-full bg-[color:var(--primary-button-bg,#3D8BD0)] text-[color:var(--primary-button-text,#fff)]">
                <ArrowUp size={16} />
              </button>
            ) : (
              <span data-grip="" title="Drag to move" className="flex size-8 flex-shrink-0 cursor-grab items-center justify-center text-[color:var(--detail-text-muted,#98a2b3)]"><GripVertical size={15} /></span>
            )}
          </div>
        )}
      </div>
    </>
  );
}

/* ── V3 (and V2's stand-in when the top bar is covered): the right-edge tab ─────────────── */
function EdgeTab({ p }: { p: AiPlacement }) {
  return (
    <button
      type="button"
      onClick={() => openForPlacement(p)}
      title="Ask AI (Ctrl+J)"
      data-ai-launcher="" className="group fixed right-0 top-1/2 z-[9480] flex w-7 -translate-y-1/2 flex-col items-center gap-2 rounded-l-lg py-3 shadow-[-4px_0_16px_rgba(16,24,40,.12)] transition-[width] hover:w-9"
      style={{ background: RING, border: '1.5px solid transparent', borderRight: 0 }}
    >
      <AiSparkle size={15} />
      <span className="text-[12px] font-medium text-[color:var(--detail-text,#364658)] [writing-mode:vertical-rl] rotate-180">Ask AI</span>
    </button>
  );
}

/* ── V4: the floating round button ─────────────────────────────────────────────────────── */
function Fab({ s }: { s: ReturnType<typeof useScreenState> }) {
  // the dashboard already has its own "+" in this corner: sit above it there
  const bottom = s.dashboard ? 84 : 20;
  return (
    <button
      type="button"
      onClick={() => openForPlacement('v4')}
      title="Ask AI (Ctrl+J)"
      className="fixed right-5 z-[9480] flex size-12 items-center justify-center rounded-full shadow-[0_8px_26px_rgba(16,24,40,.22)] transition-transform hover:scale-105"
      style={{ bottom, background: RING, border: '2px solid transparent' }}
    >
      <AiSparkle size={22} />
    </button>
  );
}

/* Prompts the product's existing AI buttons send into the chat. */
function askFor(label: string, rec: string): string | null {
  const id = rec.split(' ')[0];
  if (label.startsWith('Investigate with AI')) return `Investigate ${rec}`;
  if (label.startsWith('Find similar requests')) return `Find requests similar to ${id}`;
  if (label.startsWith('Suggest KB')) return `Suggest knowledge articles for ${id}`;
  if (label.startsWith('Reply with AI')) return `Draft a reply to the requester of ${id}`;
  return null;
}

export default function AiLauncher() {
  const p = useAiPlacement();
  const s = useScreenState();

  const glow = useAiGlow();
  useEffect(() => { document.documentElement.setAttribute('data-ai-place', p); }, [p]);
  useEffect(() => { document.documentElement.setAttribute('data-ai-glow', glow); }, [glow]);
  const aiTheme = useAiTheme();
  useEffect(() => { document.documentElement.setAttribute('data-ai-theme', aiTheme); }, [aiTheme]);
  const pillLook = useAiPill();
  useEffect(() => { document.documentElement.setAttribute('data-ai-pill', pillLook); }, [pillLook]);
  const panel = useAiPanel();
  useEffect(() => { document.documentElement.setAttribute('data-ai-panel', panel); }, [panel]);

  // Ctrl+J, in every option
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 'j') return;
      e.preventDefault();
      const open = document.querySelector('#aiPanel.on');
      if (open) toggleAi();
      else if (p === 'v1') window.dispatchEvent(new Event('ai-pill-surface'));
      else openForPlacement(p);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [p]);

  // the product's existing AI buttons on a record open this chat, docked beside the record
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest || t.closest('#aiPanel')) return;
      const rec = openRecord() || 'this record';
      if (t.closest('[data-onboarding="ai-prompt-box"]')) {
        e.preventDefault(); e.stopPropagation();
        openAi({ layout: 'floating' });
        return;
      }
      const b = t.closest('button');
      if (!b || !b.closest('[data-drawer]')) return;
      const ask = askFor((b.textContent || '').replace(/\s+/g, ' ').trim(), rec);
      if (!ask) return;
      e.preventDefault(); e.stopPropagation();
      openAi({ layout: 'floating', ask });
    };
    window.addEventListener('click', on, true);
    return () => window.removeEventListener('click', on, true);
  }, []);

  // the requester's portal is the customer's page, not the technician's: no AI launcher there
  if (s.hash.startsWith('#/portal')) return null;
  if (s.open) return null;
  if (p === 'v1') return <BottomPill s={s} />;
  if (p === 'v3') return <EdgeTab p="v3" />;
  if (p === 'v2' && s.covered) return <EdgeTab p="v2" />;
  if (p === 'v4') return <Fab s={s} />;
  return null;
}
