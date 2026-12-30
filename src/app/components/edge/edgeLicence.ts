/* Apart from edgeStore on purpose: the header imports this on every page, and must not pull the server data with it. */
import { useSyncExternalStore } from 'react';

export type CompKey = 'fileserver' | 'poller' | 'connector';
export const COMPS: CompKey[] = ['fileserver', 'poller', 'connector'];

/* What the client bought decides which components exist for them (Zeni, 30 Dec 2026): ITSM alone has none, Asset adds
   Poller and Integration Connector, Patch adds File Server. A component outside the licence is hidden EVERYWHERE. */
export type Licence = 'itsm' | 'asset' | 'patch';
export const LICENCES: { id: Licence; label: string; tip: string }[] = [
  { id: 'itsm', label: 'ITSM', tip: 'ITSM only: no KPI cards' },
  { id: 'asset', label: 'ITSM + Asset', tip: 'ITSM and Asset: Poller and Integration Connector' },
  { id: 'patch', label: 'ITSM + Asset + Patch', tip: 'ITSM, Asset and Patch: all three components' },
];
const LKEY = 'edgeLicence', LEVENT = 'edge-licence';
const readLicence = (): Licence => { try { const v = localStorage.getItem(LKEY); return v === 'itsm' || v === 'asset' ? v : 'patch'; } catch { return 'patch'; } };
export const setLicence = (v: Licence) => { try { localStorage.setItem(LKEY, v); } catch { /* private mode */ } window.dispatchEvent(new Event(LEVENT)); };
export const useLicence = () => useSyncExternalStore((f) => { window.addEventListener(LEVENT, f); return () => window.removeEventListener(LEVENT, f); }, readLicence);
export const licensedComps = (l: Licence): CompKey[] => (l === 'itsm' ? [] : l === 'asset' ? ['poller', 'connector'] : COMPS);
