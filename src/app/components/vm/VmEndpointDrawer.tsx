/* Vulnerability (New) › Endpoint — the endpoint's detail page, a tab in the shared drawer.
 *
 * Tabs (Zeni, 25 Nov 2026): Overview (the Patch module's endpoint Overview: three gauges, OS
 * lifecycle, System Overview) · Vulnerabilities (a Vulnerabilities | Affected Software switch, as
 * in the reference) · Patches · Deployment · Audit Trail.
 *
 * ⚠️ How a row opens (Zeni, 24 Nov 2026) — the Compliance "View rule results" pattern:
 *   · the row's ACTION-column CTA ("View details" / "View vulnerabilities") opens the side panel;
 *   · a blue ID (a CVE, a PCH patch) is a LINK to that record's own page, opened as a tab here.
 * The reference build opened the side panel from the CVE id itself, which left no way to reach the
 * CVE's own page from this list. */
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Bug, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Download, Eye, Flag, Info, Layers, Package, Play, Puzzle, ShieldCheck, ShieldOff, Trash2, Wrench } from 'lucide-react';
/* the Dashboard module's quick ranges and range maths; From / To use the product's own DateField */
import { QUICK, windowFor } from '../dashboard/data/timeRanges.js';
import { DateField } from '../DateField';
import { ColumnFilterSearch, useColumnFilter } from '../ColumnFilterSearch';
import type { ColumnField } from '../ColumnFilterSearch';
import { BarListKpiCard, ColumnKpiCard } from '../OverviewKpiCards';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { deployPatches, FixAction, fixActionOf, RemediationList, VmFixHost } from './VmRemediation';
import { openVmFix, useVmDeployments, vmDepBuckets } from './vmDeployStore';
import { AuditTrailsTabContent } from '../AuditTrailsTabContent';
import type { AuditEntry } from '../AuditTrailsTabContent';
import { HeaderCopyButton } from '../HeaderCopyButton';
import { StatsCardsRow } from '../AssetStatsRow';
import { Paginated } from '../Paginated';
import { cardActive, cardToggle, matchesFilter, matchesSearch, NoMatch, TabListToolbar } from '../ComplianceTabFilter';
import type { StatCard } from '../AssetStatsRow';
import type { FilterValue } from '../ComplianceTabFilter';
import { BulkMenuBar } from '../AssetRegisterPage';
import { VmExceptionPanel } from './VmExceptionPanel';
import { endpointsOf, exceptedPairs, removeVmException, useVmExceptions, validityOf } from './vmExceptions';
import { FoldBox } from './VmShared';
import { DeployBulkBar, cvssColor, GridExport, PatchEmpty, Card, Cvss, Empty, extLink, FactGrid, IconQuickFilter, IdLink, kpi, mono, PrioDot, PrioPill, PropCard, RowCta, RowIcon, TabSearch, Tag, td, tdMuted, th, useShellTab, ViewPills, VmDetailShell, VmSidePanel } from './VmShared';
import type { ShellTab, StackProps } from './VmShared';
import { CveTimeline, epssText, ExploitList, useVmOpen } from './VmCveParts';
import {
  ago, cveTitle, endpointFixes, FIX_CATEGORY, fixKb, fmtDay, fmtPct, fmtStamp, isZeroDay, PRIO_COLOR, PRIO_NAME, PRIO_ORDER, prioLabel, PRIOS, sevLabel,
  auditStamp, softwareRows, VM_DATA_UPDATED, VM_ENDPOINTS, vmCve, vmEndpoint, vmFixByKey, vmSoftware,
} from './vmData';
import type { Prio, VmEndpoint, VmFinding, VmFix, VmSoftware } from './vmData';

type Tab = 'overview' | 'findings' | 'fixes' | 'deployment' | 'audit';
type PanelView = { kind: 'finding'; id: string } | { kind: 'software'; id: string };

const zdLabel = (k?: string) => ({
  active_no_fix: 'Yes: exploited, no fix available',
  exploited_before_patch: 'No (N-day): exploited before its patch shipped; a fix exists now',
  disclosed_before_patch: 'No (N-day): disclosed before its patch shipped; a fix exists now',
} as Record<string, string>)[k ?? ''] ?? '';
const fixState = (f: VmFinding) => {
  if (f.status === 'unfixed') return 'No fix yet';
  if (f.fixedVersion || f.fixKb) return 'Fix available';
  const fx = vmFixByKey(f.fixKey);
  return fx && fx.kind !== 'no_fix' ? 'Fix available' : 'No fix yet';
};
/* Header colours: red = act on it, orange = watch it, green = nothing there. */
const RED = 'var(--detail-tag-danger-text,#B42318)', ORANGE = 'var(--detail-tag-danger-text,#C4320A)', GREEN = 'var(--green-70,#15803D)';
const TOTAL_COLOR: Record<Prio, string> = { P0: 'var(--detail-tag-danger-text,#912018)', P1: 'var(--red-60,#DC2626)', P2: ORANGE, P3: 'var(--detail-tag-warning-text,#B54708)', P4: 'var(--detail-text,#364658)' };
const days = (t?: string) => { const d = ago(t); return d === 'today' ? 'today' : d; };
const prioOpts = (ps: Prio[]) => ps.map((p) => ({ value: p, label: prioLabel(p), dot: PRIO_COLOR[p] }));

/** An Overview gauge — the Patch module's endpoint Overview card: icon · label · "View more", a
 *  donut with its total, and the legend beside it. */
