/* Vulnerability (New) — patch deployments created by "Fix it", and the one open Fix it / Manual
 * Patch request.
 *
 * Remediation of a vulnerability IS a patch deployment: Fix it opens Create Patch Deployment filled
 * from the patch and the endpoints that need it; publishing (or saving a draft) records it here,
 * and every detail page lists the deployments that touch it (CVE › Remediation, Endpoint ›
 * Deployment, Vulnerability › Deployment). UI only: nothing is sent to an endpoint.
 *
 * ⚠️ No import of vmData here — the product's VulnerabilityDrawer reads this store for its Overview
 * gauge, and must not pull the scan data in with it. State sits on globalThis so a hot reload that
 * serves the module twice still shares one list. */
import { useSyncExternalStore } from 'react';

export interface VmDeployment {
  id: string; name: string; draft: boolean; created: string; installAfter: string; expiry: string;
  cfg: 'Install' | 'Uninstall';
  /** Fix-action ids (PCH-####) and endpoint ids (EP-#). */
  patches: string[]; eps: string[];
  policy: string; notify: string; reboot: string; retries: number;
}
export type VmFixRequest = { kind: 'deploy' | 'manual' | 'workaround'; fixId: string; endpointId?: string; after?: () => void; /** the manual-patch drawer's first tab */ tab?: 'remediation' | 'endpoints' } | null;

interface Store { list: VmDeployment[]; request: VmFixRequest; subs: Set<() => void> }
const KEY = 'vmDeployments';
const G = globalThis as unknown as { __vmDeployStore?: Store };
const load = (): VmDeployment[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const S: Store = (G.__vmDeployStore ??= { list: load(), request: null, subs: new Set() });
const emit = () => { try { localStorage.setItem(KEY, JSON.stringify(S.list)); } catch { /* private window */ } S.subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { S.subs.add(f); return () => { S.subs.delete(f); }; };

export const useVmDeployments = () => useSyncExternalStore(subscribe, () => S.list);
export const useVmFixRequest = () => useSyncExternalStore(subscribe, () => S.request);
export const openVmFix = (r: NonNullable<VmFixRequest>) => { S.request = r; S.subs.forEach((f) => f()); };
export const closeVmFix = () => { S.request = null; S.subs.forEach((f) => f()); };

export function addVmDeployment(d: Omit<VmDeployment, 'id' | 'created'>): VmDeployment {
  const n = S.list.reduce((m, x) => Math.max(m, Number(x.id.replace(/\D/g, '')) || 0), 2000) + 1;
  const dep = { ...d, id: `PDR-${n}`, created: new Date().toISOString() };
  S.list = [dep, ...S.list]; emit();
  return dep;
}
/** Takes one endpoint out of a deployment; a deployment left with no endpoint goes with it. */
export function removeVmDeploymentEndpoint(id: string, endpointId: string) {
  S.list = S.list.map((d) => (d.id === id ? { ...d, eps: d.eps.filter((e) => e !== endpointId) } : d)).filter((d) => d.eps.length);
  emit();
}

export type DepTone = 'draft' | 'expired' | 'scheduled' | 'pending';
/** What a deployment shows before anything reports back. */
export function vmDepStatus(d: VmDeployment): { label: string; tone: DepTone } {
  const now = Date.now();
  if (d.draft) return { label: 'Draft', tone: 'draft' };
  if (d.expiry && new Date(d.expiry).getTime() < now) return { label: 'Expired', tone: 'expired' };
  if (d.installAfter && new Date(d.installAfter).getTime() > now) return { label: 'Scheduled', tone: 'scheduled' };
  return { label: 'Yet to Receive', tone: 'pending' };
}
/** The Overview gauge's four buckets, for the deployments that pass `keep`. One count per (deployment, endpoint). */
export function vmDepBuckets(list: VmDeployment[], keep: (d: VmDeployment) => boolean, keepEp?: (id: string) => boolean) {
  const out = { success: 0, failed: 0, progress: 0, others: 0 };
  for (const d of list) {
    if (!keep(d)) continue;
    const n = keepEp ? d.eps.filter(keepEp).length : d.eps.length;
    const t = vmDepStatus(d).tone;
    if (t === 'pending' || t === 'scheduled') out.progress += n; else out.others += n;
  }
  return out;
}
