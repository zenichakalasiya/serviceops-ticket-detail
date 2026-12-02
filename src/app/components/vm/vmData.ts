/* Vulnerability (New) — the data layer.
 *
 * Two generated files (scripts/build-vm-data.mjs), never edited by hand:
 *   vmData.json   the DETAILED cut of the reference build's real scan — up to 150 findings per
 *                 endpoint with everything the detail pages draw (descriptions, exploits, KB data);
 *   vmIndex.json  the REST of the same scan, lean — every CVE (18,732), every fix action (727),
 *                 every other finding (48,012 in all) and the reference's own per-endpoint totals.
 * Together they are the whole scan, so every count in the module EQUALS the reference build's.
 *
 * Three records, as in the reference: Endpoint · Detected CVE · Vulnerability (a fix action: the
 * one update / upgrade that resolves a set of CVEs, or "no fix yet"). */
import raw from './vmData.json';
import index from './vmIndex.json';

export type Prio = 'P0' | 'P1' | 'P2' | 'P3' | 'P4';
export const PRIOS: Prio[] = ['P0', 'P1', 'P2', 'P3', 'P4'];
export const PRIO_ORDER: Record<string, number> = { P0: 0, P1: 1, P2: 2, P3: 3, P4: 4 };
export const PRIO_NAME: Record<Prio, string> = { P0: 'Zero-day', P1: 'Exploited', P2: 'Likely exploited', P3: 'Serious', P4: 'Other' };
export const PRIO_HINT: Record<Prio, string> = {
  P0: 'Exploited, and no fix exists yet',
  P1: 'Exploited in the wild (CISA KEV, Microsoft)',
  P2: 'EPSS 10% or more',
  P3: 'CVSS 7.0 or more',
  P4: 'Lower severity or not applicable here',
};
export const PRIO_COLOR: Record<Prio, string> = { P0: 'var(--detail-tag-danger-text,#912018)', P1: 'var(--red-50,#EF4444)', P2: 'var(--orange-60,#F97316)', P3: 'var(--yellow-60,#F59E0B)', P4: 'var(--detail-text-faint,#94A3B8)' };
export const PRIO_TONE: Record<Prio, { bg: string; text: string }> = {
  P0: { bg: 'var(--detail-tag-danger-bg,#FEE4E2)', text: 'var(--detail-tag-danger-text,#912018)' },
  P1: { bg: 'var(--detail-tag-danger-bg,#FEF3F2)', text: 'var(--detail-tag-danger-text,#B42318)' },
  P2: { bg: 'var(--detail-tag-warning-bg,#FFF4ED)', text: 'var(--detail-tag-danger-text,#C4320A)' },
  P3: { bg: 'var(--detail-tag-warning-bg,#FFFAEB)', text: 'var(--detail-tag-warning-text,#B54708)' },
  P4: { bg: 'var(--detail-segment-active-bg,#F2F4F7)', text: 'var(--detail-text-secondary,#475467)' },
};
export const prioLabel = (p: Prio) => `${p} · ${PRIO_NAME[p]}`;
export const PRIO_OPTIONS = PRIOS.map((p) => ({ label: prioLabel(p), color: PRIO_COLOR[p] }));
export const SEVERITY_COLOR: Record<string, string> = { Critical: 'var(--red-60,#D92D20)', High: 'var(--orange-65,#EA580C)', Medium: 'var(--yellow-60,#EAB308)', Low: 'var(--green-60,#16A34A)' }; /* red · orange · yellow · green (Zeni) */

