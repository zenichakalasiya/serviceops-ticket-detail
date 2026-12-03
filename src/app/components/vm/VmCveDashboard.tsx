/* Vulnerability (New) › Detected CVEs — the landing dashboard, in three options (see vmCveUi.ts).
 *
 * The reader is a senior security manager deciding what to look at first, from four signals: priority,
 * zero-day, fix availability and EPSS. Every number here is a door: clicking it opens the listing
 * already filtered to exactly the CVEs it counted (`onDrill`).
 *
 * All three options share two things, because they answer questions every option must:
 *   · the reference's five KPI cards;
 *   · "Fixes that just arrived" — a CVE that had no patch and now has one. That change is the
 *     moment a mitigation can be replaced by a real fix, so it is announced at the top, zero-days
 *     first, rather than left to be noticed in a column. */
import { useMemo, useState } from 'react';
import { BellRing, ChevronRight, ShieldCheck } from 'lucide-react';
import { StatsCardsRow } from '../AssetStatsRow';
import type { StatCard } from '../AssetStatsRow';
import { IdLink, PrioPill, Tag } from './VmShared';
import { useVmOpen } from './VmCveParts';
import { FixAction, fixActionOf, VmFixHost } from './VmRemediation';
import {
  cveFixPath, cveTitle, EPSS_BANDS, epssBand, FIX_PATHS, FIX_WEEKS, fixArrival, fixWeek, LATEST_TAG_DAYS, fmtPct, isExploitedWild, isZeroDay, PRIO_COLOR, PRIO_HINT, PRIO_NAME, PRIO_ORDER, PRIOS,
  VM_CVES, VM_ENDPOINTS, VM_FIXES,
} from './vmData';
import type { FixPath, Prio, VmCve } from './vmData';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import type { VmCveUi, VmFunnelUi } from './vmCveUi';

export type Rule = { field: string; condition: 'is' | 'is not'; values: string[] };
const is = (field: string, ...values: string[]): Rule => ({ field, condition: 'is', values });
const n = (x: number) => x.toLocaleString();
const card = 'rounded-lg border border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]';
const h2 = 'text-[14px] font-semibold text-[color:var(--detail-text,#364658)]';
const sub = 'text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]';
const link = 'text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline';
const byRisk = (a: VmCve, b: VmCve) => PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority] || b.epss - a.epss || b.endpoints - a.endpoints;

/* ── shared: the fixes that just arrived — ONE sentence (Zeni, 25 Nov 2026) ─── */
function FixArrived({ onDrill }: { onDrill: (r: Rule[]) => void }) {
  const all = useMemo(() => VM_CVES.map((c) => ({ c, a: fixArrival(c) })).filter((r) => r.a), []);
  /* the sentence is about THIS week — the CVEs still wearing their "Latest" tag in the list */
  const rows = all.filter((r) => r.a!.daysAgo < LATEST_TAG_DAYS);
  if (!all.length) return null;
  const zd = rows.filter((r) => r.a!.wasZeroDay).map((r) => r.c.id);
  /* Week by week: how many CVEs went from "no fix" to "patch available", and how many of those were zero-days. */
  const weeks = FIX_WEEKS.map((w) => { const xs = all.filter((r) => fixWeek(r.a!.daysAgo) === w); return { w, n: xs.length, zd: xs.filter((r) => r.a!.wasZeroDay).length }; }).reverse();
  const top = Math.max(1, ...weeks.map((w) => w.n));
  return (
    <section className="mx-6 mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-[color:var(--green-20,#ABEFC6)] bg-[color:var(--detail-tag-success-bg,#F6FEF9)] px-4 py-3">
      <span className="flex size-8 flex-shrink-0 items-center justify-center rounded bg-[color:var(--detail-tag-success-bg,#DCFAE6)] text-[color:var(--detail-tag-success-text,#079455)]"><BellRing size={16} /></span>
      <p className="min-w-0 flex-1 text-[14px] leading-[1.5] text-[color:var(--detail-text,#364658)]">
        This week a patch arrived for <b className="font-semibold">{n(rows.length)} CVE{rows.length === 1 ? '' : 's'}</b> that had no fix
        {zd.length > 0 && (
          <>, and{' '}
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild><b tabIndex={0} className="cursor-help font-semibold text-[color:var(--detail-tag-danger-text,#B42318)] underline decoration-dotted underline-offset-[3px]">{zd.length} of them {zd.length === 1 ? 'was a zero-day CVE' : 'were zero-day CVEs'}</b></TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-[420px] text-wrap">
                <div className="mb-1 font-semibold">Zero-day CVEs that now have a patch</div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 tabular-nums">{zd.map((id) => <span key={id}>{id}</span>)}</div>
              </TooltipContent>
            </Tooltip>
          </>
        )}. Replace the mitigation with the patch.
      </p>
      {/* the four weekly bars: green = patches that arrived, the dark cap = the zero-days among them */}
      <div className="flex flex-shrink-0 items-end gap-2 border-l border-[color:var(--green-10,#D1FADF)] pl-4" aria-label="Patches arrived per week">
        {weeks.map((w) => (
          <Tooltip key={w.w} delayDuration={0}>
            <TooltipTrigger asChild>
              <button type="button" disabled={!w.n} onClick={() => onDrill([is('x_fixWeek', w.w)])} className="group flex w-[54px] flex-col items-center gap-1 disabled:cursor-default">
                <span className="text-[11px] font-semibold tabular-nums text-[color:var(--detail-text,#364658)]">{w.n}</span>
                <span className="flex h-9 w-7 flex-col justify-end overflow-hidden rounded-sm bg-[color:var(--detail-tag-success-bg,#E3F5EA)]">
                  <i className="block w-full bg-[color:var(--red-80-fill,#912018)]" style={{ height: `${(w.zd / top) * 100}%` }} />
                  <i className="block w-full bg-[color:var(--green-50,#32B77B)] transition-opacity group-enabled:group-hover:opacity-80" style={{ height: `${((w.n - w.zd) / top) * 100}%` }} />
                </span>
                <span className="whitespace-nowrap text-[10px] text-[color:var(--detail-text-secondary,#64748B)]">{w.w === 'This week' ? 'This wk' : w.w === 'Last week' ? 'Last wk' : w.w.replace(' weeks ago', ' wks ago')}</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">{w.w}: <b className="font-semibold">{w.n}</b> CVE{w.n === 1 ? '' : 's'} got a patch{w.zd ? `, ${w.zd} of them zero-day` : ''}</TooltipContent>
          </Tooltip>
        ))}
      </div>
      <button type="button" onClick={() => onDrill([is('x_newFix', 'Yes')])} className="inline-flex h-8 flex-shrink-0 items-center gap-1 rounded bg-[color:var(--green-60-fill,#079455)] px-3 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--green-70-fill,#067647)]">Review and patch<ChevronRight size={14} /></button>
    </section>
  );
}

