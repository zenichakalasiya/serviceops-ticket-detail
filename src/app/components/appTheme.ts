/* The product's colour themes.
 *   BLUE  — the original theme. It is what every colour in the code falls back to, so it needs no
 *           variables of its own: with no attribute on <html>, the project paints blue.
 *   BLACK — the new monochrome palette (variable.less), with a Light and a Dark mode.
 * Blue stays the DEFAULT until the whole project is on the new palette; then flip DEFAULT_PALETTE.
 * App writes the choice to <html>: data-palette="mono" (+ data-theme="dark-theme", the dev's own
 * attribute) — and only on screens already re-themed, so nothing else can change. */
import { useSyncExternalStore } from 'react';

/* 'black-final' = the Black theme plus the colours Zeni is finalising (3 Dec 2026). New colour changes go
 * into ITS block in theme.css (html[data-variant='final']) — Black itself is frozen for comparison. */
/* 'theme-final' (Zeni, 14 Dec 2026) = the shadcn palette: slate in Light, zinc in Dark. It rides on Black Final's structure
 * (data-variant='final') and adds data-skin='shad'; every colour comes from the GENERATED src/styles/theme-final.css. */
export type AppPalette = 'blue' | 'black' | 'black-final' | 'theme-final';
/** Black and Black Final both run on the monochrome palette. */
export const isMono = (p: AppPalette) => p === 'black' || p === 'black-final' || p === 'theme-final';
/** The BOM module: its five pages and its four Admin screens. Live, they always show Theme Final, Light or Dark per Mode (Zeni, 21 Dec 2026). */
export const isBomRoute = (r: { page: string; admin?: string }) => r.page.startsWith('bom-') || (r.page === 'admin' && !!r.admin?.startsWith('bom-'));
export type AppTheme = 'light' | 'dark';
export const DEFAULT_PALETTE: AppPalette = 'theme-final';
/* Black + Dark is the FINAL theme (Zeni, 2 Dec 2026): a visitor who has never picked one lands on it. */
export const DEFAULT_THEME: AppTheme = 'dark';
const P_KEY = 'appPalette';
const T_KEY = 'appTheme';
const EVT = 'app-theme';
/* Screens already moved to the new palette. Add a page here when its module is re-themed. */
export const MONO_PAGES = new Set<string>([
  'request', 'problem', 'change', 'release',
  'hardware-assets', 'software-assets', 'non-it-assets', 'consumable-assets',
  'software-licenses', 'contracts', 'purchases', 'cmdb',
  'patches', 'patch-deployments', 'endpoints', 'vulnerabilities', 'detected-cves',
  'vm-dashboard', 'vm-endpoints', 'vm-cves', 'vm-vulnerabilities', 'vm-exceptions', 'bom-dashboard', 'bom-software', 'bom-ai', 'bom-vulnerabilities', 'bom-applications', 'field-states',
  'software-meter', 'projects', 'my-approvals', 'automatic-patch-tests', 'automatic-patch-deployments',
  'package-deployments', 'registry-deployments', 'knowledge', 'tasks', 'reports', 'my-team', 'views-lab',
  'compliance-dashboard', 'compliance-rules', 'compliance-benchmarks', 'compliance-policies', 'compliance-endpoints',
  'admin', 'dashboard', 'dashboards',
]);

const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } window.dispatchEvent(new Event(EVT)); };
const readPalette = (): AppPalette => { const v = get(P_KEY); return v === 'black' || v === 'blue' || v === 'black-final' || v === 'theme-final' ? v : DEFAULT_PALETTE; };
const readTheme = (): AppTheme => { const v = get(T_KEY); return v === 'dark' || v === 'light' ? v : DEFAULT_THEME; };
export const setAppPalette = (p: AppPalette) => put(P_KEY, p);
export const setAppTheme = (t: AppTheme) => put(T_KEY, t);
const sub = (f: () => void) => { window.addEventListener(EVT, f); window.addEventListener('storage', f); return () => { window.removeEventListener(EVT, f); window.removeEventListener('storage', f); }; };
export const useAppPalette = () => useSyncExternalStore(sub, readPalette, readPalette);
export const useAppTheme = () => useSyncExternalStore(sub, readTheme, readTheme);