function Gauge({ icon, color, label, segs, onMore }: { icon: React.ReactNode; color: string; label: string; segs: { label: string; value: number; color: string }[]; onMore: () => void }) {
  const total = segs.reduce((n, s) => n + s.value, 0);
  const R = 2 * Math.PI * 40; let acc = 0;
  return (
    <div className="rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] p-4 transition-shadow hover:shadow-sm">
      <div className="flex items-center gap-2">
        <span className="flex size-7 flex-shrink-0 items-center justify-center rounded" style={{ backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`, color }}>{icon}</span>
        <span className="text-[13px] text-[color:var(--detail-text-secondary,#64748B)]">{label}</span>
        <button type="button" onClick={onMore} className="ml-auto flex flex-shrink-0 items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">View more<ChevronRight size={14} /></button>
      </div>
      <div className="mt-3 flex items-center gap-4">
        <div className="relative size-[116px] flex-shrink-0">
          <svg viewBox="0 0 100 100" className="size-[116px] -rotate-90">
            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--detail-border-soft,#F1F5F9)" strokeWidth="16" />
            {segs.map((s) => { const len = (s.value / Math.max(total, 1)) * R, off = -(acc / Math.max(total, 1)) * R; acc += s.value; return <circle key={s.label} cx="50" cy="50" r="40" fill="none" stroke={s.color} strokeWidth="16" strokeDasharray={`${len} ${R - len}`} strokeDashoffset={off} />; })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[18px] font-semibold leading-none tabular-nums text-[color:var(--detail-text,#364658)]">{total.toLocaleString()}</span>
            <span className="mt-0.5 text-[10px] text-[color:var(--detail-text-muted,#7B8FA5)]">Total</span>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          {segs.map((s) => (
            <div key={s.label} className="flex items-center gap-2">
              <span className="size-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="min-w-0 flex-1 truncate text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{s.label}</span>
              <span className="flex-shrink-0 text-[13px] font-semibold tabular-nums text-[color:var(--detail-text,#364658)]">{s.value.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The Fix Available KPI's body — the Detected CVEs listing's B2 fix card: "N of M", one green
 *  progress bar, and how many have no fix. */
function FixProgress({ done, all }: { done: number; all: number }) {
  const none = all - done;
  return (
    <>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="text-[22px] font-semibold leading-7 tabular-nums text-[color:var(--page-text-color,#1E293B)]">{done.toLocaleString()}</span>
        <span className="text-[12.5px] tabular-nums text-[color:var(--detail-text-muted,#7B8FA5)]">of {all.toLocaleString()}</span>
        {/* the breakdown line lives in this info icon (Zeni, 27 Nov 2026) — the card keeps its neighbours' height */}
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild><span tabIndex={0} aria-label="What the bar shows" onClick={(ev) => ev.stopPropagation()} className="ml-auto inline-flex self-center text-[color:var(--detail-text-faint,#94A3B8)] hover:text-[color:var(--detail-accent,#3D8BD0)]"><Info size={14} /></span></TooltipTrigger>
          <TooltipContent side="top"><span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-[color:var(--green-60-fill,#16A34A)]" />{done.toLocaleString()} have a fix<span className="mx-1 opacity-50">·</span><b className="font-semibold">{none.toLocaleString()}</b> with no fix</span></TooltipContent>
        </Tooltip>
      </div>
      <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[color:var(--neutral-lighter,#E5E7EB)]"><i className="block h-full rounded-full bg-[color:var(--green-60-fill,#16A34A)]" style={{ width: `${all ? (done / all) * 100 : 0}%` }} /></div>
    </>
  );
}

/* ── Affected Software › the 4th KPI: the software split BY TYPE (Zeni, 26 Nov 2026) ──
   One count tile per type — FINAL (it was T3 of three drawings; the split bar and the two-column
   list were dropped). A tile is a button: it filters the list to that type. The tiles wrap onto a
   second row before a name is ever cut. */
const TYPE_COLORS = ['var(--info-color,#3D8BD0)', 'var(--purple-60,#8B5CF6)', 'var(--orange-50,#D97706)', 'var(--teal-70,#0D9488)', 'var(--detail-text-muted,#64748B)', 'var(--magenta-60,#DB2777)', 'var(--lime-60,#65A30D)'];
function TypeKpi({ types, value, onPick }: { types: { name: string; n: number }[]; value: string[]; onPick: (t: string) => void }) {
  const on = (t: string) => value.includes(t);
  /* up to four types share the card's width; more show THREE at a time with an arrow to the next three (no scroll,
     no room kept for a scrollbar, so the card's top and bottom padding match — Zeni, 27 Nov 2026). A cut name shows
     in full on hover. */
  const PER = 3;
  const paged = types.length > 4;
  const pages = paged ? Math.ceil(types.length / PER) : 1;
  const [page, setPage] = useState(0);
  const p = Math.min(page, pages - 1);
  const shown = paged ? types.slice(p * PER, p * PER + PER) : types;
  const cols = paged ? PER : types.length;
  const arrow = (dir: -1 | 1) => (
    <button type="button" aria-label={dir < 0 ? 'Previous types' : 'Next types'} onClick={() => setPage(p + dir)}
      className="flex w-5 flex-shrink-0 items-center justify-center self-stretch rounded text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F1F5F9)] hover:text-[color:var(--detail-accent,#3D8BD0)]">
      {dir < 0 ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
    </button>
  );
  return (
    <div className="mt-1.5 flex gap-1" onClick={(ev) => ev.stopPropagation()}>
      {paged && p > 0 && arrow(-1)}
      <div className="grid min-w-0 flex-1 gap-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {shown.map((t) => {
          const i = types.indexOf(t);
          return (
            <Tooltip key={t.name} delayDuration={0}>
              <TooltipTrigger asChild>
                <button type="button" aria-pressed={on(t.name)} aria-label={`Show only ${t.name}`} onClick={() => onPick(t.name)} className={`min-w-0 rounded border px-1.5 py-1.5 text-center transition-colors ${on(t.name) ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-pill-bg,#EBF5FF)]' : 'border-transparent bg-[color:var(--detail-surface,#F6F8FA)] hover:border-[color:var(--detail-accent,#3D8BD0)]'}`}>
                  <span className="block text-[15px] font-semibold leading-5 tabular-nums" style={{ color: TYPE_COLORS[i % TYPE_COLORS.length] }}>{t.n}</span>
                  <span className="mt-0.5 block truncate text-[10.5px] leading-[1.25] text-[color:var(--detail-text-secondary,#64748B)]">{t.name}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">{t.name} · {t.n} software</TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      {paged && p < pages - 1 && arrow(1)}
    </div>
  );
}

/* ── Overview › Vulnerabilities Over Time ─────────────────────────────────────
   One series per kind of vulnerability the product names, switched on and off from the checkboxes
   on the right; it opens on All alone. REAL data: a day's value is how many of this endpoint's
   findings had been first found by that day. ⚠️ The scan keeps a first-found date, not a daily
   history, so a count only ever rises — a fixed finding is not shown leaving (Zeni: keep it real).
   Soft, muted colours and thin lines (Zeni, 26 Nov 2026: the first version read as a cartoon).
   The DATE FILTER (TrendRange) is the Audit Trail's Filter popup — From / To on the product's DateField — plus the dashboard's quick ranges; it opens on
   Last 30 days. Findings first found before the range are the line's starting value.
   Seven drawings to compare, on the G1…G7 pill in the card's header:
     G1 Smooth · G2 Steps · G3 Stacked areas · G4 Line with dots        — running totals
     G5 Rows      one slim chart per ticked series, each on its OWN scale (3 next to 1,095 both read)
     G6 Daily new bars: how many were first found each day (ticked priorities stacked)
     G7 Heatmap   a row per ticked series, a cell per day, darker = more found that day
   Two more after Zeni's Grafana reference (26 Nov 2026), in our light theme and soft colours:
     G8 Stat tiles  one tile per ticked series: its number, large, over its own sparkline
     G9 Mirror      with a fix ABOVE the axis, with no fix BELOW it (a fixed pair, not the checkboxes)
   G4 also gained Grafana's soft fill under every line.
   ⚠️ ONE COMMON GRAPH (Zeni, 26 Nov 2026): every option except G9 draws ALL the ticked values inside one
   shared plot — the per-value charts (G5 rows, G7 heatmap rows, G8 tiles) were replaced:
     G5 = each ticked value as a line on its OWN scale (% of its total), all in the one plot
     G7 = new per day as bars side by side, one per ticked value
     G8 = the ticked values' numbers, large, in a strip over the one chart (G4's gradient lines, no dots) */
type TrendUi = 'g1' | 'g2' | 'g3' | 'g4' | 'g5' | 'g6' | 'g7' | 'g8' | 'g9';
const TREND_UIS: { id: TrendUi; name: string }[] = [
  { id: 'g1', name: 'Smooth lines' }, { id: 'g2', name: 'Stepped lines' }, { id: 'g3', name: 'Stacked areas' }, { id: 'g4', name: 'Line with dots' },
  { id: 'g5', name: 'Each line on its own scale (% of its total)' }, { id: 'g6', name: 'New per day (stacked bars)' }, { id: 'g7', name: 'New per day (bars side by side)' },
  { id: 'g8', name: 'Big numbers over the chart' }, { id: 'g9', name: 'Mirror: with a fix above, no fix below' },
];
type TrendKey = 'all' | Prio | 'kev' | 'xp' | 'fix';
const TREND_SERIES: { key: TrendKey; label: string; color: string }[] = [
  { key: 'all', label: 'All Vulnerabilities', color: 'var(--indigo-40,#7FA8D6)' },
  { key: 'P0', label: PRIO_NAME.P0, color: 'var(--purple-40,#9B87C9)' },
  { key: 'P1', label: PRIO_NAME.P1, color: 'var(--orange-40,#E89A6B)' },
  { key: 'P2', label: PRIO_NAME.P2, color: 'var(--orange-40,#E5B078)' },
  { key: 'P3', label: PRIO_NAME.P3, color: 'var(--yellow-20,#D3C489)' },
  { key: 'P4', label: PRIO_NAME.P4, color: 'var(--border-color-hover,#B4BECB)' },
  { key: 'kev', label: 'Exploited (KEV)', color: 'var(--indigo-40,#A593CC)' },
  { key: 'xp', label: 'Known exploits', color: 'var(--teal-40,#7DB8BC)' },
  { key: 'fix', label: 'Fix available', color: 'var(--green-20,#8CC29A)' },
];
const STACK_ORDER = ['P4', 'P3', 'P2', 'P1', 'P0'];
/* A daily chart has no use for "Last 5 minutes": only the day-or-longer quick ranges are offered. */
const DAY_RANGES = (QUICK as { k: string; label: string; mins?: number }[]).filter((q) => !q.mins);
function TrendRange({ value, onPick }: { value: string; onPick: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(''); const [to, setTo] = useState(''); const [err, setErr] = useState('');
  const apply = () => {
    if (!from || !to) { setErr('Pick both a From and a To date'); return; }
    const a = new Date(from), b = new Date(to);
    if (isNaN(a.getTime()) || isNaN(b.getTime())) { setErr('Pick both a From and a To date'); return; }
    if (a > b) { setErr('From has to come before To'); return; }
    const d = (x: Date) => `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}/${String(x.getFullYear()).slice(2)}`;
    onPick(`${d(a)} – ${d(b)}`); setOpen(false);
  };
  return (
    <div className="relative ml-auto">
      <button type="button" title="Change the date range" aria-haspopup="dialog" aria-expanded={open} onClick={() => { setErr(''); setOpen((o) => !o); }}
        className={`inline-flex h-8 items-center gap-1.5 rounded border bg-[color:var(--page-background-color,#fff)] px-2.5 text-[13px] text-[color:var(--default-button-text,#364658)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)] ${open ? 'border-[color:var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--default-button-border,#DFE5ED)]'}`}>
        <CalendarDays size={14} className="text-[color:var(--detail-text-muted,#7B8FA5)]" />{value}<ChevronDown size={14} className="text-[color:var(--detail-text-muted,#7B8FA5)]" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div role="dialog" aria-label="Date range" className="absolute right-0 top-full z-50 mt-2 flex w-[500px] rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--dropdown-background,#fff)] shadow-lg">
            <div className="min-w-0 flex-1 p-4">
              <h4 className="mb-3 text-[15px] font-semibold text-[color:var(--detail-accent,#3D8BD0)]">Date range</h4>
              <div className="space-y-3">
                <div><label className="mb-1 block text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">From</label><DateField mode="datetime" value={from} onChange={(v) => { setFrom(v); setErr(''); }} /></div>
                <div><label className="mb-1 block text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">To</label><DateField mode="datetime" value={to} min={from || undefined} onChange={(v) => { setTo(v); setErr(''); }} /></div>
              </div>
              {err && <p className="mt-2 text-[12px] text-[color:var(--detail-tag-danger-text,#B42318)]">{err}</p>}
              <div className="mt-4 flex items-center justify-end gap-2 border-t border-[color:var(--detail-border-soft,#F0F1F3)] pt-3">
                <button type="button" onClick={() => { setFrom(''); setTo(''); setErr(''); }} className="rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 py-1.5 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">Clear</button>
                <button type="button" onClick={apply} className="rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3 py-1.5 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#2F7AB8)] hover:[--on-fill:var(--primary-button-text,#fff)]">Apply</button>
              </div>
            </div>
            <div className="w-[190px] flex-shrink-0 border-l border-[color:var(--detail-border-soft,#F0F1F3)] p-2">
              <div className="px-2 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--detail-text-muted,#7B8FA5)]">Quick ranges</div>
              {DAY_RANGES.map((q) => (
                <button key={q.k} type="button" onClick={() => { onPick(q.label); setOpen(false); }} className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[13px] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] ${value === q.label ? 'bg-[color:var(--detail-surface,#F5FAFF)] font-medium text-[color:var(--detail-accent,#3D8BD0)]' : 'text-[color:var(--detail-text,#364658)]'}`}>
                  {q.label}{value === q.label && <Check size={14} />}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
function VulnTrend({ ep }: { ep: VmEndpoint }) {
  const [on, setOn] = useState<string[]>(['all']);
  const [hover, setHover] = useState<number | null>(null);
  const [range, setRange] = useState('Last 30 days');
  /* ⚠️ G4 (line with dots, gradient fill) is FINAL (Zeni, 27 Nov 2026): the G1…G9 pill is gone and the stored
     choice is ignored. The other drawings stay built — set `ui` to bring one back. */
  const ui = 'g4' as TrendUi;
  void TREND_UIS;
  const data = useMemo(() => {
    const DAY = 864e5, day = (t?: string | Date) => { const d = t ? new Date(t) : null; return d && !isNaN(d.getTime()) ? Math.floor(d.getTime() / DAY) : null; };
    const scan = day(ep.scannedAt) ?? Math.floor(Date.now() / DAY);
    const w = windowFor(range);
    const end = day(w.end) ?? scan; let start = day(w.start) ?? end - 29; if (end - start < 1) start = end - 1;   /* a daily chart needs two days */
    const n = end - start + 1;
    const add: Record<string, number[]> = {}, base: Record<string, number> = {};
    for (const sr of TREND_SERIES) { add[sr.key] = new Array(n).fill(0); base[sr.key] = 0; }
    for (const x of ep.findings) {
      const c = vmCve(x.cve), d = Math.min(day(x.firstSeen) ?? scan, scan);
      if (d > end) continue;
      const keys = ['all', x.priority, ...(c?.kev ? ['kev'] : []), ...((c?.exploits?.length ?? 0) || (c?.exploitCount ?? 0) ? ['xp'] : []), ...(fixState(x) === 'Fix available' ? ['fix'] : [])];
      for (const k of keys) { if (d < start) base[k]++; else add[k][d - start]++; }
    }
    const cum: Record<string, number[]> = {};
    for (const sr of TREND_SERIES) { let acc = base[sr.key]; cum[sr.key] = add[sr.key].map((v) => (acc += v)); }
    return { n, add, cum, date: (i: number) => new Date((start + i) * DAY) };
  }, [ep, range]);
  const N = data.n, last = N - 1;
  const shown = TREND_SERIES.filter((sr) => on.includes(sr.key));
  const color = (k: string) => TREND_SERIES.find((sr) => sr.key === k)!.color;
  const daily = ui === 'g6' || ui === 'g7';
  /* G3 stacks the ticked priorities' running totals; G6 stacks their daily new (or, with none ticked, the first ticked series). */
  const stackKeys = ui === 'g3' || ui === 'g6' ? STACK_ORDER.filter((k) => on.includes(k)) : [];
  const barKeys = ui === 'g6' ? (stackKeys.length ? stackKeys : shown.slice(0, 1).map((sr) => sr.key as string)) : ui === 'g7' ? shown.map((sr) => sr.key as string) : [];
  const lines = daily ? [] : shown.filter((sr) => !stackKeys.includes(sr.key));
  /* What a line plots: the running total — or, in G5, that total as a share of the series' own latest value. */
  const lv = (k: string) => (ui === 'g5' ? data.cum[k].map((v) => (v / Math.max(1, data.cum[k][last])) * 100) : data.cum[k]);
  const max = ui === 'g5' ? 100
    : ui === 'g6' ? Math.max(1, ...Array.from({ length: N }, (_, i) => barKeys.reduce((t, k) => t + data.add[k][i], 0)))
    : ui === 'g7' ? Math.max(1, ...barKeys.map((k) => Math.max(...data.add[k])))
    : Math.max(1, stackKeys.reduce((t, k) => t + data.cum[k][last], 0), ...lines.map((sr) => data.cum[sr.key][last]));
  const nice = (() => { const pow = 10 ** Math.floor(Math.log10(max)); const m = max / pow; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow; })();
  const W = 800, H = 220;
  const x = (i: number) => (N > 1 ? (i / last) * W : W / 2), y = (v: number) => H - (v / nice) * H;
  /* A path through the days: curved (flat tangents at each day, so it never overshoots), stepped or straight. */
  const pathOf = (vals: number[], xf: (i: number) => number, yf: (v: number) => number) => vals.map((v, i) => {
    if (!i) return `M${xf(0).toFixed(1)},${yf(v).toFixed(1)}`;
    if (ui === 'g2') return `H${xf(i).toFixed(1)}V${yf(v).toFixed(1)}`;
    if (ui === 'g4') return `L${xf(i).toFixed(1)},${yf(v).toFixed(1)}`;
    const mid = ((xf(i - 1) + xf(i)) / 2).toFixed(1);
    return `C${mid},${yf(vals[i - 1]).toFixed(1)} ${mid},${yf(v).toFixed(1)} ${xf(i).toFixed(1)},${yf(v).toFixed(1)}`;
  }).join('');
  const path = (vals: number[]) => pathOf(vals, x, y);
  const fmt = (d: Date) => `${String(d.getUTCDate()).padStart(2, '0')} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]}`;
  const ticks = [...new Set([0, 1, 2, 3, 4, 5].map((k) => Math.round((k / 5) * last)))];
  const at = hover ?? last;
  const pct = (i: number) => (N > 1 ? (i / last) * 100 : 50);
  const move = (ev: React.MouseEvent) => { const r = ev.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(last, Math.round(((ev.clientX - r.left) / r.width) * last)))); };
  let stackBase = new Array(N).fill(0) as number[];
  const bands = ui === 'g3' ? stackKeys.map((k) => { const lower = stackBase, upper = stackBase.map((b, i) => b + data.cum[k][i]); stackBase = upper; return { k, lower, upper }; }) : [];
  const tip = (list: { key: string; label: string; color: string }[], val: (k: string) => number, head: string) => hover !== null && list.length > 0 && (
    <div className={`pointer-events-none absolute top-1 z-10 min-w-[170px] whitespace-nowrap rounded-md border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--dropdown-background,#fff)] px-3 py-2 text-[11.5px] text-[color:var(--detail-text,#364658)] shadow-[0_4px_14px_rgba(15,23,42,0.08)] ${pct(at) > 60 ? '-translate-x-full' : ''}`} style={{ left: `calc(${pct(at)}% + ${pct(at) > 60 ? -12 : 12}px)` }}>
      <div className="mb-1 text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{fmt(data.date(at))}{head}</div>
      {list.map((sr) => <div key={sr.key} className="flex items-center gap-1.5 py-px"><span className="size-2 rounded-full" style={{ backgroundColor: sr.color }} />{sr.label}<b className="ml-auto pl-4 font-semibold tabular-nums">{val(sr.key).toLocaleString()}</b></div>)}
    </div>
  );
  const axisX = <div className="relative mt-2 h-4">{ticks.map((i) => <span key={i} className="absolute -translate-x-1/2 whitespace-nowrap text-[10px] text-[color:var(--detail-text-faint,#A3AEBD)]" style={{ left: `${pct(i)}%` }}>{fmt(data.date(i))}</span>)}</div>;
  const none = <div className="flex h-[220px] items-center justify-center text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">Tick a type on the right to draw it.</div>;

  return (
    <div className="mt-4 rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)]">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[color:var(--detail-border,#E5E7EB)] px-5 py-3">
        <h3 className="flex items-center gap-1.5 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Vulnerabilities Over Time
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild><button type="button" aria-label="About this chart" className="inline-flex text-[color:var(--detail-text-faint,#94A3B8)] hover:text-[color:var(--detail-accent,#3D8BD0)]"><Info size={14} /></button></TooltipTrigger>
            <TooltipContent side="top" className="max-w-[300px] text-wrap">{daily ? 'First found on each day' : ui === 'g5' ? 'Each line on its own scale: 100% is its total today' : 'Found so far, by the day each was first found'}</TooltipContent>
          </Tooltip>
        </h3>
        <TrendRange value={range} onPick={(v) => { setRange(v); setHover(null); }} />
      </div>
      <div className="flex flex-col gap-6 p-5 @3xl:flex-row">
        <div className="min-w-0 flex-1">
          {/* ── every option but G9: ONE plot holding all the ticked values ── */}
          {ui !== 'g9' && (shown.length === 0 ? none : (
            <div className="ml-10">
              {/* G8: the ticked values' numbers, large, over the chart */}
              {ui === 'g8' && (
                <div className="-ml-10 mb-4 flex flex-wrap gap-x-8 gap-y-3">
                  {shown.map((sr) => { const vals = data.cum[sr.key], gained = vals[last] - (vals[0] - data.add[sr.key][0]); return (
                    <div key={sr.key} className="min-w-[96px]">
                      <div className="flex items-center gap-1.5 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]"><span className="size-2 rounded-full" style={{ backgroundColor: sr.color }} />{sr.label}</div>
                      <div className="text-[26px] font-semibold leading-8 tabular-nums" style={{ color: sr.color, filter: 'brightness(0.78) saturate(1.25)' }}>{vals[at].toLocaleString()}</div>
                      <div className="text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{hover !== null ? `on ${fmt(data.date(at))}` : gained > 0 ? `+${gained.toLocaleString()} in this range` : 'no change in this range'}</div>
                    </div>
                  ); })}
                </div>
              )}
              <div className="relative h-[220px]" onMouseMove={move} onMouseLeave={() => setHover(null)}>
                {[0, 0.25, 0.5, 0.75, 1].map((k) => <span key={k} className="absolute -left-10 w-8 -translate-y-1/2 text-right text-[10px] tabular-nums text-[color:var(--detail-text-faint,#A3AEBD)]" style={{ top: `${(1 - k) * 100}%` }}>{Math.round(nice * k).toLocaleString()}{ui === 'g5' ? '%' : ''}</span>)}
                <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
                  {[0, 0.25, 0.5, 0.75].map((k) => <line key={k} x1="0" x2={W} y1={H * k} y2={H * k} stroke="var(--detail-border-soft,#EEF1F5)" strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />)}
                  <line x1="0" x2={W} y1={H} y2={H} stroke="var(--detail-border-soft,#DFE5ED)" vectorEffect="non-scaling-stroke" />
                  {bands.map((b) => (
                    <g key={b.k}>
                      <path d={`${path(b.upper)}${b.lower.map((_, i, a) => `L${x(a.length - 1 - i).toFixed(1)},${y(a[a.length - 1 - i]).toFixed(1)}`).join('')}Z`} fill={color(b.k)} opacity="0.45" />
                      <path d={path(b.upper)} fill="none" stroke={color(b.k)} strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
                    </g>
                  ))}
                  {lines.map((sr) => {
                    const line = path(lv(sr.key));
                    /* G4: each line's area is a gradient — strongest right under the line, fading out toward the axis (Zeni, 26 Nov 2026). */
                    if (ui === 'g4' || ui === 'g8') return <g key={sr.key}><defs><linearGradient id={`vt-${sr.key}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y(Math.max(...data.cum[sr.key]))} y2={H}><stop offset="0" stopColor={sr.color} stopOpacity="0.5" /><stop offset="1" stopColor={sr.color} stopOpacity="0.03" /></linearGradient></defs><path d={`${line}L${W},${H}L0,${H}Z`} fill={`url(#vt-${sr.key})`} /><path d={line} fill="none" stroke={sr.color} strokeWidth="1.75" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" /></g>;
                    return <g key={sr.key}>{sr.key === 'all' && ui !== 'g3' && <path d={`${line}L${W},${H}L0,${H}Z`} fill={sr.color} opacity="0.1" />}<path d={line} fill="none" stroke={sr.color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" /></g>;
                  })}
                </svg>
                {/* G6: one bar per day (the ticked priorities stacked) · G7: one bar per ticked value, side by side */}
                {daily && (
                  <div className="absolute inset-0 flex items-end" style={{ gap: N > 45 ? 1 : 3 }}>
                    {Array.from({ length: N }, (_, i) => (
                      <div key={i} className={`flex h-full min-w-0 flex-1 ${ui === 'g7' ? 'items-end gap-px' : 'flex-col-reverse'} ${hover === i ? 'opacity-100' : hover === null ? 'opacity-100' : 'opacity-50'}`}>
                        {barKeys.map((k, j) => <i key={k} className={`block ${ui === 'g7' ? 'min-w-0 flex-1 rounded-t-[2px]' : `w-full ${j === barKeys.length - 1 ? 'rounded-t-[2px]' : ''}`}`} style={{ height: `${(data.add[k][i] / nice) * 100}%`, backgroundColor: color(k) }} />)}
                      </div>
                    ))}
                  </div>
                )}
                {/* G4: a dot on every day (spans, not SVG circles — the SVG is stretched, so a circle would be an oval) */}
                {ui === 'g4' && N <= 62 && lines.map((sr) => data.cum[sr.key].map((v, i) => <span key={`${sr.key}${i}`} className="pointer-events-none absolute size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-[color:var(--page-background-color,#fff)]" style={{ left: `${pct(i)}%`, top: `${(y(v) / H) * 100}%`, backgroundColor: sr.color }} />))}
                {hover !== null && !daily && <span className="pointer-events-none absolute inset-y-0 w-px bg-[color:var(--border-color-hover,#D5DCE5)]" style={{ left: `${pct(at)}%` }} />}
                {hover !== null && lines.map((sr) => <span key={sr.key} className="pointer-events-none absolute z-[1] size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] bg-[color:var(--page-background-color,#fff)]" style={{ left: `${pct(at)}%`, top: `${(y(lv(sr.key)[at]) / H) * 100}%`, borderColor: sr.color }} />)}
                {daily
                  ? tip(TREND_SERIES.filter((sr) => barKeys.includes(sr.key)), (k) => data.add[k][at], ' · first found that day')
                  : tip(shown, (k) => data.cum[k][at], '')}
              </div>
              {axisX}
            </div>
          ))}

          {/* ── G9: mirror — found with a fix above the axis, with no fix below it ── */}
          {ui === 'g9' && (() => {
            const up = data.cum.fix, down = data.cum.all.map((v, i) => v - data.cum.fix[i]);
            const top = Math.max(1, up[last], down[last]);
            const pow = 10 ** Math.floor(Math.log10(top)), m = top / pow, lim = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow;
            const mid = H / 2, yUp = (v: number) => mid - (v / lim) * mid, yDn = (v: number) => mid + (v / lim) * mid;
            const a = pathOf(up, x, yUp), b = pathOf(down, x, yDn);
            const UP = 'var(--green-20,#8CC29A)', DN = 'var(--red-40,#DE8F81)';
            return (
              <div className="ml-10">
                <div className="relative h-[220px]" onMouseMove={move} onMouseLeave={() => setHover(null)}>
                  {[1, 0.5, 0, -0.5, -1].map((k) => <span key={k} className="absolute -left-10 w-8 -translate-y-1/2 text-right text-[10px] tabular-nums text-[color:var(--detail-text-faint,#A3AEBD)]" style={{ top: `${(1 - k) * 50}%` }}>{Math.round(lim * Math.abs(k)).toLocaleString()}</span>)}
                  <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
                    {[0, 0.25, 0.75, 1].map((k) => <line key={k} x1="0" x2={W} y1={H * k} y2={H * k} stroke="var(--detail-border-soft,#EEF1F5)" strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />)}
                    <path d={`${a}L${W},${mid}L0,${mid}Z`} fill={UP} opacity="0.3" /><path d={a} fill="none" stroke={UP} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                    <path d={`${b}L${W},${mid}L0,${mid}Z`} fill={DN} opacity="0.3" /><path d={b} fill="none" stroke={DN} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                    <line x1="0" x2={W} y1={mid} y2={mid} stroke="var(--border-color-hover,#CBD5E1)" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <span className="pointer-events-none absolute left-2 top-1 text-[11px] font-medium text-[color:var(--green-70,#5E9A6F)]">With a fix</span>
                  <span className="pointer-events-none absolute bottom-1 left-2 text-[11px] font-medium text-[color:var(--red-40,#B8695C)]">No fix yet</span>
                  {hover !== null && <span className="pointer-events-none absolute inset-y-0 w-px bg-[color:var(--border-color-hover,#D5DCE5)]" style={{ left: `${pct(at)}%` }} />}
                  {hover !== null && [[yUp(up[at]), UP], [yDn(down[at]), DN]].map(([yy, c]) => <span key={c as string} className="pointer-events-none absolute z-[1] size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] bg-[color:var(--page-background-color,#fff)]" style={{ left: `${pct(at)}%`, top: `${((yy as number) / H) * 100}%`, borderColor: c as string }} />)}
                  {tip([{ key: 'up', label: 'With a fix', color: UP }, { key: 'down', label: 'No fix yet', color: DN }], (k) => (k === 'up' ? up[at] : down[at]), '')}
                </div>
                {axisX}
              </div>
            );
          })()}

        </div>
        <div className="flex flex-shrink-0 flex-col justify-center @3xl:w-[220px] @3xl:border-l @3xl:border-[color:var(--detail-border-soft,#EEF1F5)] @3xl:pl-4">
          {ui === 'g9' && <p className="mb-1.5 px-2 text-[11.5px] leading-[1.45] text-[color:var(--detail-text-muted,#7B8FA5)]">This chart always compares "with a fix" and "no fix yet". The ticks below apply to the other charts.</p>}
          {TREND_SERIES.map((sr) => {
            const checked = on.includes(sr.key), total = data.cum[sr.key][last];
            return (
              <label key={sr.key} className="flex cursor-pointer items-center gap-2 rounded px-2 py-[5px] text-[12.5px] text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F7F9FB)]">
                <input type="checkbox" checked={checked} onChange={() => setOn((v) => (checked ? v.filter((k) => k !== sr.key) : [...v, sr.key]))} className="sr-only" />
                <span className="flex size-3.5 flex-shrink-0 items-center justify-center rounded-[3px] border" style={{ borderColor: checked ? sr.color : 'var(--detail-border,#CBD5E1)', backgroundColor: checked ? sr.color : '#fff' }}>{checked && <svg viewBox="0 0 12 12" className="size-2.5"><path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}</span>
                <span className={`min-w-0 flex-1 truncate ${checked ? '' : 'text-[color:var(--detail-text-muted,#7B8FA5)]'}`}>{sr.label}</span>
                <span className="flex-shrink-0 text-[12px] tabular-nums text-[color:var(--detail-text-muted,#7B8FA5)]">{total.toLocaleString()}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** The software side panel's list of vulnerabilities: one box that searches every column, and
 *  filters by a column (click it: field → is / contains → value). */
/* ── Components (Zeni, 30 Nov 2026): a CVE matched on something INSIDE a program (OpenSSL in OneDrive, curl in
   Git) rather than the program itself. One row per component + version.
   ⚠️ SAMPLE: the scan names the component and its version, nothing more — Kind is read from the name and
   Location is the program's own install path. Replace both when the backend sends them. */
export interface VmComponent { name: string; version: string; kind: string; location: string; cves: number }
const componentKind = (n: string) =>
  /openssl|curl|libssl|zlib|sqlite|expat|libxml|libpng|libjpeg/i.test(n) ? 'Library'
    : /nginx|tomcat|apache|httpd/i.test(n) ? 'Bundled server'
      : /\.net host|runtime|python|node/i.test(n) ? 'Runtime'
        : /client|cli\b/i.test(n) ? 'Bundled tool' : 'Component';
function componentsOf(sw: VmSoftware, fs: VmFinding[]): VmComponent[] {
  const m = new Map<string, VmComponent & { set: Set<string> }>();
  for (const f of fs) {
    if (!f.component || f.component === sw.name) continue;
    const k = `${f.component}@${f.version}`;
    const c = m.get(k) ?? { name: f.component, version: f.version, kind: componentKind(f.component), location: sw.path ?? '', cves: 0, set: new Set<string>() };
    c.set.add(f.cve); c.cves = c.set.size; m.set(k, c);
  }
  return [...m.values()].map(({ set, ...c }) => c).sort((a, b) => b.cves - a.cves || a.name.localeCompare(b.name));
}
/** Beside a software's vulnerability count: how many of its vulnerable parts are components inside it. */
function ComponentTag({ n }: { n: number }) {
  if (!n) return null;
  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <span className="inline-flex h-5 items-center gap-1 rounded bg-[color:var(--detail-segment-active-bg,#EEF2F6)] px-1.5 text-[11px] font-medium tabular-nums text-[color:var(--detail-text-secondary,#4A5568)]"><Puzzle size={12} />{n}</span>
      </TooltipTrigger>
      <TooltipContent side="top">{n} component{n === 1 ? '' : 's'} inside this software {n === 1 ? 'has' : 'have'} vulnerabilities</TooltipContent>
    </Tooltip>
  );
}
const COMP_FIELDS: ColumnField<VmComponent>[] = [
  { label: 'Component', get: (x) => x.name },
  { label: 'Version', get: (x) => x.version },
  { label: 'Kind', get: (x) => x.kind },
  { label: 'Location', get: (x) => x.location },
];
function SoftwareComponents({ rows, sw }: { rows: VmComponent[]; sw: VmSoftware }) {
  const cf = useColumnFilter(rows, COMP_FIELDS);
  if (!rows.length) return <div className="px-4 text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">The vulnerabilities are in {sw.name} itself, not in a component inside it.</div>;
  return (
    <div>
      <div className="px-4 pb-3"><ColumnFilterSearch rows={rows} fields={COMP_FIELDS} query={cf.query} onQuery={cf.setQuery} conditions={cf.conditions} onConditions={cf.setConditions} placeholder="Search, or filter by a column" /></div>
      <Paginated rows={cf.filtered} perPage={20}>
        {(page) => (
          <table className="w-full table-fixed">
            <colgroup><col className="w-[220px]" /><col className="w-[130px]" /><col className="w-[140px]" /><col /></colgroup>
            <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['Component', 'Version', 'Kind', 'Location'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
              {page.map((x) => (
                <tr key={`${x.name}@${x.version}`} className="transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
                  <td className={`${td} truncate font-medium`} title={x.name}>{x.name}</td>
                  <td className={`${tdMuted} truncate ${mono}`} title={x.version}>{x.version || '—'}</td>
                  <td className={`${tdMuted} truncate`}>{x.kind}</td>
                  <td className={`${tdMuted} break-all ${mono}`}>{x.location || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Paginated>
      {cf.filtered.length === 0 && <NoMatch what="components" onClear={cf.reset} />}
    </div>
  );
}

/* The software panel's Fixes: no Priority column (Zeni, 30 Nov 2026); the column-filter search like the other two lists. */
function SoftwareFixes({ fixes, cvesOf, onOpen, onDeploy }: { fixes: VmFix[]; cvesOf: (fx: VmFix) => number; onOpen: (fx: VmFix) => void; onDeploy: (xs: VmFix[]) => void }) {
  const fields = useMemo<ColumnField<VmFix>[]>(() => [
    { label: 'ID', get: (x) => (fixActionOf(x) === 'fix' ? x.id : '') },
    { label: 'Fix', get: (x) => x.title },
    { label: 'Patch Availability', get: (x) => (fixActionOf(x) === 'fix' ? 'Deploy Patch' : 'Manual Patch') },
  ], []);
  const cf = useColumnFilter(fixes, fields);
  const [sel, setSel] = useState<string[]>([]);
  if (!fixes.length) return <div className="px-4 text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">No patch or upgrade fixes this software yet.</div>;
  const deployable = cf.filtered.filter((fx) => fixActionOf(fx) === 'fix').map((fx) => fx.id);
  const allOn = deployable.length > 0 && deployable.every((id) => sel.includes(id));
  const box = 'size-4 cursor-pointer rounded border-[color:var(--detail-border,#CBD5E1)] accent-[color:var(--detail-accent,#3D8BD0)] disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <div>
      <div className="px-4 pb-3"><ColumnFilterSearch rows={fixes} fields={fields} query={cf.query} onQuery={cf.setQuery} conditions={cf.conditions} onConditions={cf.setConditions} placeholder="Search, or filter by a column" /></div>
      <div className="px-4"><DeployBulkBar count={sel.length} onClear={() => setSel([])} onDeploy={() => { onDeploy(fixes.filter((fx) => sel.includes(fx.id))); setSel([]); }} /></div>
      <table className="w-full table-fixed">
        <colgroup><col className="w-[44px]" /><col className="w-[120px]" /><col /><col className="w-[90px]" /></colgroup>
        <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">
          <th className="px-4 py-2.5 text-left"><input type="checkbox" aria-label="Select every deployable fix" className={box} disabled={!deployable.length} checked={allOn} onChange={() => setSel(allOn ? [] : deployable)} /></th>
          {['ID', 'Fix', 'CVEs'].map((h) => <th key={h} className={th}>{h}</th>)}
        </tr></thead>
        <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
          {cf.filtered.map((fx) => { const can = fixActionOf(fx) === 'fix'; return (
            <tr key={fx.id} onClick={() => onOpen(fx)} className="cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
              <td className="px-4 py-3" onClick={(ev) => ev.stopPropagation()}><input type="checkbox" aria-label={`Select ${fx.id}`} className={box} disabled={!can} title={can ? undefined : 'A manual patch is applied by hand: click the row for its steps'} checked={sel.includes(fx.id)} onChange={() => setSel((s) => (s.includes(fx.id) ? s.filter((x) => x !== fx.id) : [...s, fx.id]))} /></td>
              <td className="px-4 py-3">{can ? <IdLink id={fx.id} onClick={() => onOpen(fx)} title="Open this patch" /> : <span className="text-[12px] text-[color:var(--detail-text-faint,#B6C0CC)]">—</span>}</td>
              <td className={`${td} truncate`} title={fx.title}>{fx.title}</td>
              <td className={`${tdMuted} tabular-nums`}>{cvesOf(fx)}</td>
            </tr>
          ); })}
        </tbody>
      </table>
      {cf.filtered.length === 0 && <NoMatch what="fixes" onClear={cf.reset} />}
    </div>
  );
}

const SW_VULN_FIELDS: ColumnField<VmFinding>[] = [
  { label: 'CVE ID', get: (x) => x.cve },
  { label: 'Installed Version', get: (x) => x.version || '' },
  { label: 'Fixed In', get: (x) => x.fixedVersion || x.fixKb || '' },
  { label: 'Fix', get: (x) => fixState(x) },
  { label: 'Exploited (KEV)', get: (x) => (vmCve(x.cve)?.kev ? 'Yes' : 'No') },
];
function SoftwareVulns({ rows: raw, onCve, onDetails, sort }: { rows: VmFinding[]; onCve: (id: string) => void; onDetails: (id: string) => void; /** sort by a score, highest first; the top row is highlighted */ sort?: 'cvss' | 'epss' }) {
  const rows = useMemo(() => (sort ? [...raw].sort((a, b) => (vmCve(b.cve)?.[sort] ?? 0) - (vmCve(a.cve)?.[sort] ?? 0)) : raw), [raw, sort]);
  const topId = sort ? rows[0]?.id : undefined;
  const cf = useColumnFilter(rows, SW_VULN_FIELDS);
  return (
    <div>
      <div className="flex items-center gap-3 px-4 pb-3">
        <div className="min-w-0 flex-1"><ColumnFilterSearch rows={rows} fields={SW_VULN_FIELDS} query={cf.query} onQuery={cf.setQuery} conditions={cf.conditions} onConditions={cf.setConditions} placeholder="Search, or filter by a column" /></div>
        {sort && <span className="flex-shrink-0 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">Highest {sort === 'cvss' ? 'CVSS' : 'EPSS'} first</span>}
      </div>
      <Paginated rows={cf.filtered} perPage={20}>
        {(page) => (
          <table className="w-full table-fixed">
            <colgroup><col className="w-[200px]" /><col /><col className="w-[150px]" /><col className="w-[80px]" /><col className="w-[86px]" /></colgroup>
            <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['CVE ID', 'Installed Version', 'Fixed In', 'CVSS', 'EPSS'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
              {page.map((x) => {
                const c = vmCve(x.cve)!;
                return (
                  <tr key={x.id} onClick={() => onDetails(x.id)} title="View details" className={`cursor-pointer transition-colors ${x.id === topId ? 'bg-[color:var(--detail-tag-warning-bg,#FFFBEB)]' : 'hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]'}`}>
                    <td className="px-4 py-3"><span className="flex items-center gap-1.5"><IdLink id={c.id} onClick={() => onCve(c.id)} title="Open this CVE" />{c.kev && <Tag>KEV</Tag>}</span></td>
                    <td className={`${tdMuted} truncate ${mono}`} title={x.version}>{x.version || '—'}</td>
                    <td className={`${tdMuted} truncate ${mono}`} title={x.fixedVersion}>{x.fixedVersion || x.fixKb || '—'}</td>
                    <td className="px-4 py-3"><Cvss n={c.cvss} /></td>
                    <td className={`${tdMuted} tabular-nums`}>{fmtPct(c.epss)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Paginated>
      {cf.filtered.length === 0 && <NoMatch what="vulnerabilities" onClear={cf.reset} />}
    </div>
  );
}

/* ── Overview › the Vulnerabilities widget — ONE picture that shows both counts (Zeni, 27 Nov 2026; the
   figures / sparklines / ring versions were rejected). The parts are the affected SOFTWARE and each part's size
   is its VULNERABILITIES, so the number of parts is one count and their sum is the other. Three drawings on the
   W1 | W2 | W3 pill in its header:
     W1 = Donut     a slice per software, the total vulnerabilities in the centre
     W2 = Bars      a bar per software (largest first), the two totals in the header line
     W3 = Treemap   a block per software, sized by its vulnerabilities
   The total opens the Vulnerabilities view, "N software" the Affected Software view, a part that software. */
type VulnWUi = 'w1' | 'w2' | 'w3';
const VULN_W_UIS: { id: VulnWUi; name: string }[] = [{ id: 'w1', name: 'Donut by software' }, { id: 'w2', name: 'Bars by software' }, { id: 'w3', name: 'Treemap by software' }];
const SW_COLORS = ['var(--info-color,#3D8BD0)', 'var(--purple-60,#8B5CF6)', 'var(--yellow-60,#F59E0B)', 'var(--teal-60,#14B8A6)', 'var(--magenta-50,#EC4899)', 'var(--lime-50,#84CC16)', 'var(--orange-65,#F97316)', 'var(--blue-65,#6366F1)'];
const OTHER_COLOR = 'var(--border-color-hover,#CBD5E1)';
/* a treemap: split the list where the two halves are closest in weight, along the longer side */
function treemap(items: { n: number }[], x: number, y: number, w: number, h: number): { x: number; y: number; w: number; h: number }[] {
  if (!items.length) return [];
  if (items.length === 1) return [{ x, y, w, h }];
  const total = items.reduce((a, b) => a + b.n, 0) || 1;
  let acc = 0, k = 1, bestD = Infinity;
  for (let i = 1; i < items.length; i++) { acc += items[i - 1].n; const d = Math.abs(total / 2 - acc); if (d < bestD) { bestD = d; k = i; } }
  const share = items.slice(0, k).reduce((a, b) => a + b.n, 0) / total;
  return w >= h
    ? [...treemap(items.slice(0, k), x, y, w * share, h), ...treemap(items.slice(k), x + w * share, y, w * (1 - share), h)]
    : [...treemap(items.slice(0, k), x, y, w, h * share), ...treemap(items.slice(k), x, y + h * share, w, h * (1 - share))];
}
function VulnWidget({ ep, onOpen, onSoftware }: { ep: VmEndpoint; onOpen: (view: 'vulns' | 'software') => void; onSoftware: (id: string) => void }) {
  const ui = 'w1' as VulnWUi; /* W2 (bars) and W3 (treemap) stay built, unoffered */
  const [hot, setHot] = useState<string | null>(null);
  const rows = useMemo(() => softwareRows(ep).map((r) => ({ id: r.sw.id, name: r.sw.name, n: r.findings.length })).filter((r) => r.n).sort((a, b) => b.n - a.n), [ep]);
  const total = rows.reduce((a, b) => a + b.n, 0);
  const swN = rows.length;
  /* the five largest by name, the rest as one "Other" part */
  /* W1 is FINAL (Zeni, 30 Nov 2026) and shows FOUR software: the three largest + the rest as one 'other' row */
  const TOP = ui === 'w1' ? 4 : ui === 'w2' ? 5 : 6;
  const parts = rows.length > TOP
    ? [...rows.slice(0, TOP - 1).map((r, i) => ({ ...r, color: SW_COLORS[i] })), { id: '', name: `${rows.length - TOP + 1} other software`, n: rows.slice(TOP - 1).reduce((a, b) => a + b.n, 0), color: OTHER_COLOR }]
    : rows.map((r, i) => ({ ...r, color: SW_COLORS[i % SW_COLORS.length] }));
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  const openPart = (p: { id: string }) => (p.id ? onSoftware(p.id) : onOpen('software'));
  const tip = (p: { name: string; n: number }) => `${p.name}: ${p.n.toLocaleString()} vulnerabilit${p.n === 1 ? 'y' : 'ies'} (${pct(p.n)}%)`;
  const totals = (
    <div className="flex items-baseline gap-1.5 text-[12.5px] text-[color:var(--detail-text-secondary,#64748B)]">
      <button type="button" onClick={() => onOpen('vulns')} className="text-[22px] font-semibold leading-7 tabular-nums text-[color:var(--page-text-color,#1E293B)] hover:text-[color:var(--detail-accent,#3D8BD0)]">{total.toLocaleString()}</button>
      <span>vulnerabilities in</span>
      <button type="button" onClick={() => onOpen('software')} className="font-semibold tabular-nums text-[color:var(--page-text-color,#1E293B)] hover:text-[color:var(--page-link-color,#3D8BD0)] hover:underline hover:decoration-dotted">{swN} software</button>
    </div>
  );
  const legend = (
    <ul className="min-w-0 flex-1 space-y-1">
      {parts.map((p) => (
        <li key={p.name}>
          <button type="button" onClick={() => openPart(p)} onMouseEnter={() => setHot(p.name)} onMouseLeave={() => setHot(null)} title={tip(p)}
            className={`flex w-full items-center gap-2 rounded px-1 py-0.5 text-left text-[12px] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] ${hot && hot !== p.name ? 'opacity-50' : ''}`}>
            <span className="size-2 flex-shrink-0 rounded-full" style={{ background: p.color }} />
            <span className="min-w-0 flex-1 truncate text-[color:var(--detail-text-secondary,#4A5568)]">{p.name}</span>
            <span className="flex-shrink-0 tabular-nums font-medium text-[color:var(--detail-text,#364658)]">{p.n.toLocaleString()}</span>
          </button>
        </li>
      ))}
    </ul>
  );
  let body: React.ReactNode = <p className="mt-3 text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">No vulnerabilities found on this endpoint.</p>;
  if (total && ui === 'w1') {
    const C = 2 * Math.PI * 38; let off = 0;
    body = (
      <div className="mt-3 flex flex-1 items-center gap-4">
        <div className="relative size-[124px] flex-shrink-0">
          <svg viewBox="0 0 100 100" className="size-[124px] -rotate-90" aria-hidden="true">
            {parts.map((p) => { const len = (p.n / total) * C; const gap = parts.length > 1 ? Math.min(1.2, len * 0.3) : 0; const el = (
              <circle key={p.name} cx="50" cy="50" r="38" fill="none" stroke={p.color} strokeWidth="14" strokeDasharray={`${Math.max(len - gap, 0.6)} ${C}`} strokeDashoffset={-off}
                opacity={hot && hot !== p.name ? 0.3 : 1} className="cursor-pointer transition-opacity" onMouseEnter={() => setHot(p.name)} onMouseLeave={() => setHot(null)} onClick={() => openPart(p)}><title>{tip(p)}</title></circle>
            ); off += len; return el; })}
          </svg>
          <button type="button" onClick={() => onOpen('vulns')} title="Open the vulnerabilities" className="absolute inset-[22px] flex flex-col items-center justify-center rounded-full hover:bg-[color:var(--dropdown-hover-background,#F7F9FB)]">
            <b className="text-[18px] font-semibold leading-none tabular-nums text-[color:var(--page-text-color,#1E293B)]">{total.toLocaleString()}</b>
            <span className="mt-1 text-[10px] leading-tight text-[color:var(--detail-text-muted,#7B8FA5)]">vulnerabilities</span>
          </button>
        </div>
        <div className="min-w-0 flex-1">
          <button type="button" onClick={() => onOpen('software')} className="mb-1.5 px-1 text-[12px] text-[color:var(--detail-text-secondary,#64748B)] hover:text-[color:var(--detail-accent,#3D8BD0)]">across <b className="font-semibold text-[color:var(--page-text-color,#1E293B)]">{swN} software</b> ›</button>
          {legend}
        </div>
      </div>
    );
  }
  if (total && ui === 'w2') {
    const max = parts[0]?.n || 1;
    body = (
      <div className="mt-2 flex flex-1 flex-col">
        {totals}
        <div className="mt-2 space-y-1.5">
          {parts.map((p) => (
            <button key={p.name} type="button" onClick={() => openPart(p)} title={tip(p)} className="group/bar grid w-full grid-cols-[minmax(0,118px)_1fr_auto] items-center gap-2 text-left">
              <span className="truncate text-[12px] text-[color:var(--detail-text-secondary,#4A5568)] group-hover/bar:text-[color:var(--detail-accent,#3D8BD0)]">{p.name}</span>
              <span className="h-2 rounded-full bg-[color:var(--detail-segment-active-bg,#F1F4F8)]"><span className="block h-2 rounded-full transition-opacity group-hover/bar:opacity-80" style={{ width: `${Math.max(2, (p.n / max) * 100)}%`, background: p.color }} /></span>
              <span className="w-[44px] text-right text-[12px] font-medium tabular-nums text-[color:var(--detail-text,#364658)]">{p.n.toLocaleString()}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (total && ui === 'w3') {
    const W = 300, H = 112;
    const boxes = treemap(parts, 0, 0, W, H);
    body = (
      <div className="mt-2 flex flex-1 flex-col">
        {totals}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="mt-2 h-[112px] w-full" role="img" aria-label="Vulnerabilities by software">
          {parts.map((p, i) => { const b = boxes[i]; const big = b.w > 70 && b.h > 30; return (
            <g key={p.name} className="cursor-pointer" onClick={() => openPart(p)} onMouseEnter={() => setHot(p.name)} onMouseLeave={() => setHot(null)} opacity={hot && hot !== p.name ? 0.45 : 1}>
              <rect x={b.x + 1} y={b.y + 1} width={Math.max(b.w - 2, 1)} height={Math.max(b.h - 2, 1)} rx="3" fill={p.color} fillOpacity={p.color === OTHER_COLOR ? 1 : 0.85}><title>{tip(p)}</title></rect>
              {big && <text x={b.x + 7} y={b.y + 16} fontSize="10.5" fill={p.color === OTHER_COLOR ? 'var(--detail-text,#364658)' : '#fff'} style={{ pointerEvents: 'none' }}>{p.name.length > Math.floor(b.w / 6.2) ? p.name.slice(0, Math.max(3, Math.floor(b.w / 6.2) - 1)) + '…' : p.name}</text>}
              {big && <text x={b.x + 7} y={b.y + 30} fontSize="11" fontWeight="600" fill={p.color === OTHER_COLOR ? 'var(--detail-text,#364658)' : '#fff'} style={{ pointerEvents: 'none' }}>{p.n.toLocaleString()}</text>}
            </g>
          ); })}
        </svg>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] p-4">
      <div className="flex items-center gap-2">
        <span className="flex size-7 flex-shrink-0 items-center justify-center rounded bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]"><Bug size={15} /></span>
        <span className="text-[13px] text-[color:var(--detail-text-secondary,#64748B)]">Vulnerabilities</span>
        <button type="button" onClick={() => onOpen('vulns')} className="ml-auto flex flex-shrink-0 items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">View more<ChevronRight size={14} /></button>
      </div>
      {body}
    </div>
  );
}

/* ── Overview › Patches (Zeni, 30 Nov 2026): the bar list read as unaligned beside the Vulnerabilities donut, so it is
   the SAME drawing — a donut of the two kinds the Patches tab lists, the total in the centre, a legend with counts.
   Accent colours only (charts never use the dark primary). */
function PatchesWidget({ deployable, manual, onOpen }: { deployable: number; manual: number; onOpen: () => void }) {
  const parts = [
    { name: 'Deployable', n: deployable, color: 'var(--green-50,#22C55E)', hint: 'In the Patches list: deploy from here' },
    { name: 'Manual', n: manual, color: 'var(--info-color,#3D8BD0)', hint: 'Applied by hand: open a patch for its steps' },
  ];
  const total = deployable + manual;
  const [hot, setHot] = useState<string | null>(null);
  const C = 2 * Math.PI * 38; let off = 0;
  return (
    <div className="flex h-full flex-col rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] p-4">
      <div className="flex items-center gap-2">
        <span className="flex size-7 flex-shrink-0 items-center justify-center rounded bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]"><Package size={15} /></span>
        <span className="text-[13px] text-[color:var(--detail-text-secondary,#64748B)]">Patches</span>
        <button type="button" onClick={onOpen} className="ml-auto flex flex-shrink-0 items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">View more<ChevronRight size={14} /></button>
      </div>
      {!total ? <p className="mt-3 text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">No patch or upgrade fixes this endpoint yet.</p> : (
        <div className="mt-3 flex flex-1 items-center gap-4">
          <div className="relative size-[124px] flex-shrink-0">
            <svg viewBox="0 0 100 100" className="size-[124px] -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="38" fill="none" stroke="var(--detail-segment-active-bg,#F1F4F8)" strokeWidth="14" />
              {parts.filter((p) => p.n).map((p) => { const len = (p.n / total) * C; const gap = deployable && manual ? 1.2 : 0; const el = (
                <circle key={p.name} cx="50" cy="50" r="38" fill="none" stroke={p.color} strokeWidth="14" strokeDasharray={`${Math.max(len - gap, 0.6)} ${C}`} strokeDashoffset={-off}
                  opacity={hot && hot !== p.name ? 0.3 : 1} className="cursor-pointer transition-opacity" onMouseEnter={() => setHot(p.name)} onMouseLeave={() => setHot(null)} onClick={onOpen}><title>{`${p.name}: ${p.n}`}</title></circle>
              ); off += len; return el; })}
            </svg>
            <button type="button" onClick={onOpen} title="Open the patches" className="absolute inset-[22px] flex flex-col items-center justify-center rounded-full hover:bg-[color:var(--dropdown-hover-background,#F7F9FB)]">
              <b className="text-[18px] font-semibold leading-none tabular-nums text-[color:var(--page-text-color,#1E293B)]">{total.toLocaleString()}</b>
              <span className="mt-1 text-[10px] leading-tight text-[color:var(--detail-text-muted,#7B8FA5)]">patches</span>
            </button>
          </div>
          <ul className="min-w-0 flex-1 space-y-1">
            {parts.map((p) => (
              <li key={p.name}>
                <button type="button" onClick={onOpen} onMouseEnter={() => setHot(p.name)} onMouseLeave={() => setHot(null)} title={p.hint}
                  className={`flex w-full items-center gap-2 rounded px-1 py-0.5 text-left text-[12px] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] ${hot && hot !== p.name ? 'opacity-50' : ''}`}>
                  <span className="size-2 flex-shrink-0 rounded-full" style={{ background: p.color }} />
                  <span className="min-w-0 flex-1 truncate text-[color:var(--detail-text-secondary,#4A5568)]">{p.name}</span>
                  <span className="flex-shrink-0 tabular-nums font-medium text-[color:var(--detail-text,#364658)]">{p.n.toLocaleString()}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ── The software panel's flow (Zeni, 27 Nov 2026): this software's vulnerabilities by PRIORITY (left) flowing into
   HOW they get fixed (right). Many-to-many — one priority splits into every fix kind its vulnerabilities have
   (P1 can be partly Deploy Patch and partly Manual Patch), so a band's width is the count of that pair. Node
   heights follow the counts with a floor, so 3 beside 700 stays visible. A band opens the matching list. */
const FIX_KINDS = ['Deploy Patch', 'Manual Patch', 'Manual Workaround', 'No fix yet'] as const;
const FIX_KIND_COLOR: Record<string, string> = { 'Deploy Patch': 'var(--green-60,#16A34A)', 'Manual Patch': 'var(--info-color,#3D8BD0)', 'Manual Workaround': 'var(--orange-50,#D97706)', 'No fix yet': 'var(--red-60,#DC2626)' };
const fixKindOf = (x: VmFinding) => { const k = fixActionOf(vmFixByKey(x.fixKey)); return k === 'fix' ? 'Deploy Patch' : k === 'manual' ? 'Manual Patch' : (vmCve(x.cve)?.mitigations?.length ? 'Manual Workaround' : 'No fix yet'); };
function SwFlow({ rows, onPick }: { rows: VmFinding[]; onPick: (prio?: Prio, kind?: string) => void }) {
  const [hot, setHot] = useState<string | null>(null);
  const W = 640, NODE = 10, GAP = 10, MIN = 12, AVAIL = 220;
  const total = rows.length || 1;
  const L = PRIOS.map((p) => ({ k: p as string, n: rows.filter((x) => x.priority === p).length })).filter((x) => x.n);
  const Rt = FIX_KINDS.map((k) => ({ k: k as string, n: rows.filter((x) => fixKindOf(x) === k).length })).filter((x) => x.n);
  const pair = (p: string, k: string) => rows.filter((x) => x.priority === p && fixKindOf(x) === k).length;
  const place = (nodes: { k: string; n: number }[]) => { let y = 0; return nodes.map((nd) => { const h = Math.max(MIN, (nd.n / total) * AVAIL); const o = { ...nd, y, h }; y += h + GAP; return o; }); };
  const lp = place(L), rp = place(Rt);
  const H = Math.max(...[...lp, ...rp].map((nd) => nd.y + nd.h), 40);
  const x0 = 150, x1 = W - 170;
  /* each band's slice of its left node and of its right node */
  const lOff: Record<string, number> = {}, rOff: Record<string, number> = {};
  const bands = lp.flatMap((l) => rp.map((r) => {
    const n = pair(l.k, r.k); if (!n) return null;
    const lh = (n / l.n) * l.h, rh = (n / r.n) * r.h;
    const ly = l.y + (lOff[l.k] ?? 0), ry = r.y + (rOff[r.k] ?? 0);
    lOff[l.k] = (lOff[l.k] ?? 0) + lh; rOff[r.k] = (rOff[r.k] ?? 0) + rh;
    return { id: l.k + '|' + r.k, p: l.k, k: r.k, n, ly, lh, ry, rh };
  })).filter(Boolean) as { id: string; p: string; k: string; n: number; ly: number; lh: number; ry: number; rh: number }[];
  const mx = (x0 + NODE + x1) / 2;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: H + 10 }} role="img" aria-label="Vulnerabilities by priority, and how they get fixed">
        {bands.map((b) => {
          const a = x0 + NODE, z = x1;
          const d = `M${a},${b.ly} C${mx},${b.ly} ${mx},${b.ry} ${z},${b.ry} L${z},${b.ry + b.rh} C${mx},${b.ry + b.rh} ${mx},${b.ly + b.lh} ${a},${b.ly + b.lh} Z`;
          const dim = hot && hot !== b.id;
          return (
            <path key={b.id} d={d} fill={PRIO_COLOR[b.p as Prio]} opacity={dim ? 0.12 : hot === b.id ? 0.6 : 0.32} className="cursor-pointer transition-opacity"
              onMouseEnter={() => setHot(b.id)} onMouseLeave={() => setHot(null)} onClick={() => onPick(b.p as Prio, b.k)}>
              <title>{`${b.p} · ${b.k}: ${b.n.toLocaleString()}`}</title>
            </path>
          );
        })}
        {lp.map((l) => (
          <g key={l.k} className="cursor-pointer" onClick={() => onPick(l.k as Prio)}>
            <rect x={x0} y={l.y} width={NODE} height={l.h} rx="2" fill={PRIO_COLOR[l.k as Prio]} />
            <text x={x0 - 8} y={l.y + l.h / 2} dominantBaseline="middle" textAnchor="end" fontSize="12" fill="var(--detail-text,#364658)"><tspan fontWeight="600">{l.k}</tspan><tspan fill="var(--detail-text-muted,#64748B)">{' · ' + PRIO_NAME[l.k as Prio]}</tspan></text>
            <text x={x0 - 8} y={l.y + l.h / 2 + 14} dominantBaseline="middle" textAnchor="end" fontSize="11" fill="var(--detail-text-muted,#7B8FA5)" style={{ display: l.h > 22 ? undefined : 'none' }}>{l.n.toLocaleString()}</text>
          </g>
        ))}
        {rp.map((r) => (
          <g key={r.k} className="cursor-pointer" onClick={() => onPick(undefined, r.k)}>
            <rect x={x1} y={r.y} width={NODE} height={r.h} rx="2" fill={FIX_KIND_COLOR[r.k]} />
            <text x={x1 + NODE + 8} y={r.y + r.h / 2} dominantBaseline="middle" fontSize="12" fill="var(--detail-text,#364658)"><tspan fontWeight="600" fill={FIX_KIND_COLOR[r.k]}>{r.k}</tspan><tspan fill="var(--detail-text-muted,#64748B)">{'  ' + r.n.toLocaleString()}</tspan></text>
          </g>
        ))}
      </svg>
      <p className="mt-1 text-[11.5px] text-[color:var(--detail-text-muted,#7B8FA5)]">{hot ? (() => { const b = bands.find((x) => x.id === hot)!; return `${b.n.toLocaleString()} ${b.p} vulnerabilit${b.n === 1 ? 'y' : 'ies'} → ${b.k}. Click to see them.`; })() : 'Hover a band to read it; click a band, a priority or a fix to open that list.'}</p>
    </div>
  );
}

/** The side drawer's Fix container as a GRID (Zeni, 30 Nov 2026), the module's patch-grid columns: ID (a deployable
 *  patch only — a manual patch has none) · Fix · Category · Fixed In · CVEs · Patch Availability. */
function FixGrid({ fix, fixedIn, endpointId, onOpen }: { fix: VmFix; fixedIn?: string; endpointId: string; onOpen: () => void }) {
  const can = fixActionOf(fix) === 'fix';
  return (
    <div className="overflow-x-auto"><table className="w-full min-w-[720px] table-fixed">
      <colgroup><col className="w-[96px]" /><col /><col className="w-[156px]" /><col className="w-[110px]" /><col className="w-[64px]" /><col className="w-[150px]" /></colgroup>
      <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['ID', 'Fix', 'Category', 'Fixed In', 'CVEs', 'Patch Availability'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
      <tbody>
        <tr className="transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
          <td className="px-4 py-3">{can ? <IdLink id={fix.id} onClick={onOpen} title="Open this patch" /> : <span className="text-[12px] text-[color:var(--detail-text-faint,#B6C0CC)]">—</span>}</td>
          <td className={`${td} truncate`} title={fix.title}>{fix.title}</td>
          <td className={`${tdMuted} truncate`}>{FIX_CATEGORY[fix.kind] ?? fix.kind}</td>
          <td className={`${tdMuted} truncate ${mono}`} title={fixedIn || fix.fixVersion}>{fixedIn || fix.fixVersion || (fix.kind === 'kb' ? fix.key : '—')}</td>
          <td className={`${tdMuted} tabular-nums`}>{fix.cves.length.toLocaleString()}</td>
          <td className="px-4 py-2"><FixAction fix={fix} endpointId={endpointId} /></td>
        </tr>
      </tbody>
    </table></div>
  );
}

/** One fix action as a row: priority, what to do, and a link to its own page. */
function FixRow({ fix, cves, onOpen }: { fix: VmFix; cves?: number; onOpen: () => void }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-[color:var(--detail-border,#e5e7eb)] px-3 py-2.5">
      <PrioPill p={fix.priority} short />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2"><IdLink id={fix.id} onClick={onOpen} title="Open this vulnerability" /><span className="truncate text-[13px] font-medium text-[color:var(--detail-text,#364658)]" title={fix.title}>{fix.title}</span></div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">
          {FIX_CATEGORY[fix.kind]} · {cves ?? fix.cves.length} CVE{(cves ?? fix.cves.length) === 1 ? '' : 's'} · max CVSS {fix.maxCvss ? fix.maxCvss.toFixed(1) : '—'}
          {fix.kind === 'kb' && <Tag tone="grey">{fix.key}</Tag>}
          {fix.exploited.length > 0 && <Tag>{fix.exploited.length} exploited</Tag>}
        </div>
      </div>
      {fix.kind === 'no_fix' && <Tag tone="grey">No fix yet</Tag>}
    </div>
  );
}

/* ── the side panel: one finding, or one program with its findings ─────────── */
function EndpointPanel({ ep, start, onClose }: { ep: VmEndpoint; start: PanelView; onClose: () => void }) {
  const [stack, setStack] = useState<PanelView[]>([start]);
  const view = stack[stack.length - 1];
  const open = useVmOpen();
  /* An ID in the panel leaves it for that record's page — the panel would sit over the new tab. */
  const go = (fn: () => void) => { onClose(); fn(); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') (stack.length > 1 ? setStack((s) => s.slice(0, -1)) : onClose()); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const back = stack.length > 1 ? () => setStack((s) => s.slice(0, -1)) : undefined;
  /* The software view in two versions to compare (Zeni, 27 Nov 2026), on the S1 | S2 pill in its title:
       S1 = Tabs      Overview · Vulnerabilities · Fixes
       S2 = KPIs      four KPIs (two open an inner page with a breadcrumb), the priority → fix flow, the upgrade that
                      clears most, other endpoints with this software, then the metadata */
  /* S1 is FINAL (Zeni, 30 Nov 2026): the S1 | S2 pill is gone; S2 stays built behind this state. */
  const [swUi, setSwUi] = useState<'s1' | 's2'>('s1');
  const pickSwUi = (v: 's1' | 's2') => { setSwUi(v); setInner(null); try { localStorage.setItem('vmSwPanelUi', v); } catch { /* private mode */ } };
  const [swTab, setSwTab] = useState<'overview' | 'vulns' | 'fixes' | 'components'>('vulns');
  const [metaOpen, setMetaOpen] = useState(true);
  const [fxSel, setFxSel] = useState<string[]>([]);
  const [inner, setInner] = useState<null | { kind: 'vulns' | 'fixes'; sort?: 'cvss' | 'epss'; prio?: Prio; fix?: string }>(null);
  useEffect(() => { setSwTab('vulns'); setInner(null); }, [stack[0].kind, stack[0].id]);
  /* a CVE opened from the software panel is its 3rd layer: its title is the breadcrumb back through it */
  const fromSw = stack.length > 1 && stack[stack.length - 2].kind === 'software' ? vmSoftware(stack[stack.length - 2].id) : undefined;
  const crumbLevel = fromSw ? (swUi === 's2' ? (inner?.kind === 'fixes' ? 'Fixes' : 'Vulnerabilities') : 'Vulnerabilities') : '';
  const crumbs = (items: { label: React.ReactNode; title?: string; onClick?: () => void }[]) => (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5">
      {items.map((it, i) => (
        <span key={i} className={`flex items-center gap-1.5 ${i === items.length - 1 ? 'min-w-0' : 'min-w-0 flex-shrink'}`}>
          {i > 0 && <ChevronRight size={15} className="flex-shrink-0 text-[color:var(--detail-text-faint,#94A3B8)]" />}
          {it.onClick
            ? <button type="button" onClick={it.onClick} title={it.title} className="min-w-0 max-w-[260px] truncate text-[15px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{it.label}</button>
            : <span title={it.title} className="min-w-0 truncate text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">{it.label}</span>}
        </span>
      ))}
    </nav>
  );
  const epCrumb = { label: ep.id, title: `${ep.id} ${ep.name} — close this panel`, onClick: onClose };


  if (view.kind === 'finding') {
    const f = ep.findings.find((x) => x.id === view.id)!;
    const c = vmCve(f.cve)!;
    const fix = vmFixByKey(f.fixKey);
    const sw = vmSoftware(f.softwareId);
    return (
      <VmSidePanel
        onClose={onClose} onBack={fromSw ? undefined : back} width={fromSw ? 980 : undefined}
        title={fromSw
          ? crumbs([
              epCrumb,
              { label: fromSw.name, title: fromSw.name, onClick: () => { setStack((s) => s.slice(0, -1)); setInner(null); } },
              { label: crumbLevel, onClick: () => setStack((s) => s.slice(0, -1)) },
              { label: c.id, title: `Open ${c.id}: ${cveTitle(c)}`, onClick: () => go(() => open.cve(c.id)) },
            ])
          : <><IdLink id={c.id} onClick={() => go(() => open.cve(c.id))} title="Open this CVE" /><span className="min-w-0 truncate" title={cveTitle(c)}>{cveTitle(c)}</span></>}
      >
        <div className="space-y-4 p-5">
          <FoldBox grey title="Vulnerability details"><FactGrid rows={[
            ['Software', f.component],
            ['Installed Version', <span key="v" className={mono}>{f.version || '—'}</span>],
            ['Fixed In', f.fixedVersion ? <span key="f" className={mono}>{f.fixedVersion}</span> : 'No fixed version published'],
            ['Zero-day', zdLabel(c.zeroDay)],
            ['Part Of', sw && sw.name !== f.component ? `${sw.name} ${sw.version}` : ''],
            ['Other IDs', (c.aliases ?? []).join(', ')],
            ['References', <span key="r"><a className={extLink} href={`https://nvd.nist.gov/vuln/detail/${c.id}`} target="_blank" rel="noopener noreferrer">NVD</a> · <a className={extLink} href={`https://www.cve.org/CVERecord?id=${c.id}`} target="_blank" rel="noopener noreferrer">CVE.org</a></span>],
          ]} /></FoldBox>
          {(c.mitigations ?? []).length > 0 && (
            <FoldBox title="Mitigations"><ul className="list-disc space-y-1.5 pl-5 text-[13px] leading-[1.55] text-[color:var(--detail-text,#364658)]">{c.mitigations!.map((m, i) => <li key={i}>{m}</li>)}</ul></FoldBox>
          )}
          {fix && <FoldBox title="Fix" flush><FixGrid fix={fix} fixedIn={f.fixedVersion || f.fixKb} endpointId={ep.id} onOpen={() => go(() => open.fix(fix.id))} /></FoldBox>}
          <CveTimeline fold c={c} seen={{ at: f.firstSeen, title: `Discovered on ${ep.name}` }} />
          {(c.exploits ?? []).length > 0 && <FoldBox title="Known exploits" count={c.exploits!.length}><ExploitList xs={c.exploits!} /></FoldBox>}
        </div>
      </VmSidePanel>
    );
  }

  const sw = vmSoftware(view.id)!;
  const row = softwareRows(ep).find((r) => r.sw.id === sw.id);
  const fs = row?.findings ?? [];
  const top = row?.top ?? 'P4';
  const urgentN = fs.filter((f) => PRIO_ORDER[f.priority] <= 2).length;
  const kevN = new Set(fs.filter((f) => vmCve(f.cve)!.kev).map((f) => f.cve)).size;
  const fixableN = fs.filter((f) => fixState(f) === 'Fix available').length;
  const realFixes = (row?.fixes ?? []).filter((fx) => fixActionOf(fx) !== 'none');
  const cvesOf = (fx: VmFix) => new Set(fs.filter((f) => f.fixKey === fx.key).map((f) => f.cve)).size;
  /* the single fix that clears the most of this software's vulnerabilities */
  const best = realFixes.map((fx) => ({ fx, n: fs.filter((f) => f.fixKey === fx.key).length })).sort((a, b) => b.n - a.n)[0];
  /* the same software on other endpoints */
  const others = VM_ENDPOINTS.filter((e) => e.id !== ep.id).map((e) => { const s2 = e.software.find((x) => x.name === sw.name); return s2 ? { e, s2, n: e.findings.filter((x) => x.softwareId === s2.id).length } : null; }).filter(Boolean).sort((a, b) => b!.n - a!.n) as { e: VmEndpoint; s2: { version: string }; n: number }[];
  const topBy = (k: 'cvss' | 'epss') => fs.reduce<VmFinding | null>((m, x) => ((vmCve(x.cve)?.[k] ?? 0) > (m ? vmCve(m.cve)?.[k] ?? 0 : -1) ? x : m), null);
  const tc = topBy('cvss'), te = topBy('epss');

  const meta = (
    <FactGrid rows={[
      ['Version', <span key="v"><span className={mono}>{sw.version || '—'}</span>{sw.versionSource && <span className="ml-1.5 text-[12px] font-normal text-[color:var(--detail-text-muted,#7B8FA5)]">({sw.versionSource})</span>}</span>],
      ['Type', sw.type],
      ['Publisher', sw.publisher],
      ['Location', sw.path ? <span key="p" className={mono}>{sw.path}</span> : ''],
      ['Origin', sw.origin ?? ''],
      ['Scope', sw.scope ?? ''],
      ['Matched On', sw.cpe ? <span key="c" className="text-[11px]">{sw.cpe}</span> : ''],
    ]} />
  );
  const comps = componentsOf(sw, fs);
  const fixList = <SoftwareFixes fixes={realFixes} cvesOf={cvesOf} onOpen={(fx) => (fixActionOf(fx) === 'fix' ? go(() => open.fix(fx.id)) : openVmFix({ kind: 'manual', fixId: fx.id, endpointId: ep.id }))} onDeploy={(xs) => deployPatches(xs, ep.id, `${ep.name} · ${sw.name}`)} />;
  const bestLine = best && best.n > 0 && (
    <div className="flex items-start gap-3 rounded-lg border border-[color:var(--green-20,#ABEFC6)] bg-[color:var(--detail-tag-success-bg,#F6FEF9)] px-4 py-3">
      <span className="mt-0.5 flex size-7 flex-shrink-0 items-center justify-center rounded bg-[color:var(--detail-tag-success-bg,#DCFAE6)] text-[color:var(--detail-tag-success-text,#079455)]"><Wrench size={15} /></span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">One fix clears {best.n === fs.length ? 'all' : <>{best.n.toLocaleString()} of {fs.length.toLocaleString()}</>} vulnerabilit{fs.length === 1 ? 'y' : 'ies'}</div>
        <div className="mt-0.5 truncate text-[12.5px] text-[color:var(--detail-text-secondary,#64748B)]" title={best.fx.title}>{best.fx.title}</div>
      </div>
      <div className="flex-shrink-0 self-center"><FixAction fix={best.fx} endpointId={ep.id} /></div>
    </div>
  );
  const otherList = others.length > 0 && (
    <Card title="Also on other endpoints" count={others.length} flush>
      <div className="divide-y divide-[color:var(--detail-border-soft,#EEF1F5)]">
        {others.slice(0, 6).map(({ e, s2, n }) => (
          <button key={e.id} type="button" onClick={() => go(() => open.endpoint(e.id))} className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]">
            <IdLink id={e.id} /><span className="min-w-0 flex-1 truncate text-[13px] text-[color:var(--detail-text,#364658)]" title={e.name}>{e.name}</span>
            <span className={`w-[150px] flex-shrink-0 truncate text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)] ${mono}`} title={s2.version}>{s2.version || '—'}</span>
            <span className="w-[110px] flex-shrink-0 text-right text-[12.5px] text-[color:var(--detail-text-secondary,#64748B)]"><b className="font-semibold tabular-nums text-[color:var(--detail-text,#364658)]">{n.toLocaleString()}</b> vulnerabilit{n === 1 ? 'y' : 'ies'}</span>
            <ChevronRight size={14} className="flex-shrink-0 text-[color:var(--detail-text-faint,#94A3B8)]" />
          </button>
        ))}
      </div>
      {others.length > 6 && <div className="border-t border-[color:var(--detail-border-soft,#EEF1F5)] px-4 py-2 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">and {others.length - 6} more endpoints</div>}
    </Card>
  );
  const vulnList = (rows: VmFinding[], sort?: 'cvss' | 'epss') => <SoftwareVulns rows={rows} sort={sort} onCve={(id) => go(() => open.cve(id))} onDetails={(id) => setStack((st) => [...st, { kind: 'finding', id }])} />;
  const pill = (
    <span className="pill-track ml-auto flex-shrink-0 font-normal" title="Layout options for this panel">
      {([['s1', 'Tabs'], ['s2', 'KPIs']] as const).map(([v, name]) => <button key={v} type="button" title={name} aria-pressed={swUi === v} onClick={() => pickSwUi(v)}>{v.toUpperCase()}</button>)}
    </span>
  );
  const s1Kpis = [
    kpi('n', 'Vulnerabilities', fs.length.toLocaleString(), 'Findings on this software, on this endpoint', TOTAL_COLOR[top]),
    kpi('fix', 'Fix Available', `${fixableN.toLocaleString()} of ${fs.length.toLocaleString()}`, 'Findings a patch or upgrade resolves', fixableN === fs.length ? GREEN : fixableN ? ORANGE : RED),
    kpi('ver', 'Version', sw.version || '—'),
    kpi('ep', 'Endpoint', `${ep.id} ${ep.name}`),
  ];
  /* S2 shows its numbers as KPIs below, so the strip keeps only what they do not say */
  const s2Kpis = [
    kpi('ver', 'Version', sw.version || '—'),
    kpi('ep', 'Endpoint', `${ep.id} ${ep.name}`),
  ];
  const tabBtn = (id: 'overview' | 'vulns' | 'fixes' | 'components', label: string, n?: number) => (
    <button key={id} type="button" onClick={() => setSwTab(id)} className={`whitespace-nowrap border-b-2 px-2 py-3 text-[14px] transition-colors ${swTab === id ? 'border-[color:var(--tab-active-color,#3D8BD0)] text-[color:var(--tab-active-color,#3D8BD0)]' : 'border-transparent text-[color:var(--tab-inactive-color,#6b7280)] hover:border-[color:var(--default-button-border,#CBD5E1)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]'}`}>
      {label}{n !== undefined && <span className="ml-1.5 rounded-full bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 text-[11px] font-semibold text-[color:var(--detail-accent,#3D8BD0)]">{n.toLocaleString()}</span>}
    </button>
  );
  const s2Cards = [
    { label: 'Vulnerabilities', value: fs.length.toLocaleString(), sub: `${urgentN.toLocaleString()} urgent (P0–P2)`, valueColor: TOTAL_COLOR[top], hint: 'Open the vulnerabilities' },
    { label: 'Fixes', value: realFixes.length.toLocaleString(), sub: `cover ${fixableN.toLocaleString()} of ${fs.length.toLocaleString()}`, valueColor: realFixes.length ? GREEN : 'var(--detail-text-faint,#94A3B8)', static: !realFixes.length, hint: 'Open the fixes' },
    { label: 'Highest CVSS', value: tc ? (vmCve(tc.cve)?.cvss ?? 0).toFixed(1) : '—', sub: tc?.cve ?? '', valueColor: tc ? cvssColor(vmCve(tc.cve)?.cvss ?? 0) : undefined, static: !tc, hint: 'Open the vulnerabilities, highest CVSS first' },
    { label: 'Highest EPSS', value: te ? fmtPct(vmCve(te.cve)?.epss) : '—', sub: te?.cve ?? '', valueColor: te && (vmCve(te.cve)?.epss ?? 0) >= 0.1 ? RED : undefined, static: !te, hint: 'Open the vulnerabilities, highest EPSS first' },
  ];
  const innerRows = inner?.kind === 'vulns' ? fs.filter((x) => (!inner.prio || x.priority === inner.prio) && (!inner.fix || fixKindOf(x) === inner.fix)) : fs;
  const innerTitle = inner?.kind === 'fixes' ? 'Fixes' : 'Vulnerabilities';
  return (
    <VmSidePanel
      onClose={onClose} onBack={back} width={980}
      title={<>{crumbs(swUi === 's2' && inner
        ? [epCrumb, { label: sw.name, title: sw.name, onClick: () => setInner(null) }, { label: innerTitle }]
        : [epCrumb, { label: sw.name, title: sw.name }])}</>}
      kpis={swUi === 's2' ? s2Kpis : s1Kpis}
    >
      {swUi === 's1' && (
        <>
          {/* the software's details first, as an accordion in the same grey container (Zeni, 30 Nov 2026) */}
          <div className="px-5 pt-5">
            <div className="rounded-lg bg-[color:var(--detail-surface,#F9FAFB)]">
              <button type="button" aria-expanded={metaOpen} onClick={() => setMetaOpen((o) => !o)} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">
                <span className="flex-1">Software details</span><ChevronDown size={16} className={`flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)] transition-transform ${metaOpen ? 'rotate-180' : ''}`} />
              </button>
              {metaOpen && <div className="-mt-2 [&>dl]:pt-2">{meta}</div>}
            </div>
          </div>
          <div className="sticky top-0 z-[2] mt-2 flex gap-2.5 border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] px-5">{tabBtn('vulns', 'Vulnerabilities', fs.length)}{tabBtn('fixes', 'Fixes', realFixes.length)}{tabBtn('components', 'Components', comps.length)}</div>
          <div className="px-1 py-4">{swTab === 'fixes' ? fixList : swTab === 'components' ? <SoftwareComponents rows={comps} sw={sw} /> : vulnList(fs)}</div>
        </>
      )}
      {swUi === 's2' && !inner && (
        <div className="space-y-5 p-5">
          <div className="-mx-5 -mt-1">
            <StatsCardsRow rules={[]} onApplyFilter={() => {}} fit cards={s2Cards} activeLabel={null}
              onCardClick={(c) => setInner(c.label === 'Fixes' ? { kind: 'fixes' } : c.label === 'Highest CVSS' ? { kind: 'vulns', sort: 'cvss' } : c.label === 'Highest EPSS' ? { kind: 'vulns', sort: 'epss' } : { kind: 'vulns' })} />
          </div>
          <section><h4 className="mb-2 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Software details</h4>{meta}</section>
        </div>
      )}
      {swUi === 's2' && inner && (
        <div className="px-1 py-4">{inner.kind === 'fixes' ? fixList : vulnList(innerRows, inner.sort)}</div>
      )}
    </VmSidePanel>
  );
}

export function VmEndpointDrawer(stack: StackProps) {
  const ep = vmEndpoint(stack.activeAssetId);
  const open = useVmOpen();
  const sw = useMemo(() => (ep ? softwareRows(ep) : []), [ep]);
  const fixes = useMemo(() => (ep ? endpointFixes(ep) : []), [ep]);
  const zds = useMemo(() => (ep ? ep.findings.filter((f) => isZeroDay(vmCve(f.cve))) : []), [ep]);
  const tabs: ShellTab[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'findings', label: 'Vulnerabilities', count: ep?.total ?? 0 },
    { id: 'fixes', label: 'Patches', count: fixes.filter((r) => fixActionOf(r.fix) !== 'none').length },
    { id: 'deployment', label: 'Deployment' },
    { id: 'audit', label: 'Audit Trail' },
  ];
  const [tab, setTab] = useShellTab<Tab>(stack, tabs, 'overview');
  /* The Vulnerabilities tab lists the findings one by one, or grouped by the software they are in. */
  const [sub, setSub] = useState<'vulns' | 'software' | 'exceptions'>('vulns');
  /* Exceptions (Zeni, 1 Dec 2026): excepted CVEs are hidden here; tick CVEs → Take Action › Add exception, with this
     endpoint pre-selected; the third view lists the exceptions that cover this endpoint. */
  const excList = useVmExceptions();
  const [excSel, setExcSel] = useState<string[]>([]);
  const [excOpen, setExcOpen] = useState(false);
  /* Affected Software has the same checkboxes (Zeni, 1 Dec 2026): a ticked program adds an exception for its CVEs here */
  const [swSel, setSwSel] = useState<string[]>([]);
  const [excCves, setExcCves] = useState<string[]>([]);
  const deployments = useVmDeployments();
  const [panel, setPanel] = useState<PanelView | null>(null);
  const [q, setQ] = useState(''); const [flt, setFlt] = useState<FilterValue>({});
  const [swQ, setSwQ] = useState(''); const [swF, setSwF] = useState<FilterValue>({});
  const [fxQ, setFxQ] = useState(''); const [fxF, setFxF] = useState<FilterValue>({});
  /* Patches tab: Deployable patches | Manual patches, and the deployable ones ticked for one deployment. */
  const [pSub, setPSub] = useState<'deploy' | 'manual'>('deploy');
  const [picked, setPicked] = useState<string[]>([]);
  useEffect(() => { setQ(''); setFlt({}); setSwQ(''); setSwF({}); setFxQ(''); setFxF({}); setPanel(null); setSub('vulns'); setExcSel([]); setExcOpen(false); setSwSel([]); }, [stack.activeAssetId]);
  if (!ep) return null;

  const present = PRIOS.filter((p) => ep.byPriority[p]);
  const excPairs = exceptedPairs(excList);
  const visible = ep.findings.filter((f) => !excPairs.has(`${f.cve}|${ep.id}`));
  const excHere = excList.filter((e) => endpointsOf(e).includes(ep.id));
  const findings = visible.filter((f) => {
    const c = vmCve(f.cve)!;
    return matchesSearch(q, [f.cve, f.component, c.title, ...(c.aliases ?? [])]) && matchesFilter(flt, (k) => (k === 'priority' ? f.priority : fixState(f)));
  });
  const swFix = (r: (typeof sw)[number]) => (r.findings.some((x) => fixState(x) === 'Fix available') ? 'Fix available' : 'No fix yet');
  /* the OS software always takes the first row (Zeni, 30 Nov 2026) */
  const swShown = sw.filter((r) => matchesSearch(swQ, [r.sw.name, r.sw.publisher, r.sw.version]) && matchesFilter(swF, (k) => (k === 'type' ? r.sw.type : k === 'fix' ? swFix(r) : r.top)))
    .sort((a, b) => Number(/^(os|operating system)$/i.test(b.sw.type.trim())) - Number(/^(os|operating system)$/i.test(a.sw.type.trim())));
  const fxShown = fixes.filter(({ fix, hit }) => matchesSearch(fxQ, [fix.id, fix.title, fix.key, ...hit.components]) && matchesFilter(fxF, (k) => (k === 'category' ? FIX_CATEGORY[fix.kind] : hit.priority)));
  /* the OS type always leads (Zeni, 30 Nov 2026), the rest A–Z */
  const isOsType = (t: string) => /^(os|operating system)$/i.test(t.trim());
  const swTypes = [...new Set(sw.map((r) => r.sw.type))].sort((a, b) => Number(isOsType(b)) - Number(isOsType(a)) || a.localeCompare(b));
  const fxCats = [...new Set(fixes.map((r) => FIX_CATEGORY[r.fix.kind]))].sort();

  const kpis = [
    kpi('os', 'OS Name', ep.osName),
    kpi('ip', 'IP Address', ep.ip || '—'),
    kpi('total', 'Total Vulnerabilities', ep.total.toLocaleString(), `Findings on the last scan. Coloured by the highest priority among them (${present[0] ?? 'none'})`, present[0] ? TOTAL_COLOR[present[0]] : GREEN),
    kpi('kev', 'Exploited (KEV)', ep.kev, "CVEs in CISA's Known Exploited Vulnerabilities catalog", ep.kev ? RED : GREEN),
    kpi('xp', 'Known Exploits', ep.exploits, 'CVEs with a Metasploit module or an Exploit-DB entry', ep.exploits ? ORANGE : GREEN),
    kpi('scan', 'Last Scan', fmtStamp(ep.scannedAt), ago(ep.scannedAt)),
  ];

  const cveCell = (f: VmFinding) => {
    const c = vmCve(f.cve)!;
    return <span className="flex items-center gap-1.5"><IdLink id={c.id} onClick={() => open.cve(c.id)} title="Open this CVE" />{isZeroDay(c) && <Tag tone="dark">Zero-day</Tag>}{c.kev && <Tag title="In CISA's Known Exploited Vulnerabilities catalog">KEV</Tag>}</span>;
  };
  /* The tab's two views, as pills with counts (Zeni, 26 Nov 2026). */
  const subToggle = (
    <div className="mb-3 px-6">
      <ViewPills value={sub} onChange={setSub} options={[{ value: 'vulns', label: 'CVEs' }, { value: 'software', label: 'Affected Software' }, { value: 'exceptions', label: 'Exceptions', n: excHere.length }]} />
    </div>
  );
  /* Four KPI cards for either view: Total · P0 · P1 · Fix Available. A card filters the list under it;
     P0 / P1 cannot be clicked at 0. */
  const FIX_OPTS = [{ value: 'Fix available', dot: 'var(--green-60,#16A34A)' }, { value: 'No fix yet', dot: 'var(--red-60,#DC2626)' }];
  const kpiCards = (total: string, all: number, n: (p: Prio) => number, fixed: number, what: string, last?: StatCard): StatCard[] => [
    { label: total, value: all.toLocaleString(), sub: what, hint: 'Show all of them' },
    ...(['P0', 'P1'] as Prio[]).map((p) => ({ label: prioLabel(p), value: n(p).toLocaleString(), sub: what, valueColor: n(p) ? TOTAL_COLOR[p] : 'var(--detail-text-faint,#94A3B8)', static: !n(p), hint: n(p) ? `Show only ${p}` : `No ${p} here` })),
    last ?? { label: 'Fix Available', value: '', sub: '', hint: 'Show only those with a fix', body: <FixProgress done={fixed} all={all} /> },
  ];
  const kpiActive = (v: FilterValue, total: string) => { const p = cardActive(v, 'priority'); return p === 'P0' || p === 'P1' ? prioLabel(p as Prio) : cardActive(v, 'fix') === 'Fix available' ? 'Fix Available' : !Object.values(v).some((x) => x?.length) ? total : null; };
  const kpiClick = (v: FilterValue, set: (x: FilterValue) => void, total: string) => (c: StatCard) => set(c.label === total ? {} : c.label === 'Fix Available' ? cardToggle(v, 'fix', 'Fix available') : cardToggle(v, 'priority', c.label.slice(0, 2)));
  const vulnFixed = visible.filter((x) => fixState(x) === 'Fix available').length;
  const swFixed = sw.filter((r) => swFix(r) === 'Fix available').length;
  const prioFilterOpts = (count: (p: Prio) => number) => PRIOS.filter((p) => count(p)).map((p) => ({ value: p, n: count(p), dot: PRIO_COLOR[p] }));
  const catCount = (kind: (k: string) => boolean) => fixes.filter((r) => kind(r.fix.kind)).length;
  const firstSeen = ep.findings.map((f) => f.firstSeen ?? '').filter(Boolean).sort()[0];
  const audit: AuditEntry[] = [
    { id: 's', timestamp: auditStamp(ep.scannedAt), user: 'System', userInitials: 'SY', userColor: 'var(--detail-text-muted,#64748B)', action: 'Vulnerability Scan Completed', details: `${ep.total.toLocaleString()} vulnerabilities found across ${ep.softwareFound.toLocaleString()} software items.`, changes: [{ field: 'Urgent (P0–P2)', oldValue: '—', newValue: String(ep.urgent) }, { field: 'Fixes Available', oldValue: '—', newValue: String(ep.fixes) }] },
    { id: 'u', timestamp: auditStamp(VM_DATA_UPDATED), user: 'System', userInitials: 'SY', userColor: 'var(--detail-text-muted,#64748B)', action: 'Vulnerability Data Updated', details: 'NVD, CISA KEV and EPSS data refreshed on the central server.', changes: [] },
    ...(firstSeen ? [{ id: 'f', timestamp: auditStamp(firstSeen), user: 'System', userInitials: 'SY', userColor: 'var(--detail-text-muted,#64748B)', action: 'Endpoint Added', details: `First scan received from the agent on ${ep.name}.`, changes: [{ field: 'Source', oldValue: '—', newValue: ep.source }] }] : []),
  ];

  return (
    <VmDetailShell
      stack={stack} idLabel={ep.id} title={ep.name} kpis={kpis} tabs={tabs} tab={tab} onTab={(t) => setTab(t as Tab)}
      actions={<>
        <HeaderCopyButton linkIcon variant="link" value={`/vm-endpoints?open=${ep.id}`} label="Copy Endpoint URL" />
        <button type="button" onClick={() => toast.success(`Scan started on ${ep.name}`)} className="inline-flex h-8 items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] hover:[--on-fill:var(--primary-button-text,#fff)]"><Play size={14} />Scan Now</button>
      </>}
      panelTitle="Endpoint Properties"
      panel={<>
        <PropCard title="Key Information" rows={[
          ['Endpoint ID', ep.id], ['Host Name', ep.name], ['IP Address', ep.ip], ['OS Name', ep.osName], ['OS Version', ep.osVersion], ['Architecture', ep.arch],
          ['Source', ep.source], ['Matched By', ep.matchedBy], ['Scan Privilege', ep.privilege ? sevLabel(ep.privilege) : ''], ['Software Found', ep.softwareFound.toLocaleString()],
        ]} />
        <PropCard title="Scan Info" icon={false} rows={[
          ['Vulnerability Scan Date', <span key="s">{fmtStamp(ep.scannedAt)}<span className="block text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{ago(ep.scannedAt)}</span></span>],
          ['Data Updated', `${fmtStamp(VM_DATA_UPDATED)} (${ago(VM_DATA_UPDATED)})`],
        ]} />
      </>}
      overlay={<>{panel && <EndpointPanel key={`${panel.kind}|${panel.id}`} ep={ep} start={panel} onClose={() => setPanel(null)} />}<VmFixHost />{excOpen && <VmExceptionPanel cveIds={excCves} preselect={[ep.id]} onClose={() => setExcOpen(false)} onDone={() => { setExcSel([]); setSwSel([]); }} />}</>}
    >
      {/* ── Vulnerabilities: every finding on this endpoint ── */}
      {tab === 'findings' && sub === 'vulns' && (
        <div className="pb-6 pt-4">
          {subToggle}
          <StatsCardsRow rules={[]} onApplyFilter={() => {}} fit activeLabel={kpiActive(flt, 'Total CVEs')} onCardClick={kpiClick(flt, setFlt, 'Total CVEs')}
            cards={kpiCards('Total CVEs', visible.length, (p) => visible.filter((x) => x.priority === p).length, vulnFixed, 'on this endpoint')} />
          <div className="px-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <TabSearch compact value={q} onChange={setQ} placeholder="Search CVE or software" />
              <IconQuickFilter icon={Flag} label="Priority" align="left" value={flt.priority ?? []} onChange={(v) => setFlt({ ...flt, priority: v })} options={prioFilterOpts((p) => visible.filter((x) => x.priority === p).length)} />
              <IconQuickFilter icon={ShieldCheck} label="Fix" align="left" value={flt.fix ?? []} onChange={(v) => setFlt({ ...flt, fix: v })} options={FIX_OPTS.map((o) => ({ ...o, n: visible.filter((x) => fixState(x) === o.value).length }))} />
              <div className="ml-auto"><GridExport name={`${ep.id}-vulnerabilities`} title={`CVEs on ${ep.name}`} meta={[['Endpoint', `${ep.id} · ${ep.name}`], ['IP Address', ep.ip]]}
                columns={['CVE ID', 'Priority', 'Software', 'Installed Version', 'Fixed In', 'Fix Available', 'CVSS', 'EPSS']}
                rows={() => findings.map((x) => { const c = vmCve(x.cve)!; return [x.cve, x.priority, x.component, x.version, x.fixedVersion || x.fixKb, fixState(x) === 'Fix available' ? 'Yes' : 'No', c.cvss ? c.cvss.toFixed(1) : '', fmtPct(c.epss)]; })} /></div>
            </div>
            {excSel.length > 0 && <BulkMenuBar className="mb-3" count={excSel.length} actions={[{ label: 'Add exception', icon: <ShieldOff size={15} />, onClick: () => {} }]} onRun={() => { setExcCves(excSel); setExcOpen(true); }} onClear={() => setExcSel([])} />}
            <Paginated rows={findings} perPage={25}>
              {(page) => { const ids = [...new Set(page.map((f) => f.cve))], allOn = ids.length > 0 && ids.every((id) => excSel.includes(id)), someOn = ids.some((id) => excSel.includes(id)); return (
                <div className="overflow-x-auto"><table className="w-full min-w-[1164px] table-fixed">
                  <colgroup><col className="w-[44px]" /><col className="w-[230px]" /><col className="w-[165px]" /><col /><col className="w-[130px]" /><col className="w-[130px]" /><col className="w-[110px]" /><col className="w-[70px]" /><col className="w-[76px]" /><col className="w-[140px]" /></colgroup>
                  <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]"><th className="px-4 py-2.5 text-left"><input type="checkbox" aria-label="Select every CVE on this page" className="size-4 cursor-pointer rounded accent-[color:var(--detail-accent,#3D8BD0)]" checked={allOn} ref={(el) => { if (el) el.indeterminate = someOn && !allOn; }} onChange={() => setExcSel((x) => (allOn ? x.filter((id) => !ids.includes(id)) : [...new Set([...x, ...ids])]))} /></th>{['CVE ID', 'Priority', 'Software', 'Installed Version', 'Fixed In', 'Fix Available', 'CVSS', 'EPSS', 'Actions'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                    {page.map((f) => {
                      const c = vmCve(f.cve)!;
                      return (
                        <tr key={f.id} onClick={() => setPanel({ kind: 'finding', id: f.id })} className={`cursor-pointer transition-colors ${excSel.includes(f.cve) ? 'bg-[color:var(--detail-surface,#F5FAFF)]' : 'hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]'}`}>
                          <td className="px-4 py-3" onClick={(ev) => ev.stopPropagation()}><input type="checkbox" aria-label={`Select ${f.cve}`} className="size-4 cursor-pointer rounded accent-[color:var(--detail-accent,#3D8BD0)]" checked={excSel.includes(f.cve)} onChange={() => setExcSel((x) => (x.includes(f.cve) ? x.filter((y) => y !== f.cve) : [...x, f.cve]))} /></td>
                          <td className="px-4 py-3">{cveCell(f)}</td>
                          <td className="px-4 py-3"><PrioDot p={f.priority} /></td>
                          <td className={`${td} truncate`} title={f.component}>{f.component}</td>
                          <td className={`${tdMuted} truncate ${mono}`} title={f.version}>{f.version || '—'}</td>
                          <td className={`${tdMuted} truncate ${mono}`} title={[f.fixedVersion, f.fixKb].filter(Boolean).join(' · ')}>{f.fixedVersion || f.fixKb || '—'}</td>
                          <td className={tdMuted}>{fixState(f) === 'Fix available' ? 'Yes' : 'No'}</td>
                          <td className="px-4 py-3"><Cvss n={c.cvss} /></td>
                          <td className={`${tdMuted} tabular-nums`}>{fmtPct(c.epss)}</td>
                          <td className="px-4 py-2"><RowIcon label="View details" onClick={() => setPanel({ kind: 'finding', id: f.id })} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table></div>
              ); }}
            </Paginated>
            {findings.length === 0 && <NoMatch what="vulnerabilities" onClear={() => { setQ(''); setFlt({}); }} />}
          </div>
        </div>
      )}

      {/* ── Exceptions that cover this endpoint ── */}
      {tab === 'findings' && sub === 'exceptions' && (
        <div className="pb-6 pt-4">
          {subToggle}
          <div className="px-6">
            {excHere.length === 0 ? (
              <PatchEmpty title="No exceptions on this endpoint" text="Tick CVEs in the CVEs view and choose Take Action › Add exception to mark them as a false positive or an accepted risk." />
            ) : (
              <div className="overflow-x-auto"><table className="w-full min-w-[960px] table-fixed">
                <colgroup><col className="w-[180px]" /><col className="w-[150px]" /><col /><col className="w-[170px]" /><col className="w-[130px]" /><col className="w-[90px]" /></colgroup>
                <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['Exception', 'Type', 'Reason', 'Validity', 'Added', 'Actions'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                  {excHere.map((e) => { const fp = e.type === 'False positive', v = validityOf(e); return (
                    <tr key={e.id} className="transition-colors hover:bg-[color:var(--grid-row-hover,#FBFCFD)]">
                      <td className="px-4 py-3"><IdLink id={e.name} onClick={() => open.cve(e.name)} title="Open this CVE" /></td>
                      <td className="px-4 py-3"><span className="inline-flex rounded-sm px-1.5 py-0.5 text-[12px] font-medium" style={{ backgroundColor: fp ? '#F4EBFF' : '#FFFAEB', color: fp ? '#6941C6' : '#B54708' }}>{e.type}</span></td>
                      <td className={`${td} truncate`} title={e.reason}>{e.reason}</td>
                      <td className={tdMuted}>{v === 'Permanent' ? 'Permanent' : `${v === 'Expired' ? 'Expired' : 'Until'} ${fmtDay(e.until!)}`}</td>
                      <td className={tdMuted}>{fmtDay(e.created)}</td>
                      <td className="px-4 py-2"><button type="button" aria-label="Remove exception" title="Remove this exception: the CVE comes back on this endpoint" onClick={() => { removeVmException(e.id); toast.success(`Exception removed. ${e.name} is back on ${ep.name}.`); }}
                        className="inline-flex size-7 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-tag-danger-text,#DC2626)] hover:bg-[color:var(--detail-tag-danger-bg,#FEF3F2)]"><Trash2 size={14} /></button></td>
                    </tr>
                  ); })}
                </tbody>
              </table></div>
            )}
          </div>
        </div>
      )}

      {/* ── Affected software: each program with what it carries ── */}
      {tab === 'findings' && sub === 'software' && (
        <div className="pb-6 pt-4">
          {subToggle}
          <StatsCardsRow rules={[]} onApplyFilter={() => {}} fit activeLabel={kpiActive(swF, 'Affected Software')} onCardClick={kpiClick(swF, setSwF, 'Affected Software')}
            cards={kpiCards('Affected Software', sw.length, (p) => sw.filter((r) => r.top === p).length, swFixed, 'by highest priority',
              { label: 'By Type', value: '', sub: '', static: true, body: <TypeKpi types={swTypes.map((t) => ({ name: t, n: sw.filter((r) => r.sw.type === t).length }))} value={swF.type ?? []} onPick={(t) => setSwF(cardToggle(swF, 'type', t))} /> })} />
          <div className="px-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <TabSearch compact value={swQ} onChange={setSwQ} placeholder="Search name or publisher" />
            <IconQuickFilter icon={Flag} label="Priority" align="left" value={swF.priority ?? []} onChange={(v) => setSwF({ ...swF, priority: v })} options={prioFilterOpts((p) => sw.filter((r) => r.top === p).length)} />
            <IconQuickFilter icon={ShieldCheck} label="Fix" align="left" value={swF.fix ?? []} onChange={(v) => setSwF({ ...swF, fix: v })} options={FIX_OPTS.map((o) => ({ ...o, n: sw.filter((r) => swFix(r) === o.value).length }))} />
            <IconQuickFilter icon={Layers} label="Type" align="left" value={swF.type ?? []} onChange={(v) => setSwF({ ...swF, type: v })} options={swTypes.map((t) => ({ value: t, n: sw.filter((r) => r.sw.type === t).length }))} />
            <div className="ml-auto"><GridExport name={`${ep.id}-affected-software`} title={`Affected software on ${ep.name}`} meta={[['Endpoint', `${ep.id} · ${ep.name}`], ['IP Address', ep.ip]]}
              columns={['Software', 'Version', 'Type', 'Publisher', 'Highest Priority', 'Vulnerabilities']}
              rows={() => swShown.map((r) => [r.sw.name, r.sw.version, r.sw.type, r.sw.publisher, r.top, r.findings.length])} /></div>
          </div>
          {swSel.length > 0 && <BulkMenuBar className="mb-3" count={swSel.length} actions={[{ label: 'Add exception', icon: <ShieldOff size={15} />, onClick: () => {} }]}
            onRun={() => { const ids = [...new Set(sw.filter((r) => swSel.includes(r.sw.id)).flatMap((r) => r.findings.map((f) => f.cve)).filter((cve) => !excPairs.has(`${cve}|${ep.id}`)))]; if (!ids.length) { toast.error('These programs have no CVEs left to except on this endpoint.'); return; } setExcCves(ids); setExcOpen(true); }} onClear={() => setSwSel([])} />}
          <Paginated rows={swShown} perPage={25}>
            {(page) => { const ids = page.map((r) => r.sw.id), allOn = ids.length > 0 && ids.every((id) => swSel.includes(id)), someOn = ids.some((id) => swSel.includes(id)); return (
              <div className="overflow-x-auto"><table className="w-full min-w-[1144px] table-fixed">
                <colgroup><col className="w-[44px]" /><col /><col className="w-[160px]" /><col className="w-[160px]" /><col className="w-[190px]" /><col className="w-[150px]" /><col className="w-[200px]" /></colgroup>
                <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]"><th className="px-4 py-2.5 text-left"><input type="checkbox" aria-label="Select every software on this page" className="size-4 cursor-pointer rounded accent-[color:var(--detail-accent,#3D8BD0)]" checked={allOn} ref={(el) => { if (el) el.indeterminate = someOn && !allOn; }} onChange={() => setSwSel((x) => (allOn ? x.filter((id) => !ids.includes(id)) : [...new Set([...x, ...ids])]))} /></th>{['Software', 'Version', 'Type', 'Publisher', 'Vulnerabilities', 'Actions'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                  {page.map((r) => (
                    <tr key={r.sw.id} onClick={() => setPanel({ kind: 'software', id: r.sw.id })} className={`cursor-pointer transition-colors ${swSel.includes(r.sw.id) ? 'bg-[color:var(--detail-surface,#F5FAFF)]' : 'hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]'}`}>
                      <td className="px-4 py-3" onClick={(ev) => ev.stopPropagation()}><input type="checkbox" aria-label={`Select ${r.sw.name}`} className="size-4 cursor-pointer rounded accent-[color:var(--detail-accent,#3D8BD0)]" checked={swSel.includes(r.sw.id)} onChange={() => setSwSel((x) => (x.includes(r.sw.id) ? x.filter((y) => y !== r.sw.id) : [...x, r.sw.id]))} /></td>
                      <td className="px-4 py-3">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate text-[13px] font-medium text-[color:var(--detail-text,#364658)]" title={r.sw.name}>{r.sw.name}</span>
                          {(r.sw.flags ?? []).includes('remote_access') && <Tag title="Remote desktop or remote support software: make sure it is meant to be here">Remote access</Tag>}
                          {(r.sw.flags ?? []).includes('portable') && <Tag tone="grey" title="Runs from a folder no installer registered: nothing updates it">Portable copy</Tag>}
                        </span>
                      </td>
                      <td className={`${tdMuted} truncate ${mono}`} title={r.sw.version}>{r.sw.version || '—'}</td>
                      <td className={`${tdMuted} truncate`}>{r.sw.type}</td>
                      <td className={`${tdMuted} truncate`} title={r.sw.publisher}>{r.sw.publisher || '—'}</td>
                      <td className="px-4 py-3"><span className="inline-flex items-center gap-2"><span className="text-[13px] font-medium tabular-nums text-[color:var(--detail-text,#364658)]">{r.findings.length}</span><ComponentTag n={componentsOf(r.sw, r.findings).length} /></span></td>
                      <td className="px-4 py-2"><RowIcon label="View vulnerabilities" onClick={() => setPanel({ kind: 'software', id: r.sw.id })} /></td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            ); }}
          </Paginated>
          {swShown.length === 0 && <NoMatch what="software" onClear={() => { setSwQ(''); setSwF({}); }} />}
          </div>
        </div>
      )}

      {/* ── Patches: the remediation plan, one action per fix ── */}
      {/* ── Patches: two kinds, in two sub-tabs (Zeni, 27 Nov 2026) ──
            Deployable patches  are in our Patches list: an ID, a checkbox, one Deploy Patch for the ticked ones.
            Manual patches      are applied by hand: NO ID — the row starts from its name — and no checkbox.
            An action with no fix yet is not a patch: it is under Vulnerabilities (Fix: No fix yet). */}
      {tab === 'fixes' && (() => {
        const all = fixes.filter((r) => fixActionOf(r.fix) !== 'none');
        const kind = pSub === 'deploy' ? 'fix' : 'manual';
        const mine = all.filter((r) => fixActionOf(r.fix) === kind);
        const list = fxShown.filter((r) => fixActionOf(r.fix) === kind);
        const can = all.filter((r) => fixActionOf(r.fix) === 'fix');
        const sel = can.filter((r) => picked.includes(r.fix.id));
        const shownIds = list.map((r) => r.fix.id), allOn = shownIds.length > 0 && shownIds.every((id) => picked.includes(id));
        const toggle = (id: string) => setPicked((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));
        const box = 'size-4 cursor-pointer rounded border-[color:var(--detail-border,#CBD5E1)] accent-[color:var(--detail-accent,#3D8BD0)]';
        const dep = pSub === 'deploy';
        return (
          <div className="px-6 pb-6 pt-4">
            <div className="mb-3"><ViewPills value={pSub} onChange={(v) => { setPSub(v); setFxF({}); }} options={[{ value: 'deploy', label: 'Deployable Patches', n: can.length }, { value: 'manual', label: 'Manual Patches', n: all.length - can.length }]} /></div>
            {mine.length === 0
              ? (dep
                ? <PatchEmpty title="No deployable patches" text={all.length ? 'None of this endpoint\'s patches is in our Patches list, so there is nothing to deploy from here. See Manual Patches for the ones applied by hand.' : 'Nothing to patch. Every installed version is clear of known vulnerabilities.'} />
                : <PatchEmpty title="No manual patches" text="Every patch this endpoint needs can be deployed from here. Nothing has to be applied by hand." />)
              : (
                <>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <TabSearch compact value={fxQ} onChange={setFxQ} placeholder={dep ? 'Search ID, name, KB or software' : 'Search name or software'} />
                    <IconQuickFilter icon={Layers} label="Category" align="left" value={fxF.category ?? []} onChange={(v) => setFxF({ ...fxF, category: v })} options={[...new Set(mine.map((r) => FIX_CATEGORY[r.fix.kind]))].sort().map((v) => ({ value: v, n: mine.filter((r) => FIX_CATEGORY[r.fix.kind] === v).length }))} />
                    <div className="ml-auto flex items-center gap-2">
                      <GridExport name={`${ep.id}-${dep ? 'deployable' : 'manual'}-patches`} title={`${dep ? 'Deployable' : 'Manual'} patches for ${ep.name}`} meta={[['Endpoint', `${ep.id} · ${ep.name}`], ['IP Address', ep.ip]]}
                        columns={[...(dep ? ['ID'] : []), 'Name', 'Category', 'CVEs', 'Max CVSS', 'Affects']}
                        rows={() => list.map(({ fix, hit }) => [...(dep ? [fix.id] : []), fix.title, FIX_CATEGORY[fix.kind], hit.cves, fix.maxCvss ? fix.maxCvss.toFixed(1) : '', hit.components.join(', ')])} />
                    </div>
                  </div>
                  {dep && <DeployBulkBar count={sel.length} onClear={() => setPicked([])} onDeploy={() => { deployPatches(sel.map((r) => r.fix), ep.id, ep.name); setPicked([]); }} />}
                  <Paginated rows={list} perPage={25}>
                    {(page) => (
                      <div className="overflow-x-auto"><table className={`w-full table-fixed ${dep ? 'min-w-[1170px]' : 'min-w-[1010px]'}`}>
                        <colgroup>{dep && <><col className="w-[44px]" /><col className="w-[110px]" /></>}<col /><col className="w-[150px]" /><col className="w-[70px]" /><col className="w-[100px]" /><col className="w-[170px]" /><col className="w-[160px]" /></colgroup>
                        <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">
                          {dep && <th className="px-4 py-2.5"><input type="checkbox" aria-label="Select every patch shown" className={box} checked={allOn} ref={(el) => { if (el) el.indeterminate = !allOn && shownIds.some((id) => picked.includes(id)); }} onChange={() => setPicked((x) => (allOn ? x.filter((id) => !shownIds.includes(id)) : [...new Set([...x, ...shownIds])]))} /></th>}
                          {[...(dep ? ['ID'] : []), 'Name', 'Category', 'CVEs', 'Max CVSS', 'Affects', 'Actions'].map((h) => <th key={h} className={th}>{h}</th>)}
                        </tr></thead>
                        <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                          {page.map(({ fix, hit }) => { const on = picked.includes(fix.id); return (
                            <tr key={fix.id} onClick={dep ? () => open.fix(fix.id) : () => openVmFix({ kind: 'manual', fixId: fix.id, endpointId: ep.id })} className={`transition-colors cursor-pointer ${on ? 'bg-[color:var(--detail-surface,#F5FAFF)]' : 'hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]'}`}>
                              {dep && <td className="px-4 py-3" onClick={(ev) => ev.stopPropagation()}><input type="checkbox" aria-label={`Select ${fix.id}`} className={box} checked={on} onChange={() => toggle(fix.id)} /></td>}
                              {dep && <td className="px-4 py-3"><IdLink id={fix.id} onClick={() => open.fix(fix.id)} title="Open this patch" /></td>}
                              <td className="px-4 py-3"><span className="flex min-w-0 items-center gap-1.5"><span className={`truncate text-[13px] text-[color:var(--detail-text,#364658)] ${dep ? '' : 'font-medium'}`} title={fix.title}>{fix.title}</span>{fixKb(fix) && <Tag tone="grey">{fix.key}</Tag>}{fix.exploited.length > 0 && <Tag>{fix.exploited.length} exploited</Tag>}</span></td>
                              <td className={tdMuted}>{FIX_CATEGORY[fix.kind]}</td>
                              <td className={`${td} tabular-nums`}>{hit.cves}</td>
                              <td className="px-4 py-3"><Cvss n={fix.maxCvss} /></td>
                              <td className={`${tdMuted} truncate`} title={hit.components.join(', ')}>{hit.components.join(', ')}</td>
                              {/* no Priority column; manual rows get their Manual Patch CTA (Zeni, 1 Dec 2026) */}
                              <td className="px-4 py-2" onClick={(ev) => ev.stopPropagation()}><FixAction fix={fix} endpointId={ep.id} picked={dep && on} /></td>
                            </tr>
                          ); })}
                        </tbody>
                      </table></div>
                    )}
                  </Paginated>
                  {list.length === 0 && <NoMatch what="patches" onClear={() => { setFxQ(''); setFxF({}); }} />}
                </>
              )}
          </div>
        );
      })()}

      {/* ── Overview: the Patch module's endpoint Overview, on this endpoint's own numbers ── */}
      {tab === 'overview' && (
        <div className="px-6 pb-6 pt-4">
          <div className="grid grid-cols-1 gap-3 @4xl:grid-cols-3">
            <VulnWidget ep={ep} onOpen={(v) => { setSub(v); if (v === 'vulns') setFlt({}); setTab('findings'); }} onSoftware={(id) => setPanel({ kind: 'software', id })} />
            {/* Patches and Deployments: the OLD module's Endpoint Overview widgets (shared OverviewKpiCards),
                on this endpoint's own numbers (Zeni, 27 Nov 2026). Patches = the two kinds the Patches tab lists. */}
            {(() => {
              const pk = (k: 'fix' | 'manual') => fixes.filter((r) => fixActionOf(r.fix) === k).length;
              const b = vmDepBuckets(deployments, (d) => d.eps.includes(ep.id), (id) => id === ep.id);
              return (
                <>
                  <PatchesWidget deployable={pk('fix')} manual={pk('manual')} onOpen={() => setTab('fixes')} />
                  <ColumnKpiCard label="Deployments" icon={Download} color="var(--purple-60,#8B5CF6)" total={b.success + b.failed + b.progress + b.others} onClick={() => setTab('deployment')}
                    segments={[{ label: 'Success', value: b.success, color: 'var(--green-50,#22C55E)' }, { label: 'Failed', value: b.failed, color: 'var(--orange-50,#F79009)' }, { label: 'In Progress', value: b.progress, color: 'var(--yellow-60,#F59E0B)' }, { label: 'Others', value: b.others, color: 'var(--detail-text-faint,#94A3B8)' }]} />
                </>
              );
            })()}
          </div>
          {/* OS Lifecycle was removed from this Overview (Zeni, 27 Nov 2026). */}
          <VulnTrend ep={ep} />
          <div className="mt-4 rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] p-5">
            <div className="mb-4 flex items-center justify-between"><h3 className="text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">System Overview</h3></div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 @4xl:grid-cols-4">
              {([
                ['Host Name', ep.name], ['Operating System', ep.osName], ['OS Version', ep.osVersion], ['OS Architecture', ep.arch],
                ['Edition', ep.edition ?? ''], ['Display Version', ep.displayVersion ?? ''], ['IP Address', ep.ip], ['Endpoint ID', ep.id],
                ['Source', ep.source], ['Scan Privilege', ep.privilege ? sevLabel(ep.privilege) : ''], ['Software Found', ep.softwareFound.toLocaleString()], ['Last Scan', fmtStamp(ep.scannedAt)],
              ] as [string, string][]).map(([l, v]) => (
                <div key={l} className="min-w-0">
                  <div className="mb-0.5 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{l}</div>
                  <div className="break-words text-[13px] font-medium text-[color:var(--detail-text,#364658)]">{v || '—'}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Deployment: the patch deployments that reach this endpoint (created by Fix it) ── */}
      {tab === 'deployment' && (
        <div className="px-6 pb-6 pt-4">
          <RemediationList
            keep={(d) => d.eps.includes(ep.id)} keepEp={(id) => id === ep.id}
            emptyTitle="No patch deployments for this endpoint yet"
            emptyText="Press Deploy Patch on a patch to create a deployment. Every deployment that reaches this endpoint is listed here."
            emptyAction={fixes.length > 0 ? <button type="button" onClick={() => setTab('fixes')} className="inline-flex h-8 items-center rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] hover:[--on-fill:var(--primary-button-text,#fff)]">View {fixes.length} patch{fixes.length === 1 ? '' : 'es'}</button> : undefined}
          />
        </div>
      )}
      {tab === 'audit' && <AuditTrailsTabContent entries={audit} />}
    </VmDetailShell>
  );
}
