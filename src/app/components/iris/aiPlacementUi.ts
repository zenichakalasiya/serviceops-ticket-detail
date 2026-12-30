import { useEffect, useState } from 'react';

/**
 * Where the global AI chat (Iris) is opened from — five options for Zeni to compare with her CEO /
 * UX lead (17 Dec 2026), picked from the V1…V5 pill beside the logo (`AiPlacementSwitch` in
 * Header, shown on every page). The CHAT itself is the same in all five; only the way in and the
 * first-open behaviour change. Ctrl+J opens / closes it in every option.
 *  - V1 Bottom pill   — Monday.com's pattern: an "Ask, create, analyze" pill at the bottom centre
 *                       of every page; it widens into a box; sending docks the chat on the right
 *                       and the page makes room.
 *  - V2 Top bar       — an Ask AI button in the top bar; the chat first opens as a floating card
 *                       under the bar. Where a drawer or full-screen page hides the top bar, an
 *                       edge tab stands in for it.
 *  - V3 Edge tab      — a slim tab on the right edge of the screen, on every page and over every
 *                       drawer; it opens the chat docked.
 *  - V4 Floating btn  — a round AI button in the bottom-right corner; the chat opens as a card
 *                       above it.
 *  - V5 Left rail     — the prototype's own placement: a tile at the top of the left rail.
 * Remembered in this browser; opens on V1.
 */
export type AiPlacement = 'v1' | 'v2' | 'v3' | 'v4' | 'v5';
export const AI_PLACEMENTS: { id: AiPlacement; name: string; tip: string }[] = [
  { id: 'v1', name: 'Bottom pill', tip: 'Bottom pill (Monday style): type at the bottom of any page, the answer docks on the right' },
  { id: 'v2', name: 'Top bar', tip: 'Ask AI button in the top bar; opens as a floating card under it' },
  { id: 'v3', name: 'Edge tab', tip: 'A tab on the right edge of every page; opens docked' },
  { id: 'v4', name: 'Floating button', tip: 'Round AI button in the bottom-right corner; opens as a card above it' },
  { id: 'v5', name: 'Left rail', tip: 'Tile at the top of the left rail (the prototype\u2019s placement)' },
];
const KEY = 'aiPlacementUi';
const EVENT = 'ai-placement-ui';

export function readAiPlacement(): AiPlacement {
  try {
    const v = localStorage.getItem(KEY);
    return (AI_PLACEMENTS.some((p) => p.id === v) ? v : 'v1') as AiPlacement;
  } catch { return 'v1'; }
}

export function setAiPlacement(v: AiPlacement) {
  try { localStorage.setItem(KEY, v); } catch { /* private mode */ }
  window.dispatchEvent(new Event(EVENT));
}