/* Stamp <html>. Blue, or a screen not yet re-themed: both attributes are removed. */
export function applyPalette(page: string, chosen: AppPalette, theme: AppTheme, bom = false) {
  /* BOM follows the chosen theme like every module (Zeni, 23 Dec 2026): Black Final shows Black Final, Theme Final shows
     Theme Final. `bom` is kept for callers but no longer forces Theme Final. */
  void bom; const palette: AppPalette = chosen;
  const el = document.documentElement;
  if (isMono(palette) && MONO_PAGES.has(page)) {
    el.setAttribute('data-palette', 'mono');
    if (palette === 'black-final' || palette === 'theme-final') el.setAttribute('data-variant', 'final'); else el.removeAttribute('data-variant');
    if (palette === 'theme-final') {
      el.setAttribute('data-skin', 'shad');
      /* The looks of tfTweaks.ts, stamped with the theme itself: ThemeFinalTweaks mounts later, and until then the page
       * flashed near-black with solid avatars. Keep these defaults equal to the `dflt` values there. */
      let saved: Record<string, string> = {}; try { saved = JSON.parse(get('themeFinalTweaks3') || '{}'); } catch { /* bad value */ }
      const first = { aituck: 'now', ptrack: 'line', seg: 'pill', segl: 'pill', akpi: 'accent', noteact: 'neutral', noteactl: 'neutral', canvasd: 'z900', canvasl: 's75', cnode: 'calm', dswitch: 'deep', lscore: 'soft', pbar: 'mix', switchbg: 'dim', lwhead: 'final', ddim: 'd30', veil: 'v90', lvlhover: 'h100', aibtn: 'g18', lfield: 'firm', lghead: 't16', lightpill: 's50', lightav: 'tile', base: 'black', accent: 't12', avatar: 'soft', rail: 'step', sla: 'small', head: 'clean', row: 'step', idpill: 'fill', pages: 'fill', adminov: 'fill', ctrl: 'mono', tip: 'now', layer: 'deep', toast: 'soft', nbpop: 'z800', topbar: 'page', props: 'filled', aicard: 'glow', aibanner: 'lin2', ghead: 'tint', wcard: 'page', toolbar: 'quiet', tabcard: 'lower', ...saved } as Record<string, string>;
      for (const k of ['aituck', 'ptrack', 'seg', 'segl', 'akpi', 'noteact', 'noteactl', 'canvasd', 'canvasl', 'cnode', 'dswitch', 'lscore', 'pbar', 'switchbg', 'base', 'accent', 'avatar', 'rail', 'sla', 'head', 'row', 'idpill', 'pages', 'adminov', 'ctrl', 'tip', 'layer', 'toast', 'nbpop', 'topbar', 'props', 'aicard', 'aibanner', 'ghead', 'wcard', 'toolbar', 'tabcard', 'lightpill', 'lightav', 'lghead', 'veil', 'lvlhover', 'aibtn', 'lfield', 'ddim', 'lwhead']) if (!el.hasAttribute('data-tf-' + k)) el.setAttribute('data-tf-' + k, first[k]);
    } else el.removeAttribute('data-skin');
    if (theme === 'dark') el.setAttribute('data-theme', 'dark-theme'); else el.removeAttribute('data-theme');
  } else { el.removeAttribute('data-palette'); el.removeAttribute('data-theme'); el.removeAttribute('data-variant'); el.removeAttribute('data-skin'); }
  /* Charts read their colours once; this tells them the page's colours just changed. */
  window.dispatchEvent(new Event('app-palette-applied'));
}

/* A TECHNICIAN / assignee avatar. Every one reads the ONE variable --avatar-technician-bg (text:
 * --avatar-technician-text); the person's own colour is only the Blue theme's fallback.
 * A REQUESTER avatar reads --avatar-requester-bg / --avatar-requester-text (see requesterFill). */
export function avatarFill(color?: string): Record<string, string> {
  if (!color) return {};
  if (color.includes('--neutral-light')) return { backgroundColor: color };   // nobody assigned: stays grey
  const fallback = color.startsWith('var(') ? 'var(--dual-blue-50-40,#3D8BD0)' : color;
  return { backgroundColor: `var(--avatar-technician-bg,${fallback})`, '--on-fill': 'var(--avatar-technician-text,#fff)' };
}

/** A REQUESTER avatar (also the person an asset is used by). One variable for all of them. */
export function requesterFill(color?: string): Record<string, string> {
  if (!color) return {};
  const fallback = color.startsWith('var(') ? 'var(--dual-orange-70-50,#E67E22)' : color;
  return { backgroundColor: `var(--avatar-requester-bg,${fallback})`, '--on-fill': 'var(--avatar-requester-text,#fff)' };
}

/* A colour for code that cannot read CSS variables (chart libraries, canvas): "var(--name, #fallback)"
 * is resolved against <html> now; anything else is returned as it is. */
export function resolveCssColor<T>(v: T): T | string {
  if (typeof v !== 'string' || !v.startsWith('var(')) return v;
  const m = v.match(/^var\((--[\w-]+)\s*,\s*([^)]+)\)$/); if (!m) return v;
  const got = getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim();
  return got || m[2].trim();
}

/* The accent family of a data colour (an avatar's hex) — Theme Final draws such avatars as a soft tile in that family (data-av-hue). */
export function avHue(hex?: string): string | undefined {
  const m = /#([0-9a-f]{6})\b/i.exec(hex || ''); if (!m) return undefined;
  const n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 0.12) return undefined;
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360;
  const T: [number, string][] = [[15, 'red'], [33, 'orange'], [52, 'amber'], [68, 'yellow'], [90, 'lime'], [150, 'emerald'], [178, 'teal'], [196, 'cyan'], [205, 'sky'], [232, 'blue'], [248, 'indigo'], [268, 'violet'], [288, 'purple'], [318, 'fuchsia'], [340, 'pink'], [361, 'rose']];
  return T.find(([lim]) => h < lim)![1];
}
