/* Vulnerability (New) › Detected CVE — the CVE's detail page, a tab in the shared drawer.
 * Tabs: Overview (compact verdict + the four "in our organisation" tiles, risk indicators, Patches and
 * Endpoints upfront, then Risk scores [EPSS + CVSS] and References [CWE + advisories]) ·
 * Patches (the fix actions that resolve it, when there are any) · Endpoints (where it was found).
 * Right panel (Zeni, 25 Nov 2026): How to fix it · Description (3 lines, View more) · Timeline, all open,
 * then Key Information and Affected Software, collapsed. */
import { alertKpiItems } from '../HeaderAlertPills';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { NumLink } from '../NumLink';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { HeaderCopyButton } from '../HeaderCopyButton';
import { Paginated } from '../Paginated';
import { matchesFilter, matchesSearch, NoMatch } from '../ComplianceTabFilter';
import type { FilterValue } from '../ComplianceTabFilter';
import { StepList, VmPickGrid, DeployBulkBar, GridExport, PatchEmpty, Card, Cvss, Empty, EndpointCard, endpointCardGrid, IconQuickFilter, IdLink, kpi, TabSearch, ViewPills, ViewToggle, mono, PrioDot, PrioPill, PropCard, RowCta, td, tdMuted, th, useShellTab, VmDetailShell, VmSidePanel } from './VmShared';
import type { ShellTab, StackProps } from './VmShared';
import { AdvisoryCards, CveTimeline, CvssCard, CweCard, EpssCard, RiskIndicators, useVmOpen } from './VmCveParts';
import { AuditTrailsTabContent } from '../AuditTrailsTabContent';
import type { AuditEntry } from '../AuditTrailsTabContent';
import { Ban, Info, ChevronDown, ChevronRight, Eye, Flag, Layers, Monitor, Package, ShieldAlert, ShieldCheck, Wrench } from 'lucide-react';
import { deployPatches, FixAction, fixActionOf, RemediationList, VmFixHost } from './VmRemediation';
import { openVmFix, useVmDeployments } from './vmDeployStore';
import { cveTitle, FIX_CATEGORY, fixSeverity, fmtDay, fmtPct, fmtStamp, isZeroDay, cveStatus, cveFixWord, PRIO_COLOR, PRIO_NAME, PRIO_ORDER, PRIO_TONE, prioLabel, PRIOS, sevLabel, toDate, auditStamp, VM_DATA_UPDATED, VM_ENDPOINTS, VM_NOW, vmCve, vmEndpoint, vmFixByKey, vmSoftware } from './vmData';
import type { Prio, VmFinding, VmFix } from './vmData';

/* 'endpoints' is the Affected Assets tab (the reference's name for it). */
type Tab = 'overview' | 'patches' | 'endpoints' | 'remediation' | 'audit';

