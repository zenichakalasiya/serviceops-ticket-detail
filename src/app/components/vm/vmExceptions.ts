/* Vulnerability (New) — CVE exceptions (Zeni, 1 Dec 2026).
 *
 * An exception says "this CVE, on these endpoints, is not something we will fix": a FALSE POSITIVE (the scan is
 * wrong — the software is not really vulnerable here) or an ACCEPTED RISK (it is real, and the business accepts it).
 * It is valid PERMANENTLY or until a date. While it is in force, the excepted CVE × endpoint pairs are HIDDEN from
 * Detected CVEs and from the endpoint page (Zeni's call); the Exceptions page is where they are found again.
 * An expired exception stops hiding anything — the CVE comes back on its own.
 *
 * Scope is endpoints and/or endpoint groups. A group is resolved to its members when the exception is read, so a
 * group that gains an endpoint later covers it too.
 *
 * ⚠️ No vmData import: TicketTable reads the type labels. State sits on globalThis (one list across hot reloads)
 * and in localStorage `vmExceptions`. UI only: nothing is sent to a scanner. */
import { useSyncExternalStore } from 'react';

export type ExcType = 'False positive' | 'Accepted risk';
export const EXC_TYPES: { type: ExcType; text: string }[] = [
  { type: 'False positive', text: 'The scan is wrong: this software is not really vulnerable here (a backported fix, the component is not used, or the version is misread).' },
  { type: 'Accepted risk', text: 'The vulnerability is real, but the business accepts it for now (no fix yet, the system cannot change, or other controls cover it).' },
];

/* Endpoint groups — the same list as Admin › Deployment Management › Endpoint Groups (Zeni's screenshot, 1 Dec 2026).
 * Members are endpoint ids; one endpoint can sit in several groups. krish cubical's only member (EP-16) is not in the
 * scan, so it resolves to no endpoints. */
export const ENDPOINT_GROUPS: { id: string; name: string; description: string; members: string[] }[] = [
  { id: 'EG-1', name: 'Riya group', description: '', members: ['EP-8'] },
  { id: 'EG-2', name: 'krish cubical', description: '', members: ['EP-16'] },
  { id: 'EG-3', name: 'Bangalore Office', description: 'Group of Bangalore office machines.', members: ['EP-4', 'EP-5', 'EP-6'] },
  { id: 'EG-4', name: 'Head Office', description: 'Group of Head Office machines.', members: ['EP-4', 'EP-3'] },
  { id: 'EG-5', name: 'Motadata', description: '', members: ['EP-1', 'EP-2'] },
];
export const groupById = (id: string) => ENDPOINT_GROUPS.find((g) => g.id === id);
export const groupsOf = (endpointId: string) => ENDPOINT_GROUPS.filter((g) => g.members.includes(endpointId));

export interface VmException {
  id: string; name: string; cves: string[]; type: ExcType; reason: string;
  /** null = permanent; else the last day it is valid (YYYY-MM-DD) */
  until: string | null;
  endpoints: string[]; groups: string[];
  created: string; createdBy: string;
}

interface Store { list: VmException[]; subs: Set<() => void> }
const KEY = 'vmExceptions';
const G = globalThis as unknown as { __vmExcStore?: Store };
const load = (): VmException[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const S: Store = (G.__vmExcStore ??= { list: load(), subs: new Set() });
const emit = () => { try { localStorage.setItem(KEY, JSON.stringify(S.list)); } catch { /* private window */ } S.subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { S.subs.add(f); return () => { S.subs.delete(f); }; };

export const useVmExceptions = () => useSyncExternalStore(subscribe, () => S.list);
export const vmExceptions = () => S.list;

export function addVmException(e: Omit<VmException, 'id' | 'created' | 'createdBy'>): VmException {
  const n = S.list.reduce((m, x) => Math.max(m, Number(x.id.replace(/\D/g, '')) || 0), 100) + 1;
  const exc = { ...e, id: `EXC-${n}`, created: new Date().toISOString(), createdBy: 'Sarah Johnson' };
  S.list = [exc, ...S.list]; emit();
  return exc;
}
export function removeVmException(id: string) { S.list = S.list.filter((x) => x.id !== id); emit(); }

/** today in the scan's own terms (local date) */
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const isActive = (e: VmException) => !e.until || e.until >= today();
export const validityOf = (e: VmException) => (!e.until ? 'Permanent' : isActive(e) ? 'Temporary' : 'Expired');

/** Every endpoint an exception covers: the endpoints named, plus the members of its groups. */
export const endpointsOf = (e: VmException) => [...new Set([...e.endpoints, ...e.groups.flatMap((g) => groupById(g)?.members ?? [])])];

/** The CVE × endpoint pairs hidden right now, as "CVE|EP" keys. */
export function exceptedPairs(list: VmException[]): Set<string> {
  const out = new Set<string>();
  for (const e of list) { if (!isActive(e)) continue; const eps = endpointsOf(e); for (const c of e.cves) for (const ep of eps) out.add(`${c}|${ep}`); }
  return out;
}
/** The exception that hides a pair, if any (newest first). */
export const exceptionFor = (list: VmException[], cve: string, ep: string) => list.find((e) => isActive(e) && e.cves.includes(cve) && endpointsOf(e).includes(ep));