export interface VmSoftware {
  /** `${endpointId}:${index}` — a software row belongs to ONE endpoint. */
  id: string;
  endpointId: string;
  name: string; version: string; type: string; publisher: string;
  path?: string; origin?: string; scope?: string; versionSource?: string; cpe?: string; flags?: string[];
}
export interface VmFinding {
  id: string;
  endpointId: string;
  softwareId: string;
  cve: string;
  /** The component the CVE was matched on (can be a part of the listed software). */
  component: string;
  version: string;
  priority: Prio;
  fixedVersion?: string; fixKb?: string; status?: string; affected?: string; source?: string; confidence?: string;
  reason?: string; firstSeen?: string;
  /** Key of the fix action that resolves it on this endpoint. */
  fixKey?: string;
}
export interface VmEndpoint {
  id: string; name: string; ip: string; os: 'windows' | 'linux' | 'darwin'; osName: string; osVersion: string; arch: string;
  source: string; privilege: string; scannedAt: string; softwareFound: number; matchedBy: string; edition?: string; displayVersion?: string;
  software: VmSoftware[];
  findings: VmFinding[];
  /* derived */
  total: number; byPriority: Record<Prio, number>; urgent: number; osVulns: number; softwareVulns: number;
  kev: number; zeroDays: number; exploits: number; fixes: number; noFix: number;
}
export interface VmExploit { source: string; id: string; title: string; kind: string; date: string; verified: boolean }
export interface VmCve {
  id: string; title: string; priority: Prio; severity: string; cvss: number; vector: string; epss: number;
  published: string; firstFound: string; type: string; sources: string[]; software: string[]; softwareCount: number;
  kev?: boolean; kevAdded?: string; kevDue?: string; kevProduct?: string; ransom?: boolean; vendorExploited?: boolean;
  zeroDay?: string; impact?: string; aliases?: string[]; mitigations?: string[]; exploits?: VmExploit[];
  desc?: string; descSource?: string; cwes?: { id: string; name: string; source: string }[]; epssSeries?: [string, number][];
  /* derived */
  hits: VmFinding[]; endpoints: number; fixAvailable: boolean;
  /** How many public exploits are known (the reference's count; `exploits` holds their details when we have them). */
  exploitCount: number;
}
export type FixKind = 'kb' | 'upgrade' | 'no_fix' | 'restart' | 'configure';
export interface VmFixHit { endpointId: string; components: string[]; versions: string[]; cves: number; priority: Prio; fixVersion?: string }
export interface VmFix {
  /** Product-style id shown everywhere (PCH-####, the product's patch id); `key` is the reference's own action key. */
  id: string; key: string; title: string; kind: FixKind; priority: Prio; maxCvss: number; software: string[]; sources: string[]; released: string;
  fixVersion?: string; package?: string; packageTitle?: string; supersedes?: { kb: string; title: string }[];
  kbInfo?: Record<string, { month: string; cves: number }>; cveKbs?: Record<string, string>;
  /* derived */
  cves: string[]; exploited: string[]; withExploits: string[]; other: string[]; hits: VmFixHit[]; endpoints: number;
}

export const FIX_CATEGORY: Record<string, string> = {
  kb: 'Security Updates', upgrade: 'Software Upgrade', no_fix: 'No Fix Yet', restart: 'Restart', configure: 'Configuration',
};
export const isZeroDay = (c?: { zeroDay?: string }) => c?.zeroDay === 'active_no_fix';
export const sevLabel = (s: string) => (s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : '');
export const cveTitle = (c: VmCve) => c.title
  || (c.software.length ? `${c.software.slice(0, 2).join(', ')}${c.softwareCount > 2 ? ` and ${c.softwareCount - 2} more` : ''} vulnerability` : c.id);
export const fmtPct = (x?: number) => (!x ? '—' : `${(x * 100).toFixed(x < 0.001 ? 2 : 1)}%`);

/* ── Dates — the product's own stamp ("24 Nov 2026, 05:52 PM"). "Now" is the data's own clock,
   not the wall clock, so "26 days ago" never drifts as the prototype ages. */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const VM_NOW = new Date('2026-11-24T08:00:00Z');
/* ⚠️ SAMPLE (Zeni, 30 Nov 2026): the scan carries neither an NVD analysis status nor an approval decision, so both
   are dealt deterministically from the CVE id — most CVEs Analyzed, one published in the last two weeks still
   Received / Awaiting Analysis; about one in sixteen Declined. ONE source for the listing and the detail page. */
const idHash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export const cveStatus = (c: { id: string; published: string }) => {
  const h = idHash(c.id) % 100, pub = c.published ? new Date(c.published) : null;
  if (pub && !isNaN(pub.getTime()) && (VM_NOW.getTime() - pub.getTime()) / 864e5 < 14) return h < 50 ? 'Received' : h < 85 ? 'Awaiting Analysis' : 'Undergoing Analysis';
  return h < 62 ? 'Analyzed' : h < 74 ? 'Modified' : h < 82 ? 'Awaiting Analysis' : h < 88 ? 'Undergoing Analysis' : h < 92 ? 'Received' : h < 95 ? 'Deferred' : h < 98 ? 'Unknown' : 'Rejected';
};
/* Fix Available = Yes / Partly / No (Zeni, 30 Nov 2026): Yes when every endpoint it is on has a fix, Partly when
   only some do, No when none does. A CVE outside the detailed cut (no hits) falls back to the reference's flag. */
