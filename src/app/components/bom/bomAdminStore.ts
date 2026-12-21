/* Admin › BOM Management — schedules, retention rules and the audit log behind BOM Scheduler, BOM Retention and BOM Audit.
 * Same rules and sample records as the BOM project this module came from. An application sits on ONE schedule and ONE
 * retention rule: putting it on another moves it. Every change on these screens, and on BOM Scope, writes an audit entry. */
import { useSyncExternalStore } from 'react';
import { applicationById, CURRENT_ADMIN, endpointCode, listApplications, sourceLabel, subscribeBom } from './bomStore';
import type { BomApp } from './bomStore';

export const SCHEDULE_TYPES = ['Once', 'Daily', 'Weekly', 'Monthly', 'Cron'] as const;
export type ScheduleType = (typeof SCHEDULE_TYPES)[number];
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const OCCURRENCES = ['First', 'Second', 'Third', 'Fourth', 'Last'];
const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export interface Schedule {
  id: string; name: string; type: ScheduleType | ''; startAt: string; hh: string; mm: string;
  day: string; mMode: 'date' | 'day'; mDate: string; mOcc: string; mDow: string; months: string[]; cron: string; on: boolean; apps: string[];
}
export interface RetentionRule { id: string; name: string; keep: string; apps: string[] }
export interface BomAuditEntry { at: number; event: string; user: string; ip: string; summary: string }
interface Run { scheduleId: string; total: number; done: number; finishedAt: number | null }
export const KEEP_OPTIONS = ['5 versions', '10 versions', '15 versions', '20 versions', '30 versions', '50 versions', 'All versions'];

const two = (n: number) => String(n).padStart(2, '0');
export const localIso = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;
export const blankSchedule = (): Schedule => {
  const d = new Date(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + 1);
  return { id: '', name: '', type: '', startAt: localIso(d), hh: '00', mm: '00', day: '', mMode: 'date', mDate: '', mOcc: '', mDow: '', months: [], cron: '', on: true, apps: [] };
};

