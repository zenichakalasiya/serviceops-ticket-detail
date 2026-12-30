/* Vulnerability (New) — its three listings, each the product's shared register (AssetRegisterPage):
 * saved views, KPI cards that filter the list, quick filters, the filter builder, column selection.
 *   #/vm-endpoints        Endpoints            → opens the Endpoint detail page
 *   #/vm-cves             Detected CVEs        → opens the CVE detail page
 *   #/vm-vulnerabilities  Vulnerabilities      → opens the Vulnerability (fix action) detail page
 * Columns and KPI cards follow the reference build one for one. */
import { useEffect, useMemo, useState } from 'react';
import { AssetRegisterPage } from '../AssetRegisterPage';
import { IdLink, openOnTab, PrioDot, SevDot, Cvss, ViewPills, VmPickGrid, VmSidePanel } from './VmShared';
import { deployPatches, VmFixHost } from './VmRemediation';
import { Bug, Search, ShieldOff, Wrench, X } from 'lucide-react';
import { VmExceptionPanel } from './VmExceptionPanel';
import { exceptedPairs, useVmExceptions } from './vmExceptions';
import { LIST_FIELDS } from '../TicketFilterBar';
import type { QuickFilterDef, Attr } from '../TicketFilterBar';
import { vmCve, vmFix } from './vmData';
import { closeVmFix, openVmFix } from './vmDeployStore';
import type { StatCard } from '../AssetStatsRow';
import type { Ticket } from '../TicketListPage';
import { useVmOpen } from './VmCveParts';
import { Sidebar } from '../Sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { Header } from '../Header';
import { VmCveDashboard } from './VmCveDashboard';
import type { Rule } from './VmCveDashboard';
import { useVmCveUi, useVmEpUi, useVmFunnelUi, useVmKpiUi, VM_CVE_UIS, VM_EP_UIS } from './vmCveUi';
import { VmEndpointDashboard } from './VmEndpointDashboard';
import type { VmKpiSet, VmKpiUi } from './vmCveUi';
import { useVmKpiSet } from './vmCveUi';
import {
  cveFixPath, cveTitle, EPSS_BANDS, epssBand, fixArrival, fixWeek, fmtDay, LATEST_TAG_DAYS, FIX_CATEGORY, PRIO_COLOR, PRIO_TONE, PRIOS, PUB_AGE_BANDS, pubAge, fixKb, fixReleased, fixSeverity, fmtPct, isExploitedWild, isZeroDay, sevLabel, toDate, VM_CVES, VM_DATA_UPDATED, VM_ENDPOINTS, VM_NOW, cveStatus, cveApproval, cveFixWord, VM_PATCHES, VM_FIXES,
} from './vmData';
import {
  takeVmDrill, VM_PRIO_OPTIONS, VM_CVE_FILTER_ATTRS, VM_CVE_QUICK_FILTERS, VM_ENDPOINT_FILTER_ATTRS, VM_ENDPOINT_QUICK_FILTERS, VM_FIX_FILTER_ATTRS, VM_FIX_QUICK_FILTERS,
} from './vmFilterAttrs';

const yn = (b: unknown) => (b ? 'Yes' : 'No');
const row = (id: string, subject: string, when: Date | null, extra: Record<string, unknown>): Ticket => ({
  id, subject, requester: '', assignedTo: { name: '', initials: '' },
  dueBy: when ?? VM_NOW, createdBy: when ?? VM_NOW, status: 'Open', priority: 'Medium', ...extra,
} as unknown as Ticket);
const is = (field: string, ...values: string[]) => [{ field, condition: 'is' as const, values }];
const count = (rows: Ticket[], key: string, v = 'Yes') => rows.filter((t) => (t as any)[key] === v).length;
/* Card numbers read like the reference's: 18,732, not 18732. */
const fmt = (cards: StatCard[]): StatCard[] => cards.map((c) => (typeof c.value === 'number' ? { ...c, value: c.value.toLocaleString() } : c));
const sum = (rows: Ticket[], key: string) => rows.reduce((n, t) => n + Number((t as any)[key] ?? 0), 0);
const OS_LABEL: Record<string, string> = { windows: 'Windows', linux: 'Linux', darwin: 'macOS' };
const cvssBand = (n: number) => (n >= 9 ? 'Critical (9.0+)' : n >= 7 ? 'High (7.0–8.9)' : n >= 4 ? 'Medium (4.0–6.9)' : n > 0 ? 'Low (0.1–3.9)' : 'Not scored');

/* ── Endpoints ─────────────────────────────────────────────────────────────── */
/* Default order (Zeni, 27 Nov 2026): Exploited CVEs high to low, then High-Risk CVEs high to low. */
const endpointRows = (): Ticket[] => [...VM_ENDPOINTS].sort((a, b) => b.kev - a.kev || b.urgent - a.urgent || b.total - a.total).map((e) => {
  const scanned = toDate(e.scannedAt);
  return row(e.id, e.name, scanned, {
    x_ip: e.ip || '—', x_os: OS_LABEL[e.os] ?? e.os, x_osName: e.osName, x_arch: e.arch, x_osVersion: e.osVersion,
    x_total: e.total, x_urgent: e.urgent, x_osVulns: e.osVulns, x_swVulns: e.softwareVulns, x_kevCount: e.kev, x_zeroDays: e.zeroDays,
    x_exploitCount: e.exploits, x_fixes: e.fixes, x_scanDate: scanned,
    x_hasUrgent: yn(e.urgent), x_hasKev: yn(e.kev), x_hasZd: yn(e.zeroDays), x_hasFixes: yn(e.fixes),
    x_stale: yn(!scanned || VM_NOW.getTime() - scanned.getTime() > 7 * 864e5),
  });
});
const endpointCards = (rows: Ticket[]): StatCard[] => {
  const n = (k: string) => count(rows, k);
  return fmt([
    { label: 'Endpoints', value: rows.length, sub: 'sending scans' },
    { label: 'With Exploited CVEs', value: n('x_hasKev'), sub: 'attackers are using them today', valueColor: n('x_hasKev') ? 'var(--red-60,#DC2626)' : undefined, filter: is('x_hasKev', 'Yes') },
    { label: 'With High-Risk CVEs', value: n('x_hasUrgent'), sub: 'zero-day, exploited or likely (P0–P2)', valueColor: n('x_hasUrgent') ? 'var(--orange-65,#EA580C)' : undefined, filter: is('x_hasUrgent', 'Yes') },
    { label: 'With Zero-days', value: n('x_hasZd'), sub: 'exploited, no fix available', valueColor: n('x_hasZd') ? 'var(--orange-80,#B45309)' : undefined, filter: is('x_hasZd', 'Yes') },
    { label: 'Fixes Available', value: sum(rows, 'x_fixes'), sub: 'fix actions across endpoints', valueColor: 'var(--green-70,#15803D)', filter: is('x_hasFixes', 'Yes') },
    { label: 'Not Scanned in 7 Days', value: n('x_stale'), sub: 'rescan to refresh results', valueColor: n('x_stale') ? 'var(--orange-80,#B45309)' : undefined, filter: is('x_stale', 'Yes') },
  ]);
};
export function VmEndpointsPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const rows = useMemo(endpointRows, []);
  const open = useVmOpen();
  const ui = useVmEpUi();
  const [drill, setDrill] = useState<Rule[] | undefined>(() => takeVmDrill('vm-endpoints') as Rule[] | undefined);
  const [view, setView] = useState<'dashboard' | 'list'>('list'); /* opens on List (Zeni, 26 Nov 2026) */
  const toList = (r?: Rule[]) => { setDrill(r?.length ? r : undefined); setView('list'); };
  const switcher = (
    <div className="pill-track w-fit">
      {(['dashboard', 'list'] as const).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => (v === 'list' ? toList(drill) : setView('dashboard'))}>{v === 'dashboard' ? 'Dashboard' : 'List'}</button>)}
    </div>
  );
  if (view === 'dashboard') {
    return (
      <div className="flex h-screen bg-[color:var(--detail-surface,#f9fafb)]">
        <Sidebar activePage="vm-endpoints" onNavigate={onNavigate} />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Header selectedCount={0} />
          <div className="flex flex-shrink-0 items-center gap-3 border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] px-6 py-3">
            <h1 className="text-[17px] font-semibold text-[color:var(--page-text-color,#1E293B)]">Endpoints</h1>
            {switcher}
            <span className="ml-auto text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{VM_EP_UIS.find((u) => u.id === ui)?.name} · {rows.length} endpoints</span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto bg-[color:var(--detail-surface,#F6F8FB)]">
            <VmEndpointDashboard ui={ui} cards={endpointCards(rows)} onDrill={toList} />
          </div>
        </div>
      </div>
    );
  }
  return (
    <AssetRegisterPage
      key={JSON.stringify(drill ?? [])} 
      activePage="vm-endpoints" stackModule="vm-endpoints" viewsStore="vm-endpoint" noun="endpoint" moduleCols="vm-endpoint"
      defaultViewName="All Endpoints" footerNoun="endpoints" rows={rows} recordOf={() => null} initialFilters={drill}
      filterAttrs={VM_ENDPOINT_FILTER_ATTRS} quickFilters={VM_ENDPOINT_QUICK_FILTERS}
      layouts={['list-kpi']} buildCards={endpointCards}
      searchFields={['x_ip', 'x_osName', 'x_osVersion']}
      hideSelection moreActions={[]} onOpenRow={(t) => open.endpoint(t.id)} onNavigate={onNavigate}
    />
  );
}

/* ── Detected CVEs ─────────────────────────────────────────────────────────── */
/* ⚠️ SAMPLE (Zeni, 30 Nov 2026): the scan carries neither an NVD analysis status nor an approval decision, so both
   are dealt deterministically from the CVE id — most CVEs Analyzed, a CVE published in the last two weeks still
   Received / Awaiting Analysis; about one in sixteen Declined. Replace with the real fields when the backend has them. */
/* Updated Date = the newest entry in the CVE's Audit Trail (the same three events its Audit Trail tab lists:
   data refresh, CISA KEV listing, first detection). */
