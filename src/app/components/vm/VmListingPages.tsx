/* Vulnerability (New) — its three listings, each the product's shared register (AssetRegisterPage):
 * saved views, KPI cards that filter the list, quick filters, the filter builder, column selection.
 *   #/vm-endpoints        Endpoints            → opens the Endpoint detail page
 *   #/vm-cves             Detected CVEs        → opens the CVE detail page
 *   #/vm-vulnerabilities  Vulnerabilities      → opens the Vulnerability (fix action) detail page
 * Columns and KPI cards follow the reference build one for one. */
import { useEffect, useMemo, useState } from 'react';
import { AssetRegisterPage } from '../AssetRegisterPage';
import { openOnTab } from './VmShared';
import { VmFixHost } from './VmRemediation';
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
  takeVmDrill, VM_CVE_FILTER_ATTRS, VM_CVE_QUICK_FILTERS, VM_ENDPOINT_FILTER_ATTRS, VM_ENDPOINT_QUICK_FILTERS, VM_FIX_FILTER_ATTRS, VM_FIX_QUICK_FILTERS,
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
      key={JSON.stringify(drill ?? [])} titleExtra={switcher}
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
type Block = { label: string; n: number; bg: string; fg: string; c: string; rules: Rule[]; tip?: string };
type Group = { label: string; value: number; color?: string; blocks: Block[]; filter?: Rule[]; hint: string; /** A card with no slices says this under its number. */ note?: string; /** Look B2 draws this card as progress: `done` of `all` have a fix. */ fix?: { done: number; all: number; label: string; doneRules: Rule[] };
  /** Look B2: the only slices written under the rail — the critical ones, as words and a number. */ crit?: { label: string; n: number; rules: Rule[]; tip?: string; /** chip tint and figure colour (B3 / B4) */ bg?: string; fg?: string; /** the slice's own colour, as a dot before its name (B2) */ dot?: string }[] };

