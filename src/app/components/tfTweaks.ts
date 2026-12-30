/* Theme Final tweaks (Zeni, 14 Dec 2026): looks still being chosen, switched from the bottom-right Tweaks panel.
 * ONE store: the panel writes it, the listing cells (columnLooks.tsx) and the theme stylesheet read it.
 * Outside Theme Final every look is its `base` value, so the other themes never change. */
import { useSyncExternalStore } from 'react';
import { useAppPalette } from './appTheme';

export type TweakKey = 'aituck' | 'aidock' | 'ptrack' | 'seg' | 'segl' | 'akpi' | 'noteact' | 'noteactl' | 'canvasd' | 'canvasl' | 'cnode' | 'dswitch' | 'lscore' | 'pbar' | 'refid' | 'bomov' | 'switchbg' | 'lwhead' | 'ddim' | 'veil' | 'lvlhover' | 'aibtn' | 'lfield' | 'lghead' | 'lightpill' | 'lightav' | 'base' | 'accent' | 'avatar' | 'rail' | 'status' | 'priority' | 'head' | 'row' | 'idpill' | 'pages' | 'adminov' | 'ctrl' | 'tip' | 'layer' | 'toast' | 'nbpop' | 'topbar' | 'props' | 'aicard' | 'aibanner' | 'chartpal' | 'ghead' | 'wcard' | 'toolbar' | 'tabcard' | 'sla' | 'minor' | 'severity' | 'risk';
export const TWEAKS: { key: TweakKey; label: string; note?: string; options: [string, string][]; base: string; dflt: string; darkOnly?: boolean }[] = [
  { key: 'base', label: 'Dark background', base: 'black', dflt: 'black', darkOnly: true, options: [['black', 'Near-black'], ['charcoal', 'Soft charcoal']] },
  { key: 'accent', label: 'Accent colours (Dark)', base: 'soft', dflt: 't12', darkOnly: true, options: [['t12', '12% tile']] },
  { key: 'avatar', label: 'Technician and requester avatars', base: 'solid', dflt: 'soft', options: [['soft', 'Soft tile']] },
  { key: 'rail', label: 'Left panel tone (Dark)', base: 'step', dflt: 'step', darkOnly: true, options: [['step', 'Half step']] },
  { key: 'topbar', label: 'Top bar (Dark)', base: 'page', dflt: 'page', darkOnly: true, options: [['page', 'Page colour']] },
  { key: 'props', label: 'Properties panel (Dark)', base: 'filled', dflt: 'filled', darkOnly: true, options: [['filled', 'Filled cards']] },
  { key: 'aicard', label: 'AI card (Dark)', base: 'glow', dflt: 'glow', darkOnly: true, options: [['glow', 'Glow']] },
  { key: 'aibanner', label: 'Listing AI banner (Dark)', base: 'lin2', dflt: 'lin2', darkOnly: true, options: [['lin2', 'Linear · softer']] },
    { key: 'ghead', label: 'Dashboard section bar (Dark)', base: 'tint', dflt: 'tint', darkOnly: true, options: [['tint', 'Tinted']] },
  { key: 'wcard', label: 'Widget card (Dark)', base: 'page', dflt: 'page', darkOnly: true, options: [['page', 'Page tone']] },
  { key: 'lscore', label: 'Score bars (Light)', base: 'soft', dflt: 'soft', options: [['soft', '500s: emerald-500, yellow-400, red-500']] },
  { key: 'aituck', label: 'Small AI tab', base: 'now', dflt: 'now', options: [['now', 'As now: gradient outline'], ['neutral', 'Clean: neutral line'], ['soft', 'Soft gradient outline'], ['tint', 'Faint violet tint']] },
  /* Where the small AI goes when dropped near an edge: an edge TAB (half cut by the edge, now) or a whole SQUARE icon snapped to the nearest page corner (Zeni, 22 Dec 2026). A layout, so read with useTweaks on every theme. */
  { key: 'aidock', label: 'AI at the page edge', base: 'edge', dflt: 'edge', options: [['edge', 'Edge tab (now)'], ['corner', 'Square icon in a corner']] },
  { key: 'ptrack', label: 'Pill tabs (All | CVEs), Dark', base: 'line', dflt: 'line', darkOnly: true, options: [['line', 'Outlined track, chosen zinc-700']] },
  { key: 'seg', label: 'Switchers (old track style), Dark', base: 'pill', dflt: 'pill', darkOnly: true, options: [['pill', 'Pills, as on Relations']] },
  { key: 'segl', label: 'Switchers (old track style), Light', base: 'pill', dflt: 'pill', options: [['pill', 'Pills, as on Relations']] },
  { key: 'akpi', label: 'Asset KPI numbers (Dark)', base: 'now', dflt: 'accent', darkOnly: true, options: [['accent', 'Pill text (approved 27 Dec 2026)']] },
  { key: 'noteact', label: 'Note card actions, Dark', base: 'neutral', dflt: 'neutral', darkOnly: true, options: [['neutral', 'Neutral tile']] },
  { key: 'noteactl', label: 'Note card actions, Light', base: 'neutral', dflt: 'neutral', options: [['neutral', 'Neutral tile']] },
  { key: 'canvasd', label: 'Node canvas (Dark)', base: 'z900', dflt: 'z900', darkOnly: true, options: [['z900', 'zinc-900, dots zinc-600']] },
  { key: 'canvasl', label: 'Node canvas (Light)', base: 's75', dflt: 's75', options: [['s75', 'slate-75, dots slate-300']] },
  { key: 'cnode', label: 'Canvas nodes (Dark)', base: 'calm', dflt: 'calm', darkOnly: true, options: [['calm', 'Calm: ring 700, icon 500']] },
  { key: 'dswitch', label: 'Enable switch (Dark)', base: 'deep', dflt: 'deep', darkOnly: true, options: [['deep', 'Deep green: emerald-700 / zinc-800']] },
  { key: 'pbar', label: 'Progress bars (Dark)', base: 'mix', dflt: 'mix', darkOnly: true, options: [['mix', 'Mixed: emerald-700, yellow-600, red-700']] },
  { key: 'switchbg', label: 'Switcher colours (Dark)', base: 'dim', dflt: 'dim', darkOnly: true, options: [['dim', 'Dimmer']] },
  { key: 'tabcard', label: 'Tab cards: Tasks, Relations, Approvals (Dark)', base: 'lower', dflt: 'lower', darkOnly: true, options: [['lower', 'Quieter fill (zinc-925)']] },
  { key: 'toolbar', label: 'Listing filters row (Dark)', base: 'filled', dflt: 'quiet', darkOnly: true, options: [['quiet', 'zinc-925, a step below the KPI cards (approved 27 Dec 2026)']] },
  { key: 'status', label: 'Status', base: 'tint', dflt: 'tint-color', options: [['tint-color', 'Coloured text on tint']] },
  { key: 'head', label: 'Grid header', base: 'clean', dflt: 'clean', options: [['clean', 'Clean']] },
  { key: 'row', label: 'Grid rows', base: 'now', dflt: 'step', options: [['step', 'Clear grey']] },
  { key: 'lwhead', label: 'Widget header + border (Light)', base: 'now', dflt: 'final', options: [['final', 'Header slate-100, border slate-200']] },
  { key: 'ddim', label: 'Dim behind detail drawer (Dark)', base: 'd45', dflt: 'd30', darkOnly: true, options: [['d30', '30%']] },
  { key: 'veil', label: 'Page dim behind dialogs (Dark)', base: 'v85', dflt: 'v90', darkOnly: true, options: [['v90', '90%']] },
  { key: 'lvlhover', label: 'Level tab hover (Light)', base: 'now', dflt: 'h100', options: [['h100', 'slate-100']] },
  { key: 'aibtn', label: 'AI Summary buttons (Light)', base: 'g10', dflt: 'g18', options: [['g18', '18%']] },
  { key: 'lfield', label: 'Field states (Light)', base: 'now', dflt: 'firm', options: [['firm', 'Firmer lines']] },
  { key: 'lghead', label: 'Dashboard section bar (Light)', base: 'now', dflt: 't16', options: [['t16', 'Tint like Dark']] },
  { key: 'lightpill', label: 'Status pills (Light)', base: 'now', dflt: 's50', options: [['s50', 'Like SLA · 50 tile']] },
  { key: 'lightav', label: 'Avatar tiles (Light)', base: 'now', dflt: 'tile', options: [['tile', '400 at 12% tile']] },
  { key: 'idpill', label: 'ID pill (Light)', base: 'fill', dflt: 'fill', options: [['fill', 'Filled · slate-100']] },
  { key: 'pages', label: 'Pagination', base: 'fill', dflt: 'fill', options: [['fill', 'Grey tile']] },
  { key: 'adminov', label: 'Admin overview', base: 'fill', dflt: 'fill', options: [['fill', 'Soft']] },
  { key: 'ctrl', label: 'Selected controls', base: 'mono', dflt: 'mono', options: [['mono', 'Main colour']] },
  { key: 'tip', label: 'Tooltip (Dark)', base: 'now', dflt: 'now', options: [['now', 'As today']] },
  { key: 'layer', label: 'Dialog and side panel (Dark)', base: 'deep', dflt: 'deep', options: [['deep', 'Deep veil + glow'], ['deeplift', 'Deep veil + lifted panel']] },
  { key: 'toast', label: 'Toast', base: 'soft', dflt: 'soft', options: [['soft', 'Soft colour']] },
  { key: 'nbpop', label: 'Popups on Near-black', base: 'z800', dflt: 'z800', options: [['z800', 'zinc-800']] },
  /* BOM: layouts, not colours, so they apply on every theme (read with useTweaks, not useLook). */
  { key: 'refid', label: 'BOM: Endpoint and CI IDs', base: 'dashed', dflt: 'dashed', options: [['dashed', 'Dashed outline'], ['same', 'Same tile as main ID'], ['link', 'Blue link'], ['line', 'Outlined'], ['quiet', 'Quiet, dotted'], ['name', 'ID with its name']] },
  { key: 'bomov', label: 'BOM: application Overview', base: 'even', dflt: 'even', options: [['even', 'V1 Even cards']] },
  { key: 'priority', label: 'Priority', base: 'bars', dflt: 'flag', options: [['flag', 'Flag']] },
  { key: 'sla', label: 'SLA', base: 'normal', dflt: 'small', options: [['small', 'Small icon']] },
  { key: 'severity', label: 'Severity', base: 'shield', dflt: 'shield-color', options: [['shield-color', 'Shield, same colour text']] },
  { key: 'minor', label: 'Impact and urgency', base: 'default', dflt: 'dot', options: [['dot', 'Small dot, neutral text']] },
  { key: 'risk', label: 'Change and release risk', base: 'dot', dflt: 'dot', options: [['dot', 'Dot']] },
];
const KEY = 'themeFinalTweaks3'; const EVT = 'tf-tweaks';
type State = Record<TweakKey, string>;
const defaults = () => Object.fromEntries(TWEAKS.map((t) => [t.key, t.dflt])) as State;
let cache: State | null = null;
/* A saved look that is no longer offered falls back to the default. */
const clean = (s: State): State => Object.fromEntries(TWEAKS.map((t) => [t.key, t.options.some(([v]) => v === s[t.key]) ? s[t.key] : t.dflt])) as State;
const read = (): State => { if (cache) return cache; try { cache = clean({ ...defaults(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }); } catch { cache = defaults(); } return cache!; };
export function setTweak(k: TweakKey, v: string) { cache = { ...read(), [k]: v }; try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* private mode */ } window.dispatchEvent(new Event(EVT)); }
export function resetTweaks() { cache = defaults(); try { localStorage.removeItem(KEY); } catch { /* private mode */ } window.dispatchEvent(new Event(EVT)); }
const sub = (f: () => void) => { window.addEventListener(EVT, f); return () => window.removeEventListener(EVT, f); };
export const useTweaks = () => useSyncExternalStore(sub, read, read);
/** The look to draw now: the chosen one on Theme Final, the base look on every other theme. */
/* Theme Final is SHOWN when it is the chosen palette, and also on the BOM pages, which always wear it (isBomRoute in
   appTheme) — so read what <html> carries, not only the choice. applyPalette fires 'app-palette-applied' on every change. */
const skinSub = (f: () => void) => { window.addEventListener('app-palette-applied', f); return () => window.removeEventListener('app-palette-applied', f); };
const skinOn = () => document.documentElement.getAttribute('data-skin') === 'shad';
export function useThemeFinalOn(): boolean {
  const chosen = useAppPalette() === 'theme-final';
  const shown = useSyncExternalStore(skinSub, skinOn, skinOn);
  return chosen || shown;
}
export function useLook(k: TweakKey): string {
  const t = useTweaks(); const on = useThemeFinalOn();
  return on ? t[k] : TWEAKS.find((x) => x.key === k)!.base;
}
/* The live gallery (scripts/theme-final/live-app.mjs) runs the app in a frame and sets looks from outside. */
window.addEventListener('tf-tweaks-set', (e) => { cache = { ...read(), ...(e as CustomEvent).detail }; window.dispatchEvent(new Event(EVT)); });
