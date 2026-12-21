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
export type AppPalette = 'blue' | 'black' | 'black-final';
/** Black and Black Final both run on the monochrome palette. */
export const isMono = (p: AppPalette) => p === 'black' || p === 'black-final';
export type AppTheme = 'light' | 'dark';
export const DEFAULT_PALETTE: AppPalette = 'black-final';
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
  'vm-dashboard', 'vm-endpoints', 'vm-cves', 'vm-vulnerabilities', 'bom-dashboard', 'bom-software', 'bom-ai', 'bom-vulnerabilities', 'bom-applications', 'field-states',
  'software-meter', 'projects', 'my-approvals', 'automatic-patch-tests', 'automatic-patch-deployments',
  'package-deployments', 'registry-deployments', 'knowledge', 'tasks', 'reports', 'my-team', 'views-lab',
  'compliance-dashboard', 'compliance-rules', 'compliance-benchmarks', 'compliance-policies', 'compliance-endpoints',
  'admin', 'dashboard', 'dashboards',
]);

const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } window.dispatchEvent(new Event(EVT)); };
const readPalette = (): AppPalette => { const v = get(P_KEY); return v === 'black' || v === 'blue' || v === 'black-final' ? v : DEFAULT_PALETTE; };
const readTheme = (): AppTheme => { const v = get(T_KEY); return v === 'dark' || v === 'light' ? v : DEFAULT_THEME; };
export const setAppPalette = (p: AppPalette) => put(P_KEY, p);
export const setAppTheme = (t: AppTheme) => put(T_KEY, t);
const sub = (f: () => void) => { window.addEventListener(EVT, f); window.addEventListener('storage', f); return () => { window.removeEventListener(EVT, f); window.removeEventListener('storage', f); }; };
export const useAppPalette = () => useSyncExternalStore(sub, readPalette, readPalette);
export const useAppTheme = () => useSyncExternalStore(sub, readTheme, readTheme);

/* Stamp <html>. Blue, or a screen not yet re-themed: both attributes are removed. */
export function applyPalette(page: string, palette: AppPalette, theme: AppTheme) {
  const el = document.documentElement;
  if (isMono(palette) && MONO_PAGES.has(page)) {
    el.setAttribute('data-palette', 'mono');
    if (palette === 'black-final') el.setAttribute('data-variant', 'final'); else el.removeAttribute('data-variant');
    if (theme === 'dark') el.setAttribute('data-theme', 'dark-theme'); else el.removeAttribute('data-theme');
  } else { el.removeAttribute('data-palette'); el.removeAttribute('data-theme'); el.removeAttribute('data-variant'); }
}

/* A TECHNICIAN / assignee avatar. Every one reads the ONE variable --avatar-technician-bg (text:
 * --avatar-technician-text); the person's own colour is only the Blue theme's fallback.
 * A REQUESTER avatar reads --avatar-requester-bg / --avatar-requester-text (see requesterFill). */
export function avatarFill(color?: string): Record<string, string> {
  if (!color) return {};
  if (color.includes('--neutral-light')) return { backgroundColor: color };   // nobody assigned: stays grey
  const fallback = color.startsWith('var(') ? '#3D8BD0' : color;
  return { backgroundColor: `var(--avatar-technician-bg,${fallback})`, '--on-fill': 'var(--avatar-technician-text,#fff)' };
}

/** A REQUESTER avatar (also the person an asset is used by). One variable for all of them. */
export function requesterFill(color?: string): Record<string, string> {
  if (!color) return {};
  const fallback = color.startsWith('var(') ? '#E67E22' : color;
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