export function VmCveDrawer(stack: StackProps) {
  const c = vmCve(stack.activeAssetId);
  const open = useVmOpen();
  const deployments = useVmDeployments();
  /* The fix actions that resolve it, across the endpoints it is on; a hit with none (or only a
     "no fix yet" action) has no vendor fix on that endpoint. */
  const { patches, without, patchEps, manualEps } = useMemo(() => {
    const map = new Map<string, { fix: VmFix; eps: Set<string>; fixed: Set<string>; prio: Prio }>();
    const without = [] as NonNullable<typeof c>['hits'];
    for (const h of c?.hits ?? []) {
      const fix = vmFixByKey(h.fixKey);
      if (!fix || fix.kind === 'no_fix') { without.push(h); continue; }
      const p = map.get(fix.id) ?? { fix, eps: new Set<string>(), fixed: new Set<string>(), prio: h.priority };
      p.eps.add(h.endpointId); if (h.fixedVersion) p.fixed.add(h.fixedVersion);
      if (PRIO_ORDER[h.priority] < PRIO_ORDER[p.prio]) p.prio = h.priority;
      map.set(fix.id, p);
    }
    const patches = [...map.values()].sort((a, b) => PRIO_ORDER[a.prio] - PRIO_ORDER[b.prio] || b.eps.size - a.eps.size);
    return { patches, without, patchEps: new Set(patches.flatMap((p) => [...p.eps])), manualEps: new Set(without.map((h) => h.endpointId)) };
  }, [c]);
  const tabs: ShellTab[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'patches', label: 'Patches', count: patches.length },
    { id: 'endpoints', label: 'Affected Targets', count: c?.endpoints ?? 0 },
    { id: 'remediation', label: 'Remediation History', count: c ? deployments.filter((d) => d.patches.some((p) => c.hits.some((h) => vmFixByKey(h.fixKey)?.id === p))).reduce((n, d) => n + d.eps.length, 0) : 0 },
    { id: 'audit', label: 'Audit Trail' },
  ];
  const [tab, setTab] = useShellTab<Tab>(stack, tabs, 'overview');
  const [q, setQ] = useState(''); const [flt, setFlt] = useState<FilterValue>({});
  const [steps, setSteps] = useState(false);
  /* Manual Workaround: the side panel with this CVE's mitigations. */
  const [workload, setWorkload] = useState(false);
  const [by, setBy] = useState<'endpoint' | 'software'>('endpoint');
  const [descOpen, setDescOpen] = useState(false);
  /* Patches tab: the deployable patches ticked for ONE deployment (bulk Deploy Patch). */
  const [picked, setPicked] = useState<string[]>([]);
  /* Patches tab: Deployable patches | Manual patches (Zeni, 27 Nov 2026). */
  const [pSub, setPSub] = useState<'deploy' | 'manual'>('deploy');
  /* How to fix it — three looks to compare (Zeni, 27 Nov 2026), on the H1 | H2 | H3 pill in the card:
       H1 = Sections  the current one: a heading, its rows, a button under them.
       H2 = Cards     one clickable card per kind: its tag, its count, one supporting line.
       H3 = Tiles     the two patch kinds as count tiles side by side; workaround / no fix as one wide tile.
       H4 = Filled    H2's cards with NO outline: a soft grey fill only, and the tag on white. */
  /* ⚠️ H4 (filled cards) is FINAL (Zeni, 27 Nov 2026): the switch beside the panel title is gone. H1–H3 stay built. */
  /* How to fix it: TWO looks to compare (Zeni, 30 Nov 2026) on the H1 | H2 pill beside the panel title —
     H1 = the sections (Patch Availability · Manual Workaround · No fix yet), H2 = the filled cards (was H4). */
  /* Overview: TWO versions to compare (Zeni, 30 Nov 2026), on an O1 | O2 pill at the top right of the tab —
     O1 = with the section headings; O2 = the same cards in the same order, NO section names and no ⓘ, and the CWE card
     joins them (under Risk indicators, beside Advisory details) — it leaves the right panel in O2. */
  /* O1 is FINAL (Zeni, 2 Dec 2026): the O1 | O2 pill is gone; O2 stays built, unreached */
  const [ovVer, setOvVerS] = useState<'o1' | 'o2'>('o1');
  const setOvVer = (v: 'o1' | 'o2') => { setOvVerS(v); try { localStorage.setItem('vmCveOverviewVer', v); } catch { /* private mode */ } };
  /* ⚠️ H1 (the sections) is FINAL (Zeni, 1 Dec 2026): the H1 | H2 pill is gone; H2–H4 stay built. */
  const fixUi = 'h1' as 'h1' | 'h2' | 'h3' | 'h4';
  /* Affected Assets (by endpoint): Card | List, cards first — the product's Endpoint tab. */
  const [epView, setEpView] = useState<'card' | 'list'>('list');
  /* Affected Assets is two levels: a row opens the level under it (an endpoint's software, a
     software's endpoints). `exp` = the open rows, `typeF` = the Software view's Type filter,
     `sel` = endpoints ticked under a deployable software, `epSoft` = the endpoint whose
     software a card opened in the side panel. */
  const [exp, setExp] = useState<string[]>([]);
  const [typeF, setTypeF] = useState<string[]>([]);
  const [sel, setSel] = useState<string[]>([]); const [bulk, setBulk] = useState<string[]>([]); /* Affected Assets bulk Deploy Patch */
  const [epSoft, setEpSoft] = useState<string | null>(null);
  /* The Software view's second level: the software whose endpoints are open in the side drawer. */
  const [swOpen, setSwOpen] = useState<string | null>(null);
  /* the endpoints drawer opened from a patch's count (null = closed, '' = every endpoint, else the patch's name) */
  const [epDrawer, setEpList] = useState<string | null>(null);
  /* How a LIST row opens its second level — three options to compare (Zeni, 26 Nov 2026), on the
     L1 | L2 | L3 pill in the tab's toolbar (the detail page covers the product header):
       L1 = Button      a "View software" / "View endpoints" button in a last Actions column.
       L2 = Count link  the count itself is the link ("8 ›").
       L3 = Whole row   the row opens it (an arrow at its end); the drawer steps Previous / Next. */
  /* L2 is FINAL (Zeni, 30 Nov 2026): the count is the link (NumLink); the L1 | L2 | L3 pill is gone. L1 / L3 stay built. */
  const asUi = 'l2' as 'l1' | 'l2' | 'l3';
  /* Overview density: Focused folds the two reference sections (scores, references) into one-line
     rows; Detailed shows everything open. A choice to compare (Zeni, 25 Nov 2026); opens on Focused. */
  /* ⚠️ DETAILED IS FINAL (Zeni, 25 Nov 2026) — Focused put the two score cards inside a third card,
     which she did not want. The Focused branch of `section` stays built; there is no switch. */
  const ovUi = 'detailed' as 'focused' | 'detailed';
  const [fold, setFold] = useState<{ scores: boolean; refs: boolean }>({ scores: false, refs: false });
  useEffect(() => { setQ(''); setFlt({}); setSteps(false); setWorkload(false); setExp([]); setTypeF([]); setSel([]); setEpSoft(null); setSwOpen(null); setDescOpen(false); setPicked([]); setFold({ scores: false, refs: false }); }, [stack.activeAssetId]);
  if (!c) return null;

  const fixWord = cveFixWord(c); /* Yes / Partly / No — the listing's Fix Available */
  const xs = c.exploits ?? [];
  const nEp = (n: number) => `${n} endpoint${n === 1 ? '' : 's'}`;
  const manual: React.ReactNode[] = [];
  if (without.length) {
    const why = new Map<string, Set<string>>();
    for (const h of without) { const t = vmFixByKey(h.fixKey)?.title ?? 'No fix published yet'; why.set(t, (why.get(t) ?? new Set()).add(h.endpointId)); }
    for (const [t, eps] of why) manual.push(<>{t}{c.endpoints > 1 && <span className="text-[color:var(--detail-text-muted,#7B8FA5)]"> ({nEp(eps.size)})</span>}</>);
    for (const m of c.mitigations ?? []) manual.push(<><b className="font-semibold">Mitigation:</b> {m}</>);
    manual.push('Reduce exposure until a fix exists: block network access to the affected software, or turn off the affected feature.');
    manual.push("Remove the software where it isn't needed.");
    manual.push('Rescan after the vendor publishes a fix: the vulnerability data updates daily.');
  }
  const until = !without.length ? (c.mitigations ?? []) : [];

  const hitFix = (h: VmFinding) => { const fx = vmFixByKey(h.fixKey); return fx && fx.kind !== 'no_fix' ? 'Patch available' : 'No fix yet'; };
  /* The row's Patch Availability value — also the filter's values (see FixAction for the four). */
  const mitigations = c.mitigations ?? [];
  const hitAvail = (h: VmFinding) => { const k = fixActionOf(vmFixByKey(h.fixKey)); return k === 'fix' ? 'Deploy Patch' : k === 'manual' ? 'Manual Patch' : mitigations.length ? 'Manual Workaround' : 'No fix yet'; };
  const AVAIL: Record<string, string> = { 'Deploy Patch': 'var(--green-60,#16A34A)', 'Manual Patch': 'var(--detail-accent,#3D8BD0)', 'Manual Workaround': 'var(--orange-50,#D97706)', 'No fix yet': 'var(--red-60,#DC2626)' };
  const availAction = (h: VmFinding) => <FixAction fix={vmFixByKey(h.fixKey)} endpointId={h.endpointId} picked={sel.includes(h.id)} after={() => setTab('remediation')} onWorkload={mitigations.length ? () => setWorkload(true) : undefined} />;
  const hits = c.hits.filter((h) => {
    const ep = vmEndpoint(h.endpointId)!;
    return matchesSearch(q, [ep.id, ep.name, ep.ip, h.component]) && matchesFilter(flt, (k) => (k === 'priority' ? h.priority : k === 'fix' ? hitAvail(h) : ep.osName));
  });
  /* A chip's count = what you would get by picking it: every other filter and the search applied, its own not. */
  const chipBase = (own: 'priority' | 'fix') => c.hits.filter((h) => {
    const ep = vmEndpoint(h.endpointId)!;
    return matchesSearch(q, [ep.id, ep.name, ep.ip, h.component]) && matchesFilter({ ...flt, [own]: [] }, (k) => (k === 'priority' ? h.priority : k === 'fix' ? hitAvail(h) : ep.osName));
  });
  /* ── Affected Assets, both ways ── */
  const typeOf = (h: VmFinding) => vmSoftware(h.softwareId)?.type ?? 'Application';
  const AV_TONE: Record<string, [string, string]> = { 'Deploy Patch': ['var(--detail-tag-success-bg,#ECFDF3)', 'var(--detail-tag-success-text,#067647)'], 'Manual Patch': ['var(--detail-pill-bg,#EBF5FF)', 'var(--detail-accent,#2E6BA4)'], 'Manual Workaround': ['var(--detail-tag-warning-bg,#FFFAEB)', 'var(--detail-tag-warning-text,#B54708)'], 'No fix yet': ['var(--detail-tag-danger-bg,#FEF3F2)', 'var(--detail-tag-danger-text,#B42318)'] };
  const availTag = (v: string) => <span className="inline-flex whitespace-nowrap rounded-sm px-1.5 py-0.5 text-[12px] font-medium" style={{ backgroundColor: AV_TONE[v][0], color: AV_TONE[v][1] }}>{v}</span>;
  const topOf = (xs: VmFinding[]) => xs.reduce((p, x) => (PRIO_ORDER[x.priority] < PRIO_ORDER[p] ? x.priority : p), 'P4' as Prio);
  const firstOf = (xs: VmFinding[]) => xs.map((x) => x.firstSeen).filter(Boolean).sort()[0];
  /* one row per endpoint, with the software it carries this CVE in */
  const epRows = (() => {
    const m = new Map<string, VmFinding[]>();
    for (const h of hits) { const g = m.get(h.endpointId); if (g) g.push(h); else m.set(h.endpointId, [h]); }
    return [...m].map(([id, xs]) => ({ ep: vmEndpoint(id)!, xs, top: topOf(xs), first: firstOf(xs) })).sort((a, b) => PRIO_ORDER[a.top] - PRIO_ORDER[b.top] || b.xs.length - a.xs.length || a.ep.name.localeCompare(b.ep.name));
  })();
  /* one row per software, with the endpoints it is on. Its Patch Availability is ONE value. */
  const swTypes = [...new Set(hits.map(typeOf))].sort();
  const swRows = (() => {
    const m = new Map<string, VmFinding[]>();
    for (const h of hits) { if (typeF.length && !typeF.includes(typeOf(h))) continue; const g = m.get(h.component); if (g) g.push(h); else m.set(h.component, [h]); }
    return [...m].map(([name, xs]) => ({
      name, xs, type: typeOf(xs[0]), versions: new Set(xs.map((x) => x.version).filter(Boolean)).size,
      avail: Object.keys(AVAIL).find((v) => xs.some((x) => hitAvail(x) === v)) ?? 'No fix yet', top: topOf(xs), eps: new Set(xs.map((x) => x.endpointId)).size,
    })).sort((a, b) => PRIO_ORDER[a.top] - PRIO_ORDER[b.top] || b.eps - a.eps || a.name.localeCompare(b.name));
  })();
  /* Bulk Deploy Patch (Zeni, 30 Nov 2026): a row can be ticked only when it has a Deploy Patch action — an endpoint
     (or software) whose fixes are all manual patches / workarounds / no fix stays disabled. Ticking deploys only
     the deployable installations under it. */
  const deployableOf = (xs: VmFinding[]) => xs.filter((x) => hitAvail(x) === 'Deploy Patch');
  const runBulk = (groups: VmFinding[][], label: string) => {
    const xs = groups.flatMap(deployableOf);
    deployPatches([...new Map(xs.map((x) => [x.fixKey, vmFixByKey(x.fixKey)!])).values()], [...new Set(xs.map((x) => x.endpointId))], label);
  };
  const bulkBox = 'size-4 cursor-pointer rounded border-[color:var(--detail-border,#CBD5E1)] accent-[color:var(--detail-accent,#3D8BD0)] disabled:cursor-not-allowed disabled:opacity-40';
  const checkCell = (key: string, ok: boolean, what: string) => (
    <td className="px-4 py-3" onClick={(ev) => ev.stopPropagation()}>
      <input type="checkbox" aria-label={`Select ${key}`} className={bulkBox} disabled={!ok} title={ok ? undefined : `This ${what} has no deployable patch (manual patch, workaround or no fix)`}
        checked={bulk.includes(key)} onChange={() => setBulk((b) => (b.includes(key) ? b.filter((x) => x !== key) : [...b, key]))} />
    </td>
  );
  const checkHead = (keys: string[]) => { const on = keys.length > 0 && keys.every((k) => bulk.includes(k)), some = keys.some((k) => bulk.includes(k)); return (
    <th className="px-4 py-2.5 text-left"><input type="checkbox" aria-label="Select every row that can be deployed" className={bulkBox} disabled={!keys.length} checked={on}
      ref={(el) => { if (el) el.indeterminate = some && !on; }} onChange={() => setBulk((b) => (on ? b.filter((x) => !keys.includes(x)) : [...new Set([...b, ...keys])]))} /></th>
  ); };
  const toggleExp = (k: string) => setExp((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]));
  /* Fixed In shows the version; the KB that carries it is on hover. */
  const fixedIn = (h: VmFinding) => {
    const v = h.fixedVersion || '';
    if (!v && !h.fixKb) return <span className="text-[color:var(--detail-text-faint,#94A3B8)]">—</span>;
    if (!v || !h.fixKb) return <span className={mono}>{v || h.fixKb}</span>;
    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild><span tabIndex={0} className={`cursor-help underline decoration-dotted underline-offset-[3px] ${mono}`}>{v}</span></TooltipTrigger>
        <TooltipContent>Delivered by {h.fixKb}</TooltipContent>
      </Tooltip>
    );
  };
  const subTh = 'px-4 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)] whitespace-nowrap';
  const chevron = (on: boolean) => <ChevronRight size={15} className={`flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)] transition-transform ${on ? 'rotate-90' : ''}`} />;
  /* level 2 under an endpoint: the software it carries this CVE in */
  const softwareTable = (xs: VmFinding[]) => (
    <table className="w-full min-w-[860px] table-fixed">
      <colgroup><col /><col className="w-[140px]" /><col className="w-[150px]" /><col className="w-[140px]" /><col className="w-[120px]" /><col className="w-[180px]" /></colgroup>
      <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['Software', 'Type', 'Installed Version', 'Fixed In', 'Discover Date', 'Patch Availability'].map((x) => <th key={x} className={th}>{x}</th>)}</tr></thead>
      <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
        {xs.map((h) => (
          <tr key={h.id} className="transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
            <td className={`${td} truncate font-medium`} title={h.component}>{h.component}</td>
            <td className={`${tdMuted} truncate`} title={typeOf(h)}>{typeOf(h)}</td>
            <td className={`${tdMuted} truncate ${mono}`} title={h.version}>{h.version || '—'}</td>
            <td className={`${tdMuted} truncate`}>{fixedIn(h)}</td>
            <td className={`${tdMuted} whitespace-nowrap`}>{fmtDay(h.firstSeen)}</td>
            <td className="px-4 py-2">{availAction(h)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
  /* how a list row offers its second level, per option */
  const countCell = (n: number, onOpen: () => void, tip: string) => (asUi === 'l2'
    ? <NumLink n={n} title={tip} onClick={onOpen} />
    : <span className="tabular-nums">{n}</span>);
  const lastHead = asUi === 'l1' ? ['Actions'] : asUi === 'l3' ? [''] : [];
  const lastCol = asUi === 'l1' ? <col className="w-[160px]" /> : asUi === 'l3' ? <col className="w-[44px]" /> : null;
  const lastCell = (label: string, onOpen: () => void) => (asUi === 'l1'
    ? <td className="px-4 py-2"><RowCta onClick={onOpen}><Eye size={13} />{label}</RowCta></td>
    : asUi === 'l3' ? <td className="py-3 pr-4 text-right"><ChevronRight size={16} className="inline text-[color:var(--detail-text-faint,#94A3B8)]" /></td> : null);
  /* the drawer's Previous / Next (L3): step through the rows without closing it */
  const stepper = (i: number, n: number, go: (d: number) => void) => asUi === 'l3' && n > 1 && (
    <div className="flex items-center gap-1 border-b border-[color:var(--detail-border-soft,#EEF2F6)] px-5 py-2 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">
      <span className="tabular-nums">{i + 1} of {n}</span>
      <button type="button" aria-label="Previous" title="Previous" disabled={i <= 0} onClick={() => go(-1)} className="ml-auto flex size-7 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] disabled:cursor-not-allowed disabled:opacity-40"><ChevronRight size={14} className="rotate-180" /></button>
      <button type="button" aria-label="Next" title="Next" disabled={i >= n - 1} onClick={() => go(1)} className="flex size-7 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] disabled:cursor-not-allowed disabled:opacity-40"><ChevronRight size={14} /></button>
    </div>
  );
  /* Affected Assets, grouped by software: each program once, with the endpoints it is on. */
  const progRows = (() => {
    const m = new Map<string, VmFinding[]>();
    for (const h of hits) { const g = m.get(h.component); if (g) g.push(h); else m.set(h.component, [h]); }
    return [...m].map(([name, xs]) => ({
      name, type: vmSoftware(xs[0].softwareId)?.type ?? 'Application',
      versions: [...new Set(xs.map((x) => x.version).filter(Boolean))],
      fixed: [...new Set(xs.filter((x) => hitFix(x) === 'Patch available').map((x) => x.fixedVersion || x.fixKb || vmFixByKey(x.fixKey)?.id || '').filter(Boolean))],
      noFix: xs.some((x) => hitFix(x) === 'No fix yet'),
      eps: new Set(xs.map((x) => x.endpointId)).size,
      top: xs.reduce((p, x) => (PRIO_ORDER[x.priority] < PRIO_ORDER[p] ? x.priority : p), 'P4' as Prio),
    })).sort((a, b) => PRIO_ORDER[a.top] - PRIO_ORDER[b.top] || b.eps - a.eps || a.name.localeCompare(b.name));
  })();
  const programs = new Set(c.hits.map((h) => h.component)).size;
  /* Every fix action that resolves it somewhere — the deployments carrying one of them are its remediation. */
  const fixIds = new Set(c.hits.map((h) => vmFixByKey(h.fixKey)?.id).filter(Boolean) as string[]);
  const remCount = deployments.filter((d) => d.patches.some((p) => fixIds.has(p))).reduce((n, d) => n + d.eps.length, 0);
  const audit: AuditEntry[] = [
    { id: 'u', timestamp: auditStamp(VM_DATA_UPDATED), user: 'System', userInitials: 'SY', userColor: 'var(--detail-text-muted,#64748B)', action: 'Vulnerability Data Updated', details: `Scores refreshed from NVD, CISA KEV and FIRST EPSS. EPSS is ${fmtPct(c.epss)}.`, changes: [] },
    ...(c.kevAdded ? [{ id: 'k', timestamp: auditStamp(c.kevAdded), user: 'System', userInitials: 'SY', userColor: 'var(--detail-text-muted,#64748B)', action: 'Listed as Exploited', details: "Added to CISA's Known Exploited Vulnerabilities catalog.", changes: [{ field: 'Exploited (KEV)', oldValue: 'No', newValue: 'Yes' }] }] : []),
    { id: 'p', timestamp: auditStamp(c.firstFound), user: 'System', userInitials: 'SY', userColor: 'var(--detail-text-muted,#64748B)', action: 'Priority Assigned', details: `Priority set from exploitation, EPSS and CVSS.`, changes: [{ field: 'Priority', oldValue: '—', newValue: prioLabel(c.priority) }] },
    { id: 'd', timestamp: auditStamp(c.firstFound), user: 'System', userInitials: 'SY', userColor: 'var(--detail-text-muted,#64748B)', action: 'CVE Detected', details: `First found by a vulnerability scan. It is on ${nEp(c.endpoints)} today.`, changes: [] },
  ];
  /* Overview: the verdict for this priority, and the numbers that say how exposed we are. */
  const sev = sevLabel(c.severity);
  const VERDICT: Record<Prio, [string, string]> = {
    P0: ['Act now: zero-day', patches.length
      ? `It is being exploited in the wild, and ${nEp(manualEps.size)} ${manualEps.size === 1 ? 'has' : 'have'} no vendor fix yet.`
      : 'It is being exploited in the wild and no vendor fix exists yet.'],
    P1: ['Patch immediately', 'It is being exploited in the wild. Attackers are using this vulnerability today.'],
    P2: ['Patch in this cycle', `It is likely to be exploited: EPSS gives it a ${fmtPct(c.epss)} chance in the next 30 days.`],
    P3: ['Schedule the patch', `It is serious (CVSS ${c.cvss ? c.cvss.toFixed(1) : '—'}), with no sign of exploitation yet.`],
    P4: ['Fix with routine updates', 'Lower severity, or not applicable in this environment.'],
  };
  const tone = PRIO_TONE[c.priority];
  const dueDate = toDate(c.kevDue);
  const overdue = dueDate ? Math.floor((VM_NOW.getTime() - dueDate.getTime()) / 864e5) : 0;
  const exposedDays = toDate(c.firstFound) ? Math.max(0, Math.floor((VM_NOW.getTime() - toDate(c.firstFound)!.getTime()) / 864e5)) : null;
  const xpN = Math.max(xs.length, c.exploitCount);
  const av = ({ N: 'Network', A: 'Adjacent network', L: 'Local', P: 'Physical' } as Record<string, string>)[(c.vector.match(/AV:(\w)/) ?? [])[1] ?? ''];
  /* `fix` = "the endpoints with no patch": whichever of Manual Workaround / No fix yet this CVE has. */
  const goEndpoints = (fix?: string) => { setQ(''); setFlt(fix ? { fix: ['Manual Workaround', 'No fix yet'].filter((v) => c.hits.some((h) => hitAvail(h) === v)) } : {}); setTab('endpoints'); };
  const tile = 'rounded-lg border border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] px-4 py-3 text-left';
  const tileBtn = `${tile} transition-shadow hover:border-[color:var(--default-button-border,#CBD5E1)] hover:shadow-sm`;
  const tLabel = 'text-[12px] text-[color:var(--detail-text-secondary,#64748B)]';
  const tValue = 'mt-1 text-[22px] font-semibold leading-7 tabular-nums';
  const tSub = 'mt-0.5 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]';
  const kpis = [
    kpi('prio', 'Priority', <PrioPill p={c.priority} />, prioLabel(c.priority)),
    kpi('sev', 'Severity', sevLabel(c.severity) || '—', undefined, ({ Critical: 'var(--lvl-4,var(--red-60,#D92D20))', High: 'var(--lvl-3,var(--orange-65,#EA580C))', Medium: 'var(--lvl-2,var(--yellow-70,#CA8A04))', Low: 'var(--lvl-1,var(--green-60,#16A34A))' } as Record<string, string>)[sevLabel(c.severity)]),
    kpi('fix', 'Fix Available', fixWord, 'Yes: every endpoint it is on has a fix · Partly: only some do · No: none does', fixWord === 'Yes' ? 'var(--green-70,#15803D)' : fixWord === 'Partly' ? 'var(--orange-80,#B45309)' : 'var(--detail-tag-danger-text,#B42318)'),
    kpi('type', 'Vulnerability Type', c.type),
    /* Exploited (KEV) reads as an ALERT TAG at the end of the row, like the request page's SLA Overdue (Zeni, 30 Nov 2026) — shown only when it is */
    ...(c.kev ? alertKpiItems([{ key: 'kev', label: 'Exploited (KEV)', tone: 'danger', icon: 'breach', tip: `Exploited (KEV): listed in CISA's Known Exploited Vulnerabilities catalog${c.kevAdded ? ' on ' + fmtDay(c.kevAdded) : ''}` }]) : []),
    ...(isZeroDay(c) || c.priority === 'P0' ? alertKpiItems([{ key: 'zd', label: 'Zero-day', tone: 'danger', icon: 'breach', tip: 'Zero-day: exploited in the wild, and no fix exists yet' }]).map((k, i) => ({ ...k, noSep: c.kev ? true : i > 0 })) : []),
  ];
  const stepList = (n: number) => (
    <ol className="list-decimal space-y-2 pl-4 text-[13px] leading-[1.5] text-[color:var(--detail-text,#364658)]">{manual.slice(0, n).map((s, i) => <li key={i}>{s}</li>)}</ol>
  );
  /* What "manual steps" holds: the manual fix where no vendor fix exists, else the interim mitigations. */
  /* The common steps for a CVE with NO fix (no patch, no mitigation) — the same for every such CVE. */
  const handSteps: React.ReactNode[] = [
    'Limit who can reach it: block network access to the affected software, or isolate the endpoint.',
    'Turn off the affected feature or service where the work allows it.',
    "Remove the software where it isn't needed.",
    'Watch these endpoints more closely: review their logs and alerts for signs of exploitation.',
    'Rescan after the vendor publishes a fix: the vulnerability data updates daily.',
  ];
  /* Remediation card (Zeni, 26 Nov 2026): what this CVE supports, by the four Patch Availability values.
     Deploy Patch + Manual Patch are PATCHES (Patches tab); Manual Workaround is a mitigation that belongs
     to the SOFTWARE (every endpoint with that software has the same steps); No fix yet has neither. */
  const rem = (v: string) => { const hs = c.hits.filter((h) => hitAvail(h) === v); return { eps: new Set(hs.map((h) => h.endpointId)).size, sw: new Set(hs.map((h) => h.component)).size, patches: new Set(hs.map((h) => vmFixByKey(h.fixKey)?.id)).size }; };
  const rDeploy = rem('Deploy Patch'), rManual = rem('Manual Patch'), rWork = rem('Manual Workaround'), rNone = rem('No fix yet');
  const goSoftware = (v: string) => { setQ(''); setTypeF([]); setFlt({ fix: [v] }); setBy('software'); setTab('endpoints'); };
  const onSoftware = (v: string) => tab === 'endpoints' && by === 'software' && (flt.fix ?? []).length === 1 && flt.fix![0] === v;
  const remBtn = 'mt-2.5 inline-flex h-8 items-center gap-1 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] font-medium text-[color:var(--detail-text,#364658)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)] hover:text-[color:var(--detail-accent,#3D8BD0)] disabled:cursor-not-allowed disabled:border-[color:var(--default-button-border,#E5E7EB)] disabled:bg-[color:var(--detail-surface,#F9FAFB)] disabled:text-[color:var(--detail-text-faint,#98A2B3)]';
  const remHead = 'flex items-center gap-1.5 text-[13px] font-semibold leading-5 text-[color:var(--detail-text,#364658)]';
  const remRow = 'flex items-center justify-between gap-3 text-[12.5px] text-[color:var(--detail-text-secondary,#64748B)]';
  /* the No fix link (a blue text link, not a button) and its name (Zeni, 1 Dec 2026) */
  const remLink = 'mt-2 inline-flex items-center gap-0.5 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline';
  const BEST = 'View best practices';
  const noFixAtAll = rNone.eps > 0 && !rDeploy.patches && !rManual.patches && !rWork.eps;
  const epCount = (n: number) => <Tooltip delayDuration={0}><TooltipTrigger asChild><span tabIndex={0} className="flex cursor-default items-center gap-1 tabular-nums text-[color:var(--detail-text,#364658)]"><Monitor size={13} className="text-[color:var(--detail-text-muted,#7B8FA5)]" />{n}</span></TooltipTrigger><TooltipContent side="left">{nEp(n)}</TooltipContent></Tooltip>;
  /* H2 / H3: what each kind of fix is, as one clickable item — the tag, the count, one line, where it opens. */
  const goPatches = (sub: 'deploy' | 'manual') => { setPSub(sub); setTab('patches'); };
  const fixItems = [
    ...(rDeploy.patches ? [{ key: 'Deploy Patch', n: rDeploy.patches, unit: `patch${rDeploy.patches === 1 ? '' : 'es'}`, line: `Ready to deploy on ${nEp(rDeploy.eps)}`, go: () => goPatches('deploy') }] : []),
    ...(rManual.patches ? [{ key: 'Manual Patch', n: rManual.patches, unit: `patch${rManual.patches === 1 ? '' : 'es'}`, line: `Applied by hand on ${nEp(rManual.eps)}`, go: () => goPatches('manual') }] : []),
    ...(rWork.eps ? [{ key: 'Manual Workaround', n: rWork.sw, unit: 'software', line: `No patch yet. Mitigation steps for ${nEp(rWork.eps)}`, go: () => goSoftware('Manual Workaround'), wide: true }] : []),
    ...(rNone.eps ? [{ key: 'No fix yet', n: rNone.eps, unit: `endpoint${rNone.eps === 1 ? '' : 's'}`, line: 'No patch and no mitigation. Open the common steps', go: () => setSteps(true), wide: true }] : []),
  ] as { key: string; n: number; unit: string; line: string; go: () => void; wide?: boolean }[];
  const zeroDay = isZeroDay(c) || c.priority === 'P0';
  const sevOf = (n: number) => fixSeverity(n);
  const SEV_C: Record<string, string> = { Critical: 'var(--lvl-4,var(--red-60,#EF4444))', Important: 'var(--lvl-3,var(--yellow-60,#F59E0B))', Moderate: 'var(--lvl-2,var(--yellow-60,#EAB308))', Low: 'var(--lvl-1,var(--green-50,#22C55E))', Unspecified: 'var(--detail-text-faint,#94A3B8)' };
  const patchSev = ['Critical', 'Important', 'Moderate', 'Low', 'Unspecified'].map((s) => ({ label: s, value: patches.filter((p) => sevOf(p.fix.maxCvss) === s).length, color: SEV_C[s] })).filter((s) => s.value);
  const epList = [...new Map(c.hits.map((h) => [h.endpointId, h])).values()];
  const descText = c.desc || `${c.title ? `${c.title}. ` : ''}No description available.`;
  const linkBtn = 'text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline';
  const stepNo = 'w-3.5 flex-shrink-0 text-[13px] font-semibold leading-5 tabular-nums text-[color:var(--detail-text-muted,#7B8FA5)]';
  const secH = 'text-[14px] font-semibold text-[color:var(--detail-text,#364658)]';
  const countTag = 'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 text-[11px] font-semibold leading-none tabular-nums text-[color:var(--detail-accent,#3D8BD0)]';
  /* One Overview section. Detailed: a heading over its content. Focused: a one-line row that
     says what is inside and opens on a click. */
  const section = (key: 'scores' | 'refs', title: string, hint: string, summary: React.ReactNode, body: React.ReactNode) => {
    if (ovUi === 'detailed') return <div><h3 className={`${secH} mb-3 flex items-center gap-1.5`}>{title}<Tooltip delayDuration={0}><TooltipTrigger asChild><button type="button" aria-label={`About ${title}`} className="inline-flex text-[color:var(--detail-text-faint,#94A3B8)] hover:text-[color:var(--detail-accent,#3D8BD0)]"><Info size={14} /></button></TooltipTrigger><TooltipContent side="top" className="max-w-[300px] text-wrap">{hint}</TooltipContent></Tooltip></h3>{body}</div>;
    const openNow = fold[key];
    return (
      <div className="rounded-lg border border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
        <button type="button" aria-expanded={openNow} onClick={() => setFold((f) => ({ ...f, [key]: !f[key] }))} className="flex w-full items-center gap-3 px-4 py-3 text-left">
          <span className={secH}>{title}</span>
          <span className="min-w-0 flex-1 truncate text-[12.5px] text-[color:var(--detail-text-secondary,#64748B)]">{summary}</span>
          <span className="flex-shrink-0 text-[12px] font-medium text-[color:var(--detail-accent,#3D8BD0)]">{openNow ? 'Hide' : 'Show'}</span>
          <ChevronDown size={16} className={`flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)] transition-transform ${openNow ? 'rotate-180' : ''}`} />
        </button>
        {openNow && <div className="border-t border-[color:var(--detail-border,#e5e7eb)] p-4">{body}</div>}
      </div>
    );
  };

  return (
    <VmDetailShell
      stack={stack} idLabel={c.id} title={cveTitle(c)} kpis={kpis} tabs={tabs} tab={tab} onTab={(t) => setTab(t as Tab)}
      actions={<HeaderCopyButton linkIcon variant="link" value={`/vm-cves?open=${c.id}`} label="Copy CVE URL" />}
      panelTitle="CVE Properties"
      tabsRight={false && tab === 'overview' ? <span className="pill-track w-fit !h-7 !p-0.5" title="Overview: two versions">{([['o1', 'O1', 'With section headings'], ['o2', 'O2', 'Cards only, aligned']] as const).map(([v, l, t]) => <button key={v} type="button" title={t} aria-pressed={ovVer === v} onClick={() => setOvVer(v)} className="!h-6 !px-2 !text-[11px]">{l}</button>)}</span> : undefined}
      /* the How to fix it card's three looks, switched from beside the panel title (Zeni, 27 Nov 2026) */
      panel={<>
        {c.hits.length > 0 && (
          <PropCard title={noFixAtAll ? 'No fix available' : 'How to fix it'} accent titleIcon={noFixAtAll ? <Ban size={16} className="text-[color:var(--detail-text,#364658)]" /> : <Wrench size={16} className="text-[color:var(--detail-text,#364658)]" />}>
            {(fixUi === 'h2' || fixUi === 'h4') && (
              <div className="space-y-2">
                {fixItems.map((it) => (
                  <button key={it.key} type="button" onClick={it.go} className={`group block w-full rounded-lg px-3 py-2.5 text-left transition-colors ${fixUi === 'h4' ? 'bg-[color:var(--detail-surface,#F9FAFC)] hover:bg-[color:var(--detail-segment-active-bg,#F1F5F9)]' : 'border border-[color:var(--default-button-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] hover:border-[color:var(--detail-accent,#3D8BD0)] hover:bg-[color:var(--dropdown-hover-background,#F8FBFE)]'}`}>
                    <span className="flex items-center gap-2">
                      {availTag(it.key)}
                      <span className="ml-auto flex items-baseline gap-1"><b className="text-[16px] font-semibold leading-5 tabular-nums text-[color:var(--page-text-color,#1E293B)]">{it.n}</b><span className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{it.unit}</span></span>
                      <ChevronRight size={15} className="flex-shrink-0 text-[color:var(--detail-text-faint,#94A3B8)] group-hover:text-[color:var(--detail-accent,#3D8BD0)]" />
                    </span>
                    <span className="mt-1.5 block text-[12.5px] leading-[1.45] text-[color:var(--detail-text-secondary,#64748B)]">{it.line}</span>
                  </button>
                ))}
              </div>
            )}
            {fixUi === 'h3' && (
              <div className="grid grid-cols-2 gap-2">
                {fixItems.map((it, i) => { const alone = !it.wide && fixItems.filter((x) => !x.wide).length === 1; return (
                  <button key={it.key} type="button" onClick={it.go} title={it.line} className={`group flex flex-col rounded-lg px-3 py-2.5 text-left transition-shadow hover:shadow-[0_0_0_1.5px_var(--detail-accent,#3D8BD0)] ${it.wide || alone ? 'col-span-2' : ''}`} style={{ backgroundColor: AV_TONE[it.key][0] }}>
                    <span className="flex items-baseline gap-1.5"><b className="text-[22px] font-semibold leading-7 tabular-nums" style={{ color: AV_TONE[it.key][1] }}>{it.n}</b><span className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{it.unit}</span><ChevronRight size={14} className="ml-auto self-center text-[color:var(--detail-text-faint,#94A3B8)] group-hover:text-[color:var(--detail-accent,#3D8BD0)]" /></span>
                    <span className="mt-0.5 text-[12.5px] font-semibold" style={{ color: AV_TONE[it.key][1] }}>{it.key}</span>
                    <span className="mt-0.5 text-[11.5px] leading-[1.4] text-[color:var(--detail-text-secondary,#64748B)]">{it.line}</span>
                  </button>
                ); })}
              </div>
            )}
            {/* H1 (Zeni, 1 Dec 2026): every line under a section starts at its TITLE's left edge (not the icon's), a row
                reads "5 [Deploy Patch]" with the endpoints as an icon + number on the right, and the buttons sit on the
                same edge. A CVE with no fix anywhere is titled "No fix available": a summary and one blue link. */}
            {fixUi === 'h1' && noFixAtAll && (
              <div>
                <p className="text-[12.5px] leading-[1.5] text-[color:var(--detail-text-secondary,#64748B)]">No vendor patch and no mitigation exist for this CVE yet.</p>
                <dl className="mt-3 space-y-2 text-[12.5px]">
                  {([['Endpoints exposed', <><Monitor size={13} className="text-[color:var(--detail-text-muted,#7B8FA5)]" />{rNone.eps}</>], ['Software affected', <><Package size={13} className="text-[color:var(--detail-text-muted,#7B8FA5)]" />{rNone.sw}</>], ...(exposedDays !== null ? [['Exposed for', `${exposedDays} day${exposedDays === 1 ? '' : 's'}`]] : []), ['Exploited in the wild', c.kev ? 'Yes' : 'No']] as [string, React.ReactNode][]).map(([k, val]) => (
                    <div key={k} className="flex items-center justify-between gap-3"><dt className="text-[color:var(--detail-text-secondary,#64748B)]">{k}</dt><dd className="flex items-center gap-1.5 font-semibold tabular-nums text-[color:var(--detail-text,#364658)]">{val}</dd></div>
                  ))}
                </dl>
                <button type="button" onClick={() => setSteps(true)} className={remLink}>{BEST}<ChevronRight size={14} /></button>
              </div>
            )}
            {fixUi === 'h1' && !noFixAtAll && <div className="divide-y divide-[color:var(--detail-border-soft,#E8EEF4)] [&>div]:py-3.5 [&>div:first-child]:pt-0 [&>div:last-child]:pb-0">
              {(rDeploy.patches > 0 || rManual.patches > 0) && (
                <div>
                  <div className={remHead}><ShieldCheck size={14} className="text-[color:var(--green-60,#16A34A)]" />Patch Availability</div>
                  <div className="mt-3.5 space-y-1 pl-5">
                    {rDeploy.patches > 0 && <div className={remRow}><span className="flex items-center gap-1.5"><b className="min-w-[14px] text-[16px] font-semibold leading-5 tabular-nums text-[color:var(--page-text-color,#1E293B)]">{rDeploy.patches}</b>{availTag('Deploy Patch')}</span>{epCount(rDeploy.eps)}</div>}
                    {rManual.patches > 0 && <div className={remRow}><span className="flex items-center gap-1.5"><b className="min-w-[14px] text-[16px] font-semibold leading-5 tabular-nums text-[color:var(--page-text-color,#1E293B)]">{rManual.patches}</b>{availTag('Manual Patch')}</span>{epCount(rManual.eps)}</div>}
                  </div>
                  <div className="pl-5"><Tooltip delayDuration={0}><TooltipTrigger asChild><span className="inline-block">
                    <button type="button" disabled={tab === 'patches'} onClick={() => setTab('patches')} className={remBtn}>View patches<ChevronRight size={14} /></button>
                  </span></TooltipTrigger>{tab === 'patches' && <TooltipContent side="bottom">You are on the Patches tab</TooltipContent>}</Tooltip></div>
                </div>
              )}
              {rWork.eps > 0 && (
                <div>
                  <div className={remHead}><ShieldAlert size={14} className="text-[color:var(--orange-50,#D97706)]" />Manual Workaround</div>
                  <div className="pl-5">
                    <p className="mt-1.5 text-[12.5px] leading-[1.5] text-[color:var(--detail-text-secondary,#64748B)]">No patch yet for <b className="font-semibold text-[color:var(--detail-text,#364658)]">{rWork.sw}</b> software on {nEp(rWork.eps)}: apply its mitigation.</p>
                    <Tooltip delayDuration={0}><TooltipTrigger asChild><span className="inline-block">
                      <button type="button" disabled={onSoftware('Manual Workaround')} onClick={() => goSoftware('Manual Workaround')} className={remBtn}>View software<ChevronRight size={14} /></button>
                    </span></TooltipTrigger>{onSoftware('Manual Workaround') && <TooltipContent side="bottom">You are on this software list</TooltipContent>}</Tooltip>
                  </div>
                </div>
              )}
              {/* ⚠️ Manual Workaround shows ONLY when some software has no patch (Zeni, 26 Nov 2026). */}
              {rNone.eps > 0 && (
                <div>
                  <div className={remHead}><Ban size={14} className="text-[color:var(--detail-tag-danger-text,#DC2626)]" />No fix yet</div>
                  <div className="pl-5">
                    <p className="mt-1.5 text-[12.5px] leading-[1.5] text-[color:var(--detail-text-secondary,#64748B)]">No patch and no mitigation on {nEp(rNone.eps)}.</p>
                    <button type="button" onClick={() => setSteps(true)} className={remLink}>{BEST}<ChevronRight size={14} /></button>
                  </div>
                </div>
              )}
            </div>}
          </PropCard>
        )}
        {/* no "first found" event: each endpoint has its own discover date (Zeni, 30 Nov 2026) */}
        <CveTimeline inPanel c={c} />
        <CweCard inPanel c={c} />
        <PropCard title="Key Information" defaultOpen={false} rows={[
          ['Status', cveStatus(c)],
          ['Published Date', fmtDay(c.published)],
          ['Listed by CISA as Exploited', c.kevAdded ? fmtDay(c.kevAdded) : ''],
          ['Exploit Published', xs.find((x) => x.date) ? fmtDay(xs.find((x) => x.date)!.date) : ''],
          ['Impact', c.impact ?? ''],
          ['Zero-day', isZeroDay(c) ? 'Yes: exploited, no fix available' : ''],
          ['Matched By', c.sources.join(', ')],
          ['Other IDs', (c.aliases ?? []).join(', ')],
        ]} />
        <PropCard title="Affected Software" icon={false} defaultOpen={false}>
          <div className="flex flex-wrap gap-1.5">
            {c.software.map((s) => <span key={s} className="rounded bg-[color:var(--detail-segment-active-bg,#F1F5F9)] px-2 py-0.5 text-[12px] text-[color:var(--detail-text,#364658)]">{s}</span>)}
            {c.softwareCount > c.software.length && <span className="px-1 py-0.5 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">+{c.softwareCount - c.software.length} more</span>}
          </div>
        </PropCard>
      </>}
      overlay={<>
        {epSoft && (() => {
          const i = epRows.findIndex((x) => x.ep.id === epSoft);
          const r = i >= 0 ? epRows[i] : (() => { const xs = c.hits.filter((h) => h.endpointId === epSoft); return { ep: vmEndpoint(epSoft)!, xs, top: topOf(xs), first: firstOf(xs) }; })();
          return (
            <VmSidePanel width={1000} title={<>Affected software<IdLink id={r.ep.id} onClick={() => { setEpSoft(null); open.endpoint(r.ep.id); }} title="Open endpoint details" /></>} sub={`${r.ep.name} · ${r.xs.length} software with ${c.id}`} onClose={() => setEpSoft(null)}>
              {i >= 0 && stepper(i, epRows.length, (d) => setEpSoft(epRows[i + d].ep.id))}
              <VmPickGrid key={r.ep.id} rows={r.xs} rowKey={(h) => h.id} what="software" minW={820} avail={hitAvail} canDeploy={(h) => hitAvail(h) === 'Deploy Patch'}
                onDeploy={(xs) => runBulk([xs], `${c.id} · ${r.ep.name}`)}
                onRow={(h) => { if (hitAvail(h) === 'Manual Patch') openVmFix({ kind: 'manual', fixId: vmFixByKey(h.fixKey)!.id, endpointId: h.endpointId }); else if (hitAvail(h) === 'Manual Workaround') setWorkload(true); }}
                fields={[{ label: 'Software', get: (h) => h.component }, { label: 'Type', get: typeOf }, { label: 'Installed Version', get: (h) => h.version || '' }, { label: 'Fixed In', get: (h) => h.fixedVersion || h.fixKb || '' }, { label: 'Patch Availability', get: hitAvail }]}
                cols={[
                  { label: 'Software', cell: (h) => <span className="block truncate font-medium" title={h.component}>{h.component}</span> },
                  { label: 'Type', w: 'w-[140px]', cell: (h) => <span className={`block truncate text-[color:var(--detail-text-secondary,#64748B)]`}>{typeOf(h)}</span> },
                  { label: 'Installed Version', w: 'w-[150px]', cell: (h) => <span className={`block truncate text-[color:var(--detail-text-secondary,#64748B)] ${mono}`}>{h.version || '—'}</span> },
                  { label: 'Fixed In', w: 'w-[140px]', cell: (h) => fixedIn(h) },
                  { label: 'Discover Date', w: 'w-[130px]', cell: (h) => <span className={`block truncate text-[color:var(--detail-text-secondary,#64748B)]`}>{fmtDay(h.firstSeen)}</span> },
                ]} />
            </VmSidePanel>
          );
        })()}
        {swOpen && (() => {
          const i = swRows.findIndex((x) => x.name === swOpen);
          if (i < 0) return null;
          const r = swRows[i];
          return (
            <VmSidePanel width={1040} title="Affected endpoints" sub={`${r.name} · ${r.eps} endpoint${r.eps === 1 ? '' : 's'} with ${c.id}`} onClose={() => setSwOpen(null)}>
              {stepper(i, swRows.length, (d) => setSwOpen(swRows[i + d].name))}
              <VmPickGrid key={r.name} rows={r.xs} rowKey={(h) => h.id} what="endpoints" minW={1000} avail={hitAvail} canDeploy={(h) => hitAvail(h) === 'Deploy Patch'}
                onDeploy={(xs) => runBulk([xs], `${c.id} · ${r.name}`)}
                fields={[{ label: 'ID', get: (h) => h.endpointId }, { label: 'Host Name', get: (h) => vmEndpoint(h.endpointId)?.name ?? '' }, { label: 'OS Name', get: (h) => vmEndpoint(h.endpointId)?.osName ?? '' }, { label: 'IP Address', get: (h) => vmEndpoint(h.endpointId)?.ip ?? '' }, { label: 'Installed', get: (h) => h.version || '' }, { label: 'Patch Availability', get: hitAvail }]}
                cols={[
                  { label: 'ID', w: 'w-[90px]', cell: (h) => <IdLink id={h.endpointId} onClick={() => { setSwOpen(null); open.endpoint(h.endpointId); }} title="Open endpoint details" /> },
                  { label: 'Host Name', cell: (h) => { const ep = vmEndpoint(h.endpointId)!; return <><span className="block truncate font-medium" title={ep.name}>{ep.name}</span><span className="block truncate text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]" title={ep.osName}>{ep.osName}</span></>; } },
                  { label: 'IP Address', w: 'w-[130px]', cell: (h) => <span className={`block truncate text-[color:var(--detail-text-secondary,#64748B)]`}>{vmEndpoint(h.endpointId)?.ip || '—'}</span> },
                  { label: 'Installed', w: 'w-[130px]', cell: (h) => <span className={`block truncate text-[color:var(--detail-text-secondary,#64748B)] ${mono}`}>{h.version || '—'}</span> },
                  { label: 'Fixed In', w: 'w-[130px]', cell: (h) => fixedIn(h) },
                  { label: 'Discover Date', w: 'w-[130px]', cell: (h) => <span className={`block truncate text-[color:var(--detail-text-secondary,#64748B)]`}>{fmtDay(h.firstSeen)}</span> },
                  { label: 'Patch Availability', w: 'w-[160px]', cell: (h) => availTag(hitAvail(h)) },
                ]} />
            </VmSidePanel>
          );
        })()}
        {epDrawer !== null && (
          <VmSidePanel width={1240} title="Endpoints" sub={epDrawer ? `${c.id} · opened on the endpoints of “${epDrawer}” — remove the Patch chip to see every endpoint` : `Every endpoint with ${c.id}`} onClose={() => setEpList(null)}>
            <VmPickGrid key={epDrawer} rows={c.hits} rowKey={(h) => h.id} what="endpoints" minW={1180} avail={hitAvail} canDeploy={(h) => hitAvail(h) === 'Deploy Patch'}
              initial={epDrawer ? [{ field: 'Patch', op: 'is', value: epDrawer }] : undefined}
              onDeploy={(xs) => runBulk([xs], c.id)}
              fields={[{ label: 'ID', get: (h) => h.endpointId }, { label: 'Host Name', get: (h) => vmEndpoint(h.endpointId)?.name ?? '' }, { label: 'OS Name', get: (h) => vmEndpoint(h.endpointId)?.osName ?? '' }, { label: 'IP Address', get: (h) => vmEndpoint(h.endpointId)?.ip ?? '' }, { label: 'Software', get: (h) => h.component }, { label: 'Patch', get: (h) => vmFixByKey(h.fixKey)?.title ?? '' }, { label: 'Patch Availability', get: hitAvail }]}
              cols={[
                { label: 'ID', w: 'w-[90px]', cell: (h) => <IdLink id={h.endpointId} onClick={() => { setEpList(null); open.endpoint(h.endpointId); }} title="Open endpoint details" /> },
                { label: 'Host Name', w: 'w-[210px]', cell: (h) => { const ep = vmEndpoint(h.endpointId)!; return <><span className="block truncate font-medium" title={ep.name}>{ep.name}</span><span className="block truncate text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]" title={ep.osName}>{ep.osName}</span></>; } },
                { label: 'IP Address', w: 'w-[130px]', cell: (h) => <span className={`block truncate text-[color:var(--detail-text-secondary,#64748B)]`}>{vmEndpoint(h.endpointId)?.ip || '—'}</span> },
                { label: 'OS Type', w: 'w-[100px]', cell: (h) => <span className="block truncate text-[color:var(--detail-text-secondary,#64748B)]">{({ windows: 'Windows', linux: 'Linux', darwin: 'macOS' } as Record<string, string>)[vmEndpoint(h.endpointId)?.os ?? ''] ?? '—'}</span> },
                { label: 'OS Version', w: 'w-[140px]', cell: (h) => <span className="block truncate text-[color:var(--detail-text-secondary,#64748B)]" title={vmEndpoint(h.endpointId)?.osVersion}>{vmEndpoint(h.endpointId)?.osVersion || '—'}</span> },
                { label: 'Software', cell: (h) => <span className="block truncate" title={h.component}>{h.component}</span> },
                { label: 'Installed', w: 'w-[130px]', cell: (h) => <span className={`block truncate text-[color:var(--detail-text-secondary,#64748B)] ${mono}`}>{h.version || '—'}</span> },
                { label: 'Fixed In', w: 'w-[130px]', cell: (h) => fixedIn(h) },
                { label: 'Discover Date', w: 'w-[130px]', cell: (h) => <span className={`block truncate text-[color:var(--detail-text-secondary,#64748B)]`}>{fmtDay(h.firstSeen)}</span> },
              ]} />
          </VmSidePanel>
        )}
        {workload && (
          <VmSidePanel width={620} title={<>Manual Workaround<IdLink id={c.id} /></>} sub={rWork.eps > 0 ? 'No patch exists yet. Apply this mitigation to lower the risk until one is published.' : 'Apply this mitigation to lower the risk until the patch is deployed.'} onClose={() => setWorkload(false)}>
            <div className="p-5">
              <h3 className="mb-2 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Mitigation <span className="ml-1 text-[12px] font-normal text-[color:var(--detail-text-muted,#7B8FA5)]">{mitigations.length} step{mitigations.length === 1 ? '' : 's'} from the vendor</span></h3>
              <StepList steps={mitigations} />
            </div>
          </VmSidePanel>
        )}
        {steps && (
          <VmSidePanel width={620} title={<>Best practices<IdLink id={c.id} /></>} sub={`Lower the risk on ${nEp(rNone.eps)} until a patch or mitigation is published`} onClose={() => setSteps(false)}>
            <div className="p-5"><StepList steps={handSteps} /></div>
          </VmSidePanel>
        )}
        <VmFixHost />
      </>}
    >
      {tab === 'overview' && (
        <div data-tf-cards925="" className="relative space-y-8 px-6 pb-6 pt-4">
          {/* ⚠️ Zero-day (P0) ONLY: ONE thin banner above the Description that says it is a zero-day (Zeni, 26 Nov 2026).
                 No heading, no "Act now", and the four tiles (Impacted Endpoints, Patch Available On, No Patch Yet On,
                 Exposed For) are gone. */}
          {zeroDay && (
            <div data-tf-tone="red" className="!mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-[color:var(--red-20,#FECDCA)] bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] px-4 py-2">
              <PrioPill p={c.priority} />
              <span className="text-[13px] font-semibold text-[color:var(--tone-ink,var(--detail-tag-danger-text,#B42318))]">Zero-day:</span>
              <span className="min-w-0 flex-1 text-[13px] text-[color:var(--detail-text-secondary,#64748B)] [:root[data-theme=dark-theme]_&]:text-[color:var(--tw-zinc-300,var(--detail-text,#d4d4d8))]">{VERDICT[c.priority][1]}</span>
            </div>
          )}

          {/* Description: one plain outlined box, as on the ticket details page (Zeni, 26 Nov 2026) */}
          <div className="rounded-lg border border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] p-4">
            <h3 className={`${secH} mb-2`}>Description</h3>
            <p className={`whitespace-pre-line text-[13px] leading-[1.6] ${c.desc ? 'text-[color:var(--detail-text,#364658)]' : 'text-[color:var(--detail-text-muted,#7B8FA5)]'} ${descOpen ? '' : 'line-clamp-2'}`}>{descText}</p>
            {descText.length > 220 && <button type="button" onClick={() => setDescOpen((o) => !o)} className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{descOpen ? 'View less' : 'View more'}<ChevronDown size={14} className={descOpen ? 'rotate-180' : ''} /></button>}
            {c.desc && descOpen && <div className="mt-2 text-[11px] text-[color:var(--detail-text-faint,#94A3B8)]">Source: {c.descSource || 'CVE.org'}</div>}
          </div>

          {ovVer === 'o2' && (
            <>
              <div className="grid grid-cols-1 items-stretch gap-4 @5xl:grid-cols-2"><EpssCard c={c} noInfo /><CvssCard c={c} noInfo /></div>
              <div className="grid grid-cols-1 items-stretch gap-4 @5xl:grid-cols-2 [&>*]:h-full"><RiskIndicators c={c} panel /><AdvisoryCards c={c} /></div>
            </>
          )}
          {/* 4 · the two scores the priority is built from */}
          {ovVer === 'o1' && section('scores', 'Risk scores', 'EPSS is the chance it gets exploited; CVSS is how bad it is if it does',
            <>EPSS <b className="font-semibold" style={{ color: c.epss >= 0.1 ? 'var(--detail-tag-danger-text,#B42318)' : 'var(--detail-text,#364658)' }}>{fmtPct(c.epss)}</b> · CVSS <b className="font-semibold" style={{ color: sev === 'Critical' || sev === 'High' ? 'var(--detail-tag-danger-text,#B42318)' : 'var(--detail-text,#364658)' }}>{c.cvss ? c.cvss.toFixed(1) : '—'}{sev ? ` ${sev}` : ''}</b></>,
            <div className="grid grid-cols-1 items-stretch gap-4 @5xl:grid-cols-2"><EpssCard c={c} /><CvssCard c={c} /></div>)}

          {/* 5 · supporting references */}
          {ovVer === 'o1' && section('refs', 'Risk indicators and advisories', 'Signs that this CVE is being exploited, and the advisories published for it',
            <>{c.cwes?.length ? `${c.cwes.length} CWE${c.cwes.length === 1 ? '' : 's'}` : 'No CWE'} · advisories from {[c.kev && 'CISA', c.sources.includes('Microsoft') && 'Microsoft', 'NVD', 'CVE.org'].filter(Boolean).join(', ')}</>,
            <div className="grid grid-cols-1 items-stretch gap-4 @5xl:grid-cols-2"><RiskIndicators c={c} panel /><AdvisoryCards c={c} /></div>)}
        </div>
      )}

      {tab === 'patches' && !patches.length && (
        <div className="flex flex-col items-center px-6 py-16 text-center">
          {/* a patch box with nothing in it */}
          <svg width="168" height="112" viewBox="0 0 168 112" fill="none" aria-hidden="true">
            <ellipse cx="84" cy="100" rx="64" ry="6" fill="var(--detail-border-soft,#F1F5F9)" />
            <rect x="44" y="26" width="80" height="60" rx="7" fill="#fff" stroke="var(--border-color-hover,#CBD5E1)" strokeWidth="1.5" strokeDasharray="5 4" />
            <path d="M44 42h80" stroke="var(--detail-border-soft,#E2E8F0)" strokeWidth="1.5" />
            <circle cx="54" cy="34" r="2" fill="var(--border-color-hover,#CBD5E1)" /><rect x="60" y="32.5" width="26" height="3" rx="1.5" fill="var(--detail-border-soft,#E2E8F0)" />
            <rect x="56" y="54" width="38" height="4" rx="2" fill="var(--detail-border-soft,#EEF2F6)" /><rect x="56" y="64" width="26" height="4" rx="2" fill="var(--detail-border-soft,#F1F5F9)" />
            <circle cx="122" cy="80" r="15" fill="#fff" stroke="var(--detail-text-faint,#94A3B8)" strokeWidth="1.5" />
            <path d="M112 90l20-20" stroke="var(--detail-text-faint,#94A3B8)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <div className="mt-4 text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">No patches available</div>
          <p className="mt-1 max-w-[440px] text-[13px] leading-[1.5] text-[color:var(--detail-text-muted,#7B8FA5)]">No patch has been published for this CVE yet.</p>
        </div>
      )}
      {/* ── Patches: two kinds, in two sub-tabs (Zeni, 27 Nov 2026) ──
            Deployable patches  are in our Patches list: they have an ID, can be ticked and deployed together.
            Manual patches      are applied by hand: NO ID — the row starts from its name — and no checkbox. */}
      {tab === 'patches' && patches.length > 0 && (() => {
        const can = patches.filter((p) => fixActionOf(p.fix) === 'fix');
        const manualRows = patches.filter((p) => fixActionOf(p.fix) !== 'fix');
        const sel = can.filter((p) => picked.includes(p.fix.id));
        const allOn = can.length > 0 && sel.length === can.length;
        const toggle = (id: string) => setPicked((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));
        const box = 'size-4 cursor-pointer rounded border-[color:var(--detail-border,#CBD5E1)] accent-[color:var(--detail-accent,#3D8BD0)] disabled:cursor-not-allowed disabled:opacity-40';
        const fixedIn = (p: (typeof patches)[number]) => [...p.fixed].join(', ') || (p.fix.kind === 'kb' ? p.fix.key : '');
        const list = pSub === 'deploy' ? can : manualRows;
        return (
          <div className="px-6 pb-6 pt-4">
            <div className="mb-3 flex min-h-8 flex-wrap items-center gap-3">
              <ViewPills value={pSub} onChange={setPSub} options={[{ value: 'deploy', label: 'Deployable Patches', n: can.length }, { value: 'manual', label: 'Manual Patches', n: manualRows.length }]} />
              <div className="ml-auto flex items-center gap-2">
                {list.length > 0 && (
                  <GridExport name={`${c.id}-${pSub === 'deploy' ? 'deployable' : 'manual'}-patches`} title={`${pSub === 'deploy' ? 'Deployable' : 'Manual'} patches for ${c.id}`} meta={[['CVE', c.id], ['Title', cveTitle(c)]]}
                    columns={pSub === 'deploy' ? ['ID', 'Name', 'Category', 'Fixed In', 'Endpoints'] : ['Name', 'Fixed Version', 'Endpoints']}
                    rows={() => list.map((p) => (pSub === 'deploy' ? [p.fix.id, p.fix.title, FIX_CATEGORY[p.fix.kind], fixedIn(p), p.eps.size] : [p.fix.title, fixedIn(p), p.eps.size]))} />
                )}
              </div>
            </div>
            {pSub === 'deploy' && (can.length === 0
              ? <PatchEmpty title="No deployable patches" text={`None of this CVE's patches is in our Patches list yet, so there is nothing to deploy from here. ${manualRows.length ? 'See Manual Patches for the ones applied by hand.' : ''}`} />
              : (
                <>
                <DeployBulkBar count={sel.length} onClear={() => setPicked([])} onDeploy={() => { deployPatches(sel.map((p) => p.fix), undefined, c.id); setPicked([]); }} />
                <div className="overflow-x-auto"><table className="w-full min-w-[1040px] table-fixed">
                  <colgroup><col className="w-[44px]" /><col className="w-[110px]" /><col /><col className="w-[170px]" /><col className="w-[150px]" /><col className="w-[110px]" /><col className="w-[160px]" /></colgroup>
                  <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">
                    <th className="px-4 py-2.5"><input type="checkbox" aria-label="Select every deployable patch" className={box} checked={allOn} ref={(el) => { if (el) el.indeterminate = sel.length > 0 && !allOn; }} onChange={() => setPicked(allOn ? [] : can.map((p) => p.fix.id))} /></th>
                    {['ID', 'Name', 'Category', 'Fixed In', 'Endpoints', 'Actions'].map((h) => <th key={h} className={th}>{h}</th>)}
                  </tr></thead>
                  <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                    {can.map((p) => { const on = picked.includes(p.fix.id); return (
                      <tr key={p.fix.id} onClick={() => open.fix(p.fix.id)} className={`group cursor-pointer transition-colors ${on ? 'bg-[color:var(--detail-surface,#F5FAFF)]' : 'hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]'}`}>
                        <td className="px-4 py-3" onClick={(ev) => ev.stopPropagation()}><input type="checkbox" aria-label={`Select ${p.fix.id}`} className={box} checked={on} onChange={() => toggle(p.fix.id)} /></td>
                        <td className="px-4 py-3"><IdLink id={p.fix.id} onClick={() => open.fix(p.fix.id)} title="Open this patch" /></td>
                        <td className={`${td} truncate`} title={p.fix.title}>{p.fix.title}</td>
                        <td className={tdMuted}>{FIX_CATEGORY[p.fix.kind]}</td>
                        <td className={`${tdMuted} truncate ${mono}`} title={fixedIn(p)}>{fixedIn(p) || '—'}</td>
                        <td className="px-4 py-2"><NumLink n={p.eps.size} title="Show these endpoints" onClick={() => setEpList(p.fix.title)} /></td>
                        {/* the row's own Deploy Patch (Zeni, 1 Dec 2026), on this CVE's endpoints; ticked rows go through the bulk bar */}
                        <td className="px-4 py-2"><FixAction fix={p.fix} endpointId={[...p.eps]} picked={on} /></td>
                      </tr>
                    ); })}
                  </tbody>
                </table></div>
                </>
              ))}
            {pSub === 'manual' && (manualRows.length === 0
              ? <PatchEmpty title="No manual patches" text="Every patch for this CVE can be deployed from here. Nothing has to be applied by hand." />
              : (
                <div className="overflow-x-auto"><table className="w-full min-w-[760px] table-fixed">
                  <colgroup><col /><col className="w-[200px]" /><col className="w-[120px]" /><col className="w-[170px]" /></colgroup>
                  <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['Name', 'Fixed Version', 'Endpoints', 'Actions'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                    {manualRows.map((p) => (
                      <tr key={p.fix.id} onClick={() => openVmFix({ kind: 'manual', fixId: p.fix.id })} title="Open the remediation steps" className="group cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
                        <td className={`${td} truncate font-medium`} title={p.fix.title}>{p.fix.title}</td>
                        <td className={`${tdMuted} truncate ${mono}`} title={fixedIn(p)}>{fixedIn(p) || '—'}</td>
                        <td className="px-4 py-2"><NumLink n={p.eps.size} title="Show these endpoints" onClick={() => setEpList(p.fix.title)} /></td>
                        {/* the Manual Patch CTA is back (Zeni, 1 Dec 2026): it opens the remediation steps */}
                        <td className="px-4 py-2"><FixAction fix={p.fix} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table></div>
              ))}
          </div>
        );
      })()}

      {tab === 'endpoints' && (
        <div className="px-6 pb-6 pt-4">
          {/* ONE toolbar row, like the main listing (Zeni, 26 Nov 2026): a small search, then Priority,
              Patch Availability and OS Name as icon quick filters; Group by and Card | List on the right. */}
          <div className="mb-3"><ViewPills value={by} onChange={(v) => { setBy(v); setBulk([]); }} options={[{ value: 'endpoint', label: 'Endpoints', n: c.endpoints }, { value: 'software', label: 'Software', n: programs }]} /></div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <TabSearch compact value={q} onChange={setQ} placeholder="Search host, IP or software" />
            <IconQuickFilter align="left" icon={Flag} label="Priority" value={flt.priority ?? []} onChange={(v) => setFlt({ ...flt, priority: v })}
              options={PRIOS.filter((p) => c.hits.some((h) => h.priority === p)).map((p) => ({ value: p as string, n: chipBase('priority').filter((h) => h.priority === p).length, dot: PRIO_COLOR[p] }))} />
            <IconQuickFilter align="left" icon={ShieldCheck} label="Patch Availability" value={flt.fix ?? []} onChange={(v) => setFlt({ ...flt, fix: v })}
              options={Object.keys(AVAIL).filter((v) => c.hits.some((h) => hitAvail(h) === v)).map((v) => ({ value: v, n: chipBase('fix').filter((h) => hitAvail(h) === v).length, dot: AVAIL[v] }))} />
            <IconQuickFilter align="left" icon={Monitor} label="OS Name" value={flt.os ?? []} onChange={(v) => setFlt({ ...flt, os: v })}
              options={[...new Set(c.hits.map((h) => vmEndpoint(h.endpointId)!.osName))].sort().map((v) => ({ value: v, n: c.hits.filter((h) => vmEndpoint(h.endpointId)!.osName === v).length }))} />
            {/* Software view: Type is a quick filter too, the same icon + list as the others (Zeni, 26 Nov 2026). */}
            {by === 'software' && swTypes.length > 0 && (
              <IconQuickFilter align="left" icon={Layers} label="Type" value={typeF} onChange={setTypeF}
                options={swTypes.map((t) => ({ value: t, n: new Set(hits.filter((h) => typeOf(h) === t).map((h) => h.component)).size }))} />
            )}
            <div className="ml-auto flex items-center gap-2">
              {false && (by === 'software' || epView === 'list') && (
                <div className="pill-track w-fit" title="List options: how a row opens its second level">
                  {([['l1', 'Button in an Actions column'], ['l2', 'The count is the link'], ['l3', 'The whole row opens it']] as const).map(([v, tip]) => <button key={v} type="button" title={tip} aria-pressed={asUi === v} onClick={() => {}}>{v.toUpperCase()}</button>)}
                </div>
              )}
              {by === 'endpoint' && <ViewToggle value={epView} onChange={setEpView} />}
              {by === 'endpoint'
                ? <GridExport name={`${c.id}-affected-endpoints`} title={`Endpoints affected by ${c.id}`} meta={[['CVE', c.id], ['Title', cveTitle(c)]]} columns={['ID', 'Host Name', 'IP Address', 'OS Name', 'OS Version', 'Affected Software', 'Discover Date']}
                    rows={() => epRows.map((r) => [r.ep.id, r.ep.name, r.ep.ip, r.ep.osName, r.ep.osVersion, new Set(r.xs.map((x) => x.component)).size, fmtDay(r.first)])} />
                : <GridExport name={`${c.id}-affected-software`} title={`Software affected by ${c.id}`} meta={[['CVE', c.id], ['Title', cveTitle(c)]]} columns={['Software', 'Type', 'Versions Count', 'Endpoints']}
                    rows={() => swRows.map((r) => [r.name, r.type, r.versions, r.eps])} />}
            </div>
          </div>
          <DeployBulkBar count={bulk.length} onClear={() => setBulk([])}
            onDeploy={() => { runBulk(by === 'software' ? swRows.filter((r) => bulk.includes('sw:' + r.name)).map((r) => r.xs) : epRows.filter((r) => bulk.includes('ep:' + r.ep.id)).map((r) => r.xs), `${c.id} · ${bulk.length} ${by === 'software' ? 'software' : 'endpoint'}${bulk.length === 1 ? '' : 's'}`); setBulk([]); }} />
          {/* ── Software › its endpoints (they open in the side drawer). No Patch Availability column (Zeni, 30 Nov 2026):
                 a software that needs a Manual Workaround wears it as a tag beside its name, and the Patch Availability
                 quick filter (and How to fix it › Manual Workaround) narrows the list to them. ── */}
          {by === 'software' && (
            <Paginated rows={swRows} perPage={25}>
              {(page) => (
                <div className="overflow-x-auto"><table className="w-full min-w-[900px] table-fixed">
                  <colgroup><col className="w-[44px]" /><col /><col className="w-[160px]" /><col className="w-[140px]" /><col className="w-[110px]" />{lastCol}</colgroup>
                  <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{checkHead(swRows.filter((r) => deployableOf(r.xs).length).map((r) => 'sw:' + r.name))}{['Software', 'Type', 'Versions Count', 'Endpoints', ...lastHead].map((h, i) => <th key={i} className={th}>{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                    {page.map((r) => { const go = () => setSwOpen(r.name); return (
                      <tr key={r.name} onClick={asUi === 'l3' ? go : undefined} className={`group transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)] ${asUi === 'l3' ? 'cursor-pointer' : ''}`}>
                        {checkCell('sw:' + r.name, deployableOf(r.xs).length > 0, 'software')}
                        <td className={td}><span className="flex min-w-0 items-center gap-2"><span className="truncate font-medium" title={r.name}>{r.name}</span>
                          {r.xs.some((x) => hitAvail(x) === 'Manual Workaround') && <button type="button" title="View the mitigation steps" onClick={(ev) => { ev.stopPropagation(); setWorkload(true); }} className="inline-flex flex-shrink-0 items-center gap-0.5 whitespace-nowrap rounded-sm py-0.5 pl-1.5 pr-1 text-[11.5px] font-medium transition-shadow hover:shadow-[0_0_0_1px_var(--orange-50,#F79009)]" style={{ backgroundColor: AV_TONE['Manual Workaround'][0], color: AV_TONE['Manual Workaround'][1] }}>Manual Workaround<ChevronRight size={12} /></button>}</span></td>
                        <td className={`${tdMuted} truncate`}>{r.type}</td>
                        <td className={`${td} tabular-nums`}>{r.versions || '—'}</td>
                        <td className={td}>{countCell(r.eps, go, 'Show the endpoints with this software')}</td>
                        {lastCell('View endpoints', go)}
                      </tr>
                    ); })}
                  </tbody>
                </table></div>
              )}
            </Paginated>
          )}

          {/* ── Endpoints › their software: cards (the software opens in a side panel) ── */}
          {by === 'endpoint' && epView === 'card' && (
            <div className="@container">
              <Paginated rows={epRows} perPage={12}>
                {(page) => (
                  <div className={endpointCardGrid}>
                    {page.map(({ ep, xs, top, first }) => (
                      <EndpointCard key={ep.id} id={ep.id} name={ep.name} osName={ep.osName} onOpen={() => open.endpoint(ep.id)} wide={['Patch Availability']}
                        top={<button type="button" onClick={() => setEpSoft(ep.id)} title="Show the software this CVE was found in" className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-2.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)] hover:text-[color:var(--detail-accent,#3D8BD0)]">View software<ChevronRight size={13} /></button>}
                        fields={[
                          ['IP Address', ep.ip || '—'], ['OS Name', <span key="o" title={ep.osName}>{ep.osName}</span>], ['OS Version', ep.osVersion || '—'],
                          ['Affected Software', <b key="n" className="font-semibold tabular-nums">{xs.length}</b>], ['Discover Date', fmtDay(first)],
                          ['Patch Availability', <span key="a" className="flex flex-wrap gap-1">{Object.keys(AVAIL).filter((v) => xs.some((x) => hitAvail(x) === v)).map((v) => <span key={v}>{availTag(v)}</span>)}</span>],
                        ]} />
                    ))}
                  </div>
                )}
              </Paginated>
            </div>
          )}

          {/* ── Endpoints › their software: list (the software opens in the side drawer) ── */}
          {by === 'endpoint' && epView === 'list' && (
            <Paginated rows={epRows} perPage={25}>
              {(page) => (
                <div className="overflow-x-auto"><table className="w-full min-w-[980px] table-fixed">
                  <colgroup><col className="w-[44px]" /><col className="w-[90px]" /><col /><col className="w-[130px]" /><col className="w-[220px]" /><col className="w-[140px]" /><col className="w-[150px]" /><col className="w-[130px]" />{lastCol}</colgroup>
                  <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{checkHead(epRows.filter((r) => deployableOf(r.xs).length).map((r) => 'ep:' + r.ep.id))}{['ID', 'Host Name', 'IP Address', 'OS Name', 'OS Version', 'Affected Software', 'Discover Date', ...lastHead].map((h, i) => <th key={i} className={th}>{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                    {page.map(({ ep, xs, top, first }) => { const go = () => setEpSoft(ep.id); return (
                      <tr key={ep.id} onClick={asUi === 'l3' ? go : undefined} className={`group transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)] ${asUi === 'l3' ? 'cursor-pointer' : ''}`}>
                        {checkCell('ep:' + ep.id, deployableOf(xs).length > 0, 'endpoint')}
                        <td className="px-4 py-3" onClick={(ev) => ev.stopPropagation()}><IdLink id={ep.id} onClick={() => open.endpoint(ep.id)} title="Open endpoint details" /></td>
                        <td className={`${td} truncate font-medium`} title={ep.name}>{ep.name}</td>
                        <td className={`${tdMuted} tabular-nums`}>{ep.ip || '—'}</td>
                        <td className={`${tdMuted} truncate`} title={ep.osName}>{ep.osName}</td>
                        <td className={`${tdMuted} truncate`} title={ep.osVersion}>{ep.osVersion || '—'}</td>
                        <td className={td}>{countCell(xs.length, go, 'Show the software this CVE was found in')}</td>
                        <td className={`${tdMuted} whitespace-nowrap`}>{fmtDay(first)}</td>
                        {lastCell('View software', go)}
                      </tr>
                    ); })}
                  </tbody>
                </table></div>
              )}
            </Paginated>
          )}
          {(by === 'endpoint' ? epRows.length : swRows.length) === 0 && <NoMatch what={by === 'endpoint' ? 'endpoints' : 'software'} onClear={() => { setQ(''); setFlt({}); setTypeF([]); }} />}
        </div>
      )}

      {/* Remediation = the patch deployments for this CVE, in the product's card | list tab. The manual
          steps are NOT here any more (Zeni, 26 Nov 2026): they are under How to fix it › View steps. */}
      {tab === 'remediation' && (
        <div className="px-6 pb-6 pt-4">
          <RemediationList
            keep={(d) => d.patches.some((p) => fixIds.has(p))}
            emptyTitle={patches.length > 0 ? 'No patch deployments for this CVE yet' : 'No patch to deploy yet'}
            emptyText={patches.length > 0 ? 'Press Deploy Patch on one of its patches, or on an endpoint in Affected Targets, to create a deployment. It will be listed here.' : 'No vendor patch resolves this CVE yet. See How to fix it in the panel on the right.'}
            emptyAction={patches.length > 0 ? <button type="button" onClick={() => setTab('patches')} className="inline-flex h-8 items-center rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] hover:[--on-fill:var(--primary-button-text,#fff)]">View {patches.length} patch{patches.length === 1 ? '' : 'es'}</button> : undefined}
          />
        </div>
      )}

      {tab === 'audit' && <AuditTrailsTabContent entries={audit} />}
    </VmDetailShell>
  );
}