/* ── the store ────────────────────────────────────────────────────────────── */
interface State { schedules: Schedule[]; rules: RetentionRule[]; defaultKeep: string; audit: BomAuditEntry[]; runs: Run[]; subs: Set<() => void>; v: number; watching: boolean }
const ago = (days: number, h: number, m: number) => { const d = new Date(); d.setDate(d.getDate() - days); d.setHours(h, m, 0, 0); return d.getTime(); };
function seed(): State {
  const start = new Date(ago(21, 0, 0));
  const base = { ...blankSchedule(), startAt: localIso(start) };
  const schedules: Schedule[] = [
    { ...base, id: 'BS-1', name: 'Nightly — core banking', type: 'Daily', hh: '02', mm: '00', apps: ['APS-001', 'APS-002', 'APS-003'] },
    { ...base, id: 'BS-2', name: 'Weekly — treasury', type: 'Weekly', day: 'Sunday', hh: '01', mm: '00', apps: ['APS-005'] },
    { ...base, id: 'BS-3', name: 'Payment switch — every night', type: 'Daily', hh: '23', mm: '30', on: false, apps: ['APS-004'] },
  ];
  /* The runs today's enabled schedules have already done at their own time. */
  const now = new Date();
  const runs = schedules.filter((s) => s.on && runsOn(s, now)).flatMap((s): Run[] => { const at = new Date(now); at.setHours(+s.hh, +s.mm, 0, 0); return at > now ? [] : [{ scheduleId: s.id, total: s.apps.length, done: s.apps.length, finishedAt: at.getTime() + s.apps.length * 1200 }]; });
  return {
    schedules, runs, defaultKeep: '10 versions', subs: new Set(), v: 0, watching: false,
    rules: [
      { id: 'RR-1', name: 'Payment switch — short history', keep: '5 versions', apps: ['APS-004'] },
      { id: 'RR-2', name: 'Core banking — audit history', keep: '20 versions', apps: ['APS-001', 'APS-002'] },
      { id: 'RR-3', name: 'Vendor SBOMs', keep: '15 versions', apps: ['APS-006', 'APS-008'] },
    ],
    audit: [
      { at: ago(0, 10, 42), event: 'Schedule Run', user: 'System', ip: '10.20.40.10', summary: 'Schedule Nightly — core banking has run on 3 applications. 3 new BOM versions generated.' },
      { at: ago(1, 16, 5), event: 'Retention Rule Updated', user: 'Neha Raje', ip: '10.20.41.136', summary: 'Retention Rule Core banking — audit history is updated. Versions to Keep changed from 15 versions to 20 versions.' },
      { at: ago(1, 11, 20), event: 'Application Updated', user: 'Vikram Sethi', ip: '10.20.40.181', summary: 'Application APS-002 Finacle Core Banking is updated. Version changed from 10.2.24 to 10.2.25.' },
      { at: ago(2, 15, 48), event: 'Schedule Updated', user: 'Imran Qureshi', ip: '172.16.14.111', summary: 'Schedule Weekly — treasury is updated. Applications changed from 2 to 1.' },
      { at: ago(3, 9, 12), event: 'Default Policy Updated', user: 'Priya Nair', ip: '10.20.40.161', summary: 'Default Policy is updated. Versions to Keep changed from 5 versions to 10 versions.' },
      { at: ago(4, 14, 30), event: 'Application Removed', user: 'Priya Nair', ip: '10.20.40.161', summary: 'Application APS-009 Core Lending Engine has been removed from BOM Scope. All of its BOM data has been deleted.' },
      { at: ago(4, 12, 2), event: 'Retention Rule Created', user: 'Neha Raje', ip: '10.20.41.136', summary: 'Retention Rule Vendor SBOMs is Created With Versions to Keep as 15 versions, Applications as 2.' },
      { at: ago(5, 13, 7), event: 'Application Added', user: 'Vikram Sethi', ip: '10.20.40.181', summary: 'Application APS-005 Murex MX.3 Treasury is Added With BOM Source as Endpoint, Endpoint as EP-4, Scan Path as /opt/murex/mx3, Manufacturer as Murex.' },
      { at: ago(5, 10, 55), event: 'Schedule Created', user: 'Imran Qureshi', ip: '172.16.14.111', summary: 'Schedule Nightly — core banking is Created With Schedule Type as Daily, Time as 02:00, Applications as 3.' },
    ],
  };
}
/* On globalThis: a hot reload can load this module twice, and two copies would disagree. */
const G = globalThis as unknown as { __bomAdminStore?: State };
const st = (): State => (G.__bomAdminStore ??= seed());
const changed = () => { const s = st(); s.v++; s.subs.forEach((f) => f()); };
export const useBomAdmin = () => { useSyncExternalStore((f) => { st().subs.add(f); return () => { st().subs.delete(f); }; }, () => st().v); return st(); };

export function audit(event: string, summary: string) { st().audit.unshift({ at: Date.now(), event, user: CURRENT_ADMIN, ip: '10.20.40.15', summary }); changed(); }
const n = (k: number) => `${k} application${k === 1 ? '' : 's'}`;

/* BOM Scope's own changes (also made from an application's page) are read off its store and written to the log. */
export function watchScope() {
  if (st().watching) return; st().watching = true;
  const snap = () => new Map(listApplications().map((a) => [a.id, { ...a }]));
  let seen = snap();
  subscribeBom(() => {
    const now = snap();
    now.forEach((a, id) => {
      const was = seen.get(id);
      if (!was) audit('Application Added', `Application ${id} ${a.name} is Added With BOM Source as ${sourceLabel(a.source)}${a.agent ? `, Endpoint as ${endpointCode(a.agent)}, Scan Path as ${a.scanPath}` : ''}, Manufacturer as ${a.publisher}.`);
      else {
        const ch = ([['Name', was.name, a.name], ['Version', was.version, a.version], ['Manufacturer', was.publisher, a.publisher]] as const).filter(([, x, y]) => x !== y).map(([f, x, y]) => `${f} changed from ${x} to ${y}`);
        if (ch.length) audit('Application Updated', `Application ${id} ${a.name} is updated. ${ch.join(', ')}.`);
      }
    });
    seen.forEach((a, id) => { if (!now.has(id)) audit('Application Removed', `Application ${id} ${a.name} has been removed from BOM Scope. All of its BOM data has been deleted.`); });
    seen = now;
  });
}