const cveUpdated = (c: { kevAdded?: string; firstFound: string }) => [VM_DATA_UPDATED, c.kevAdded, c.firstFound].map((t) => toDate(t)).filter(Boolean).sort((a, b) => b!.getTime() - a!.getTime())[0] ?? null;
const cveRows = (): Ticket[] => VM_CVES.map((c) => {
  const published = toDate(c.published), fa = fixArrival(c);
  return row(c.id, cveTitle(c), published, {
    x_cveStatus: cveStatus(c), x_approval: cveApproval(c.id), x_updatedDate: cveUpdated(c),
    x_prio: c.priority, x_severity: sevLabel(c.severity), x_cvss: c.cvss, x_epss: fmtPct(c.epss),
    x_exploit: yn(c.kev), x_impacted: c.endpoints, x_patchAvail: yn(c.fixAvailable), x_fixAvail: cveFixWord(c), x_vulnType: c.type,
    x_pubDate: published, x_firstFound: toDate(c.firstFound), x_software: c.software.join(', '),
    x_urgentYN: yn(['P0', 'P1', 'P2'].includes(c.priority)), x_hasExploits: yn(c.exploitCount), x_zd: yn(isZeroDay(c)),
    x_detections: c.endpoints, x_wild: yn(isExploitedWild(c)),
    x_epssBand: epssBand(c.epss), /* "Latest": its patch arrived in the last LATEST_TAG_DAYS days — the tag on Patch Availability, and what "Fix Just Arrived" filters. */
    x_newFix: yn(fa && fa.daysAgo < LATEST_TAG_DAYS), x_fixArrived: fa?.date ?? null, x_wasZd: yn(fa?.wasZeroDay), x_fixWeek: fa ? fixWeek(fa.daysAgo) : '',
    x_latestTip: fa && fa.daysAgo < LATEST_TAG_DAYS ? `Patch arrived on ${fmtDay(fa.date.toISOString())}${fa.wasZeroDay ? ' (it was a zero-day)' : ''}. This tag stays for ${LATEST_TAG_DAYS} days: ${LATEST_TAG_DAYS - fa.daysAgo} more day${LATEST_TAG_DAYS - fa.daysAgo === 1 ? '' : 's'}.` : '', x_pubAge: pubAge(c), x_fixPath: cveFixPath(c),
    ...(isZeroDay(c) ? { x_nameTag: 'Zero-day', x_nameTagTip: 'Exploited in the wild, and no fix exists yet' } : {}),
  });
});
/* Split KPI cards (Zeni, 25 Nov 2026 — the shape ManageEngine's dashboard uses): each card is a
   TOTAL plus the blocks it divides into, and both are doors. The card filters the list to its
   total; a block filters to that slice. The five cards are the four things a security manager
   decides on — priority, zero-day, fix availability, EPSS — plus what is being exploited. */
type Pick = (rules: Rule[]) => void;
/** One slice of a card: `bg`/`fg` tint a count block, `c` is its solid colour in a bar or ring. */
type Block = { label: string; n: number; bg: string; fg: string; c: string; rules: Rule[]; tip?: string; /** a critical slice — B8 / B9 draw it in colour, the rest in grey */ hot?: boolean };
type Group = { label: string; value: number; color?: string; blocks: Block[]; filter?: Rule[]; hint: string; /** A card with no slices says this under its number. */ note?: string; /** Look B2 draws this card as progress: `done` of `all` have a fix. */ fix?: { done: number; all: number; label: string; doneRules: Rule[] };
  /** Look B2: the only slices written under the rail — the critical ones, as words and a number. */ crit?: { label: string; n: number; rules: Rule[]; tip?: string; /** chip tint and figure colour (B3 / B4) */ bg?: string; fg?: string; /** the slice's own colour, as a dot before its name (B2) */ dot?: string }[] };

/* The five looks of ONE card (vmCveUi VM_KPI_UIS). Every slice is a button in all of them. */
const stop = { onKeyDown: (e: React.KeyboardEvent) => e.stopPropagation() };
const tipOf = (b: Block) => b.tip ?? `Show these ${b.n.toLocaleString()} CVEs`;
const total = (g: Group) => <div className="mt-1 text-[22px] font-semibold leading-7 tabular-nums text-[color:var(--page-text-color,#1E293B)]" style={g.color ? { color: g.color } : undefined}>{g.value.toLocaleString()}</div>;
/** A share that keeps a tiny slice visible beside a huge one (5 next to 10,017). */
const share = (b: Block, all: Block[]) => { const sum = all.reduce((n, x) => n + x.n, 0) || 1; return b.n ? Math.max(b.n / sum, 0.06) : 0; };

/* B7 · B8 · B9 (Zeni, 30 Nov 2026): CRITICAL FIRST. The critical figures are the headline (P0 · P1, exploited
   and public 30+ days, EPSS 50%+), each a door; the total is a small "of N" under them; a CHART on the right
   draws every slice — critical ones in their own colour, the rest faded — and each slice filters the list.
   Hovering a slice names it in the chart's centre, so no tooltip covers the card.
     B7 = donut · B8 = half-donut (gauge arc) · B9 = slim bar */