/* The five looks of ONE card (vmCveUi VM_KPI_UIS). Every slice is a button in all of them. */
const stop = { onKeyDown: (e: React.KeyboardEvent) => e.stopPropagation() };
const tipOf = (b: Block) => b.tip ?? `Show these ${b.n.toLocaleString()} CVEs`;
const total = (g: Group) => <div className="mt-1 text-[22px] font-semibold leading-7 tabular-nums text-[color:var(--page-text-color,#1E293B)]" style={g.color ? { color: g.color } : undefined}>{g.value.toLocaleString()}</div>;
/** A share that keeps a tiny slice visible beside a huge one (5 next to 10,017). */
const share = (b: Block, all: Block[]) => { const sum = all.reduce((n, x) => n + x.n, 0) || 1; return b.n ? Math.max(b.n / sum, 0.06) : 0; };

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
  const beside = look === 'b4' || look === 'b5' || look === 'b6';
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
    const cls = look === 'b4' ? 'px-3 text-right first:pl-0 last:pr-0'
      : `min-w-[58px] rounded-md px-2.5 py-1 text-center transition-shadow enabled:hover:shadow-[0_0_0_1.5px_var(--detail-accent,#3D8BD0)] ${look === 'b6' ? 'border border-[color:var(--detail-border,#E2E8F0)] bg-[color:var(--page-background-color,#fff)]' : ''}`;
    return (
      <div className={`flex items-end ${look === 'b4' ? 'divide-x divide-[color:var(--detail-border,#E5E7EB)]' : 'gap-1.5'}`}>
        {list.map((k) => figBtn(k, cls, <><b className="block text-[15px] font-semibold leading-5 tabular-nums" style={{ color: k.fg ?? 'var(--page-text-color,#1E293B)' }}>{k.n.toLocaleString()}</b><span className="block whitespace-nowrap text-[10.5px] leading-[14px] text-[color:var(--detail-text-secondary,#64748B)] group-enabled:group-hover:text-[color:var(--detail-accent,#3D8BD0)]">{k.label}</span></>, look === 'b5' ? { backgroundColor: k.bg ?? 'var(--detail-segment-active-bg,#F1F5F9)' } : undefined))}
      </div>
    );
  };
  if (g.fix) {
    const f = g.fix, none = f.all - f.done;
    return (
      <>
        {numRow(
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[22px] font-semibold leading-7 tabular-nums text-[color:var(--page-text-color,#1E293B)]">{f.done.toLocaleString()}</span>
            <span className="text-[12.5px] tabular-nums text-[color:var(--detail-text-muted,#7B8FA5)]">of {f.all.toLocaleString()}</span>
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
          {crit.map((k) => critBtn(k, 'inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-sm px-2 text-[11.5px] font-medium transition-shadow enabled:hover:shadow-[0_0_0_1.5px_var(--detail-accent,#3D8BD0)]', <>{k.label}<b className="text-[12.5px] font-semibold tabular-nums">{k.n.toLocaleString()}</b></>, { backgroundColor: k.bg ?? '#F1F5F9', color: k.fg ?? 'var(--detail-text,#364658)' }))}
        </div>
      </>
    );
  }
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
            <button key={b.label} type="button" disabled={!b.n} title={tipOf(b)} onClick={pick(b)} {...stop} className="group flex w-full items-center gap-2 rounded px-1 py-0.5 text-left transition-colors enabled:hover:bg-[color:var(--detail-surface,#F5F7FA)] disabled:cursor-default disabled:opacity-50">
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
            <circle cx="20" cy="20" r="15" fill="none" stroke="#EEF2F6" strokeWidth="6" />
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
  const RED = [['var(--red-30,#F4A6A0)', 'var(--detail-tag-danger-text,#7A271A)', 'var(--detail-tag-danger-text,#B42318)'], ['var(--red-20,#F8C4BF)', 'var(--detail-tag-danger-text,#912018)', 'var(--red-50,#E0584C)'], ['var(--red-20,#FBDAD7)', 'var(--detail-tag-danger-text,#B42318)', 'var(--red-40,#F0948B)'], ['var(--detail-tag-danger-bg,#FEECEA)', 'var(--detail-tag-danger-text,#B42318)', 'var(--red-20,#F8C4BF)']];
  /* The five cards (Zeni, 30 Nov 2026): Total CVEs by priority keeps its split; the other four are a count and ONE
     line saying what to do about it. */
  const exploits = rows.filter((t) => has(t, 'x_hasExploits'));
  const wildZd = wild.filter((t) => has(t, 'x_zd')).length, wildPatch = wild.filter((t) => has(t, 'x_patchAvail', 'Yes')).length;
  const notWild = exploits.filter((t) => !has(t, 'x_wild')).length;
  const urgentNoFix = noFix.filter((t) => has(t, 'x_urgentYN')).length;
  const pl = (n: number, one: string, many: string) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
  /* Number colours = the Endpoints listing's KPIs (Zeni, 30 Nov 2026): red #DC2626 = exploited / zero-day,
     orange #EA580C = high risk, amber #B45309 = needs attention, green = fixed. */
  const priorityCard: Group = { label: 'Total CVEs by Priority', value: rows.length, hint: 'Show every detected CVE',
    crit: (['P0', 'P1'] as const).map((p) => ({ label: p, n: of((t) => has(t, 'x_prio', p)), rules: [r1('x_prio', p)], bg: PRIO_TONE[p].bg, fg: PRIO_TONE[p].text, dot: PRIO_COLOR[p] })),
    blocks: PRIOS.map((p) => ({ label: p, n: of((t) => has(t, 'x_prio', p)), bg: PRIO_TONE[p].bg, fg: PRIO_TONE[p].text, c: PRIO_COLOR[p], rules: [r1('x_prio', p)] })) };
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
        { label: '30–90 days', n: wild.filter((t) => has(t, 'x_pubAge', PUB_AGE_BANDS[1]) || has(t, 'x_pubAge', PUB_AGE_BANDS[2])).length, rules: [r1('x_wild', 'Yes'), r1('x_pubAge', PUB_AGE_BANDS[1], PUB_AGE_BANDS[2])], tip: 'Exploited, and public for 30 to 90 days', bg: 'var(--detail-tag-danger-bg,#FEF3F2)', fg: 'var(--detail-tag-danger-text,#B42318)', dot: RED[1][2] },
      ],
      blocks: PUB_AGE_BANDS.map((b, i) => ({ label: ['>90d', '60–90d', '30–60d', '<30d'][i], n: wild.filter((t) => has(t, 'x_pubAge', b)).length, bg: RED[i][0], fg: RED[i][1], c: RED[i][2], rules: [r1('x_wild', 'Yes'), r1('x_pubAge', b)], tip: `Exploited, and public for ${b.toLowerCase()}` })) },
    { label: 'Zero-days', value: zd, hint: 'Show the zero-days', filter: [r1('x_zd', 'Yes')],
      /* ⚠️ No split (Zeni, 26 Nov 2026): a zero-day is one count. The card shows the number and one line. */
      blocks: [], note: 'Exploited in the wild, with no patch yet' },
    { label: 'No Fix Yet, by Priority', value: noFix.length, hint: 'Show the CVEs with no fix yet', filter: [r1('x_patchAvail', 'No')],
      fix: { done: rows.length - noFix.length, all: rows.length, label: 'have a fix', doneRules: [r1('x_patchAvail', 'Yes')] },
      blocks: [
        { label: 'P0–P2', n: noFix.filter((t) => has(t, 'x_urgentYN')).length, bg: 'var(--detail-tag-danger-bg,#FEE4E2)', fg: 'var(--detail-tag-danger-text,#912018)', c: 'var(--red-60,#DC2626)', rules: [r1('x_patchAvail', 'No'), r1('x_prio', 'P0', 'P1', 'P2')], tip: 'Urgent and nothing to deploy: needs mitigation' },
        { label: 'P3', n: noFix.filter((t) => has(t, 'x_prio', 'P3')).length, bg: PRIO_TONE.P3.bg, fg: PRIO_TONE.P3.text, c: PRIO_COLOR.P3, rules: [r1('x_patchAvail', 'No'), r1('x_prio', 'P3')] },
        { label: 'P4', n: noFix.filter((t) => has(t, 'x_prio', 'P4')).length, bg: PRIO_TONE.P4.bg, fg: PRIO_TONE.P4.text, c: PRIO_COLOR.P4, rules: [r1('x_patchAvail', 'No'), r1('x_prio', 'P4')] },
      ] },
    { label: 'Likely Exploited (EPSS 10%+)', value: likely, hint: 'Show the CVEs with an EPSS score of 10% or more', filter: [r1('x_epssBand', EPSS_BANDS[0].label, EPSS_BANDS[1].label)],
      crit: [{ label: 'EPSS 50%+', n: band(EPSS_BANDS[0].label), rules: [r1('x_epssBand', EPSS_BANDS[0].label)], tip: 'EPSS score of 50% or more', bg: 'var(--detail-tag-danger-bg,#FEE4E2)', fg: 'var(--detail-tag-danger-text,#912018)', dot: 'var(--detail-tag-danger-text,#B42318)' }],
      blocks: EPSS_BANDS.map((b, i) => ({ label: ['50%+', '10–50%', '1–10%', '<1%'][i], n: band(b.label), bg: ['var(--red-20,#F8C4BF)', 'var(--red-20,#FBDAD7)', 'var(--detail-tag-warning-bg,#FFEAD5)', '#F2F4F7'][i], fg: ['var(--detail-tag-danger-text,#912018)', 'var(--detail-tag-danger-text,#B42318)', 'var(--detail-tag-danger-text,#C4320A)', '#475467'][i], c: ['var(--detail-tag-danger-text,#B42318)', 'var(--orange-65,#EF6820)', 'var(--yellow-60,#F5B041)', '#CBD5E1'][i], rules: [r1('x_epssBand', b.label)], tip: `EPSS: ${b.label.toLowerCase()}` })) },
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
    ? { label: g.label, value: g.value.toLocaleString(), sub: g.note ?? '', valueColor: g.color, hint: g.hint, filter: g.filter }
    : { label: g.fix ? 'Fixes Available' : g.label, value: g.value, sub: '', hint: g.hint, filter: g.filter, top: look !== 'd' && look !== 'a', body: <KpiBody g={g} look={look} onPick={onPick} /> }));

};