/* ── schedules ────────────────────────────────────────────────────────────── */
/** Only an endpoint application can be scanned; one removed from BOM scope drops out. */
export const appsOf = (x: { apps: string[] }, agentOnly = false): BomApp[] => x.apps.map(applicationById).filter((a): a is BomApp => !!a && (!agentOnly || a.source === 'Agent'));
export const scheduleOf = (app: string) => st().schedules.find((s) => s.apps.includes(app));
export const ruleOf = (app: string) => st().rules.find((r) => r.apps.includes(app));

function runsOn(s: Schedule, day: Date) {
  if (s.type === 'Daily') return true;
  if (s.type === 'Weekly') return day.getDay() === DOW.indexOf(s.day);
  if (s.type !== 'Monthly' || !s.months.includes(MONTHS[day.getMonth()])) return false;
  if (s.mMode === 'date') return day.getDate() === +s.mDate;
  if (day.getDay() !== DOW.indexOf(s.mDow)) return false;
  const last = new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate(), occ = OCCURRENCES.indexOf(s.mOcc);
  return occ === 4 ? day.getDate() + 7 > last : Math.ceil(day.getDate() / 7) === occ + 1;
}
export function parseCron(expr: string) {
  const f = expr.trim().split(/\s+/);
  if (f.length !== 5) return null;
  const range = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 7]], out: number[][] = [];
  for (let i = 0; i < 5; i++) {
    const [lo, hi] = range[i], set = new Set<number>();
    for (const part of f[i].split(',')) {
      const m = /^(\*|\d+(?:-\d+)?)(?:\/(\d+))?$/.exec(part);
      if (!m) return null;
      let a = lo, b = hi;
      if (m[1] !== '*') { const [x, y] = m[1].split('-').map(Number); a = x; b = y === undefined ? (m[2] ? hi : x) : y; }
      const step = m[2] ? +m[2] : 1;
      if (a < lo || b > hi || a > b || !step) return null;
      for (let v = a; v <= b; v += step) set.add(i === 4 && v === 7 ? 0 : v);
    }
    out.push([...set].sort((x, y) => x - y));
  }
  return { mins: out[0], hrs: out[1], doms: out[2], mons: out[3], dows: out[4], anyDom: f[2] === '*', anyDow: f[4] === '*' };
}
export function nextRun(s: Schedule): Date | null {
  if (!s.on || !s.type) return null;
  const now = new Date(), start = s.startAt ? new Date(s.startAt) : null, from = start && start > now ? start : now;
  if (s.type === 'Once') return start && start > now ? start : null;
  const c = s.type === 'Cron' ? parseCron(s.cron) : null;
  if (s.type === 'Cron' ? !c : !start) return null;
  for (let i = 0; i < 800; i++) {
    const day = new Date(from); day.setHours(0, 0, 0, 0); day.setDate(day.getDate() + i);
    if (c) {
      if (!c.mons.includes(day.getMonth() + 1)) continue;
      const dm = c.doms.includes(day.getDate()), dw = c.dows.includes(day.getDay());
      if (!(c.anyDom && c.anyDow ? true : c.anyDom ? dw : c.anyDow ? dm : dm || dw)) continue;
      for (const h of c.hrs) for (const m of c.mins) { const t = new Date(day); t.setHours(h, m, 0, 0); if (t > from) return t; }
    } else if (runsOn(s, day)) { const t = new Date(day); t.setHours(+s.hh, +s.mm, 0, 0); if (t >= from && t > now) return t; }
  }
  return null;
}
export const triggerText = (s: Schedule) => (s.type === 'Weekly' ? `Weekly · ${s.day.slice(0, 3)}` : s.type === 'Monthly' ? (s.mMode === 'day' ? `Monthly · ${s.mOcc} ${s.mDow.slice(0, 3)}` : `Monthly · day ${s.mDate}`) : s.type);
const MON = MONTHS.map((m) => m.slice(0, 3));
export function clockText(s: Schedule) {
  if (s.type === 'Cron') return s.cron;
  if (s.type !== 'Once') return `${s.hh}:${s.mm} IST`;
  const d = new Date(s.startAt);
  return `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} · ${two(d.getHours())}:${two(d.getMinutes())} IST`;
}
export function dayText(d: Date) {
  const a = new Date(); a.setHours(0, 0, 0, 0); const b = new Date(d); b.setHours(0, 0, 0, 0);
  const k = Math.round((b.getTime() - a.getTime()) / 864e5);
  return k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : k === -1 ? 'Yesterday' : `${MON[d.getMonth()]} ${d.getDate()}`;
}
export const timeText = (d: Date) => `${two(d.getHours())}:${two(d.getMinutes())}`;

