/* The product's colour themes.
 *   BLUE  — the original theme. It is what every colour in the code falls back to, so it needs no
 *           variables of its own: with no attribute on <html>, the project paints blue.
 *   BLACK — the new monochrome palette (variable.less), with a Light and a Dark mode.
 * Blue stays the DEFAULT until the whole project is on the new palette; then flip DEFAULT_PALETTE.
 * App writes the choice to <html>: data-palette="mono" (+ data-theme="dark-theme", the dev's own
 * attribute) — and only on screens already re-themed, so nothing else can change. */
import { useSyncExternalStore } from 'react';

export type AppPalette = 'blue' | 'black';
export type AppTheme = 'light' | 'dark';
export const DEFAULT_PALETTE: AppPalette = 'black';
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
  'vm-dashboard', 'vm-endpoints', 'vm-cves', 'vm-vulnerabilities', 'bom',
  'software-meter', 'projects', 'my-approvals', 'automatic-patch-tests', 'automatic-patch-deployments',
  'package-deployments', 'registry-deployments', 'knowledge', 'tasks', 'reports', 'my-team', 'views-lab',
  'compliance-dashboard', 'compliance-rules', 'compliance-benchmarks', 'compliance-policies', 'compliance-endpoints',
  'admin', 'dashboard', 'dashboards',
]);

const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } window.dispatchEvent(new Event(EVT)); };
const readPalette = (): AppPalette => { const v = get(P_KEY); return v === 'black' || v === 'blue' ? v : DEFAULT_PALETTE; };
const readTheme = (): AppTheme => { const v = get(T_KEY); return v === 'dark' || v === 'light' ? v : DEFAULT_THEME; };
export const setAppPalette = (p: AppPalette) => put(P_KEY, p);
export const setAppTheme = (t: AppTheme) => put(T_KEY, t);
const sub = (f: () => void) => { window.addEventListener(EVT, f); window.addEventListener('storage', f); return () => { window.removeEventListener(EVT, f); window.removeEventListener('storage', f); }; };
export const useAppPalette = () => useSyncExternalStore(sub, readPalette, readPalette);
export const useAppTheme = () => useSyncExternalStore(sub, readTheme, readTheme);

/* Stamp <html>. Blue, or a screen not yet re-themed: both attributes are removed. */
export function applyPalette(page: string, palette: AppPalette, theme: AppTheme) {
  const el = document.documentElement;
  if (palette === 'black' && MONO_PAGES.has(page)) {
    el.setAttribute('data-palette', 'mono');
    if (theme === 'dark') el.setAttribute('data-theme', 'dark-theme'); else el.removeAttribute('data-theme');
  } else { el.removeAttribute('data-palette'); el.removeAttribute('data-theme'); }
}

/* An avatar painted from data. Technicians drawn in the old primary blue follow the theme's primary
 * (and its text colour); any other colour is that person's own and is left alone. */
export function avatarFill(color?: string): Record<string, string> {
  if (!color) return {};
  if (!color.toLowerCase().includes('#3d8bd0')) return { backgroundColor: color };
  return { backgroundColor: 'var(--primary-button-bg,#3D8BD0)', '--on-fill': 'var(--primary-button-text,#fff)' };
}

/* A colour for code that cannot read CSS variables (chart libraries, canvas): "var(--name, #fallback)"
 * is resolved against <html> now; anything else is returned as it is. */
export function resolveCssColor<T>(v: T): T | string {
  if (typeof v !== 'string' || !v.startsWith('var(')) return v;
  const m = v.match(/^var\((--[\w-]+)\s*,\s*([^)]+)\)$/); if (!m) return v;
  const got = getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim();
  return got || m[2].trim();
}
