/* Admin › Discovery And Agents › Edge Servers — the data and the one store every screen reads.
 * edgeData.json is generated from PMG's page (scripts/build-edge-data.mjs), so counts match it.
 * An edge server is a machine running up to three components: File Server, Poller, Integration Connector. */
import { useSyncExternalStore } from 'react';
import seed from './edgeData.json';

import { COMPS } from './edgeLicence';
import type { CompKey } from './edgeLicence';
export type { CompKey };
export { licensedComps, useLicence } from './edgeLicence';
export const COMP_LABEL: Record<CompKey, string> = { fileserver: 'File Server', poller: 'Poller', connector: 'Integration Connector' };

export interface Job {
  id: string; patch: string; name: string; deps: string[]; state?: 'transferring' | 'retrying' | 'verifying' | 'paused' | 'queued' | 'waiting'; result?: 'ok' | 'fail' | 'cached';
  attempt: number; pct: number; mb: number; rate?: number; src: string; at?: string; started: string | null; dur?: number; /** finished in the last 24 h */ day?: boolean;
}
interface Base { cid: string; active: boolean; version: string; /** 'offline' = it missed the upgrade and will catch up by itself */ upg?: string; lastSync?: string; state: 'off' | 'run' | 'idle'; detail: string }
export interface FileServer extends Base { main: boolean; office: string | null; reach: boolean; internet: boolean; store: string; used: number; cap: number; files: number; speed: number; jobs: Job[]; done: Job[] }
export interface Poller extends Base { role: string; nmap: string; current: { task: string; taskType: string; detail: string; startedAt: string } | null; /** task · result · output · when */ recent: string[][] }
export interface Connector extends Base { role: string; syncing: boolean; rows: { name: string; result: string }[] }
export interface AuditRow { time: string; user: string; event: string; cid: string; text: string }
export interface EdgeServer {
  id: string; aid: string; /** the ServiceOps server itself: only File Server can run on it, never archived */ master: boolean;
  name: string; ip: string; os: string; version: string; credential: string; arch: string; url: string;
  caps: { fileserver?: FileServer; poller?: Poller; connector?: Connector }; audit: AuditRow[]; archivedAt?: string; archivedBy?: string;
}
export const LATEST = seed.latest as string;
export const DEPLOYMENTS = seed.deployments as Record<string, string>;
export const OFFICES = seed.offices as string[];
const USER = 'priya.admin';

interface State { servers: EdgeServer[]; archived: EdgeServer[]; seatsUsed: number; tick: number }
/* On globalThis: Vite's hot reload can load this file twice, and two copies of a store never agree. */
const G = globalThis as unknown as { __edgeStore?: { s: State; subs: Set<() => void> } };
const store = (G.__edgeStore ??= { s: { servers: structuredClone(seed.nodes) as unknown as EdgeServer[], archived: [], seatsUsed: seed.seats.used, tick: 0 }, subs: new Set() });
export const SEATS_TOTAL = seed.seats.total;
const commit = () => { store.s = { ...store.s, servers: [...store.s.servers], archived: [...store.s.archived], tick: store.s.tick + 1 }; store.subs.forEach((f) => f()); };
export const useEdge = () => useSyncExternalStore((f) => { store.subs.add(f); return () => { store.subs.delete(f); }; }, () => store.s);