export function useAiPlacement(): AiPlacement {
  const [v, setV] = useState(readAiPlacement);
  useEffect(() => {
    const on = () => setV(readAiPlacement());
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return v;
}

/** Load the chat's own file and open it. Kept here so callers never import the 400 KB chat. */
export function openAi(opts: { layout?: 'floating' | 'sidebar' | 'full'; ask?: string } = {}) {
  import('./host.js').then((m) => m.openIris(opts));
}
export function toggleAi(opts: { layout?: 'floating' | 'sidebar' | 'full' } = {}) {
  import('./host.js').then((m) => m.toggleIris(opts));
}

/* Blurred light behind the chat’s message box, for V1 (Zeni, 17 Dec 2026) — six looks to compare on the
   G1…G6 pill beside V1…V5. Painted by host.js through <html data-ai-glow>. */
export type AiGlow = 'g1' | 'g2' | 'g3' | 'g4' | 'g5' | 'g6';
export const AI_GLOWS: { id: AiGlow; tip: string }[] = [
  { id: 'g1', tip: 'A soft, still glow of blue, purple and pink behind the message box' },
  { id: 'g2', tip: 'Soft blue, purple and pink light behind the message box' },
  { id: 'g3', tip: 'The same soft light, slowly drifting' },
  { id: 'g4', tip: 'A haze rising from below, around and above the box' },
  { id: 'g5', tip: 'A thin blurred colour halo hugging the box, slowly turning' },
  { id: 'g6', tip: 'Faint tint inside the box with a soft coloured shadow under it' },
];
const GLOW_KEY = 'aiGlowUi', GLOW_EVENT = 'ai-glow-ui';
/* G1 is FINAL (Zeni, 21 Dec 2026): set FINAL_GLOW to null to bring back the G1–G6 switch. */
const FINAL_GLOW: AiGlow | null = 'g1';
export function readAiGlow(): AiGlow {
  if (FINAL_GLOW) return FINAL_GLOW;
  try { const v = localStorage.getItem(GLOW_KEY); return (AI_GLOWS.some((g) => g.id === v) ? v : 'g1') as AiGlow; } catch { return 'g1'; }
}
export function setAiGlow(v: AiGlow) {
  try { localStorage.setItem(GLOW_KEY, v); } catch { /* private mode */ }
  window.dispatchEvent(new Event(GLOW_EVENT));
}
export function useAiGlow(): AiGlow {
  const [v, setV] = useState(readAiGlow);
  useEffect(() => {
    const on = () => setV(readAiGlow());
    window.addEventListener(GLOW_EVENT, on);
    return () => window.removeEventListener(GLOW_EVENT, on);
  }, []);
  return v;
}

/* The chat panel's look, P1…P4 (Zeni, 18 Dec 2026) — colour only, all options, floating + docked. */
export type AiPanelLook = 'p1' | 'p2' | 'p3' | 'p4';
export const AI_PANELS: { id: AiPanelLook; tip: string }[] = [
  { id: 'p1', tip: 'Tinted: the panel one quiet step away from the page colour' },
  { id: 'p2', tip: 'Soft wash: the page colour with a faint AI tint at the top' },
  { id: 'p3', tip: 'Frosted: see-through glass over the page' },
  { id: 'p4', tip: 'Framed: the page colour with a clear edge and a header divider' },
];
const PANEL_KEY = 'aiPanelUi', PANEL_EVENT = 'ai-panel-ui';
/** P1 is FINAL (Zeni, 20 Dec 2026): the P1-P4 switch is hidden and P1 is used whatever was stored. null brings the switch back. */
export const FINAL_AI_PANEL: AiPanelLook | null = 'p1';
export function readAiPanel(): AiPanelLook {
  if (FINAL_AI_PANEL) return FINAL_AI_PANEL;
  try { const v = localStorage.getItem(PANEL_KEY); return (AI_PANELS.some((g) => g.id === v) ? v : 'p1') as AiPanelLook; } catch { return 'p1'; }
}
export function setAiPanel(v: AiPanelLook) {
  try { localStorage.setItem(PANEL_KEY, v); } catch { /* private mode */ }
  window.dispatchEvent(new Event(PANEL_EVENT));
}
export function useAiPanel(): AiPanelLook {
  const [v, setV] = useState(readAiPanel);
  useEffect(() => { const on = () => setV(readAiPanel()); window.addEventListener(PANEL_EVENT, on); return () => window.removeEventListener(PANEL_EVENT, on); }, []);
  return v;
}

/* The small floating chat box's look, S1…S5 (Zeni, 21 Dec 2026): it blended into busy dashboards, so each option
   gives it its own surface, calm in light and dark. Applies to the small pill, the wide box and the edge tabs. */
export type AiPillLook = 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7' | 's8' | 's9';
export const AI_PILLS: { id: AiPillLook; tip: string }[] = [
  { id: 's1', tip: 'As before: the page colour with a moving gradient edge' },
  { id: 's2', tip: 'Raised: one step lighter than the page, a neutral outline and a soft shadow; the gradient edge shows on hover' },
  { id: 's3', tip: 'AI tint: a very soft blue-to-violet fill with a matching thin outline' },
  { id: 's4', tip: 'Gradient rim: a raised surface with a thin, still gradient outline' },
  { id: 's5', tip: 'Frosted: see-through glass that blurs the charts behind it, with a light rim' },
  { id: 's6', tip: 'Dimmer S4: the same gradient outline on a quieter surface' },
  { id: 's7', tip: 'Soft rim: the quieter surface with a thinner, half-strength gradient outline' },
  { id: 's8', tip: 'Quiet: the quieter surface with a neutral outline; the gradient outline shows on hover and while typing' },
  { id: 's9', tip: 'Edge accent: the quieter surface with a neutral outline and a short gradient line along the bottom' },
];
const PILL_KEY = 'aiPillUi', PILL_EVENT = 'ai-pill-ui';
/* S6 is FINAL (Zeni, 21 Dec 2026): set FINAL_PILL to null to bring back the S1–S9 switch. */
const FINAL_PILL: AiPillLook | null = 's6';
export function readAiPill(): AiPillLook {
  if (FINAL_PILL) return FINAL_PILL;
  try { const v = localStorage.getItem(PILL_KEY); return (AI_PILLS.some((g) => g.id === v) ? v : 's6') as AiPillLook; } catch { return 's6'; }
}
export function setAiPill(v: AiPillLook) {
  try { localStorage.setItem(PILL_KEY, v); } catch { /* private mode */ }
  window.dispatchEvent(new Event(PILL_EVENT));
}
export function useAiPill(): AiPillLook {
  const [v, setV] = useState(readAiPill);
  useEffect(() => { const on = () => setV(readAiPill()); window.addEventListener(PILL_EVENT, on); return () => window.removeEventListener(PILL_EVENT, on); }, []);
  return v;
}

/* V1's pill docked INTO the left menu (Zeni, 21 Dec 2026): the menu then shows the same AI tile V5 uses, at its top. */
const RAIL_EVENT = 'ai-rail-dock';
export function setAiRailDock(v: boolean) {
  const w = window as unknown as { __aiRailDock?: boolean };
  if (!!w.__aiRailDock === v) return;
  w.__aiRailDock = v; window.dispatchEvent(new Event(RAIL_EVENT));
}
export function useAiRailDock(): boolean {
  const read = () => !!(window as unknown as { __aiRailDock?: boolean }).__aiRailDock;
  const [v, setV] = useState(read);
  useEffect(() => { const on = () => setV(read()); window.addEventListener(RAIL_EVENT, on); return () => window.removeEventListener(RAIL_EVENT, on); }, []);
  return v;
}

/* AI themes for the chat panel, T0…T4 (Zeni, 21 Dec 2026): a background atmosphere, glass prompt cards and a hover. */
export type AiTheme = 't0' | 't1' | 't2' | 't3' | 't4';
export const AI_THEMES: { id: AiTheme; tip: string }[] = [
  { id: 't0', tip: 'Plain: the panel as it is today' },
  { id: 't1', tip: 'Nebula: a soft indigo glow with faint stars' },
  { id: 't2', tip: 'Aurora: blue, violet and pink light along the top' },
  { id: 't3', tip: 'Circuit: a fine dot grid and a violet glow from below' },
  { id: 't4', tip: 'Mesh: soft colour in three corners' },
];
const THEME_KEY = 'aiThemeUi', THEME_EVENT = 'ai-theme-ui';
/* FINAL (Zeni, 21 Dec 2026): T2's cards on a plain background (host.js switches every background off). */
const FINAL_THEME: AiTheme | null = 't2';
export function readAiTheme(): AiTheme {
  if (FINAL_THEME) return FINAL_THEME;
  try { const v = localStorage.getItem(THEME_KEY); return (AI_THEMES.some((g) => g.id === v) ? v : 't1') as AiTheme; } catch { return 't1'; }
}
export function setAiTheme(v: AiTheme) {
  try { localStorage.setItem(THEME_KEY, v); } catch { /* private mode */ }
  window.dispatchEvent(new Event(THEME_EVENT));
}
export function useAiTheme(): AiTheme {
  const [v, setV] = useState(readAiTheme);
  useEffect(() => { const on = () => setV(readAiTheme()); window.addEventListener(THEME_EVENT, on); return () => window.removeEventListener(THEME_EVENT, on); }, []);
  return v;
}
