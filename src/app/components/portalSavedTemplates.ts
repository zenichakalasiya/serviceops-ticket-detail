import { useSyncExternalStore } from 'react';

/* Saved templates — a portal's design, kept so another portal can start from it (9 Dec 2026, Zeni).
 *
 * A saved template is NOT a built-in template with a different name. A built-in one is a seed the
 * product ships; a saved one is a picture of a portal somebody built here:
 *   · `start` / `source` / `layout` — what that portal was started from, so the page opens in the
 *     same shape (rail or no rail, blank or not), and
 *   · `design` — the editor's own snapshot of everything on the page (the same string undo keeps),
 *     restored on top of that start. Absent when the portal was never changed.
 *
 * ⚠️ Kept on `globalThis` so a hot reload serving this module twice still has ONE list, and in
 * localStorage so a saved template is still there after a refresh. A design that is too large to
 * store is simply kept for the session. */

export interface SavedPortalTemplate {
  id: string;
  name: string;
  savedBy: string;
  /** A full stamp, in the listing's own format. */
  savedAt: string;
  /** The portal it was saved from — shown on the card. */
  fromPortal: string;
  start?: 'blank' | 'template';
  source: string;
  layout?: 'v1' | 'v2';
  design?: string;
}

const KEY = 'portalSavedTemplates';

interface Store { list: SavedPortalTemplate[]; subs: Set<() => void> }

const g = globalThis as unknown as { __portalSavedTemplates?: Store };

function read(): SavedPortalTemplate[] {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}

const store: Store = g.__portalSavedTemplates ?? (g.__portalSavedTemplates = { list: read(), subs: new Set() });

function commit(next: SavedPortalTemplate[]) {
  store.list = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* too large — session only */ }
  store.subs.forEach((fn) => fn());
}

export const savedTemplates = () => store.list;

/** A name no other saved template has: "Name", then "Name 2", "Name 3"… */
export function uniqueTemplateName(name: string): string {
  const base = name.trim() || 'Untitled template';
  const taken = new Set(store.list.map((t) => t.name.toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  let n = 2;
  while (taken.has(`${base} ${n}`.toLowerCase())) n += 1;
  return `${base} ${n}`;
}

export function addSavedTemplate(t: Omit<SavedPortalTemplate, 'id'>): SavedPortalTemplate {
  const max = store.list.reduce((m, x) => Math.max(m, Number(x.id.replace(/\D/g, '')) || 0), 0);
  const created: SavedPortalTemplate = { ...t, id: `stp-${max + 1}`, name: uniqueTemplateName(t.name) };
  commit([created, ...store.list]);
  return created;
}

export function removeSavedTemplate(id: string) {
  commit(store.list.filter((t) => t.id !== id));
}

const subscribe = (fn: () => void) => { store.subs.add(fn); return () => { store.subs.delete(fn); }; };

/** The saved templates, newest first; re-renders when one is added or removed. */
export function useSavedTemplates(): SavedPortalTemplate[] {
  return useSyncExternalStore(subscribe, savedTemplates, savedTemplates);
}

/** Tells a saved template from a built-in one where a callback takes either. */
export const isSavedTemplate = (t: unknown): t is SavedPortalTemplate =>
  !!t && typeof t === 'object' && 'savedAt' in (t as object);