/** "June 13, 2026 11:20" — the stamp PMG's data uses. */
export const stamp = (d = new Date()) => `${d.toLocaleString('en-US', { month: 'long' })} ${String(d.getDate()).padStart(2, '0')}, ${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const log = (n: EdgeServer, event: string, cid: string, text: string) => n.audit.unshift({ time: stamp(), user: USER, event, cid, text });

/* ── reading a server ─────────────────────────────────────────────────────── */
export type CompStatus = 'Active' | 'Processing' | 'Inactive';
export const statusOf = (c: Base): CompStatus => (!c.active ? 'Inactive' : c.state === 'run' ? 'Processing' : 'Active');
export const compsOf = (n: EdgeServer, allowed: CompKey[]) => allowed.filter((k) => n.caps[k]);
const vcmp = (a: string, b: string) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0); return 0; };
/** Still on an older build: its tab is locked until it upgrades. */
export const isOld = (n: EdgeServer, k: CompKey) => { const c = n.caps[k]; return !!c && vcmp(c.version, LATEST) < 0; };
/** The highest build among the machine's components. */
export const versionOf = (n: EdgeServer, allowed: CompKey[]) => { const v = compsOf(n, allowed).map((k) => n.caps[k]!.version); return v.length ? v.reduce((a, b) => (vcmp(a, b) >= 0 ? a : b)) : n.version; };
export const lastSyncOf = (n: EdgeServer, allowed: CompKey[]) => compsOf(n, allowed).map((k) => n.caps[k]!.lastSync).filter((s): s is string => !!s && s !== '—').sort((a, b) => (Date.parse(b) || 0) - (Date.parse(a) || 0))[0] ?? '—';
export const mainServer = (list: EdgeServer[]) => list.find((n) => n.caps.fileserver?.main);
/** Relay file servers and local agents depend on the Main one, so it can't be turned off or archived. */
export const mainLocked = (n: EdgeServer) => !!n.caps.fileserver?.main && n.caps.fileserver.active;
export const archiveBlocked = (n: EdgeServer) => (n.master ? "This server can't be archived" : mainLocked(n) ? "This server runs the Main file server and can't be archived" : undefined);
export const patchSource = (f: FileServer) => (f.main || f.internet ? 'Internet' : 'Main file server');
/** What the file server is doing, as the KPI drawer's Status column says it. */
export const fsActivity = (f: FileServer) => (!f.active ? 'Inactive' : !f.reach ? 'Unreachable' : patchSource(f) === 'Internet' ? 'Downloading' : 'Receiving');

/* ── files ────────────────────────────────────────────────────────────────── */
export type FileStatus = 'Downloading' | 'In Progress' | 'On Hold' | 'Success' | 'Failed';
export const fileStatus = (j: Job): FileStatus => (j.result ? (j.result === 'fail' ? 'Failed' : 'Success') : j.state === 'transferring' ? 'Downloading' : j.state === 'paused' ? 'On Hold' : 'In Progress');
export const retries = (j: Job) => (j.result === 'cached' ? 0 : Math.max(0, j.state === 'retrying' ? j.attempt : j.attempt - 1));
export const fmtMB = (mb: number) => (mb >= 1000 ? `${(mb / 1000).toFixed(2)} GB` : mb >= 10 ? `${Math.round(mb)} MB` : `${mb.toFixed(1)} MB`);
export const fileRemark = (j: Job) => j.result === 'ok' ? 'Downloaded and verified' : j.result === 'cached' ? 'Already in the patch store, not downloaded again' : j.result === 'fail' ? `Download failed after ${j.attempt} attempt${j.attempt === 1 ? '' : 's'}`
  : j.state === 'paused' ? 'Stopped by user' : j.state === 'queued' ? 'Waiting for a free download slot' : j.state === 'waiting' ? 'Waiting for the Main file server to receive the file' : j.state === 'verifying' ? 'Download complete, verifying the file' : j.state === 'retrying' ? 'Retrying the download'
  : j.src === 'internet' ? 'Downloading from the Internet' : 'Downloading from the Main file server';

export type FileAction = 'stop' | 'resume' | 'cancel' | 'retry';
export const canDo = (j: Job, a: FileAction) => a === 'retry' ? j.result === 'fail' : !j.result && (a === 'stop' ? ['transferring', 'retrying', 'waiting'].includes(j.state!) : a === 'resume' ? j.state === 'paused' : ['paused', 'queued'].includes(j.state!));
/** Runs one action over files; returns how many it applied to. */
export function runFiles(serverId: string, ids: string[], a: FileAction): number {
  const f = store.s.servers.find((n) => n.id === serverId)?.caps.fileserver; if (!f) return 0;
  const hit = [...f.jobs, ...f.done].filter((j) => ids.includes(j.id) && canDo(j, a));
  const is = new Set(hit.map((j) => j.id));
  if (a === 'stop') f.jobs = f.jobs.map((j) => (is.has(j.id) ? { ...j, state: 'paused' } : j));
  if (a === 'resume') f.jobs = f.jobs.map((j) => (is.has(j.id) ? { ...j, state: j.pct > 0 ? 'transferring' : 'queued', rate: j.rate || 2.4 } : j));
  if (a === 'cancel') f.jobs = f.jobs.filter((j) => !is.has(j.id));
  if (a === 'retry') { f.done = f.done.filter((j) => !is.has(j.id)); f.jobs = [...hit.map((j): Job => ({ ...j, result: undefined, state: 'queued', attempt: 1, pct: 0, at: undefined, started: null, day: undefined })), ...f.jobs]; }
  if (hit.length) commit();
  return hit.length;
}

/* ── changing a server ────────────────────────────────────────────────────── */
export function setComp(n: EdgeServer, k: CompKey, on: boolean): boolean {
  const c = n.caps[k];
  if (!!c?.active === on || (on && n.master && k !== 'fileserver') || (!on && k === 'fileserver' && mainLocked(n))) return false;
  if (k === 'poller') store.s.seatsUsed += on ? 1 : -1;
  if (c) { c.active = on; c.state = on ? 'idle' : 'off'; log(n, on ? 'Component enabled' : 'Component disabled', c.cid, `${COMP_LABEL[k]} turned ${on ? 'on' : 'off'}`); return true; }
  const cid = `${{ fileserver: 'FS', poller: 'PLR', connector: 'IC' }[k]}-${301 + store.s.tick}`;
  const base: Base = { cid, active: true, version: LATEST, lastSync: stamp(), state: 'idle', detail: '' };
  if (k === 'fileserver') n.caps.fileserver = { ...base, main: false, office: null, reach: true, internet: false, store: /windows/i.test(n.os) ? 'C:\\ProgramData\\Motadata\\ServiceOps\\PatchStore' : '/usr/bin', used: 0, cap: 250, files: 0, speed: 0, jobs: [], done: [] };
  else if (k === 'poller') n.caps.poller = { ...base, role: 'Discovery poller', nmap: 'Disabled', current: null, recent: [] };
  else n.caps.connector = { ...base, role: 'Directory connector', syncing: false, rows: [{ name: 'Directory sync', result: 'Success' }] };
  log(n, 'Component installed', cid, `${COMP_LABEL[k]} installed`);
  return true;
}
/** The other file server already serving an office; an office can have only one. */
export const officeOwner = (office: string, n: EdgeServer) => store.s.servers.find((x) => x !== n && x.id !== n.id && !x.caps.fileserver?.main && x.caps.fileserver?.office === office);
export interface EditDraft { name: string; url: string; want: Record<CompKey, boolean>; office: string; internet: boolean }
export function saveServer(id: string, d: EditDraft): boolean {
  const n = store.s.servers.find((x) => x.id === id); if (!n) return false;
  let changed = false;
  const mark = () => { changed = true; };
  if (d.name !== n.name) { log(n, 'Name changed', n.aid, `Name changed from ${n.name} to ${d.name}`); n.name = d.name; mark(); }
  if (d.url !== n.url) { log(n, 'URL changed', n.aid, `URL changed to ${d.url}`); n.url = d.url; mark(); }
  COMPS.forEach((k) => { if (setComp(n, k, d.want[k])) mark(); });
  const f = n.caps.fileserver;
  if (f && d.want.fileserver && !f.main) {
    if (f.internet !== d.internet) { f.internet = d.internet; log(n, 'Internet download changed', f.cid, `Download from Internet ${d.internet ? 'enabled' : 'disabled'}`); mark(); }
    if (!f.office && d.office) { f.office = d.office; log(n, 'Office linked', f.cid, `Linked to ${d.office}`); mark(); }
  }
  if (changed) commit();
  return changed;
}
export function startFileServer(id: string) { const n = store.s.servers.find((x) => x.id === id); if (n && setComp(n, 'fileserver', true)) commit(); }
const upgradeOne = (n: EdgeServer, k: CompKey) => { const c = n.caps[k]; if (!c || !isOld(n, k)) return false; log(n, 'Build upgraded', c.cid, `${COMP_LABEL[k]} upgraded from ${c.version} to ${LATEST}`); c.version = LATEST; delete c.upg; n.version = LATEST; return true; };
export function upgradeComp(id: string, k: CompKey) { const n = store.s.servers.find((x) => x.id === id); if (n && upgradeOne(n, k)) commit(); }
/** Bulk upgrade; returns how many servers had something to upgrade. */
export function upgradeServers(ids: string[], allowed: CompKey[]) { const done = store.s.servers.filter((n) => ids.includes(n.id) && compsOf(n, allowed).map((k) => upgradeOne(n, k)).some(Boolean)).length; if (done) commit(); return done; }
export function archiveServers(ids: string[]) {
  const go = store.s.servers.filter((n) => ids.includes(n.id) && !archiveBlocked(n));
  go.forEach((n) => { if (n.caps.poller?.active) store.s.seatsUsed -= 1; n.archivedAt = stamp(); n.archivedBy = USER; });
  store.s.servers = store.s.servers.filter((n) => !go.includes(n)); store.s.archived = [...go, ...store.s.archived]; commit();
}
/** Puts servers back; an office another server took meanwhile is unlinked. Returns how many links were cleared. */
export function restoreServers(ids: string[]) {
  const go = store.s.archived.filter((n) => ids.includes(n.id)); let cleared = 0;
  go.forEach((n) => { const f = n.caps.fileserver; if (f?.office && officeOwner(f.office, n)) { f.office = null; cleared += 1; } if (n.caps.poller?.active) store.s.seatsUsed += 1; delete n.archivedAt; delete n.archivedBy; });
  store.s.archived = store.s.archived.filter((n) => !go.includes(n));
  store.s.servers = [...store.s.servers, ...go].sort((a, b) => a.aid.localeCompare(b.aid)); commit(); return cleared;
}
export function deleteServers(ids: string[]) { store.s.archived = store.s.archived.filter((n) => !ids.includes(n.id)); commit(); }