export const cveFixWord = (c: { hits: { fixKey?: string }[]; fixAvailable: boolean }): 'Yes' | 'Partly' | 'No' => {
  if (!c.hits.length) return c.fixAvailable ? 'Yes' : 'No';
  const none = c.hits.filter((h) => { const f = vmFixByKey(h.fixKey); return !f || f.kind === 'no_fix'; }).length;
  return none === c.hits.length ? 'No' : none ? 'Partly' : 'Yes';
};
export const cveApproval = (id: string) => (idHash(id + ':approval') % 16 === 0 ? 'Declined' : 'Approved');
const asDate = (t?: string) => { if (!t) return null; const d = new Date(/^\d{4}-\d\d-\d\d$/.test(t) ? `${t}T00:00:00` : t); return Number.isNaN(d.getTime()) || d.getFullYear() < 2000 ? null : d; };
export const toDate = asDate;
export const fmtDay = (t?: string) => { const d = asDate(t); return d ? `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : '—'; };
export const fmtStamp = (t?: string) => {
  const d = asDate(t); if (!d) return '—';
  const h = d.getHours();
  return `${fmtDay(t)}, ${String(((h + 11) % 12) + 1).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
/** "2026-11-24 11:48:00" — the stamp the shared Audit Trail tab reads. */
export const auditStamp = (t?: string) => {
  const d = asDate(t) ?? VM_NOW; const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:00`;
};
export const ago = (t?: string) => {
  const d = asDate(t); if (!d) return '';
  const days = Math.floor((VM_NOW.getTime() - d.getTime()) / 864e5);
  if (days <= 0) return 'today';
  return days === 1 ? '1 day ago' : `${days} days ago`;
};

/* ── Build the model once ─────────────────────────────────────────────────── */
interface RawFinding { s: number; c: string; n: string; v: string; p: Prio; fx?: string; kb?: string; st?: string; af?: string; src?: string; cf?: string; why?: string; seen?: string; fix?: string }

const R = raw as any;
const X = index as any;
const cveMap = new Map<string, VmCve>();
const fixMap = new Map<string, VmFix>();
const fixByKey = new Map<string, VmFix>();
const epMap = new Map<string, VmEndpoint>();
const swMap = new Map<string, VmSoftware>();

/* CVEs: the detailed records first, then every other CVE of the scan from the index. The counts a
   CVE carries (impacted endpoints, fix available, known exploits) are the reference's own. */
for (const c of R.cves as any[]) cveMap.set(c.id, { ...c, softwareCount: c.softwareCount ?? c.software.length, hits: [], endpoints: 0, fixAvailable: false, exploitCount: 0 });
const CVE_ORDER: VmCve[] = (X.cves as any[]).map((r) => {
  const [id, title, priority, severity, cvss, epss, kev, zeroDay, exploitCount, published, firstFound, software, softwareCount, type, endpoints, fixAvailable] = r;
  let c = cveMap.get(id);
  if (!c) {
    c = { id, title, priority, severity, cvss, vector: '', epss, published, firstFound: firstFound.length === 16 ? `${firstFound}:00Z` : firstFound, type, sources: [], software, softwareCount, hits: [], endpoints: 0, fixAvailable: false, exploitCount: 0 };
    if (kev) c.kev = true;
    if (zeroDay) c.zeroDay = zeroDay;
    cveMap.set(id, c);
  }
  c.priority = priority; c.endpoints = endpoints; c.fixAvailable = !!fixAvailable; c.exploitCount = exploitCount;
  return c;
});

/* Fix actions: all of them, with the reference's own priority, CVE lists and endpoint count. */
const detailedFix = new Map<string, any>((R.fixes as any[]).map((f) => [f.key, f]));
const FIX_ORDER: VmFix[] = (X.fixes as any[]).map((f) => ({
  ...(detailedFix.get(f.key) ?? {}), ...f, id: '',
  cves: [...f.exploited, ...f.withExploits, ...f.other], hits: [],
}));
[...FIX_ORDER].sort((a, b) => PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority] || b.maxCvss - a.maxCvss || a.title.localeCompare(b.title))
  .forEach((fix, i) => { fix.id = `PCH-${4501 + i}`; fixMap.set(fix.id, fix); fixByKey.set(fix.key, fix); });

const ENDPOINTS: VmEndpoint[] = (R.endpoints as any[]).map((e) => {
  const rest = X.eps[e.id] as { stats: any; sw: [string, string, string, string][]; f: number[] };
  const software: VmSoftware[] = [
    ...e.software.map((s: any, i: number) => ({ ...s, id: `${e.id}:${i}`, endpointId: e.id })),
    ...rest.sw.map(([name, version, type, publisher], i) => ({ id: `${e.id}:${e.software.length + i}`, endpointId: e.id, name, version, type, publisher })),
  ];
  software.forEach((s) => swMap.set(s.id, s));
  const findings: VmFinding[] = (e.findings as RawFinding[]).map((f, i) => ({
    id: `${e.id}:f${i}`, endpointId: e.id, softwareId: `${e.id}:${f.s}`, cve: f.c, component: f.n, version: f.v, priority: f.p,
    fixedVersion: f.fx, fixKb: f.kb, status: f.st, affected: f.af, source: f.src, confidence: f.cf, reason: f.why,
    firstSeen: f.seen ?? e.scannedAt, fixKey: f.fix,
  }));
  /* the rest of this endpoint's scan, lean: [software, cve, priority, fix action + 1] */
  for (let i = 0, n = findings.length; i < rest.f.length; i += 4, n++) {
    const sw = software[rest.f[i]], fx = rest.f[i + 3];
    findings.push({
      id: `${e.id}:f${n}`, endpointId: e.id, softwareId: sw.id, cve: CVE_ORDER[rest.f[i + 1]].id, component: sw.name, version: sw.version,
      priority: PRIOS[rest.f[i + 2]], firstSeen: e.scannedAt, fixKey: fx ? FIX_ORDER[fx - 1].key : undefined,
    });
  }
  for (const f of findings) cveMap.get(f.cve)!.hits.push(f);
  const st = rest.stats;
  const ep: VmEndpoint = {
    id: e.id, name: e.name, ip: e.ip, os: e.os, osName: e.osName, osVersion: e.osVersion, arch: e.arch, source: e.source, privilege: e.privilege,
    scannedAt: e.scannedAt, softwareFound: e.softwareFound, matchedBy: e.matchedBy, edition: e.edition, displayVersion: e.displayVersion,
    software, findings,
    total: st.total, byPriority: st.byPriority, urgent: st.byPriority.P0 + st.byPriority.P1 + st.byPriority.P2,
    osVulns: st.osVulns, softwareVulns: st.softwareVulns, kev: st.kev, zeroDays: st.zeroDays, exploits: st.exploits, fixes: st.fixes, noFix: st.noFix,
  };
  epMap.set(ep.id, ep);
  return ep;
});

for (const c of cveMap.values()) c.hits.sort((a, b) => PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority]);
/* Each fix action's endpoints: what it resolves on every machine that needs it. */
for (const ep of ENDPOINTS) {
  const group = new Map<string, VmFinding[]>();
  for (const f of ep.findings) {
    if (!f.fixKey || !fixByKey.has(f.fixKey)) continue;
    const g = group.get(f.fixKey); if (g) g.push(f); else group.set(f.fixKey, [f]);
  }
  for (const [key, fs] of group) {
    fixByKey.get(key)!.hits.push({
      endpointId: ep.id,
      components: [...new Set(fs.map((f) => swMap.get(f.softwareId)?.name ?? f.component))],
      versions: [...new Set(fs.map((f) => f.version).filter(Boolean))],
      cves: new Set(fs.map((f) => f.cve)).size,
      priority: fs.reduce((p, f) => (PRIO_ORDER[f.priority] < PRIO_ORDER[p] ? f.priority : p), 'P4' as Prio),
      fixVersion: fs.find((f) => f.fixedVersion)?.fixedVersion,
    });
  }
}

export const VM_ENDPOINTS = ENDPOINTS;
export const VM_CVES: VmCve[] = CVE_ORDER;
export const VM_FIXES: VmFix[] = [...fixMap.values()];
export const VM_DATA_UPDATED: string = R.dataUpdated;

export const vmEndpoint = (id: string) => epMap.get(id);
export const vmCve = (id: string) => cveMap.get(id);
export const vmFix = (id: string) => fixMap.get(id);
export const vmFixByKey = (key?: string) => (key ? fixByKey.get(key) : undefined);
export const vmSoftware = (id: string) => swMap.get(id);

/** An endpoint's affected software: each listed program with its findings, most urgent first. */
export function softwareRows(ep: VmEndpoint) {
  const by = new Map<string, VmFinding[]>();
  for (const f of ep.findings) { const g = by.get(f.softwareId); if (g) g.push(f); else by.set(f.softwareId, [f]); }
  return ep.software
    .map((sw) => {
      const findings = (by.get(sw.id) ?? []).sort((a, b) => PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority]);
      const top = findings[0]?.priority ?? 'P4';
      const fixes = [...new Set(findings.map((f) => f.fixKey).filter(Boolean))].map((k) => fixByKey.get(k!)!).filter(Boolean);
      return { sw, findings, top, fixes };
    })
    .filter((r) => r.findings.length)
    .sort((a, b) => PRIO_ORDER[a.top] - PRIO_ORDER[b.top] || b.findings.length - a.findings.length || a.sw.name.localeCompare(b.sw.name));
}
/** An endpoint's remediation plan: one row per fix action, most urgent first. */
export function endpointFixes(ep: VmEndpoint) {
  const out: { fix: VmFix; hit: VmFixHit }[] = [];
  for (const fix of VM_FIXES) { const hit = fix.hits.find((h) => h.endpointId === ep.id); if (hit) out.push({ fix, hit }); }
  return out.sort((a, b) => PRIO_ORDER[a.hit.priority] - PRIO_ORDER[b.hit.priority] || b.hit.cves - a.hit.cves);
}
export const fixKb = (f: VmFix) => (f.kind === 'kb' ? f.key : '');

/** The Vulnerabilities listing holds the patches that can be DEPLOYED (the reference's listedPatch):
 *  not "no fix yet", not a configuration step, not a manual software upgrade. */
export const isListedPatch = (f: { kind: string }) => f.kind !== 'no_fix' && f.kind !== 'configure' && f.kind !== 'upgrade';
export const VM_PATCHES: VmFix[] = VM_FIXES.filter(isListedPatch);
/** Exploited in the wild, the reference's own test: CISA KEV, a zero-day, or priority P0 / P1. */
export const isExploitedWild = (c: VmCve) => !!c.kev || isZeroDay(c) || c.priority === 'P0' || c.priority === 'P1';
/** HOW a CVE gets fixed on the endpoints it is on — a plain grouping the backend already has (the
 *  kind of its fix action), with no ranking involved: a deployable update where there is one, else
 *  a manual software upgrade, else nothing yet. */
export const FIX_PATHS = ['Deployable update', 'Manual patch', 'No fix yet'] as const;
export type FixPath = typeof FIX_PATHS[number];
export const cveFixPath = (c: VmCve): FixPath => {
  /* "No fix yet" is the reference's own flag, so this card and the No Fix Yet KPI always agree. */
  if (!c.fixAvailable) return 'No fix yet';
  for (const h of c.hits) { const f = h.fixKey ? fixByKey.get(h.fixKey) : undefined; if (f && isListedPatch(f)) return 'Deployable update'; }
  return 'Manual patch';
};

/* How long a CVE has been public — the split ManageEngine uses on its exploited / zero-day cards:
   the longer an exploited CVE has been known, the less excuse there is for it still being open. */
export const PUB_AGE_BANDS = ['Over 90 days', '60 to 90 days', '30 to 60 days', 'Under 30 days'];
export const pubAge = (c: { published: string }) => {
  const d = asDate(c.published); if (!d) return 'Unknown';
  const days = (VM_NOW.getTime() - d.getTime()) / 864e5;
  return days > 90 ? PUB_AGE_BANDS[0] : days > 60 ? PUB_AGE_BANDS[1] : days > 30 ? PUB_AGE_BANDS[2] : PUB_AGE_BANDS[3];
};
export const EPSS_BANDS = [
  { label: 'Very high (50% or more)', min: 0.5 }, { label: 'High (10% to 50%)', min: 0.1 }, { label: 'Elevated (1% to 10%)', min: 0.01 }, { label: 'Low (under 1%)', min: 0 },
];
export const epssBand = (x: number) => (!x ? 'Not scored' : (EPSS_BANDS.find((b) => x >= b.min) ?? EPSS_BANDS[3]).label);
/** A CVE that had NO fix and now has one — the moment a mitigation can become a patch.
 *  ⚠️ SAMPLE LOGIC: the reference scan carries no "fix published on" date, so which fixes count as
 *  newly arrived, and when, is derived from the CVE id (stable across screens). `wasZeroDay` is REAL:
 *  the reference marks CVEs exploited or disclosed before their patch shipped. */
export const fixArrival = (c: VmCve): { daysAgo: number; date: Date; wasZeroDay: boolean } | null => {
  const wasZeroDay = c.zeroDay === 'exploited_before_patch' || c.zeroDay === 'disclosed_before_patch';
  if (!c.fixAvailable || !(wasZeroDay || c.priority === 'P2')) return null;
  let h = 0; for (const ch of c.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  if (h % 5 !== 0) return null;
  const daysAgo = (h >>> 3) % 28;
  return { daysAgo, date: new Date(VM_NOW.getTime() - daysAgo * 864e5), wasZeroDay };
};
/** How long a CVE wears its "Latest" tag after its patch arrives (our rule — sample, like the arrival dates). */
export const LATEST_TAG_DAYS = 7;
/** The week a patch arrived in, counted back from today — the dashboard's four weekly bars. */
export const FIX_WEEKS = ['This week', 'Last week', '2 weeks ago', '3 weeks ago'];
export const fixWeek = (daysAgo: number) => FIX_WEEKS[Math.min(3, Math.floor(daysAgo / 7))];

/** A patch's severity in the product's words, from the highest CVSS score among its CVEs. */
export const fixSeverity = (n: number) => (n >= 9 ? 'Critical' : n >= 7 ? 'Important' : n >= 4 ? 'Moderate' : n > 0 ? 'Low' : 'Unspecified');
/** When the patch was released; the reference leaves it blank on some, so fall back to the newest
 *  publication date among the CVEs it resolves (the reference's own meaning of the column). */
export const fixReleased = (f: VmFix) => f.released || f.cves.reduce((m, id) => { const p = cveMap.get(id)?.published ?? ''; return p > m ? p : m; }, '');
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** The record the product's Vulnerability detail page (VulnerabilityDrawer) opens on — the Patch
 *  shape — plus `vmFixId`, which makes that page draw this module's CVEs and endpoints. */
export const fixToPatchShape = (f: VmFix) => {
  const d = asDate(fixReleased(f));
  const kb = fixKb(f).replace(/^KB/, '');
  return {
    id: f.id, name: f.title, severity: fixSeverity(f.maxCvss),
    releaseDate: d ? `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}, ${d.getFullYear()} 05:00 PM` : '',
    missingSystem: f.endpoints, installedSystem: null,
    rebootRequired: f.kind === 'kb' || f.kind === 'restart' ? 'Yes' : 'No',
    approvalStatus: f.exploited.length ? 'Approved' : 'Not Approved',
    category: FIX_CATEGORY[f.kind] ?? f.kind,
    supportUri: kb ? `https://support.microsoft.com/help/${kb}` : undefined,
    vmFixId: f.id,
    /* Overview gauges and the Patch Fields panel, on this patch's own numbers. */
    vmOverview: { cves: f.cves.length, exploited: f.exploited.length, withExploits: f.withExploits.length, other: f.other.length, endpoints: f.endpoints },
    vmFields: {
      'Patch Category': FIX_CATEGORY[f.kind] ?? f.kind, Severity: fixSeverity(f.maxCvss), 'Approval Status': f.exploited.length ? 'Approved' : 'Not Approved',
      'Test Status': 'Not Tested', 'Release Date': fmtDay(fixReleased(f)), 'KB Number': fixKb(f) || '---', 'Superseded Status': 'No', 'Bulletin Id': '---',
      'Refrence Url': kb ? `https://support.microsoft.com/help/${kb}` : '---', UUID: f.key, Architecture: '---', Source: 'Vulnerability Scanning', Status: 'Published',
      'Download Status': '---', 'Download On': '---', 'Download Size': '---', 'Reboot Required': f.kind === 'kb' || f.kind === 'restart' ? 'Yes' : 'No',
      'Support Uninstallation': f.kind === 'kb' ? 'Yes' : 'No', 'Approved By': f.exploited.length ? 'System' : '---', 'Approved On': '---',
      'Patch Type': f.kind === 'kb' ? 'Microsoft Patch' : 'Third Party Patch', 'Created Date': fmtDay(fixReleased(f)), 'Last Updated Date': fmtStamp(VM_DATA_UPDATED),
      'Created By': 'System', 'Last Updated By': 'System',
    } as Record<string, string>,
  };
};