/** A CVE as one line of a short list: id · title · the two numbers a manager reads. */
function CveLine({ c }: { c: VmCve }) {
  const open = useVmOpen();
  return (
    <div className="flex min-w-0 items-center gap-2 py-1.5">
      <IdLink id={c.id} onClick={() => open.cve(c.id)} title="Open this CVE" />
      <span className="min-w-0 flex-1 truncate text-[12px] text-[color:var(--detail-text-secondary,#64748B)]" title={cveTitle(c)}>{cveTitle(c)}</span>
      <span className="flex-shrink-0 text-[12px] tabular-nums text-[color:var(--detail-text,#364658)]" title="EPSS: chance of exploitation in 30 days">{fmtPct(c.epss)}</span>
      <span className="w-[74px] flex-shrink-0 text-right text-[12px] tabular-nums text-[color:var(--detail-text-muted,#7B8FA5)]">{c.endpoints} endpoint{c.endpoints === 1 ? '' : 's'}</span>
    </div>
  );
}

/* ── V1 · Overview: the CVEs and the endpoints to look at first ───────────── */
function Overview({ onDrill }: { onDrill: (r: Rule[]) => void }) {
  const open = useVmOpen();
  const d = useMemo(() => ({
    top: [...VM_CVES].sort(byRisk).slice(0, 8),
    eps: [...VM_ENDPOINTS].sort((a, b) => (b.byPriority.P0 + b.byPriority.P1) - (a.byPriority.P0 + a.byPriority.P1) || b.urgent - a.urgent || b.total - a.total).slice(0, 8),
  }), []);
  const th = 'px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[color:var(--detail-text,#364658)] whitespace-nowrap';
  const td = 'px-4 py-2.5 text-[13px] text-[color:var(--detail-text,#364658)]';
  return (
    <div className="grid grid-cols-1 gap-4 px-6 @5xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <section className={`${card} overflow-hidden`}>
        <div className="flex items-center justify-between border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-3"><div><h2 className={h2}>CVEs to look at first</h2><p className={sub}>Highest priority, then most likely to be exploited</p></div><button type="button" onClick={() => onDrill([is('x_urgentYN', 'Yes')])} className={link}>All urgent (P0–P2)</button></div>
        <table className="w-full table-fixed">
          <colgroup><col className="w-[178px]" /><col /><col className="w-[84px]" /><col className="w-[80px]" /><col className="w-[110px]" /><col className="w-[96px]" /></colgroup>
          <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['CVE ID', 'Title', 'Priority', 'EPSS', 'Fix Available', 'Endpoints'].map((x) => <th key={x} className={th}>{x}</th>)}</tr></thead>
          <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
            {d.top.map((c) => (
              <tr key={c.id} onClick={() => open.cve(c.id)} className="cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
                <td className="px-4 py-2.5"><IdLink id={c.id} onClick={() => open.cve(c.id)} title="Open this CVE" /></td>
                <td className={td}><span className="flex min-w-0 items-center gap-1.5">{isZeroDay(c) && <Tag tone="dark">Zero-day</Tag>}<span className="truncate" title={cveTitle(c)}>{cveTitle(c)}</span></span></td>
                <td className="px-4 py-2.5"><PrioPill p={c.priority} /></td>
                <td className={`${td} tabular-nums`}>{fmtPct(c.epss)}</td>
                <td className={`${td} font-medium`} style={{ color: c.fixAvailable ? 'var(--detail-tag-success-text,#15803D)' : 'var(--detail-tag-danger-text,#B42318)' }}>{c.fixAvailable ? 'Yes' : 'No'}</td>
                <td className={`${td} tabular-nums`}>{c.endpoints}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className={`${card} overflow-hidden`}>
        <div className="border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-3"><h2 className={h2}>Endpoints most at risk</h2><p className={sub}>Where the exploited and urgent CVEs sit</p></div>
        <table className="w-full table-fixed">
          <colgroup><col className="w-[84px]" /><col /><col className="w-[84px]" /><col className="w-[96px]" /><col className="w-[80px]" /></colgroup>
          <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['ID', 'Host Name', 'Urgent', 'Exploited', 'Total'].map((x) => <th key={x} className={th}>{x}</th>)}</tr></thead>
          <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
            {d.eps.map((ep) => (
              <tr key={ep.id} onClick={() => open.endpoint(ep.id)} className="cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
                <td className="px-4 py-2.5"><IdLink id={ep.id} onClick={() => open.endpoint(ep.id)} title="Open endpoint details" /></td>
                <td className={`${td} truncate`} title={ep.name}>{ep.name}</td>
                <td className={`${td} font-medium tabular-nums`} style={{ color: ep.urgent ? 'var(--detail-tag-danger-text,#B42318)' : 'var(--detail-tag-success-text,#15803D)' }}>{ep.urgent}</td>
                <td className={`${td} tabular-nums`} style={{ color: ep.kev ? 'var(--detail-tag-danger-text,#B42318)' : 'var(--detail-tag-success-text,#15803D)' }}>{ep.kev}</td>
                <td className={`${td} tabular-nums`}>{n(ep.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

/* ── V2 · Risk matrix ──────────────────────────────────────────────────────── */
const tint = (hex: string, share: number) => `color-mix(in srgb, ${hex} ${Math.round(8 + share * 62)}%, white)`;
/* The three cards of V2, shared with V4 (Final). `fill` = V4's fixed-height card: the body scrolls inside it. */
const cellBtn = 'flex h-[52px] flex-col items-center justify-center rounded border border-[color:var(--page-background-color,#fff)] text-center transition-shadow hover:shadow-md disabled:cursor-default disabled:hover:shadow-none';
const logShare = (x: number, max: number) => (x ? Math.log(x + 1) / Math.log(max + 1) : 0);
const fixCell = (f: (c: VmCve) => boolean) => ({ fix: VM_CVES.filter((c) => f(c) && c.fixAvailable).length, no: VM_CVES.filter((c) => f(c) && !c.fixAvailable).length });
const FILL = 'flex h-[420px] min-w-0 flex-col overflow-hidden';

function PrioFixCard({ onDrill, fill }: { onDrill: (r: Rule[]) => void; fill?: boolean }) {
  const prio = useMemo(() => PRIOS.map((p) => ({ p, ...fixCell((c) => c.priority === p) })), []);
  const maxP = Math.max(...prio.flatMap((r) => [r.fix, r.no]));
  return (
    <section className={`${card} p-4 ${fill ? FILL : ''}`}>
      <h2 className={h2}>Priority × fix availability</h2>
      <p className={`${sub} mb-3`}>Pick a cell. Top-right is the dangerous corner: urgent, and nothing to deploy yet.</p>
      <div className={fill ? 'min-h-0 flex-1 overflow-auto' : ''}>
        <div className={`grid grid-cols-[150px_1fr_1fr] gap-1.5 ${fill ? 'min-w-[420px]' : ''}`}>
          <span /><span className="pb-1 text-center text-[12px] font-medium text-[color:var(--detail-tag-success-text,#15803D)]">Fix available → patch</span><span className="pb-1 text-center text-[12px] font-medium text-[color:var(--detail-tag-danger-text,#B42318)]">No fix yet → mitigate / watch</span>
          {prio.map((r) => (
            <div key={r.p} className="contents">
              <div className="flex items-center gap-2" title={PRIO_HINT[r.p]}><PrioPill p={r.p} /><span className="truncate text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{PRIO_NAME[r.p]}</span></div>
              <button type="button" disabled={!r.fix} onClick={() => onDrill([is('x_prio', r.p), is('x_patchAvail', 'Yes')])} className={cellBtn} style={{ backgroundColor: r.fix ? tint('var(--green-60,#16A34A)', logShare(r.fix, maxP)) : '#F8FAFC' }}>
                <span className="text-[16px] font-semibold tabular-nums text-[color:var(--page-text-color,#1E293B)]">{n(r.fix)}</span>
              </button>
              <button type="button" disabled={!r.no} onClick={() => onDrill([is('x_prio', r.p), is('x_patchAvail', 'No')])} className={cellBtn} style={{ backgroundColor: r.no ? tint(PRIO_ORDER[r.p] <= 2 ? 'var(--red-60,#DC2626)' : 'var(--yellow-60,#F59E0B)', logShare(r.no, maxP)) : '#F8FAFC' }}>
                <span className="text-[16px] font-semibold tabular-nums text-[color:var(--page-text-color,#1E293B)]">{n(r.no)}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EpssFixCard({ onDrill, fill }: { onDrill: (r: Rule[]) => void; fill?: boolean }) {
  const epss = useMemo(() => EPSS_BANDS.map((b) => ({ b, ...fixCell((c) => epssBand(c.epss) === b.label) })), []);
  const maxE = Math.max(...epss.map((r) => r.fix + r.no));
  return (
    <section className={`${card} p-4 ${fill ? FILL : ''}`}>
      <h2 className={h2}>EPSS × fix availability</h2>
      <p className={`${sub} mb-3`}>How likely each CVE is to be exploited in the next 30 days, split by whether a patch exists. Click a segment.</p>
      <div className={`space-y-3 ${fill ? 'min-h-0 flex-1 overflow-auto' : ''}`}>
        {epss.map((r) => { const tot = r.fix + r.no; const w = Math.max(6, logShare(tot, maxE) * 100); return (
          <div key={r.b.label}>
            <div className="mb-1 flex items-baseline justify-between text-[12px]"><span className="font-medium text-[color:var(--detail-text,#364658)]">{r.b.label}</span><span className="tabular-nums text-[color:var(--detail-text-muted,#7B8FA5)]">{n(tot)} CVEs</span></div>
            <div className="flex h-7 gap-0.5" style={{ width: `${w}%` }}>
              {r.fix > 0 && <button type="button" title={`${n(r.fix)} with a fix available`} onClick={() => onDrill([is('x_epssBand', r.b.label), is('x_patchAvail', 'Yes')])} style={{ flex: Math.max(r.fix, tot * 0.12) }} className="flex min-w-[44px] items-center justify-center rounded-sm bg-[color:var(--green-60-fill,#16A34A)] text-[11px] font-semibold tabular-nums text-[color:var(--on-fill,#fff)] transition-opacity hover:opacity-85">{n(r.fix)}</button>}
              {r.no > 0 && <button type="button" title={`${n(r.no)} with no fix yet`} onClick={() => onDrill([is('x_epssBand', r.b.label), is('x_patchAvail', 'No')])} style={{ flex: Math.max(r.no, tot * 0.12) }} className="flex min-w-[44px] items-center justify-center rounded-sm bg-[color:var(--red-60-fill,#DC2626)] text-[11px] font-semibold tabular-nums text-[color:var(--on-fill,#fff)] transition-opacity hover:opacity-85">{n(r.no)}</button>}
            </div>
          </div>
        ); })}
      </div>
      <div className="mt-3 flex items-center gap-4 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]"><span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[color:var(--green-60-fill,#16A34A)]" />Fix available</span><span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[color:var(--red-60-fill,#DC2626)]" />No fix yet</span><span className="ml-auto text-[11px] text-[color:var(--detail-text-faint,#94A3B8)]">Bar lengths are on a log scale</span></div>
    </section>
  );
}

/** Long lists draw 100 rows, then 200 more each time the scroll nears the bottom, so every row is reachable. */
function useGrow(total: number) {
  const [shown, setShown] = useState(100);
  const onScroll = (e: React.UIEvent<HTMLElement>) => { const el = e.currentTarget; if (shown < total && el.scrollTop + el.clientHeight > el.scrollHeight - 300) setShown((x) => Math.min(total, x + 200)); };
  return { shown: Math.min(shown, total), onScroll };
}

function NoFixCard({ onDrill, fill }: { onDrill: (r: Rule[]) => void; fill?: boolean }) {
  const worst = useMemo(() => { const all = VM_CVES.filter((c) => !c.fixAvailable).sort((a, b) => b.epss - a.epss || byRisk(a, b)); return fill ? all : all.slice(0, 6); }, [fill]);
  const grow = useGrow(worst.length);
  return (
    <section className={`${card} ${fill ? FILL : '@5xl:col-span-2'}`}>
      <div className="flex items-center justify-between gap-3 border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-3"><div><h2 className={h2}>Most likely to be exploited, with no fix yet</h2><p className={sub}>{fill ? `All ${n(worst.length)}, most likely first. ` : ''}Mitigate these, and you are notified the moment a patch is published.</p></div><button type="button" onClick={() => onDrill([is('x_patchAvail', 'No')])} className={`${link} flex-shrink-0`}>All with no fix</button></div>
      {fill
        ? <div onScroll={grow.onScroll} className="min-h-0 flex-1 overflow-auto px-4 py-2"><div className="min-w-[460px]">{worst.slice(0, grow.shown).map((c) => <CveLine key={c.id} c={c} />)}</div></div>
        : <div className="grid grid-cols-1 gap-x-8 px-4 py-2 @4xl:grid-cols-2">{worst.map((c) => <CveLine key={c.id} c={c} />)}</div>}
    </section>
  );
}

function RiskMatrix({ onDrill }: { onDrill: (r: Rule[]) => void }) {
  return (
    <div className="grid grid-cols-1 gap-4 px-6 @5xl:grid-cols-2">
      <PrioFixCard onDrill={onDrill} />
      <EpssFixCard onDrill={onDrill} />
      <NoFixCard onDrill={onDrill} />
    </div>
  );
}

/* ── V4 · Final (Zeni, 26 Nov 2026) ───────────────────────────────────────────
   Six cards of ONE size, two per row: Priority × fix, EPSS × fix, every CVE with no fix yet, the fix
   path, every urgent CVE, every endpoint. Each card's body scrolls inside it, both ways. */
const fth = 'px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[color:var(--detail-text,#364658)] whitespace-nowrap';
const ftd = 'px-4 py-2.5 text-[13px] text-[color:var(--detail-text,#364658)]';
function FinalCves({ rows }: { rows: VmCve[] }) {
  const open = useVmOpen();
  const grow = useGrow(rows.length);
  return (
    <div onScroll={grow.onScroll} className="min-h-0 flex-1 overflow-auto">
      <table className="w-full min-w-[760px] table-fixed">
        <colgroup><col className="w-[178px]" /><col /><col className="w-[84px]" /><col className="w-[80px]" /><col className="w-[110px]" /><col className="w-[96px]" /></colgroup>
        <thead className="sticky top-0 z-[1] bg-[color:var(--page-background-color,#fff)]"><tr className="shadow-[inset_0_-1px_0_var(--detail-border-soft,#e5e7eb)]">{['CVE ID', 'Title', 'Priority', 'EPSS', 'Fix Available', 'Endpoints'].map((x) => <th key={x} className={fth}>{x}</th>)}</tr></thead>
        <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
          {rows.slice(0, grow.shown).map((c) => (
            <tr key={c.id} onClick={() => open.cve(c.id)} className="cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
              <td className="px-4 py-2.5"><IdLink id={c.id} onClick={() => open.cve(c.id)} title="Open this CVE" /></td>
              <td className={ftd}><span className="flex min-w-0 items-center gap-1.5">{isZeroDay(c) && <Tag tone="dark">Zero-day</Tag>}<span className="truncate" title={cveTitle(c)}>{cveTitle(c)}</span></span></td>
              <td className="px-4 py-2.5"><PrioPill p={c.priority} /></td>
              <td className={`${ftd} tabular-nums`}>{fmtPct(c.epss)}</td>
              <td className={`${ftd} font-medium`} style={{ color: c.fixAvailable ? 'var(--detail-tag-success-text,#15803D)' : 'var(--detail-tag-danger-text,#B42318)' }}>{c.fixAvailable ? 'Yes' : 'No'}</td>
              <td className={`${ftd} tabular-nums`}>{c.endpoints}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function FinalEndpoints() {
  const open = useVmOpen();
  const eps = useMemo(() => [...VM_ENDPOINTS].sort((a, b) => (b.byPriority.P0 + b.byPriority.P1) - (a.byPriority.P0 + a.byPriority.P1) || b.urgent - a.urgent || b.total - a.total), []);
  return (
    <div className="min-h-0 flex-1 overflow-auto">
      <table className="w-full min-w-[560px] table-fixed">
        <colgroup><col className="w-[84px]" /><col /><col className="w-[84px]" /><col className="w-[96px]" /><col className="w-[80px]" /></colgroup>
        <thead className="sticky top-0 z-[1] bg-[color:var(--page-background-color,#fff)]"><tr className="shadow-[inset_0_-1px_0_var(--detail-border-soft,#e5e7eb)]">{['ID', 'Host Name', 'Urgent', 'Exploited', 'Total'].map((x) => <th key={x} className={fth}>{x}</th>)}</tr></thead>
        <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
          {eps.map((ep) => (
            <tr key={ep.id} onClick={() => open.endpoint(ep.id)} className="cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
              <td className="px-4 py-2.5"><IdLink id={ep.id} onClick={() => open.endpoint(ep.id)} title="Open endpoint details" /></td>
              <td className={`${ftd} truncate`} title={ep.name}>{ep.name}</td>
              <td className={`${ftd} font-medium tabular-nums`} style={{ color: ep.urgent ? 'var(--detail-tag-danger-text,#B42318)' : 'var(--detail-tag-success-text,#15803D)' }}>{ep.urgent}</td>
              <td className={`${ftd} tabular-nums`} style={{ color: ep.kev ? 'var(--detail-tag-danger-text,#B42318)' : 'var(--detail-tag-success-text,#15803D)' }}>{ep.kev}</td>
              <td className={`${ftd} tabular-nums`}>{n(ep.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Final({ onDrill }: { onDrill: (r: Rule[]) => void }) {
  const urgent = useMemo(() => VM_CVES.filter((c) => PRIO_ORDER[c.priority] <= 2).sort(byRisk), []);
  return (
    <div className="grid grid-cols-1 gap-4 px-6 @5xl:grid-cols-2">
      <PrioFixCard onDrill={onDrill} fill />
      <EpssFixCard onDrill={onDrill} fill />
      <NoFixCard onDrill={onDrill} fill />
      <FixPathCard onDrill={onDrill} fill />
      <section className={`${card} ${FILL}`}>
        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-3"><div><h2 className={h2}>CVEs to look at first</h2><p className={sub}>All {n(urgent.length)} urgent CVEs: highest priority, then most likely to be exploited</p></div><button type="button" onClick={() => onDrill([is('x_urgentYN', 'Yes')])} className={`${link} flex-shrink-0`}>All urgent (P0–P2)</button></div>
        <FinalCves rows={urgent} />
      </section>
      <section className={`${card} ${FILL}`}>
        <div className="border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-3"><h2 className={h2}>Endpoints most at risk</h2><p className={sub}>All {VM_ENDPOINTS.length} endpoints, where the exploited and urgent CVEs sit first</p></div>
        <FinalEndpoints />
      </section>
    </div>
  );
}

/* ── V3 · Funnel + fix path ────────────────────────────────────────────────
   The funnel has three drawings (vmCveUi VM_FUNNEL_UIS). Beside it, "How the exploited CVEs get
   fixed" — three plain counts by fix kind. It REPLACED a "Recommended next steps" list of five
   ranked patches (Zeni, 25 Nov 2026): too much text, and a top five needs a ranking rule the
   backend would have to invent; a count per fix kind it already has. */
type Layer = { label: string; why: string; rules: Rule[]; color: string; solid: string; total: number; fix: number };
function useLayers(): Layer[] {
  return useMemo(() => {
    const steps: (Omit<Layer, 'total' | 'fix'> & { f: (c: VmCve) => boolean })[] = [
      { label: 'All detected CVEs', why: 'Everything the last scans found', f: () => true, rules: [], color: '#E0EAF5', solid: 'var(--indigo-40,#7FA8D4)' },
      { label: 'Serious or worse (P0–P3)', why: 'CVSS 7.0 or more', f: (c) => c.priority !== 'P4', rules: [is('x_prio', 'P0', 'P1', 'P2', 'P3')], color: '#C6DBF0', solid: 'var(--yellow-60,#F59E0B)' },
      { label: 'Urgent (P0–P2)', why: 'Exploited, or likely to be (EPSS 10%+)', f: (c) => PRIO_ORDER[c.priority] <= 2, rules: [is('x_urgentYN', 'Yes')], color: 'var(--orange-30,#F9C9A8)', solid: 'var(--orange-65,#F97316)' },
      { label: 'Exploited in the wild', why: 'Attackers are using these today', f: isExploitedWild, rules: [is('x_wild', 'Yes')], color: 'var(--red-30,#F4A3A3)', solid: 'var(--red-60,#EF4444)' },
      { label: 'Zero-day', why: 'Exploited, and no fix exists yet', f: isZeroDay, rules: [is('x_zd', 'Yes')], color: 'var(--red-50,#E06666)', solid: 'var(--detail-tag-danger-text,#912018)' },
    ];
    return steps.map(({ f, ...s }) => { const cs = VM_CVES.filter(f); return { ...s, total: cs.length, fix: cs.filter((c) => c.fixAvailable).length }; });
  }, []);
}
const withFix = (r: Rule[], yes: boolean) => [...r, is('x_patchAvail', yes ? 'Yes' : 'No')];

function FunnelWidget({ look, onDrill }: { look: VmFunnelUi; onDrill: (r: Rule[]) => void }) {
  const rows = useLayers();
  const max = rows[0].total || 1;
  const log = (x: number) => (x ? Math.log(x + 1) / Math.log(max + 1) : 0);
  const head = (text: string) => (<><h2 className={h2}>Risk prioritisation funnel</h2><p className={`${sub} mb-4`}>{text}</p></>);
  /* the fixable / no-fix split of one layer, as two clickable segments */
  const split = (r: Layer, h = 'h-2') => (
    <span className={`flex ${h} w-full gap-px overflow-hidden rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)]`}>
      {r.fix > 0 && <button type="button" title={`${n(r.fix)} with a fix available`} onClick={(e) => { e.stopPropagation(); onDrill(withFix(r.rules, true)); }} style={{ flex: Math.max(r.fix, r.total * 0.06) }} className="h-full bg-[color:var(--green-60-fill,#16A34A)] transition-opacity hover:opacity-75" />}
      {r.total - r.fix > 0 && <button type="button" title={`${n(r.total - r.fix)} with no fix yet`} onClick={(e) => { e.stopPropagation(); onDrill(withFix(r.rules, false)); }} style={{ flex: Math.max(r.total - r.fix, r.total * 0.06) }} className="h-full bg-[color:var(--red-60-fill,#DC2626)] transition-opacity hover:opacity-75" />}
    </span>
  );
  const legend = <div className="mt-3 flex items-center gap-4 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]"><span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[color:var(--green-60-fill,#16A34A)]" />Fix available</span><span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[color:var(--red-60-fill,#DC2626)]" />No fix yet</span></div>;

  if (look === 'f2') {
    return (
      <section className={`${card} p-4`}>
        {head('Each layer is inside the one above it. The bar shows how much of the layer a patch can clear.')}
        <div className="divide-y divide-[color:var(--detail-border-soft,#F1F5F9)]">
          {rows.map((r, i) => (
            <div key={r.label} role="button" tabIndex={0} title={`Open these ${n(r.total)} CVEs`} onClick={() => onDrill(r.rules)} onKeyDown={(e) => { if (e.key === 'Enter') onDrill(r.rules); }} className="flex cursor-pointer items-center gap-4 rounded px-2 py-2.5 transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]">
              <span className="flex size-6 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-[color:var(--on-fill,#fff)]" style={{ backgroundColor: r.solid }}>{i + 1}</span>
              <div className="w-[190px] flex-shrink-0"><div className="text-[13px] font-medium text-[color:var(--detail-text,#364658)]">{r.label}</div><div className="truncate text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{r.why}</div></div>
              <div className="min-w-0 flex-1"><div style={{ width: `${Math.max(10, log(r.total) * 100)}%` }}>{split(r, 'h-2.5')}</div><div className="mt-1 text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{n(r.fix)} fixable · <span className={r.total - r.fix ? 'font-medium text-[color:var(--detail-tag-danger-text,#B42318)]' : ''}>{n(r.total - r.fix)} with no fix</span></div></div>
              <span className="w-[64px] flex-shrink-0 text-right text-[16px] font-semibold tabular-nums text-[color:var(--page-text-color,#1E293B)]">{n(r.total)}</span>
            </div>
          ))}
        </div>
        {legend}
      </section>
    );
  }
  if (look === 'f3') {
    return (
      <section className={`${card} p-4`}>
        {head('Read left to right: each step keeps only part of the one before it.')}
        <div className="grid grid-cols-2 gap-2 @4xl:grid-cols-5">
          {rows.map((r, i) => { const prev = i ? rows[i - 1].total : 0; const pct = prev ? (r.total / prev) * 100 : 100; return (
            <div key={r.label} role="button" tabIndex={0} title={`Open these ${n(r.total)} CVEs`} onClick={() => onDrill(r.rules)} onKeyDown={(e) => { if (e.key === 'Enter') onDrill(r.rules); }}
              className="relative cursor-pointer rounded-lg border border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] p-3 transition-shadow hover:border-[color:var(--border-color-hover,#C9D4E0)] hover:shadow-sm" style={{ boxShadow: `inset 0 3px 0 ${r.solid}` }}>
              {i > 0 && <ChevronRight size={16} className="absolute -left-[13px] top-1/2 hidden -translate-y-1/2 rounded-full bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-faint,#94A3B8)] @4xl:block" />}
              <div className="truncate text-[12px] font-medium text-[color:var(--detail-text,#364658)]" title={r.label}>{r.label}</div>
              <div className="mt-1 text-[22px] font-semibold leading-7 tabular-nums text-[color:var(--page-text-color,#1E293B)]">{n(r.total)}</div>
              <div className="text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{i ? `${pct < 1 ? pct.toFixed(1) : Math.round(pct)}% of the step before` : 'the whole estate'}</div>
              <div className="mt-2.5">{split(r)}</div>
              <div className="mt-1 text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{n(r.fix)} fixable · <span className={r.total - r.fix ? 'font-medium text-[color:var(--detail-tag-danger-text,#B42318)]' : ''}>{n(r.total - r.fix)} no fix</span></div>
            </div>
          ); })}
        </div>
        {legend}
      </section>
    );
  }
  return (
    <section className={`${card} p-4`}>
      {head('Each layer is inside the one above it. Work from the bottom up.')}
      <div className="space-y-1.5">
        {rows.map((r, i) => (
          <button key={r.label} type="button" onClick={() => onDrill(r.rules)} title={`Open these ${n(r.total)} CVEs`} className="mx-auto flex h-[58px] flex-col items-center justify-center rounded text-center transition-shadow hover:shadow-md" style={{ width: `${100 - i * 13}%`, backgroundColor: r.color }}>
            <span className="text-[13px] text-[color:var(--page-text-color,#1E293B)]">{r.label} <b className="font-semibold tabular-nums">{n(r.total)}</b></span>
            <span className="text-[11px] text-[color:var(--detail-text-secondary,#475467)]">{n(r.fix)} fixable · <span className={r.total - r.fix ? 'font-medium text-[color:var(--detail-tag-danger-text,#B42318)]' : ''}>{n(r.total - r.fix)} with no fix</span></span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** How the exploited CVEs get fixed: one row per fix kind — a count, not a ranking. */
function FixPathCard({ onDrill, fill }: { onDrill: (r: Rule[]) => void; fill?: boolean }) {
  const d = useMemo(() => {
    const wild = VM_CVES.filter(isExploitedWild);
    const rows = FIX_PATHS.map((p) => { const cs = wild.filter((c) => cveFixPath(c) === p); return { p, cves: cs.length, eps: new Set(cs.flatMap((c) => c.hits.map((h) => h.endpointId))).size }; });
    return { rows, total: wild.length };
  }, []);
  const META: Record<FixPath, { color: string; what: string }> = {
    'Deployable update': { color: 'var(--green-60,#16A34A)', what: 'A security update exists. Deploy it with Deploy Patch.' },
    'Manual patch': { color: 'var(--yellow-60,#F59E0B)', what: 'A newer version or a manual change fixes it. Apply it by hand.' },
    'No fix yet': { color: 'var(--red-60,#DC2626)', what: 'No patch exists. Mitigate, and wait for the vendor.' },
  };
  return (
    <section className={`${card} flex flex-col ${fill ? FILL : ''}`}>
      <div className="border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-3"><h2 className={h2}>How the exploited CVEs get fixed</h2><p className={sub}>{n(d.total)} CVEs exploited in the wild, by what clears them</p></div>
      <div className={`flex-1 divide-y divide-[color:var(--detail-border,#e5e7eb)] ${fill ? 'min-h-0 overflow-auto' : ''}`}>
        {d.rows.map((r) => (
          <button key={r.p} type="button" disabled={!r.cves} onClick={() => onDrill([is('x_wild', 'Yes'), is('x_fixPath', r.p)])} title={r.cves ? `Open these ${n(r.cves)} CVEs` : undefined} className="flex w-full items-center gap-4 px-4 py-3.5 text-left transition-colors enabled:hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)] disabled:cursor-default">
            <span className="w-[56px] flex-shrink-0 text-[24px] font-semibold leading-8 tabular-nums" style={{ color: r.cves ? META[r.p].color : 'var(--detail-text-faint,#94A3B8)' }}>{n(r.cves)}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">{r.p}</span>
              <span className="block text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{META[r.p].what}</span>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)]"><i className="block h-full rounded-full" style={{ width: `${d.total ? (r.cves / d.total) * 100 : 0}%`, backgroundColor: META[r.p].color }} /></span>
            </span>
            <span className="flex-shrink-0 text-right text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{r.eps} endpoint{r.eps === 1 ? '' : 's'}<ChevronRight size={14} className="ml-1 inline text-[color:var(--detail-text-faint,#94A3B8)]" /></span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Funnel({ look, onDrill }: { look: VmFunnelUi; onDrill: (r: Rule[]) => void }) {
  return (
    /* The risk funnel is NOT drawn (Zeni, 25 Nov 2026): its layers repeat the KPI cards right above
       it. FunnelWidget and its three looks stay built, unused. */
    <div className="px-6">
      {false && <FunnelWidget look={look} onDrill={onDrill} />}
      <FixPathCard onDrill={onDrill} />
    </div>
  );
}

/* ── the dashboard ─────────────────────────────────────────────────────────── */
export function VmCveDashboard({ ui, funnel, cards, onDrill }: { ui: VmCveUi; funnel: VmFunnelUi; cards: StatCard[]; onDrill: (r: Rule[]) => void }) {
  return (
    <div className="@container pb-8 pt-4">
      <StatsCardsRow rules={[]} onApplyFilter={() => {}} fit onCardClick={(c) => onDrill((c.filter ?? []) as Rule[])} cards={cards.map((c) => ({ ...c, hint: `Open ${c.label} in the list` }))} />
      <FixArrived onDrill={onDrill} />
      {ui === 'v1' && <Overview onDrill={onDrill} />}
      {ui === 'v2' && <RiskMatrix onDrill={onDrill} />}
      {ui === 'v3' && <Funnel look={funnel} onDrill={onDrill} />}
      {ui === 'v4' && <Final onDrill={onDrill} />}
      {/* V4 (Final) has no footer note (Zeni, 26 Nov 2026) */}
      {ui !== 'v4' && <div className="mx-6 mt-4 flex items-start gap-2 rounded-lg bg-[color:var(--detail-surface,#F9FAFB)] px-4 py-3 text-[12px] leading-[1.5] text-[color:var(--detail-text-secondary,#64748B)]">
        <ShieldCheck size={15} className="mt-px flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)]" />
        <span><b className="font-semibold text-[color:var(--detail-text,#364658)]">No fix yet?</b> {n(VM_CVES.filter((c) => !c.fixAvailable).length)} CVEs are watched for you. When a vendor publishes a patch, the CVE moves from “No fix yet” to “Fix available”, it is listed under “Fixes that just arrived”, and its owners are notified. Zero-days are announced first.</span>
      </div>}
      <VmFixHost />
    </div>
  );
}
export type { Prio };
export { PRIO_COLOR };