export const runningOf = (id: string) => st().runs.find((r) => r.scheduleId === id && r.finishedAt === null);
export const lastRunOf = (id: string) => st().runs.filter((r) => r.scheduleId === id && r.finishedAt).sort((a, b) => b.finishedAt! - a.finishedAt!)[0];
/** A run by hand takes about ten seconds whatever it covers, one application at a time. */
export function runNow(s: Schedule) {
  if (runningOf(s.id)) return;
  const total = appsOf(s, true).length, run: Run = { scheduleId: s.id, total, done: 0, finishedAt: total ? null : Date.now() };
  st().runs.push(run);
  audit('Schedule Run', `Schedule ${s.name} has been run manually on ${n(total)}.`);
  const step = () => { run.done++; if (run.done >= run.total) run.finishedAt = Date.now(); else setTimeout(step, 10000 / total); changed(); };
  if (total) setTimeout(step, 10000 / total);
}
export function setScheduleOn(id: string, on: boolean) { const s = st().schedules.find((x) => x.id === id)!; s.on = on; st().schedules = [...st().schedules]; audit(on ? 'Schedule Enabled' : 'Schedule Disabled', `Schedule ${s.name} has been ${on ? 'enabled' : 'disabled'}.`); }
export function removeSchedule(s: Schedule) { st().schedules = st().schedules.filter((x) => x.id !== s.id); audit('Schedule Deleted', `Schedule ${s.name} has been deleted.`); }
const nextId = (prefix: string, list: { id: string }[]) => `${prefix}-${list.reduce((m, x) => Math.max(m, +x.id.split('-')[1] || 0), 0) + 1}`;
/** Saves it; returns how many applications came off another schedule. */
export function saveSchedule(d: Schedule): number {
  const S = st(), s = { ...d, id: d.id || nextId('BS', S.schedules) };
  const moved = s.apps.filter((a) => { const o = scheduleOf(a); return o && o.id !== s.id; }).length;
  const rest = S.schedules.map((x) => (x.id === s.id ? s : { ...x, apps: x.apps.filter((a) => !s.apps.includes(a)) }));
  S.schedules = d.id ? rest : [...rest, s];
  const k = appsOf(s, true).length;
  audit(d.id ? 'Schedule Updated' : 'Schedule Created', `Schedule ${s.name} is ${d.id ? 'updated' : 'Created'} With Schedule Type as ${s.type}, Applications as ${k}${moved ? ` (${moved} moved from another schedule)` : ''}.`);
  return moved;
}

/* ── retention ────────────────────────────────────────────────────────────── */
/** Whatever is on no rule follows the Default Policy. */
export const defaultApps = () => listApplications().filter((a) => !ruleOf(a.id));
export function saveRule(d: RetentionRule): number {
  const S = st(), r = { ...d, id: d.id || nextId('RR', S.rules) };
  const moved = r.apps.filter((a) => { const o = ruleOf(a); return o && o.id !== r.id; }).length;
  const rest = S.rules.map((x) => (x.id === r.id ? r : { ...x, apps: x.apps.filter((a) => !r.apps.includes(a)) }));
  S.rules = d.id ? rest : [...rest, r];
  audit(d.id ? 'Retention Rule Updated' : 'Retention Rule Created', `Retention Rule ${r.name} is ${d.id ? 'updated' : 'Created'} With Versions to Keep as ${r.keep}, Applications as ${appsOf(r).length}${moved ? ` (${moved} moved from another rule)` : ''}.`);
  return moved;
}
export function saveDefault(keep: string, add: string[]) {
  const S = st(); S.defaultKeep = keep;
  if (add.length) S.rules = S.rules.map((r) => ({ ...r, apps: r.apps.filter((a) => !add.includes(a)) }));
  audit('Default Policy Updated', `Default Policy is updated With Versions to Keep as ${keep}${add.length ? `, ${n(add.length)} moved from another rule` : ''}.`);
}
export function removeRule(r: RetentionRule) { st().rules = st().rules.filter((x) => x.id !== r.id); audit('Retention Rule Deleted', `Retention Rule ${r.name} has been deleted. Its applications now follow the Default Policy.`); }