/* Detected CVEs opens on its LIST (Zeni, 26 Nov 2026; it opened on the DASHBOARD from 25 Nov): the manager sees what needs doing
   before a table of 18,732 rows. Dashboard | List sits beside the title on both; every number on
   the dashboard opens the list already filtered, and both views open with the same split KPI cards. The list itself carries NO next-action chips,
   column or filter (Zeni, 25 Nov 2026) — actions live on the dashboard only. */
export function VmCvesPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const rows = useMemo(cveRows, []);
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
            <h1 className="text-[17px] font-semibold text-[color:var(--page-text-color,#1E293B)]">Detected Vulnerabilities</h1>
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
    <AssetRegisterPage
      key={JSON.stringify(drill ?? []) + kpi + kpiSet}
      activePage="vm-cves" stackModule="vm-cves" viewsStore="vm-cve" noun="CVE" moduleCols="vm-cve"
      defaultViewName="Detected Vulnerabilities" footerNoun="CVEs" rows={rows} recordOf={() => null} initialFilters={drill}
      filterAttrs={VM_CVE_FILTER_ATTRS} quickFilters={VM_CVE_QUICK_FILTERS}
      layouts={['list-kpi']} buildCards={() => cards} titleExtra={switcher}
      searchFields={['x_software', 'x_prio', 'x_severity']}
      hideSelection moreActions={[]} onOpenRow={(t) => open.cve(t.id)} onNavigate={onNavigate}
      onRowAction={(t, a) => { if (a === 'impacted-endpoints') { openOnTab(t.id, 'endpoints'); open.cve(t.id); } }}
    />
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
    x_pubDate: released, x_kb: fixKb(f) || '—', x_cveList: f.cves.join(' '),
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
/* The tab strip (the product's underline tabs with a count pill, Zeni's reference) — under the title bar. */
function PatchTabs({ tab, onTab, n }: { tab: 'deployable' | 'manual'; onTab: (t: 'deployable' | 'manual') => void; n: Record<'deployable' | 'manual', number> }) {
  return (
    <div className="flex flex-shrink-0 gap-6 border-b border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] px-6" role="tablist">
      {([['deployable', 'Deployable Patches'], ['manual', 'Manual Patches']] as const).map(([id, label]) => (
        <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => onTab(id)}
          className={`-mb-px flex items-center gap-2 border-b-2 py-3 text-[14px] transition-colors ${tab === id ? 'border-[color:var(--page-text-color,#1E293B)] font-medium text-[color:var(--page-text-color,#1E293B)]' : 'border-transparent text-[color:var(--detail-text-secondary,#64748B)] hover:text-[color:var(--detail-text,#364658)]'}`}>
          {label}
          <span className={`rounded-full px-2 py-px text-[12px] font-semibold tabular-nums ${tab === id ? 'bg-[color:var(--detail-segment-active-bg,#E9EDF3)] text-[color:var(--page-text-color,#1E293B)]' : 'bg-[color:var(--detail-segment-active-bg,#EEF2F7)] text-[color:var(--detail-text-secondary,#64748B)]'}`}>{n[id].toLocaleString()}</span>
        </button>
      ))}
    </div>
  );
}
export function VmVulnerabilitiesPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const rows = useMemo(fixRows, []);
  const manual = useMemo(manualRows, []);
  const open = useVmOpen();
  const [drill] = useState(() => takeVmDrill('vm-vulnerabilities'));
  const [tab, setTab] = useState<'deployable' | 'manual'>('deployable');
  /* the manual-patch drawer belongs to this page: close it when the page goes */
  useEffect(() => () => closeVmFix(), []);
  const tabs = <PatchTabs tab={tab} onTab={setTab} n={{ deployable: rows.length, manual: manual.length }} />;
  if (tab === 'manual') return (
    <>
    <AssetRegisterPage key="manual"
      activePage="vm-vulnerabilities" stackModule="vm-vulnerabilities" viewsStore="vm-manual" noun="manual patch" moduleCols="vm-manual"
      defaultViewName="Detected Vulnerability Patches" footerNoun="manual patches" rows={manual} recordOf={() => null}
      filterAttrs={VM_FIX_FILTER_ATTRS} quickFilters={VM_FIX_QUICK_FILTERS} layouts={['list']} subTabs={tabs}
      searchFields={['x_software', 'x_category', 'x_fixedIn', 'x_cveList']}
      hideSelection moreActions={[]} onOpenRow={(t) => openVmFix({ kind: 'manual', fixId: t.id })}
      onRowAction={(t, a) => { if (a === 'manual-patch') openVmFix({ kind: 'manual', fixId: t.id }); else if (a === 'impacted-endpoints') openVmFix({ kind: 'manual', fixId: t.id, tab: 'endpoints' }); }} onNavigate={onNavigate}
    />
    <VmFixHost />
    </>
  );
  return (
    <AssetRegisterPage key="deployable" subTabs={tabs}
      activePage="vm-vulnerabilities" stackModule="vm-vulnerabilities" viewsStore="vm-fix" noun="vulnerability" moduleCols="vm-fix"
      defaultViewName="Detected Vulnerability Patches" footerNoun="vulnerabilities" rows={rows} recordOf={() => null} initialFilters={drill}
      filterAttrs={VM_FIX_FILTER_ATTRS} quickFilters={VM_FIX_QUICK_FILTERS}
      layouts={['list-kpi']} buildCards={fixCards}
      searchFields={['x_kb', 'x_software', 'x_category', 'x_severity', 'x_cveList']}
      hideSelection moreActions={[]} onOpenRow={(t) => open.fix(t.id)} onNavigate={onNavigate}
    />
  );
}