/** One filter for several slices: rules of the same shape, their values joined (P0 + P1 → P0, P1). */
const mergeRules = (sets: Rule[][]): Rule[] => {
  if (!sets.length) return [];
  return sets[0].map((r, i) => ({ ...r, values: [...new Set(sets.flatMap((s) => s[i]?.field === r.field ? s[i].values : []))] }));
};
const compact = (n: number) => (n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n.toLocaleString());
function LeadKpi({ g, look, onPick }: { g: Group; look: VmKpiUi; onPick: Pick }) {
  const [hov, setHov] = useState<Block | null>(null);
  const go = (rules: Rule[]) => (e: React.MouseEvent) => { e.stopPropagation(); onPick(rules); };
  const live = g.blocks.filter((b) => b.n);
  const sum = live.reduce((n, b) => n + share(b, g.blocks), 0) || 1;
  /* every slice in its own colour; the non-critical ones faded so the eye lands on the critical ones */
  const fade = (b: Block) => (b.hot ? 1 : hov === b ? 0.8 : 0.32);
  const figs = true ? (
    /* B12 (Zeni, 2 Dec 2026): each critical figure reads "● P0  5" on one line — label first, count beside it */
    <div className="flex min-w-0 items-center gap-4">
      {(g.crit ?? []).map((k) => (
        <button key={k.label} type="button" disabled={!k.n} title={k.tip ?? `Show these ${k.n.toLocaleString()} CVEs`} onClick={go(k.rules)} {...stop} className="group flex items-center gap-1 text-left disabled:cursor-default disabled:opacity-60">
          <span className="mr-0.5 whitespace-nowrap text-[12px] font-medium text-[color:var(--detail-text-secondary,#64748B)] group-enabled:group-hover:text-[color:var(--detail-accent,#3D8BD0)]">{k.label}</span>
          <b className="text-[14px] font-semibold leading-5 tabular-nums decoration-dotted underline-offset-[3px] group-enabled:group-hover:underline" style={{ color: k.fg ?? 'var(--page-text-color,#1E293B)' }}>{k.n.toLocaleString()}</b>
        </button>
      ))}
    </div>
  ) : (
    <div className="flex min-w-0 items-end gap-5">
      {(g.crit ?? []).map((k) => (
        <button key={k.label} type="button" disabled={!k.n} title={k.tip ?? `Show these ${k.n.toLocaleString()} CVEs`} onClick={go(k.rules)} {...stop} className="group text-left disabled:cursor-default disabled:opacity-60">
          <b className="block text-[22px] font-semibold leading-7 tabular-nums" style={{ color: k.fg ?? 'var(--page-text-color,#1E293B)' }}>{k.n.toLocaleString()}</b>
          <span className="flex items-center gap-1 whitespace-nowrap text-[11px] leading-[14px] text-[color:var(--detail-text-secondary,#64748B)] group-enabled:group-hover:text-[color:var(--detail-accent,#3D8BD0)]"><span className="size-1.5 rounded-full" style={{ backgroundColor: k.dot ?? k.fg }} />{k.label}</span>
        </button>
      ))}
    </div>
  );
  const ofTotal = (
    <button type="button" title={g.hint} onClick={go(g.filter ?? [])} {...stop} className="group mt-1.5 block whitespace-nowrap text-left text-[11.5px] leading-4 text-[color:var(--detail-text-muted,#7B8FA5)]">
      of <span className="font-medium tabular-nums text-[color:var(--detail-text,#364658)] decoration-dotted underline-offset-[3px] group-hover:underline">{g.value.toLocaleString()}</span> total
    </button>
  );
  /* centre / caption of the chart: the hovered slice, else how much of the total is critical */
  const critN = (g.crit ?? []).reduce((n, k) => n + k.n, 0);
  const critPct = g.value ? `${(critN / g.value * 100) < 1 ? (critN / g.value * 100).toFixed(1) : Math.round(critN / g.value * 100)}%` : '0%';
  const readout = (
    <span className="pointer-events-none flex flex-col items-center leading-none">
      <b className="text-[12px] font-semibold tabular-nums text-[color:var(--page-text-color,#1E293B)]">{hov ? compact(hov.n) : critPct}</b>
      <span className="mt-0.5 max-w-[52px] truncate text-[9px] text-[color:var(--detail-text-muted,#7B8FA5)]">{hov ? hov.label : 'critical'}</span>
    </span>
  );
  const seg = (b: Block, i: number, acc: number, len: number, d: string | null) => {
    const common = {
      key: b.label, fill: 'none', stroke: b.c, strokeWidth: 7, pathLength: 100, opacity: fade(b),
      strokeDasharray: `${Math.max(len - 1.2, 0.8)} 100`, strokeDashoffset: -acc,
      className: 'cursor-pointer transition-opacity',
      onMouseEnter: () => setHov(b), onMouseLeave: () => setHov(null), onClick: go(b.rules),
      'aria-label': `${b.label}: ${b.n.toLocaleString()}`,
    } as const;
    return d ? <path {...common} d={d} /> : <circle {...common} cx="32" cy="32" r="26" />;
  };
  const sliceProps = (b: Block) => ({
    type: 'button' as const, disabled: !b.n, 'aria-label': `${b.label}: ${b.n.toLocaleString()}`, onClick: go(b.rules),
    onMouseEnter: () => setHov(b), onMouseLeave: () => setHov(null), onFocus: () => setHov(b), onBlur: () => setHov(null), ...stop,
  });
  /* a slim bar of every slice — B9's, reused by B11 and B13 */
  const slimBar = (h = 'h-2') => (
    <div className={`flex ${h} gap-[2px] overflow-hidden rounded-full`}>
      {live.map((b) => <button key={b.label} {...sliceProps(b)} style={{ flex: share(b, g.blocks), backgroundColor: b.c, opacity: fade(b) }} className="h-full min-w-[5px] transition-opacity" />)}
    </div>
  );
  /* B11: ONE critical number leads (the sum of the critical slices), its parts on the line under it */
  if (look === 'b11') {
    const merged = mergeRules((g.crit ?? []).filter((k) => k.n).map((k) => k.rules));
    const lead = g.crit?.[0];
    return (
      <div className="flex flex-col">
        <div className="flex items-baseline justify-between gap-3">
          <button type="button" disabled={!critN} title={`Show the ${critN.toLocaleString()} critical CVEs`} onClick={go(merged)} {...stop} className="group flex items-baseline gap-1.5 text-left disabled:cursor-default">
            <b className="text-[22px] font-semibold leading-7 tabular-nums" style={{ color: lead?.fg ?? 'var(--page-text-color,#1E293B)' }}>{critN.toLocaleString()}</b>
            <span className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)] group-enabled:group-hover:text-[color:var(--page-link-color,#3D8BD0)] group-enabled:group-hover:underline">critical</span>
          </button>
          <span className="whitespace-nowrap text-[11.5px] text-[color:var(--detail-text-muted,#7B8FA5)]">{hov ? <><b className="font-semibold tabular-nums text-[color:var(--detail-text,#364658)]">{hov.n.toLocaleString()}</b> {hov.label}</> : <>{critPct} of <button type="button" title={g.hint} onClick={go(g.filter ?? [])} {...stop} className="font-medium tabular-nums text-[color:var(--detail-text,#364658)] hover:text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{g.value.toLocaleString()}</button></>}</span>
        </div>
        <div className="mb-2 mt-0.5 flex gap-3">
          {(g.crit ?? []).map((k) => (
            <button key={k.label} type="button" disabled={!k.n} title={k.tip ?? `Show these ${k.n.toLocaleString()} CVEs`} onClick={go(k.rules)} {...stop} className="group flex items-center gap-1 whitespace-nowrap text-[11.5px] disabled:cursor-default disabled:opacity-60">
              <span className="size-1.5 rounded-full" style={{ backgroundColor: k.dot ?? k.fg }} />
              <span className="text-[color:var(--detail-text-secondary,#64748B)] group-enabled:group-hover:text-[color:var(--page-link-color,#3D8BD0)]">{k.label}</span>
              <b className="font-semibold tabular-nums text-[color:var(--detail-text,#364658)]">{k.n.toLocaleString()}</b>
            </button>
          ))}
        </div>
        {slimBar()}
      </div>
    );
  }
  /* B13: the critical figures in a tinted panel on the left; the total and a bar of every slice on the right */
  if (look === 'b13') {
    return (
      <div className="flex items-stretch gap-3">
        <div className="flex flex-shrink-0 items-center rounded-md bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] px-3">{figs}</div>
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <div className="mb-1.5 flex items-baseline justify-between gap-2">
            <button type="button" title={g.hint} onClick={go(g.filter ?? [])} {...stop} className="group flex items-baseline gap-1 text-left">
              <b className="text-[15px] font-semibold leading-5 tabular-nums text-[color:var(--page-text-color,#1E293B)] group-hover:text-[color:var(--page-link-color,#3D8BD0)]">{g.value.toLocaleString()}</b>
              <span className="text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">total</span>
            </button>
            <span className="truncate text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{hov ? <><b className="font-semibold tabular-nums text-[color:var(--detail-text,#364658)]">{compact(hov.n)}</b> {hov.label}</> : `${critPct} critical`}</span>
          </div>
          {slimBar()}
        </div>
      </div>
    );
  }
  let chart: React.ReactNode;
  if (look === 'b10') {
    /* B10: one small column per slice, log-scaled so 5 beside 10,017 still shows; critical columns in colour */
    const max = Math.max(1, ...live.map((b) => b.n));
    const colH = (n: number) => (n ? Math.max(3, (Math.log(n + 1) / Math.log(max + 1)) * 32) : 0);
    chart = (
      <div className="flex flex-col items-end">
        <div className="flex items-end gap-1">
          {g.blocks.map((b) => (
            <Tooltip key={b.label} delayDuration={0}><TooltipTrigger asChild>
            <button {...sliceProps(b)} className="flex flex-col items-center gap-1 disabled:cursor-default">
              <span className="flex h-[32px] w-[14px] items-end rounded-[3px] bg-[color:var(--detail-segment-active-bg,#F1F5F9)]">
                <i className="block w-full rounded-[3px] transition-opacity" style={{ height: colH(b.n), backgroundColor: b.c, opacity: fade(b) }} />
              </span>
              <span className={`whitespace-nowrap text-[9px] leading-none ${b.hot ? 'font-medium text-[color:var(--detail-text,#364658)]' : 'text-[color:var(--detail-text-faint,#94A3B8)]'}`}>{b.label}</span>
            </button></TooltipTrigger>
            {/* instant, clean tip (Zeni, 3 Dec 2026): code · count · share, then what the code means */}
            <TooltipContent side="bottom" className="text-wrap max-w-[240px] px-3 py-2">
              <div className="flex items-baseline justify-between gap-4"><b className="font-semibold">{b.label}</b><span className="tabular-nums"><b className="font-semibold">{b.n.toLocaleString()}</b> CVEs · {(() => { const pc = (b.n / Math.max(1, g.blocks.reduce((n, x) => n + x.n, 0))) * 100; return pc > 0 && pc < 0.1 ? 'under 0.1%' : `${pc.toFixed(1)}%`; })()}</span></div>
              {VM_PRIO_OPTIONS.find((p) => p.label === b.label) && <div className="mt-1 opacity-80">{VM_PRIO_OPTIONS.find((p) => p.label === b.label)!.hint}</div>}
            </TooltipContent></Tooltip>
          ))}
        </div>
      </div>
    );
  } else if (look === 'b12') {
    /* B12: a waffle — 40 squares (10 × 4), each 2.5% of the total; every slice keeps at least one square */
    const N = 40, tot = live.reduce((n, b) => n + b.n, 0) || 1;
    const alloc = live.map((b) => ({ b, k: Math.max(1, Math.floor((b.n / tot) * N)), r: ((b.n / tot) * N) % 1 }));
    let used = alloc.reduce((n, a) => n + a.k, 0);
    for (const a of [...alloc].sort((x, y) => y.r - x.r)) { if (used >= N) break; a.k++; used++; }
    while (used > N) { const big = alloc.reduce((m, a) => (a.k > m.k ? a : m)); big.k--; used--; }
    const cells = alloc.flatMap((a) => Array.from({ length: a.k }, () => a.b));
    /* hover (Zeni, 2 Dec 2026): the hovered slice's squares stay full and lift, every other square fades back,
       and a tooltip names the slice with its count and share of the total */
    const wOp = (b: Block) => (hov ? (hov === b ? 1 : 0.18) : fade(b));
    const pct = (n: number) => { const p = (n / tot) * 100; return p < 1 ? `${p.toFixed(1)}%` : `${Math.round(p)}%`; };
    chart = (
      <div className="grid grid-flow-col grid-rows-4 gap-[3px]" onMouseLeave={() => setHov(null)}>
        {cells.map((b, i) => (
          <Tooltip key={i} delayDuration={0}>
            <TooltipTrigger asChild>
              <button {...sliceProps(b)} onMouseLeave={undefined} tabIndex={cells.indexOf(b) === i ? 0 : -1}
                style={{ backgroundColor: b.c, opacity: wOp(b), transform: hov === b ? 'scale(1.18)' : undefined, boxShadow: hov === b ? '0 0 0 1px var(--page-background-color,#fff)' : undefined }}
                className="size-[11px] rounded-[2.5px] transition-[opacity,transform] duration-150" />
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={8} className="pointer-events-none text-wrap">
              <span className="flex flex-col gap-0.5 py-0.5">
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: b.c }} /><b className="font-semibold">{b.label}</b><span className="tabular-nums">{b.n.toLocaleString()} CVEs</span></span>
                <span className="text-[11px] opacity-80">{pct(b.n)} of {g.value.toLocaleString()} · click to filter</span>
              </span>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    );
  } else if (look === 'b9') {
    chart = (
      <div className="flex w-[150px] flex-col justify-center">
        <div className="mb-1.5 flex h-[26px] items-end justify-end">{readout}</div>
        <div className="flex h-2 gap-[2px] overflow-hidden rounded-full">
          {live.map((b) => (
            <button key={b.label} type="button" aria-label={`${b.label}: ${b.n.toLocaleString()}`} onClick={go(b.rules)} onMouseEnter={() => setHov(b)} onMouseLeave={() => setHov(null)} {...stop}
              style={{ flex: share(b, g.blocks), backgroundColor: b.c, opacity: fade(b) }} className="h-full min-w-[5px] transition-opacity" />
          ))}
        </div>
      </div>
    );
  } else {
    let acc = 0;
    const half = look === 'b8';
    const segs = live.map((b, i) => { const len = (share(b, g.blocks) / sum) * 100; const el = seg(b, i, acc, len, half ? 'M 7 44 A 37 37 0 0 1 81 44' : null); acc += len; return el; });
    chart = half ? (
      <div className="relative h-[52px] w-[88px]">
        <svg viewBox="0 0 88 48" className="h-[48px] w-[88px] overflow-visible">
          <path d="M 7 44 A 37 37 0 0 1 81 44" fill="none" stroke="var(--detail-segment-active-bg,#EEF2F6)" strokeWidth="7" />
          {segs}
        </svg>
        <span className="absolute inset-x-0 bottom-0.5 flex justify-center">{readout}</span>
      </div>
    ) : (
      <div className="relative size-[64px]">
        <svg viewBox="0 0 64 64" className="size-[64px] -rotate-90">
          <circle cx="32" cy="32" r="26" fill="none" stroke="var(--detail-segment-active-bg,#EEF2F6)" strokeWidth="7" />
          {segs}
        </svg>
        <span className="absolute inset-0 flex items-center justify-center">{readout}</span>
      </div>
    );
  }
  return (
    /* B12 sits at the card FOOT (Zeni, 2 Dec 2026): title on top, data at the bottom, equal padding top and bottom */
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0">{figs}{ofTotal}</div>
      <div className="flex-shrink-0">{chart}</div>
    </div>
  );
}

function KpiBody({ g, look, onPick }: { g: Group; look: VmKpiUi; onPick: Pick }) {
  const pick = (b: Block) => (e: React.MouseEvent) => { e.stopPropagation(); onPick(b.rules); };
  const legend = (cols?: boolean) => (
    /* Under a bar the legend is a GRID (Zeni, 26 Nov 2026): equal columns, name on the left and its
       count on the right of each cell, so names and numbers line up row by row. Five slices take
       three columns, fewer take two — every card is two rows. */
    <div className={cols ? 'min-w-0 flex-1 space-y-1' : `mt-2.5 grid gap-y-1 ${g.blocks.length > 4 ? 'justify-between gap-x-3' : 'justify-start gap-x-8'}`} style={cols ? undefined : { gridTemplateColumns: `repeat(${g.blocks.length > 4 ? 3 : 2}, max-content)` }}>
      {g.blocks.map((b) => (
        <button key={b.label} type="button" disabled={!b.n} title={tipOf(b)} onClick={pick(b)} {...stop} className="group flex w-full min-w-0 items-center gap-1.5 whitespace-nowrap text-[11.5px] disabled:cursor-default disabled:opacity-50">
          <span className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: b.c }} />
          <span className={`text-left text-[color:var(--detail-text-secondary,#64748B)] group-enabled:group-hover:text-[color:var(--page-link-color,#3D8BD0)] group-enabled:group-hover:underline ${cols ? 'flex-1' : ''}`}>{b.label}</span>
          <span className="ml-auto flex-shrink-0 pl-1.5 font-semibold tabular-nums text-[color:var(--detail-text,#364658)]">{b.n.toLocaleString()}</span>
        </button>
      ))}
    </div>
  );
  /* ALIGNMENT (Zeni, 27 Nov 2026): every card is title → number row → rail row → what is under it, on the
     same lines across the strip. The number row is one fixed height per look (taller where figures sit
     beside the total), and the card pins its content to the top (`StatCard.top`). */
  /* B7–B9: the critical figures LEAD the card and the total shrinks to "of N" */
  const lead = look === 'b7' || look === 'b8' || look === 'b9' || look === 'b10' || look === 'b11' || look === 'b12' || look === 'b13';
  const beside = look === 'b4' || look === 'b5' || look === 'b6' || lead;
  const numRow = (left: React.ReactNode, right?: React.ReactNode) => <div className={`flex items-end justify-between gap-3 ${beside ? 'mt-1.5 h-[44px]' : ''}`}>{left}{right}</div>;
  /* A card with nothing to divide (Zero-days): the number, and one plain line where the others have their rail. */
  if (!g.blocks.length && look !== 'd') {
    return (
      <>
        {numRow(total(g))}
        {/* the line under the number reads like the Endpoints listing's KPI subtext: 11px, faint grey, no dot */}
        {g.note && <div className={`mt-2.5 flex items-center whitespace-nowrap text-[11px] leading-[1.3] text-[color:var(--detail-text-faint,#94A3B8)] ${beside ? 'h-2.5' : 'min-h-2.5'}`}>{g.note}</div>}
      </>
    );
  }
  if (!g.blocks.length) {
    return (
      <div className={look === 'd' ? 'mt-2 flex min-h-[108px] flex-col justify-center' : ''}>
        <div className={`${look === 'd' ? '' : 'mt-1'} text-[28px] font-semibold leading-8 tabular-nums text-[color:var(--page-text-color,#1E293B)]`} style={g.color ? { color: g.color } : undefined}>{g.value.toLocaleString()}</div>
        {g.note && <div className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-[color:var(--detail-text-secondary,#64748B)]"><span className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: g.value ? (g.color ?? 'var(--neutral-light,#94A3B8)') : 'var(--border-color-hover,#CBD5E1)' }} />{g.note}</div>}
      </div>
    );
  }
  /* The rail: ONE rounded bar cut into slices (B, B1 and B2 all draw it — Zeni, 27 Nov 2026: B1 used
     to draw separate rounded pills). */
  const rail = (tips: boolean) => (
    <div className="mt-2.5 flex h-2.5 gap-px overflow-hidden rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)]">
      {g.blocks.filter((b) => b.n).map((b) => tips ? (
        <Tooltip key={b.label} delayDuration={0}>
          <TooltipTrigger asChild>
            <button type="button" aria-label={`${b.label}: ${b.n.toLocaleString()}`} onClick={pick(b)} {...stop} style={{ flex: share(b, g.blocks), backgroundColor: b.c }} className="h-full min-w-[6px] transition-opacity hover:opacity-75" />
          </TooltipTrigger>
          <TooltipContent side="bottom"><span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: b.c }} /><b className="font-semibold">{b.label}</b><span className="tabular-nums">{b.n.toLocaleString()}</span></span></TooltipContent>
        </Tooltip>
      ) : <button key={b.label} type="button" title={`${b.label}: ${b.n.toLocaleString()}`} onClick={pick(b)} {...stop} style={{ flex: share(b, g.blocks), backgroundColor: b.c }} className="h-full min-w-[6px] transition-opacity hover:opacity-75" />)}
    </div>
  );
  /* The fourth card in EVERY look (Zeni, 27 Nov 2026): how many CVEs have a fix out of the total, one
     progress bar, and how many have none. It replaced "No Fix Yet, by Priority". Both ends are doors. */
  type Fig = { label: string; n: number; rules: Rule[]; tip?: string; bg?: string; fg?: string; dot?: string };
  const figBtn = (k: Fig, cls: string, body: React.ReactNode, style?: React.CSSProperties) => (
    <button key={k.label} type="button" disabled={!k.n} title={k.tip ?? `Show these ${k.n.toLocaleString()} CVEs`} onClick={(ev) => { ev.stopPropagation(); onPick(k.rules); }} {...stop} className={`group ${cls} disabled:cursor-default disabled:opacity-60`} style={style}>{body}</button>
  );
  /* B4 = bare figures split by a hairline · B5 = filled tiles · B6 = outlined boxes */
  const figs = (list: Fig[]) => {
    const cls = look === 'b4' || lead ? 'px-3 text-right first:pl-0 last:pr-0'
      : `min-w-[58px] rounded-md px-2.5 py-1 text-center transition-shadow enabled:hover:shadow-[0_0_0_1.5px_var(--detail-accent,#3D8BD0)] ${look === 'b6' ? 'border border-[color:var(--detail-border,#E2E8F0)] bg-[color:var(--page-background-color,#fff)]' : ''}`;
    return (
      <div className={`flex items-end ${look === 'b4' || lead ? 'divide-x divide-[color:var(--detail-border,#E5E7EB)]' : 'gap-1.5'}`}>
        {list.map((k) => figBtn(k, cls, <span className="flex items-center gap-1 whitespace-nowrap"><span className="mr-0.5 text-[12px] font-medium text-[color:var(--detail-text-secondary,#64748B)] group-enabled:group-hover:text-[color:var(--detail-accent,#3D8BD0)]">{k.label}</span><b className="text-[14px] font-semibold leading-5 tabular-nums decoration-dotted underline-offset-[3px] group-enabled:group-hover:underline" style={{ color: k.fg ?? 'var(--page-text-color,#1E293B)' }}>{k.n.toLocaleString()}</b></span>, look === 'b5' ? { backgroundColor: k.bg ?? 'var(--detail-segment-active-bg,#F1F5F9)' } : undefined))}
      </div>
    );
  };
  if (g.fix) {
    const f = g.fix, none = f.all - f.done;
    return (
      <>
        {numRow(
          <div className="mt-1 flex min-w-0 items-baseline gap-1.5 whitespace-nowrap">
            <span className="text-[22px] font-semibold leading-7 tabular-nums text-[color:var(--page-text-color,#1E293B)]">{f.done.toLocaleString()}</span>
            <span className="whitespace-nowrap text-[12.5px] tabular-nums text-[color:var(--detail-text-muted,#7B8FA5)]">of {f.all.toLocaleString()}</span>
          </div>,
          /* B4–B6: "with no fix" is the figure beside the total, so the card ends at its bar like the others */
          beside ? figs([{ label: 'with no fix', n: none, rules: g.filter ?? [], tip: `Show the ${none.toLocaleString()} CVEs with no fix`, bg: 'var(--detail-tag-warning-bg,#FFFAEB)', fg: 'var(--detail-tag-warning-text,#B45309)' }]) : undefined,
        )}
        <div className="mt-2.5 flex h-2.5 overflow-hidden rounded-full bg-[color:var(--neutral-lighter,#E5E7EB)]">
          <button type="button" title={`Show the ${f.done.toLocaleString()} CVEs with a fix`} onClick={(ev) => { ev.stopPropagation(); onPick(f.doneRules); }} {...stop} style={{ width: `${f.all ? (f.done / f.all) * 100 : 0}%` }} className="h-full rounded-full bg-[color:var(--green-60-fill,#16A34A)] transition-opacity hover:opacity-80" />
          <button type="button" title={`Show the ${none.toLocaleString()} CVEs with no fix`} onClick={(ev) => { ev.stopPropagation(); onPick(g.filter ?? []); }} {...stop} className="h-full flex-1 transition-colors hover:bg-[color:var(--border-color-hover,#CBD5E1)]" />
        </div>
        {!beside && <div className="mt-2.5 flex items-center justify-between gap-3">
          <button type="button" onClick={(ev) => { ev.stopPropagation(); onPick(f.doneRules); }} {...stop} className="group flex items-center gap-1.5 text-[12px]"><span className="size-2 rounded-full bg-[color:var(--green-60-fill,#16A34A)]" /><span className="text-[color:var(--detail-text-secondary,#64748B)] group-hover:text-[color:var(--page-link-color,#3D8BD0)] group-hover:underline">{f.label}</span></button>
          <button type="button" disabled={!none} onClick={(ev) => { ev.stopPropagation(); onPick(g.filter ?? []); }} {...stop} className="group flex items-baseline gap-1.5 text-[12px] disabled:cursor-default"><b className="text-[13px] font-semibold tabular-nums text-[color:var(--detail-tag-warning-text,#B45309)]">{none.toLocaleString()}</b><span className="text-[color:var(--detail-text-secondary,#64748B)] group-enabled:group-hover:text-[color:var(--page-link-color,#3D8BD0)] group-enabled:group-hover:underline group-enabled:group-hover:decoration-dotted">with no fix</span></button>
        </div>}
      </>
    );
  }
  /* B2 · B3 · B4 (Zeni, 27 Nov 2026): the rail as it is, and ONLY the critical slices with their number —
     three drawings of the same figures. A hover on the rail still names every slice.
       B2 = words      "P0 5   P1 97" under the rail, plain text
       B3 = chips      the same as tinted count chips under the rail
       B4 = figures    large figures beside the total, each over its name; the rail under both
       B5 = tiles      B4's figures as small FILLED tiles (the slice's own tint)
       B6 = boxes      B4's figures as small OUTLINED boxes */
  const crit = g.crit ?? [];
  const critBtn = figBtn;
  if (look === 'b2') {
    return (
      <>
        {total(g)}
        {rail(true)}
        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1">
          {crit.map((k) => critBtn(k, 'flex items-center gap-1.5 whitespace-nowrap text-[12px]', <><span className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: k.dot ?? k.fg ?? 'var(--neutral-light,#94A3B8)' }} /><span className="text-[color:var(--detail-text-secondary,#64748B)] group-enabled:group-hover:text-[color:var(--page-link-color,#3D8BD0)] group-enabled:group-hover:underline group-enabled:group-hover:decoration-dotted">{k.label}</span><b className="text-[13px] font-semibold tabular-nums text-[color:var(--page-text-color,#1E293B)]">{k.n.toLocaleString()}</b></>))}
        </div>
      </>
    );
  }
  if (look === 'b3') {
    return (
      <>
        {total(g)}
        {rail(true)}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {crit.map((k) => critBtn(k, 'inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-sm px-2 text-[11.5px] font-medium transition-shadow enabled:hover:shadow-[0_0_0_1.5px_var(--detail-accent,#3D8BD0)]', <>{k.label}<b className="text-[12.5px] font-semibold tabular-nums">{k.n.toLocaleString()}</b></>, { backgroundColor: k.bg ?? 'var(--detail-border-soft,#F1F5F9)', color: k.fg ?? 'var(--detail-text,#364658)' }))}
        </div>
      </>
    );
  }
  if (lead) return <LeadKpi g={g} look={look} onPick={onPick} />;
  if (beside) {
    return (
      <>
        {numRow(total(g), figs(crit))}
        {rail(true)}
      </>
    );
  }
  if (look === 'b1') {
    return (
      <>
        {total(g)}
        {rail(true)}
      </>
    );
  }
  if (look === 'b') {
    return (
      <>
        {total(g)}
        {rail(false)}
        {legend()}
      </>
    );
  }
  if (look === 'c') {
    const max = Math.max(1, ...g.blocks.map((b) => b.n));
    return (
      <>
        {total(g)}
        <div className="mt-2 min-h-[116px] space-y-1">
          {g.blocks.map((b) => (
            <button key={b.label} type="button" disabled={!b.n} title={tipOf(b)} onClick={pick(b)} {...stop} className="group flex w-full items-center gap-2 rounded px-1 py-0.5 text-left transition-colors enabled:hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] disabled:cursor-default disabled:opacity-50">
              <span className="w-[76px] flex-shrink-0 whitespace-nowrap text-[11.5px] text-[color:var(--detail-text-secondary,#64748B)]">{b.label}</span>
              <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)]"><i className="block h-full rounded-full" style={{ width: `${b.n ? Math.max(4, (Math.log(b.n + 1) / Math.log(max + 1)) * 100) : 0}%`, backgroundColor: b.c }} /></span>
              <span className="w-[46px] flex-shrink-0 text-right text-[12px] font-semibold tabular-nums text-[color:var(--detail-text,#364658)]">{b.n.toLocaleString()}</span>
            </button>
          ))}
        </div>
      </>
    );
  }
  if (look === 'd') {
    const R = 2 * Math.PI * 15; let acc = 0;
    const live = g.blocks.filter((b) => b.n); const sum = live.reduce((n, b) => n + share(b, g.blocks), 0) || 1;
    return (
      <div className="mt-2 flex min-h-[108px] items-center gap-4">
        <div className="relative size-[68px] flex-shrink-0">
          <svg viewBox="0 0 40 40" className="size-[68px] -rotate-90">
            <circle cx="20" cy="20" r="15" fill="none" stroke="var(--detail-border-soft,#EEF2F6)" strokeWidth="6" />
            {live.map((b) => { const len = (share(b, g.blocks) / sum) * R, off = -acc; acc += len; return <circle key={b.label} cx="20" cy="20" r="15" fill="none" stroke={b.c} strokeWidth="6" strokeDasharray={`${Math.max(len - 0.6, 0.6)} ${R}`} strokeDashoffset={off} className="cursor-pointer transition-opacity hover:opacity-75" onClick={pick(b)}><title>{`${b.label}: ${b.n.toLocaleString()}`}</title></circle>; })}
          </svg>
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[13px] font-semibold tabular-nums" style={{ color: g.color ?? 'var(--page-text-color,#1E293B)' }}>{g.value >= 10000 ? `${(g.value / 1000).toFixed(1)}k` : g.value.toLocaleString()}</span>
        </div>
        {legend(true)}
      </div>
    );
  }
  /* 'a' — the count blocks */
  return (
    <>
      {total(g)}
      <div className="mt-2 flex gap-1.5">
        {g.blocks.map((b) => (
          <button key={b.label} type="button" disabled={!b.n} title={tipOf(b)} onClick={pick(b)} {...stop} className="group min-w-0 flex-1 text-center disabled:cursor-default">
            <span className="block whitespace-nowrap rounded px-0.5 py-1.5 text-[12px] font-semibold tabular-nums transition-shadow group-enabled:group-hover:shadow-[0_0_0_1.5px_var(--detail-accent,#3D8BD0)]" style={{ backgroundColor: b.n ? b.bg : 'var(--detail-surface,#F8FAFC)', color: b.n ? b.fg : 'var(--detail-text-faint,#94A3B8)' }}>{b.n.toLocaleString()}</span>
            <span className="mt-1 block truncate text-[10.5px] text-[color:var(--detail-text-secondary,#64748B)]">{b.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}
/** Look E — the five groups in ONE compact band: a title, its total, and its slices as chips. */
function KpiStrip({ groups, onPick }: { groups: Group[]; onPick: Pick }) {
  return (
    <div className="mt-1 flex flex-wrap gap-y-3 divide-x divide-[color:var(--detail-border,#E5E7EB)]">
      {groups.map((g) => (
        <div key={g.label} className="min-w-[230px] flex-1 px-4 first:pl-0 last:pr-0">
          <button type="button" title={g.hint} onClick={(e) => { e.stopPropagation(); onPick(g.filter ?? []); }} {...stop} className="group flex items-baseline gap-2 text-left">
            <span className="text-[18px] font-semibold leading-6 tabular-nums" style={{ color: g.color ?? 'var(--page-text-color,#1E293B)' }}>{g.value.toLocaleString()}</span>
            <span className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)] group-hover:text-[color:var(--page-link-color,#3D8BD0)] group-hover:underline">{g.label}</span>
          </button>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {g.blocks.map((b) => (
              <button key={b.label} type="button" disabled={!b.n} title={tipOf(b)} onClick={(e) => { e.stopPropagation(); onPick(b.rules); }} {...stop}
                className="inline-flex h-6 items-center gap-1 rounded-sm px-1.5 text-[11.5px] transition-shadow enabled:hover:shadow-[0_0_0_1.5px_var(--detail-accent,#3D8BD0)] disabled:cursor-default disabled:opacity-50" style={{ backgroundColor: b.bg, color: b.fg }}>
                {b.label}<b className="font-semibold tabular-nums">{b.n.toLocaleString()}</b>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const r1 = (field: string, ...values: string[]): Rule => ({ field, condition: 'is', values });
const cveGroups = (rows: Ticket[], set: VmKpiSet): Group[] => {
  const has = (t: Ticket, k: string, v = 'Yes') => (t as any)[k] === v;
  const of = (f: (t: Ticket) => boolean) => rows.filter(f).length;
  const wild = rows.filter((t) => has(t, 'x_wild'));
  const noFix = rows.filter((t) => has(t, 'x_patchAvail', 'No'));
  const zd = of((t) => has(t, 'x_zd')), zdFixed = of((t) => has(t, 'x_wasZd'));
  const band = (b: string) => of((t) => has(t, 'x_epssBand', b));
  const likely = band(EPSS_BANDS[0].label) + band(EPSS_BANDS[1].label);
  const RED = [['var(--red-30,#F4A6A0)', 'var(--detail-tag-danger-text,#7A271A)', 'var(--detail-tag-danger-text,#B42318)'], ['var(--red-20,#F8C4BF)', 'var(--detail-tag-danger-text,#912018)', 'var(--detail-tag-danger-text,#E0584C)'], ['var(--red-20,#FBDAD7)', 'var(--detail-tag-danger-text,#B42318)', 'var(--red-40,#F0948B)'], ['var(--detail-tag-danger-bg,#FEECEA)', 'var(--detail-tag-danger-text,#B42318)', 'var(--red-20,#F8C4BF)']];
  /* The five cards (Zeni, 30 Nov 2026): Total CVEs by priority keeps its split; the other four are a count and ONE
     line saying what to do about it. */
  const exploits = rows.filter((t) => has(t, 'x_hasExploits'));
  const wildZd = wild.filter((t) => has(t, 'x_zd')).length, wildPatch = wild.filter((t) => has(t, 'x_patchAvail', 'Yes')).length;
  const notWild = exploits.filter((t) => !has(t, 'x_wild')).length;
  const urgentNoFix = noFix.filter((t) => has(t, 'x_urgentYN')).length;
  const pl = (n: number, one: string, many: string) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
  /* Number colours = the Endpoints listing's KPIs (Zeni, 30 Nov 2026): red #DC2626 = exploited / zero-day,
     orange var(--dual-orange-80-65,#EA580C) = high risk, amber var(--pal-orange-70,#B45309) = needs attention, green = fixed. */
  const priorityCard: Group = { label: 'Total CVEs by Priority', value: rows.length, hint: 'Show every detected CVE',
    crit: (['P0', 'P1'] as const).map((p) => ({ label: p, n: of((t) => has(t, 'x_prio', p)), rules: [r1('x_prio', p)], bg: PRIO_TONE[p].bg, fg: PRIO_TONE[p].text, dot: PRIO_COLOR[p] })),
    blocks: PRIOS.map((p) => ({ label: p, n: of((t) => has(t, 'x_prio', p)), bg: PRIO_TONE[p].bg, fg: PRIO_TONE[p].text, c: PRIO_COLOR[p], rules: [r1('x_prio', p)], hot: p === 'P0' || p === 'P1' })) };
  if (set === 'doc') return [
    priorityCard,
    { label: 'Zero-days', value: zd, hint: 'Show the zero-days', filter: [r1('x_zd', 'Yes')],
      blocks: [], note: 'Exploited, no patch: mitigate now.' },
    { label: 'Exploited in the Wild', value: wild.length, hint: 'Show the CVEs being exploited', filter: [r1('x_wild', 'Yes')],
      blocks: [], note: `${pl(wildZd, 'zero-day', 'zero-days')} · ${wildPatch.toLocaleString()} with a patch: patch now.` },
    { label: 'Known Exploits', value: exploits.length, hint: 'Show the CVEs with public exploit code', filter: [r1('x_hasExploits', 'Yes')],
      blocks: [], note: `Public exploit code · ${notWild.toLocaleString()} not yet exploited in the wild.` },
    { label: 'No Fix Yet', value: noFix.length, hint: 'Show the CVEs with no fix yet', filter: [r1('x_patchAvail', 'No')],
      blocks: [], note: `${urgentNoFix.toLocaleString()} urgent (P0–P2) need mitigation.` },
  ];
  /* ⬇ 'split' — the earlier cards, each split by its own filter (Zeni brought them back 30 Nov 2026) */
  return [
    priorityCard,
    { label: 'Exploited in the Wild, by Time Public', value: wild.length, hint: 'Show the CVEs being exploited', filter: [r1('x_wild', 'Yes')],
      crit: [
        { label: '>90 days', n: wild.filter((t) => has(t, 'x_pubAge', PUB_AGE_BANDS[0])).length, rules: [r1('x_wild', 'Yes'), r1('x_pubAge', PUB_AGE_BANDS[0])], tip: 'Exploited, and public for more than 90 days', bg: 'var(--detail-tag-danger-bg,#FEE4E2)', fg: 'var(--detail-tag-danger-text,#912018)', dot: RED[0][2] },
      ],
      blocks: PUB_AGE_BANDS.map((b, i) => ({ label: ['>90d', '60–90d', '30–60d', '<30d'][i], n: wild.filter((t) => has(t, 'x_pubAge', b)).length, bg: RED[i][0], fg: RED[i][1], c: RED[i][2], rules: [r1('x_wild', 'Yes'), r1('x_pubAge', b)], tip: `Exploited, and public for ${b.toLowerCase()}`, hot: i < 3 })) },
    { label: 'Zero-days', value: zd, hint: 'Show the zero-days', filter: [r1('x_zd', 'Yes')],
      /* ⚠️ No split (Zeni, 26 Nov 2026): a zero-day is one count. The card shows the number and one line. */
      blocks: [], note: 'Exploited in the wild, with no patch yet' },
    { label: 'No Fix Yet, by Priority', value: noFix.length, hint: 'Show the CVEs with no fix yet', filter: [r1('x_patchAvail', 'No')],
      fix: { done: rows.length - noFix.length, all: rows.length, label: 'have a fix', doneRules: [r1('x_patchAvail', 'Yes')] },
      blocks: [
        { label: 'P0–P2', n: noFix.filter((t) => has(t, 'x_urgentYN')).length, bg: 'var(--detail-tag-danger-bg,#FEE4E2)', fg: 'var(--detail-tag-danger-text,#912018)', c: 'var(--detail-tag-danger-text,#DC2626)', rules: [r1('x_patchAvail', 'No'), r1('x_prio', 'P0', 'P1', 'P2')], tip: 'Urgent and nothing to deploy: needs mitigation' },
        { label: 'P3', n: noFix.filter((t) => has(t, 'x_prio', 'P3')).length, bg: PRIO_TONE.P3.bg, fg: PRIO_TONE.P3.text, c: PRIO_COLOR.P3, rules: [r1('x_patchAvail', 'No'), r1('x_prio', 'P3')] },
        { label: 'P4', n: noFix.filter((t) => has(t, 'x_prio', 'P4')).length, bg: PRIO_TONE.P4.bg, fg: PRIO_TONE.P4.text, c: PRIO_COLOR.P4, rules: [r1('x_patchAvail', 'No'), r1('x_prio', 'P4')] },
      ] },
    { label: 'Likely Exploited (EPSS 10%+)', value: likely, hint: 'Show the CVEs with an EPSS score of 10% or more', filter: [r1('x_epssBand', EPSS_BANDS[0].label, EPSS_BANDS[1].label)],
      crit: [{ label: 'EPSS 50%+', n: band(EPSS_BANDS[0].label), rules: [r1('x_epssBand', EPSS_BANDS[0].label)], tip: 'EPSS score of 50% or more', bg: 'var(--detail-tag-danger-bg,#FEE4E2)', fg: 'var(--detail-tag-danger-text,#912018)', dot: 'var(--detail-tag-danger-text,#B42318)' }],
      blocks: EPSS_BANDS.map((b, i) => ({ label: ['50%+', '10–50%', '1–10%', '<1%'][i], n: band(b.label), bg: ['var(--red-20,#F8C4BF)', 'var(--red-20,#FBDAD7)', 'var(--detail-tag-warning-bg,#FFEAD5)', '#F2F4F7'][i], fg: ['var(--detail-tag-danger-text,#912018)', 'var(--detail-tag-danger-text,#B42318)', 'var(--detail-tag-danger-text,#C4320A)', 'var(--pal-neutral-100,#475467)'][i], c: ['var(--detail-tag-danger-text,#B42318)', 'var(--detail-tag-warning-text,#EF6820)', 'var(--detail-tag-warning-text,#F5B041)', 'var(--border-color-hover,#CBD5E1)'][i], rules: [r1('x_epssBand', b.label)], tip: `EPSS: ${b.label.toLowerCase()}`, hot: i === 0 })) },
  ];
};
/* Split KPI cards: each card is a TOTAL plus the slices it divides into, and both are doors — the
   card filters the list to its total, a slice to that slice. Five cards = what a security manager
   decides on: priority, exploitation, zero-day, fix availability, EPSS. `look` only changes the drawing. */
const cveCards = (rows: Ticket[], onPick: Pick, look: VmKpiUi, set: VmKpiSet = 'doc'): StatCard[] => {
  const groups = cveGroups(rows, set);
  if (look === 'e') return [{ label: 'Detected vulnerabilities at a glance', value: '', sub: '', static: true, body: <KpiStrip groups={groups} onPick={onPick} /> }];
  return groups.map((g) => (set === 'doc' && !g.blocks.length && !g.fix
    /* the doc's plain cards are drawn EXACTLY like the Endpoints listing's KPIs: number in its colour, grey line under it */
    ? { label: g.label, value: g.value.toLocaleString(), sub: g.note ?? '', valueColor: g.color, hint: g.hint, filter: g.filter, top: true,
        /* title on top, 12px to the number, the line under it (Zeni, 2 Dec 2026) */
        body: <div className="mt-auto pt-4"><div className="text-[22px] font-semibold leading-7 tabular-nums text-[color:var(--page-text-color,#1E293B)]" style={g.color ? { color: g.color } : undefined}>{g.value.toLocaleString()}</div><div className="mt-1 whitespace-nowrap text-[11px] leading-[1.3] text-[color:var(--detail-text-faint,#94A3B8)]">{g.note}</div></div> }
    : { label: g.fix ? 'Fixes Available' : g.label, value: g.value, sub: '', hint: g.hint, filter: g.filter, top: look !== 'd' && look !== 'a', body: <div className="mt-auto pt-4 [&>*:first-child]:mt-0"><KpiBody g={g} look={look} onPick={onPick} /></div> }));

};

/* Detected CVEs opens on its LIST (Zeni, 26 Nov 2026; it opened on the DASHBOARD from 25 Nov): the manager sees what needs doing
   before a table of 18,732 rows. Dashboard | List sits beside the title on both; every number on
   the dashboard opens the list already filtered, and both views open with the same split KPI cards. The list itself carries NO next-action chips,
   column or filter (Zeni, 25 Nov 2026) — actions live on the dashboard only. */
/* Exceptions hide their CVE × endpoint pairs (Zeni, 1 Dec 2026): a CVE drops out once every endpoint it is on is
   excepted; otherwise its endpoint counts shrink by the excepted ones. */
function withoutExceptions(base: Ticket[], pairs: Set<string>): Ticket[] {
  if (!pairs.size) return base;
  const out: Ticket[] = [];
  for (const t of base) {
    const c = vmCve(t.id);
    const gone = new Set((c?.hits ?? []).filter((h) => pairs.has(`${t.id}|${h.endpointId}`)).map((h) => h.endpointId)).size;
    if (!gone) { out.push(t); continue; }
    const left = (c?.endpoints ?? 0) - gone;
    if (left > 0) out.push({ ...t, x_impacted: left, x_detections: left } as Ticket);
  }
  return out;
}
export function VmCvesPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const base = useMemo(cveRows, []);
  const exc = useVmExceptions();
  const rows = useMemo(() => withoutExceptions(base, exceptedPairs(exc)), [base, exc]);
  const [excFor, setExcFor] = useState<string[] | null>(null);
  const open = useVmOpen();
  const ui = useVmCveUi();
  const kpi = useVmKpiUi();
  const funnel = useVmFunnelUi();
  const kpiSet = useVmKpiSet();
  const [drill, setDrill] = useState<Rule[] | undefined>(() => takeVmDrill('vm-cves') as Rule[] | undefined);
  const [view, setView] = useState<'dashboard' | 'list'>('list'); /* opens on List (Zeni, 26 Nov 2026) */
  const toList = (r?: Rule[]) => { setDrill(r?.length ? r : undefined); setView('list'); };
  const cards = cveCards(rows, toList, kpi, kpiSet); /* the KPI look pill now applies on every dashboard version (Zeni, 30 Nov 2026) */
  const switcher = (
    <div className="pill-track w-fit">
      {(['dashboard', 'list'] as const).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => (v === 'list' ? toList(drill) : setView('dashboard'))}>{v === 'dashboard' ? 'Dashboard' : 'List'}</button>)}
    </div>
  );
  if (view === 'dashboard') {
    return (
      <div className="flex h-screen bg-[color:var(--detail-surface,#f9fafb)]">
        <Sidebar activePage="vm-cves" onNavigate={onNavigate} />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Header selectedCount={0} />
          <div className="flex flex-shrink-0 items-center gap-3 border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] px-6 py-3">
            <h1 className="text-[17px] font-semibold text-[color:var(--page-text-color,#1E293B)]">Vulnerabilities</h1>
            {switcher}
            <span className="ml-auto text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{VM_CVE_UIS.find((u) => u.id === ui)?.name} · {rows.length.toLocaleString()} CVEs on {VM_ENDPOINTS.length} endpoints</span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto bg-[color:var(--detail-surface,#F6F8FB)]">
            <VmCveDashboard ui={ui} funnel={funnel} cards={cards} onDrill={toList} />
          </div>
        </div>
      </div>
    );
  }
  return (
    <>
    <AssetRegisterPage
      key={JSON.stringify(drill ?? []) + kpi + kpiSet}
      activePage="vm-cves" stackModule="vm-cves" viewsStore="vm-cve" noun="CVE" moduleCols="vm-cve"
      defaultViewName="Vulnerabilities" footerNoun="CVEs" rows={rows} recordOf={() => null} initialFilters={drill}
      filterAttrs={VM_CVE_FILTER_ATTRS} quickFilters={VM_CVE_QUICK_FILTERS}
      layouts={['list-kpi']} buildCards={() => cards} 
      searchFields={['x_software', 'x_prio', 'x_severity']}
      /* tick CVEs → Take Action › Add exception (Zeni, 1 Dec 2026) */
      bulkMenu bulkActions={[{ label: 'Add exception', icon: <ShieldOff size={15} />, onClick: (ids) => setExcFor(ids) }]}
      moreActions={[]} onOpenRow={(t) => open.cve(t.id)} onNavigate={onNavigate}
      onRowAction={(t, a) => { if (a === 'impacted-endpoints') { openOnTab(t.id, 'endpoints'); open.cve(t.id); } }}
    />
    {excFor && <VmExceptionPanel cveIds={excFor} onClose={() => setExcFor(null)} />}
    </>
  );
}

/* The product's "Detected Vulnerability Patches" grid (the current Vulnerability module's columns),
   over the reference's deployable patches. Exploited / Non Exploited CVEs stay COUNTS (Zeni). */
const fixRows = (): Ticket[] => VM_PATCHES.map((f) => {
  const released = toDate(fixReleased(f));
  return row(f.id, f.title, released, {
    x_severity: fixSeverity(f.maxCvss), x_kevCount: f.exploited.length, x_otherCount: f.cves.length - f.exploited.length,
    x_category: FIX_CATEGORY[f.kind] ?? f.kind, x_cvss: f.maxCvss, x_cvssBand: cvssBand(f.maxCvss), x_impacted: f.endpoints,
    x_prio: f.priority, x_totalCves: f.cves.length,
    x_software: f.software.slice(0, 2).join(', ') + (f.software.length > 2 ? ` +${f.software.length - 2}` : ''),
    x_pubDate: released, x_kb: fixKb(f) || '—', x_cveList: f.cves.join(' '), x_cveIds: f.cves.join(' '),
    /* V2's CVEs column: exploited first, then the rest */
    x_cveOrdered: [...f.exploited, ...f.cves.filter((id) => !f.exploited.includes(id))].join(' '), x_kevIds: f.exploited.join(' '),
    x_urgentYN: yn(['P0', 'P1', 'P2'].includes(f.priority)), x_hasKev: yn(f.exploited.length), x_hasExploits: yn(f.exploited.length || f.withExploits.length),
  });
});
const fixCards = (rows: Ticket[]): StatCard[] => {
  const cat = (c: string) => count(rows, 'x_category', c);
  const urgent = count(rows, 'x_urgentYN'), kev = count(rows, 'x_hasKev');
  return fmt([
    { label: 'Patches', value: rows.length, sub: `${sum(rows, 'x_totalCves').toLocaleString()} CVE fixes in all` },
    { label: 'Urgent', value: urgent, sub: 'resolve zero-day, exploited or likely CVEs', valueColor: urgent ? 'var(--red-60,#DC2626)' : undefined, filter: is('x_urgentYN', 'Yes') },
    { label: 'Fix Exploited CVEs', value: kev, sub: 'resolve CVEs in CISA KEV', valueColor: kev ? 'var(--red-60,#DC2626)' : undefined, filter: is('x_hasKev', 'Yes') },
    { label: 'Microsoft Updates', value: cat('Security Updates'), sub: 'security updates (KB)', valueColor: 'var(--detail-accent,#3D8BD0)', filter: is('x_category', 'Security Updates') },
    { label: 'Software Upgrades', value: cat('Software Upgrade'), sub: 'upgrade to a fixed version', valueColor: cat('Software Upgrade') ? 'var(--green-70,#15803D)' : undefined, filter: is('x_category', 'Software Upgrade') },
  ]);
};
/* Vulnerabilities › Manual Patches (Zeni, 30 Nov 2026): the software upgrades applied by hand. NO ID (a manual patch
   has none — the reference's own rule); the row's id is the patch key only so the table can tell rows apart. */
const manualRows = (): Ticket[] => VM_FIXES.filter((f) => f.kind === 'upgrade').map((f) => row(f.id, f.title, toDate(fixReleased(f)), {
  x_category: FIX_CATEGORY[f.kind] ?? f.kind, x_prio: f.priority, x_fixedIn: f.fixVersion || '—', x_impacted: f.endpoints,
  x_severity: fixSeverity(f.maxCvss), x_cvss: f.maxCvss, x_cvssBand: cvssBand(f.maxCvss), x_totalCves: f.cves.length,
  x_software: f.software.slice(0, 2).join(', ') + (f.software.length > 2 ? ` +${f.software.length - 2}` : ''), x_cveList: f.cves.join(' '),
  x_urgentYN: yn(['P0', 'P1', 'P2'].includes(f.priority)), x_hasKev: yn(f.exploited.length), x_hasExploits: yn(f.exploited.length || f.withExploits.length),
}));
/* The tab strip (the product's underline tabs with a count pill, Zeni's reference) — directly ABOVE search + quick
   filters, under the KPI cards (Zeni, 30 Nov 2026). Its hairline runs on the content's 24px edges, with room above
   (from the cards) and below (to the toolbar). */
function PatchTabs({ tab, onTab, n }: { tab: 'deployable' | 'manual'; onTab: (t: 'deployable' | 'manual') => void; n: Record<'deployable' | 'manual', number> }) {
  return (
    <div className="mx-6 mb-5 mt-2 flex flex-shrink-0 gap-6 border-b border-[color:var(--detail-border,#E5E7EB)]" role="tablist">
      {([['deployable', 'Deployable Patches'], ['manual', 'Manual Patches']] as const).map(([id, label]) => (
        <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => onTab(id)}
          className={`-mb-px flex items-center gap-2 border-b-2 pb-2.5 pt-1 text-[14px] transition-colors ${tab === id ? 'border-[color:var(--page-text-color,#1E293B)] font-medium text-[color:var(--page-text-color,#1E293B)]' : 'border-transparent text-[color:var(--tab-inactive-color,#64748B)] hover:text-[color:var(--detail-text,#364658)]'}`}>
          {label}
          <span className={`rounded-full px-2 py-px text-[12px] font-semibold tabular-nums ${tab === id ? 'bg-[color:var(--detail-segment-active-bg,#E9EDF3)] text-[color:var(--page-text-color,#1E293B)]' : 'bg-[color:var(--detail-segment-active-bg,#EEF2F7)] text-[color:var(--detail-text-secondary,#64748B)]'}`}>{n[id].toLocaleString()}</span>
        </button>
      ))}
    </div>
  );
}
/* The CVE ID quick filter (Zeni, 1 Dec 2026): every CVE ID the patches fix, in a searchable popup. Picking one keeps
   the patches that fix it, so the CVE is resolved from here (tick the patch, Deploy Patch). x_cveIds is a LIST field. */
LIST_FIELDS.add('x_cveIds');
const CVE_ID_ATTR: Attr = { key: 'x_cveIds', label: 'CVE ID', icon: Bug, type: 'select', hidden: true };
let cveIdQuick: QuickFilterDef | null = null;
const fixQuick = (): QuickFilterDef[] => {
  cveIdQuick ??= { field: 'x_cveIds', icon: Bug, tip: 'Filter by CVE ID', title: 'CVE ID is', width: 260, row: 'plain', limit: 80,
    options: [...new Set(VM_PATCHES.flatMap((f) => f.cves))].sort().reverse().map((label) => ({ label })) };
  return [cveIdQuick, ...VM_FIX_QUICK_FILTERS];
};

/* Vulnerabilities › the Exploited CVEs count: the patch's CVEs in a side drawer, search + column filter (Zeni, 1 Dec 2026). */
function FixCvesPanel({ fixId, onClose }: { fixId: string; onClose: () => void }) {
  const f = vmFix(fixId);
  const open = useVmOpen();
  const [which, setWhich] = useState<'kev' | 'all'>('kev');
  if (!f) return null;
  const kev = new Set(f.exploited);
  const rows = (which === 'kev' ? f.exploited : f.cves).map((id) => vmCve(id)!).filter(Boolean);
  return (
    <VmSidePanel width={1080} title={<>Exploited CVEs<IdLink id={f.id} /></>} sub={f.title} onClose={onClose}>
      <div className="px-5 pt-4"><ViewPills value={which} onChange={setWhich} options={[{ value: 'kev', label: 'Exploited (CISA KEV)', n: f.exploited.length }, { value: 'all', label: 'All CVEs', n: f.cves.length }]} /></div>
      <VmPickGrid key={which} rows={rows} rowKey={(c) => c.id} what="CVEs" minW={980} placeholder="Search CVE ID or title, or filter by a column"
        onRow={(c) => { onClose(); open.cve(c.id); }}
        fields={[{ label: 'CVE ID', get: (c) => c.id }, { label: 'Title', get: (c) => cveTitle(c) }, { label: 'Priority', get: (c) => c.priority }, { label: 'Severity', get: (c) => sevLabel(c.severity) }, { label: 'Exploited (KEV)', get: (c) => (kev.has(c.id) ? 'Yes' : 'No') }]}
        cols={[
          { label: 'CVE ID', w: 'w-[170px]', cell: (c) => <IdLink id={c.id} onClick={() => { onClose(); open.cve(c.id); }} title="Open this CVE" /> },
          { label: 'Title', cell: (c) => <span className="block truncate" title={cveTitle(c)}>{cveTitle(c)}</span> },
          { label: 'Priority', w: 'w-[90px]', cell: (c) => <PrioDot p={c.priority} /> },
          { label: 'Severity', w: 'w-[110px]', cell: (c) => <SevDot s={c.severity} /> },
          { label: 'CVSS 3.1', w: 'w-[90px]', cell: (c) => <Cvss n={c.cvss} /> },
          { label: 'EPSS', w: 'w-[80px]', cell: (c) => <span className="tabular-nums text-[color:var(--detail-text-secondary,#64748B)]">{fmtPct(c.epss)}</span> },
          { label: 'Published', w: 'w-[110px]', cell: (c) => <span className="whitespace-nowrap text-[color:var(--detail-text-secondary,#64748B)]">{fmtDay(c.published)}</span> },
        ]} />
    </VmSidePanel>
  );
}

/* ── "Find the patch for a CVE" (Zeni, 1 Dec 2026) ──
   Looking a CVE up is the job people come to this page with, so it is not a quick filter hidden among the icons: it is
   its own bar between the KPI cards and the tabs. Type or paste a CVE ID, pick it, and the bar turns into the answer —
   the CVE, its priority, how many deployable / manual patches fix it — while BOTH tabs narrow to those patches.
   Deploy all fixes it in one deployment; Clear brings every patch back. */
type CveHit = { id: string; deploy: string[]; manual: string[] };
let CVE_INDEX: Map<string, CveHit> | null = null;
const cveIndex = () => {
  if (CVE_INDEX) return CVE_INDEX;
  const m = new Map<string, CveHit>();
  for (const f of VM_FIXES) {
    const kind = VM_PATCHES.includes(f) ? 'deploy' : f.kind === 'upgrade' ? 'manual' : null;
    if (!kind) continue;
    for (const id of f.cves) { const h = m.get(id) ?? { id, deploy: [], manual: [] }; h[kind].push(f.id); m.set(id, h); }
  }
  return (CVE_INDEX = m);
};
function CveLookup({ value, onPick, onClear }: { value: CveHit | null; onPick: (h: CveHit) => void; onClear: () => void }) {
  /* INLINE, beside the Filters pill (Zeni, 1 Dec 2026 — the banner was too loud): a CVE-ID box that becomes a chip. */
  const open = useVmOpen();
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(0);
  const [focus, setFocus] = useState(false);
  const query = q.trim().toUpperCase();
  const hits = useMemo(() => {
    if (query.length < 3) return [];
    const out: CveHit[] = [];
    for (const h of cveIndex().values()) { if (h.id.includes(query)) { out.push(h); if (out.length >= 8) break; } }
    return out.sort((a, b) => (a.id.startsWith(query) ? 0 : 1) - (b.id.startsWith(query) ? 0 : 1));
  }, [query]);
  const pick = (h: CveHit) => { onPick(h); setQ(''); setFocus(false); };
  if (value) {
    const nD = value.deploy.length, nM = value.manual.length;
    return (
      <span className="inline-flex h-8 items-center gap-2 rounded border border-[color:var(--detail-accent-border,#BFDBF5)] bg-[color:var(--blue-05,#F3F8FE)] pl-2 pr-1 text-[12.5px] text-[color:var(--detail-text-secondary,#64748B)]">
        <Bug size={14} className="text-[color:var(--detail-accent,#3D8BD0)]" />
        <button type="button" onClick={() => open.cve(value.id)} title="Open this CVE" className="text-[12.5px] font-medium tabular-nums text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{value.id}</button>
        <span className="whitespace-nowrap">{nD + nM === 0 ? 'no patch fixes it yet' : `${nD} deployable · ${nM} manual`}</span>
        {nD > 0 && <button type="button" onClick={() => deployPatches(value.deploy.map((id) => vmFix(id)!).filter(Boolean), undefined, value.id)} title="Deploy the patches that fix this CVE"
          className="inline-flex h-6 items-center gap-1 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] px-2 text-[12px] font-medium text-[color:var(--primary-button-text,#fff)] hover:bg-[color:var(--primary-button-hover-bg,#3478B5)]"><Wrench size={12} />Deploy {nD}</button>}
        <button type="button" onClick={onClear} aria-label="Clear the CVE filter" title="Clear" className="flex size-6 items-center justify-center rounded text-[color:var(--detail-text-muted,#7B8FA5)] hover:bg-[color:var(--page-background-color,#fff)] hover:text-[color:var(--detail-text,#364658)]"><X size={14} /></button>
      </span>
    );
  }
  return (
    <div className="relative w-[230px]">
      <Bug size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[color:var(--detail-accent,#3D8BD0)]" />
      <input value={q} onChange={(e) => { setQ(e.target.value); setHi(0); }} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setHi((x) => Math.min(x + 1, hits.length - 1)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((x) => Math.max(x - 1, 0)); }
          else if (e.key === 'Enter') { const exact = cveIndex().get(query); if (exact) pick(exact); else if (hits[hi]) pick(hits[hi]); }
          else if (e.key === 'Escape') setQ('');
        }}
        placeholder="Find patches by CVE ID" aria-label="CVE ID" title="Type or paste a CVE ID to see the patches that fix it"
        className="h-8 w-full rounded border border-[color:var(--field-border-color,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] pl-8 pr-2 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9CA3AF)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none" />
      {focus && query.length >= 3 && (
        <div className="app-menu absolute left-0 top-full z-50 mt-1 max-h-[320px] w-[340px] overflow-y-auto rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-xl">
          {hits.length === 0 && <div className="px-3 py-3 text-[12.5px] text-[color:var(--detail-text-muted,#7B8FA5)]">No patch here fixes a CVE matching “{q.trim()}”.</div>}
          {hits.map((h, k) => { const c = vmCve(h.id); return (
            <button key={h.id} type="button" onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setHi(k)} onClick={() => pick(h)}
              className={`flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] ${k === hi ? 'bg-[color:var(--detail-surface,#F5F7FA)]' : ''}`}>
              <span className="font-medium tabular-nums text-[color:var(--page-link-color,#3D8BD0)]">{h.id}</span>
              {c && <PrioDot p={c.priority} />}
              <span className="ml-auto whitespace-nowrap text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{h.deploy.length} deployable · {h.manual.length} manual</span>
            </button>
          ); })}
        </div>
      )}
    </div>
  );
}
/* the KPI cards stay on BOTH tabs (Zeni, 1 Dec 2026); on Manual Patches they are read-only (their filters are deployable ones) */
const staticCards = (cards: StatCard[]): StatCard[] => cards.map(({ filter, ...c }) => c as StatCard);

export function VmVulnerabilitiesPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const [cvesOf, setCvesOf] = useState<string | null>(null);
  const rows = useMemo(fixRows, []);
  const manual = useMemo(manualRows, []);
  const open = useVmOpen();
  const [drill] = useState(() => takeVmDrill('vm-vulnerabilities'));
  const [tab, setTab] = useState<'deployable' | 'manual'>('deployable');
  /* the manual-patch drawer belongs to this page: close it when the page goes */
  useEffect(() => () => closeVmFix(), []);
  const [cveHit, setCveHit] = useState<CveHit | null>(null);
  /* V1 | V2 (Zeni, 1 Dec 2026): V2 shows a CVEs column (first ID + "+N" hover list) in Total CVEs' place */
  const [ver, setVerS] = useState<'v1' | 'v2'>(() => { try { return localStorage.getItem('vmVulnPageVer') === 'v2' ? 'v2' : 'v1'; } catch { return 'v1'; } });
  const setVer = (v: 'v1' | 'v2') => { setVerS(v); try { localStorage.setItem('vmVulnPageVer', v); } catch { /* private mode */ } };
  const verPill = <div className="pill-track w-fit">{(['v1', 'v2'] as const).map((v) => <button key={v} type="button" aria-pressed={ver === v} onClick={() => setVer(v)}>{v.toUpperCase()}</button>)}</div>;
  const rowsShown = useMemo(() => (cveHit ? rows.filter((r) => cveHit.deploy.includes(r.id)) : rows), [rows, cveHit]);
  const manualShown = useMemo(() => (cveHit ? manual.filter((r) => cveHit.manual.includes(r.id)) : manual), [manual, cveHit]);
  const tabs = <PatchTabs tab={tab} onTab={setTab} n={{ deployable: rowsShown.length, manual: manualShown.length }} />;
  const lookup = <CveLookup value={cveHit} onPick={(h) => { setCveHit(h); if (!h.deploy.length && h.manual.length) setTab('manual'); else if (h.deploy.length) setTab('deployable'); }} onClear={() => setCveHit(null)} />;
  if (tab === 'manual') return (
    <>
    <AssetRegisterPage key="manual" titleExtra={verPill}
      activePage="vm-vulnerabilities" stackModule="vm-vulnerabilities" viewsStore="vm-manual" noun="manual patch" moduleCols="vm-manual"
      defaultViewName="Remediation" footerNoun="manual patches" rows={manualShown} recordOf={() => null}
      filterAttrs={VM_FIX_FILTER_ATTRS} quickFilters={VM_FIX_QUICK_FILTERS} layouts={['list-kpi']} buildCards={() => staticCards(fixCards(rows))} subTabs={tabs} filterExtra={lookup}
      searchFields={['x_software', 'x_category', 'x_fixedIn', 'x_cveList']}
      hideSelection moreActions={[]} onOpenRow={(t) => openVmFix({ kind: 'manual', fixId: t.id })}
      onRowAction={(t, a) => { if (a === 'manual-patch') openVmFix({ kind: 'manual', fixId: t.id }); else if (a === 'impacted-endpoints') openVmFix({ kind: 'manual', fixId: t.id, tab: 'endpoints' }); }} onNavigate={onNavigate}
    />
    <VmFixHost />
    </>
  );
  return (
    <>
    <AssetRegisterPage key={`deployable-${ver}`} subTabs={tabs} filterExtra={lookup} titleExtra={verPill}
      activePage="vm-vulnerabilities" stackModule="vm-vulnerabilities" viewsStore="vm-fix" noun="vulnerability" moduleCols={ver === 'v2' ? 'vm-fix2' : 'vm-fix'}
      defaultViewName="Remediation" footerNoun="vulnerabilities" rows={rowsShown} recordOf={() => null} initialFilters={drill}
      filterAttrs={VM_FIX_FILTER_ATTRS} quickFilters={VM_FIX_QUICK_FILTERS}
      layouts={['list-kpi']} buildCards={() => fixCards(rows)}
      searchFields={['x_kb', 'x_software', 'x_category', 'x_severity', 'x_cveList']}
      /* every row here is deployable: tick and Deploy Patch in one deployment (Zeni, 1 Dec 2026) */
      bulkActions={[{ label: 'Deploy Patch', icon: <Wrench size={13} />, onClick: (ids) => deployPatches(ids.map((id) => vmFix(id)!).filter(Boolean)) }]}
      moreActions={[]} onOpenRow={(t) => open.fix(t.id)} onNavigate={onNavigate}
      onRowAction={(t, a) => { if (a === 'exploited-cves') setCvesOf(t.id); else if (a === 'open-cve') open.cve((t as any).x_openCve); else if (a === 'deploy-patch') { const f = vmFix(t.id); if (f) deployPatches([f]); } }}
    />
    {cvesOf && <FixCvesPanel fixId={cvesOf} onClose={() => setCvesOf(null)} />}
    </>
  );
}
