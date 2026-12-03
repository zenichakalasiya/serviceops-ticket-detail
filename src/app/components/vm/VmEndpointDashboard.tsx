/* Vulnerability (New) › Endpoints — the landing dashboard, in three options (vmCveUi.ts, VM_EP_UIS).
 *
 * It uses ONLY what the Endpoints listing already shows (Zeni, 26 Nov 2026): per endpoint the
 * exploited CVEs, zero-days, high-risk CVEs (P0–P2), fixes available, total / OS / software
 * vulnerabilities, OS platform and last scan. No new data.
 *
 * The reader wants one answer: which endpoints do I act on first? So every option ranks endpoints
 * the same way — exploited CVEs, then zero-days, then high-risk CVEs — and differs in the shape:
 *   V1 = Priority list   one ranked table with the numbers drawn as bars, plus platform and scan freshness.
 *   V2 = Charts          one chart per question (exploited, high-risk, fixes, OS vs software).
 *   V3 = Risk board      endpoints as cards, sorted into four risk columns.
 * A KPI card opens the list filtered to it; an endpoint opens its own page. */
import { useMemo } from 'react';
import { ChevronRight, Monitor } from 'lucide-react';
import { StatsCardsRow } from '../AssetStatsRow';
import type { StatCard } from '../AssetStatsRow';
import { IdLink } from './VmShared';
import { useVmOpen } from './VmCveParts';
import { ago, fmtDay, toDate, VM_ENDPOINTS, VM_NOW } from './vmData';
import type { VmEndpoint } from './vmData';
import type { Rule } from './VmCveDashboard';
import type { VmEpUi } from './vmCveUi';

const n = (x: number) => x.toLocaleString();
const card = 'rounded-lg border border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]';
const h2 = 'text-[14px] font-semibold text-[color:var(--detail-text,#364658)]';
const sub = 'text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]';
const RED = 'var(--red-60,#DC2626)', ORANGE = 'var(--orange-65,#EA580C)', AMBER = 'var(--orange-50,#D97706)', GREEN = 'var(--green-60,#16A34A)', GREY = 'var(--detail-text-faint,#94A3B8)';
const OS_LABEL: Record<string, string> = { windows: 'Windows', linux: 'Linux', darwin: 'macOS' };

/** The one ranking every option uses: exploited CVEs, then zero-days, then high-risk CVEs. */
const byRisk = (a: VmEndpoint, b: VmEndpoint) => b.kev - a.kev || b.zeroDays - a.zeroDays || b.urgent - a.urgent || b.total - a.total;
const stale = (e: VmEndpoint) => { const d = toDate(e.scannedAt); return !d || VM_NOW.getTime() - d.getTime() > 7 * 864e5; };

/** Four risk bands, read straight off the listing's columns. */
export type Band = 'critical' | 'high' | 'watch' | 'low';
export const BANDS: { id: Band; name: string; rule: string; color: string; bg: string; bd: string }[] = [
  { id: 'critical', name: 'Critical', rule: 'Has a zero-day, or 10 or more exploited CVEs', color: 'var(--detail-tag-danger-text,#B42318)', bg: 'var(--detail-tag-danger-bg,#FEF3F2)', bd: 'var(--red-20,#FECDCA)' },
  { id: 'high', name: 'High', rule: 'Has exploited CVEs', color: 'var(--detail-tag-danger-text,#C4320A)', bg: 'var(--detail-tag-warning-bg,#FFF4ED)', bd: 'var(--orange-30,#F9DBAF)' },
  { id: 'watch', name: 'Watch', rule: 'Has high-risk CVEs, none exploited yet', color: 'var(--detail-tag-warning-text,#B54708)', bg: 'var(--detail-tag-warning-bg,#FFFAEB)', bd: 'var(--yellow-30,#FEDF89)' },
  { id: 'low', name: 'Low', rule: 'No exploited or high-risk CVEs', color: 'var(--detail-tag-success-text,#067647)', bg: 'var(--detail-tag-success-bg,#ECFDF3)', bd: 'var(--green-20,#ABEFC6)' },
];
export const bandOf = (e: VmEndpoint): Band => (e.zeroDays > 0 || e.kev >= 10 ? 'critical' : e.kev > 0 ? 'high' : e.urgent > 0 ? 'watch' : 'low');
const band = (id: Band) => BANDS.find((b) => b.id === id)!;

function BandTag({ e }: { e: VmEndpoint }) {
  const b = band(bandOf(e));
  return <span className="inline-flex rounded-sm px-1.5 py-0.5 text-[12px] font-medium" style={{ backgroundColor: b.bg, color: b.color }} title={b.rule}>{b.name}</span>;
}
/** A number with a bar behind it, scaled to the column's largest value. */
function BarCell({ v, max, color, zero = '0' }: { v: number; max: number; color: string; zero?: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-[42px] flex-shrink-0 text-right text-[13px] font-semibold tabular-nums" style={{ color: v ? color : GREY }}>{v ? n(v) : zero}</span>
      <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-[color:var(--detail-segment-active-bg,#F1F5F9)]"><span className="block h-full rounded-full" style={{ width: `${max ? Math.max((v / max) * 100, v ? 4 : 0) : 0}%`, backgroundColor: color }} /></span>
    </div>
  );
}
const Head = ({ title, hint, right }: { title: string; hint?: string; right?: React.ReactNode }) => (
  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-3">
    <h2 className={h2}>{title}</h2>{hint && <span className={sub}>{hint}</span>}{right && <span className="ml-auto">{right}</span>}
  </div>
);

/* ── shared side cards ─────────────────────────────────────────────────────── */
function PlatformCard({ eps, onDrill }: { eps: VmEndpoint[]; onDrill: (r: Rule[]) => void }) {
  const rows = ['windows', 'linux', 'darwin'].map((os) => { const xs = eps.filter((e) => e.os === os); return { os, xs, kev: xs.reduce((s, e) => s + e.kev, 0), urgent: xs.reduce((s, e) => s + e.urgent, 0), fixes: xs.reduce((s, e) => s + e.fixes, 0) }; }).filter((r) => r.xs.length);
  return (
    <section className={card}>
      <Head title="By OS platform" hint="click a platform to open its endpoints" />
      <table className="w-full table-fixed"><colgroup><col /><col className="w-[76px]" /><col className="w-[76px]" /><col className="w-[76px]" /><col className="w-[64px]" /></colgroup>
        <thead><tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">{['Platform', 'Endpoints', 'Exploited', 'High-risk', 'Fixes'].map((h, i) => <th key={h} className={`whitespace-nowrap px-3 py-2 ${i ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-[color:var(--detail-border-soft,#F1F5F9)]">
          {rows.map((r) => (
            <tr key={r.os} onClick={() => onDrill([{ field: 'x_os', condition: 'is', values: [OS_LABEL[r.os]] }])} className="cursor-pointer text-[13px] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]">
              <td className="px-3 py-2.5 font-medium text-[color:var(--detail-text,#364658)]">{OS_LABEL[r.os]}</td>
              <td className="px-3 py-2.5 text-right tabular-nums text-[color:var(--detail-text,#364658)]">{r.xs.length}</td>
              <td className="px-3 py-2.5 text-right font-semibold tabular-nums" style={{ color: r.kev ? RED : GREY }}>{n(r.kev)}</td>
              <td className="px-3 py-2.5 text-right font-semibold tabular-nums" style={{ color: r.urgent ? ORANGE : GREY }}>{n(r.urgent)}</td>
              <td className="px-3 py-2.5 text-right font-semibold tabular-nums" style={{ color: r.fixes ? GREEN : GREY }}>{n(r.fixes)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
function ScanCard({ eps, onDrill }: { eps: VmEndpoint[]; onDrill: (r: Rule[]) => void }) {
  const open = useVmOpen();
  const old = eps.filter(stale).sort((a, b) => (toDate(a.scannedAt)?.getTime() ?? 0) - (toDate(b.scannedAt)?.getTime() ?? 0));
  const fresh = eps.length - old.length;
  return (
    <section className={card}>
      <Head title="Scan freshness" hint="old results hide new vulnerabilities" />
      <div className="p-4">
        <div className="flex h-2 overflow-hidden rounded-full bg-[color:var(--detail-segment-active-bg,#F1F5F9)]"><span style={{ width: `${(fresh / eps.length) * 100}%`, backgroundColor: GREEN }} /><span style={{ width: `${(old.length / eps.length) * 100}%`, backgroundColor: AMBER }} /></div>
        <div className="mt-2 flex items-center justify-between text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">
          <span><b className="font-semibold text-[color:var(--detail-tag-success-text,#15803D)]">{fresh}</b> scanned in the last 7 days</span>
          <button type="button" disabled={!old.length} onClick={() => onDrill([{ field: 'x_stale', condition: 'is', values: ['Yes'] }])} className="text-[12px] hover:underline disabled:no-underline"><b className="font-semibold" style={{ color: old.length ? 'var(--detail-tag-warning-text,#B54708)' : GREY }}>{old.length}</b> not scanned in 7 days</button>
        </div>
        {old.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {old.slice(0, 4).map((e) => (
              <button key={e.id} type="button" onClick={() => open.endpoint(e.id)} className="flex w-full min-w-0 items-center gap-2 rounded bg-[color:var(--detail-surface,#F9FAFB)] px-2.5 py-1.5 text-left transition-colors hover:bg-[color:var(--detail-segment-active-bg,#EEF2F6)]">
                <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-[color:var(--detail-text,#364658)]">{e.name}</span>
                <span className="flex-shrink-0 text-[11px] text-[color:var(--detail-tag-warning-text,#B54708)]">{ago(e.scannedAt)}</span>
              </button>
            ))}
            {old.length > 4 && <button type="button" onClick={() => onDrill([{ field: 'x_stale', condition: 'is', values: ['Yes'] }])} className="px-2.5 text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">+{old.length - 4} more ›</button>}
          </div>
        )}
      </div>
    </section>
  );
}

/* ── V1 · Priority list ────────────────────────────────────────────────────── */
function PriorityList({ eps, onDrill }: { eps: VmEndpoint[]; onDrill: (r: Rule[]) => void }) {
  const open = useVmOpen();
  const max = { kev: Math.max(...eps.map((e) => e.kev)), urgent: Math.max(...eps.map((e) => e.urgent)), fixes: Math.max(...eps.map((e) => e.fixes)), total: Math.max(...eps.map((e) => e.total)) };
  return (
    <div className="grid grid-cols-1 gap-4 px-6 pb-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <section className={card}>
        <Head title="Endpoints to act on first" hint="ranked by exploited CVEs, then zero-days, then high-risk CVEs" right={<button type="button" onClick={() => onDrill([])} className="flex items-center gap-0.5 text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">Open the list<ChevronRight size={13} /></button>} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] table-fixed">
            <colgroup><col className="w-[36px]" /><col /><col className="w-[96px]" /><col className="w-[150px]" /><col className="w-[92px]" /><col className="w-[150px]" /><col className="w-[150px]" /><col className="w-[150px]" /></colgroup>
            <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)] text-left text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">{['#', 'Endpoint', 'Risk', 'Exploited', 'Zero-days', 'High-risk', 'Fixes available', 'Total'].map((h) => <th key={h} className="px-3 py-2.5">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-[color:var(--detail-border-soft,#F1F5F9)]">
              {eps.map((e, i) => (
                <tr key={e.id} onClick={() => open.endpoint(e.id)} className="cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]">
                  <td className="px-3 py-2.5 text-[12px] tabular-nums text-[color:var(--detail-text-faint,#94A3B8)]">{i + 1}</td>
                  <td className="px-3 py-2.5"><span className="flex min-w-0 items-center gap-2"><IdLink id={e.id} onClick={() => open.endpoint(e.id)} title="Open endpoint details" /><span className="min-w-0"><span className="block truncate text-[13px] font-medium text-[color:var(--detail-text,#364658)]" title={e.name}>{e.name}</span><span className="block truncate text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{e.osName}</span></span></span></td>
                  <td className="px-3 py-2.5"><BandTag e={e} /></td>
                  <td className="px-3 py-2.5"><BarCell v={e.kev} max={max.kev} color={RED} /></td>
                  <td className="px-3 py-2.5">{e.zeroDays ? <span className="inline-flex min-w-[28px] justify-center rounded-sm bg-[color:var(--red-80-fill,#7A271A)] px-1.5 py-0.5 text-[12px] font-semibold tabular-nums text-[color:var(--on-fill,#fff)]">{e.zeroDays}</span> : <span className="text-[13px] tabular-nums text-[color:var(--detail-text-faint,#94A3B8)]">0</span>}</td>
                  <td className="px-3 py-2.5"><BarCell v={e.urgent} max={max.urgent} color={ORANGE} /></td>
                  <td className="px-3 py-2.5"><BarCell v={e.fixes} max={max.fixes} color={GREEN} /></td>
                  <td className="px-3 py-2.5"><BarCell v={e.total} max={max.total} color={GREY} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <div className="space-y-4"><PlatformCard eps={eps} onDrill={onDrill} /><ScanCard eps={eps} onDrill={onDrill} /></div>
    </div>
  );
}

/* ── V2 · Charts ───────────────────────────────────────────────────────────── */
function HBar({ title, hint, eps, value, color, unit, empty }: { title: string; hint: string; eps: VmEndpoint[]; value: (e: VmEndpoint) => number; color: string; unit: string; empty: string }) {
  const open = useVmOpen();
  const rows = eps.filter((e) => value(e) > 0).sort((a, b) => value(b) - value(a)).slice(0, 8);
  const max = Math.max(1, ...rows.map(value));
  const rest = eps.filter((e) => value(e) > 0).length - rows.length;
  return (
    <section className={card}>
      <Head title={title} hint={hint} />
      <div className="space-y-2 p-4">
        {rows.length === 0 && <p className="py-6 text-center text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">{empty}</p>}
        {rows.map((e) => (
          <button key={e.id} type="button" onClick={() => open.endpoint(e.id)} title={`${e.name}: ${n(value(e))} ${unit}`} className="group flex w-full items-center gap-3 text-left">
            <span className="w-[150px] flex-shrink-0 truncate text-[12px] text-[color:var(--detail-text,#364658)] group-hover:text-[color:var(--page-link-color,#3D8BD0)] group-hover:underline">{e.name}</span>
            <span className="h-4 min-w-0 flex-1 overflow-hidden rounded-sm bg-[color:var(--detail-surface,#F5F7FA)]"><span className="block h-full rounded-sm" style={{ width: `${Math.max((value(e) / max) * 100, 2)}%`, backgroundColor: color }} /></span>
            <span className="w-[44px] flex-shrink-0 text-right text-[12px] font-semibold tabular-nums text-[color:var(--detail-text,#364658)]">{n(value(e))}</span>
          </button>
        ))}
        {rest > 0 && <p className={sub}>and {rest} more endpoint{rest === 1 ? '' : 's'}</p>}
      </div>
    </section>
  );
}
function MixCard({ eps }: { eps: VmEndpoint[] }) {
  const open = useVmOpen();
  const rows = [...eps].sort((a, b) => b.total - a.total);
  const max = Math.max(1, ...rows.map((e) => e.total));
  return (
    <section className={card}>
      <Head title="OS vs software vulnerabilities" hint="where each endpoint's vulnerabilities sit" right={<span className="flex items-center gap-3 text-[11px] text-[color:var(--detail-text-secondary,#64748B)]"><span className="flex items-center gap-1"><span className="size-2 rounded-sm" style={{ backgroundColor: 'var(--blue-65,#6366F1)' }} />OS</span><span className="flex items-center gap-1"><span className="size-2 rounded-sm" style={{ backgroundColor: 'var(--cyan-50,#38BDF8)' }} />Software</span></span>} />
      <div className="space-y-2 p-4">
        {rows.map((e) => (
          <button key={e.id} type="button" onClick={() => open.endpoint(e.id)} title={`${e.name}: ${n(e.osVulns)} OS · ${n(e.softwareVulns)} software`} className="group flex w-full items-center gap-3 text-left">
            <span className="w-[150px] flex-shrink-0 truncate text-[12px] text-[color:var(--detail-text,#364658)] group-hover:text-[color:var(--page-link-color,#3D8BD0)] group-hover:underline">{e.name}</span>
            <span className="flex h-4 min-w-0 flex-1 overflow-hidden rounded-sm bg-[color:var(--detail-surface,#F5F7FA)]"><span style={{ width: `${(e.osVulns / max) * 100}%`, backgroundColor: 'var(--blue-65-fill,#6366F1)' }} /><span style={{ width: `${(e.softwareVulns / max) * 100}%`, backgroundColor: 'var(--cyan-50,#38BDF8)' }} /></span>
            <span className="w-[44px] flex-shrink-0 text-right text-[12px] font-semibold tabular-nums text-[color:var(--detail-text,#364658)]">{n(e.total)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
function Charts({ eps, onDrill }: { eps: VmEndpoint[]; onDrill: (r: Rule[]) => void }) {
  return (
    <div className="grid grid-cols-1 gap-4 px-6 pb-6 xl:grid-cols-2">
      <HBar title="Exploited CVEs by endpoint" hint="attackers are using these today" eps={eps} value={(e) => e.kev} color={RED} unit="exploited CVEs" empty="No endpoint has an exploited CVE." />
      <HBar title="High-risk CVEs by endpoint" hint="zero-day, exploited or likely to be exploited" eps={eps} value={(e) => e.urgent} color={ORANGE} unit="high-risk CVEs" empty="No endpoint has a high-risk CVE." />
      <HBar title="Fixes available by endpoint" hint="work that can start now" eps={eps} value={(e) => e.fixes} color={GREEN} unit="fixes available" empty="No fixes are available yet." />
      <MixCard eps={eps} />
      <PlatformCard eps={eps} onDrill={onDrill} />
      <ScanCard eps={eps} onDrill={onDrill} />
    </div>
  );
}

/* ── V3 · Risk board ───────────────────────────────────────────────────────── */
function RiskBoard({ eps }: { eps: VmEndpoint[] }) {
  const open = useVmOpen();
  const stat = (label: string, v: number, color: string) => (
    <span className="min-w-0"><span className="block text-[15px] font-semibold leading-5 tabular-nums" style={{ color: v ? color : GREY }}>{n(v)}</span><span className="block truncate text-[10.5px] text-[color:var(--detail-text-muted,#7B8FA5)]">{label}</span></span>
  );
  return (
    <div className="grid grid-cols-1 gap-4 px-6 pb-6 md:grid-cols-2 xl:grid-cols-4">
      {BANDS.map((b) => {
        const xs = eps.filter((e) => bandOf(e) === b.id);
        return (
          <section key={b.id} className="flex min-w-0 flex-col rounded-lg border bg-[color:var(--page-background-color,#fff)]" style={{ borderColor: 'var(--detail-border,#e5e7eb)' }}>
            <div className="rounded-t-lg border-b px-4 py-3" style={{ backgroundColor: b.bg, borderColor: b.bd }}>
              <div className="flex items-baseline gap-2"><h2 className="text-[14px] font-semibold" style={{ color: b.color }}>{b.name}</h2><span className="text-[18px] font-semibold leading-5 tabular-nums" style={{ color: b.color }}>{xs.length}</span><span className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">endpoint{xs.length === 1 ? '' : 's'}</span></div>
              <div className="mt-0.5 text-[11.5px] text-[color:var(--detail-text-secondary,#64748B)]">{b.rule}</div>
            </div>
            <div className="flex-1 space-y-2 p-3">
              {xs.length === 0 && <p className="py-6 text-center text-[12px] text-[color:var(--detail-text-faint,#94A3B8)]">No endpoints here</p>}
              {xs.map((e) => (
                <button key={e.id} type="button" onClick={() => open.endpoint(e.id)} title="Open endpoint details" className="block w-full rounded-lg border border-[color:var(--default-button-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] p-3 text-left transition-shadow hover:border-[color:var(--default-button-border,#CBD5E1)] hover:shadow-sm">
                  <span className="flex min-w-0 items-center gap-2"><Monitor size={14} className="flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)]" /><span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">{e.name}</span><span className="flex-shrink-0 rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-1.5 py-0.5 text-[11px] font-medium text-[color:var(--detail-accent,#3D8BD0)]">{e.id}</span></span>
                  <span className="mt-0.5 block truncate text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{e.osName}</span>
                  <span className="mt-2.5 grid grid-cols-4 gap-2">{stat('Exploited', e.kev, RED)}{stat('Zero-days', e.zeroDays, 'var(--detail-tag-danger-text,#7A271A)')}{stat('High-risk', e.urgent, ORANGE)}{stat('Fixes', e.fixes, GREEN)}</span>
                  <span className="mt-2.5 flex items-center justify-between border-t border-[color:var(--detail-border-soft,#F1F5F9)] pt-2 text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]"><span>{n(e.total)} vulnerabilities</span><span style={stale(e) ? { color: 'var(--detail-tag-warning-text,#B54708)' } : undefined}>Scanned {fmtDay(e.scannedAt)}</span></span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function VmEndpointDashboard({ ui, cards, onDrill }: { ui: VmEpUi; cards: StatCard[]; onDrill: (rules: Rule[]) => void }) {
  const eps = useMemo(() => [...VM_ENDPOINTS].sort(byRisk), []);
  return (
    <div className="pt-4">
      <StatsCardsRow rules={[]} onApplyFilter={() => {}} fit onCardClick={(c) => onDrill((c.filter ?? []) as Rule[])} cards={cards.map((c) => ({ ...c, hint: `Open ${c.label} in the list` }))} />
      {ui === 'v1' && <PriorityList eps={eps} onDrill={onDrill} />}
      {ui === 'v2' && <Charts eps={eps} onDrill={onDrill} />}
      {ui === 'v3' && <RiskBoard eps={eps} />}
    </div>
  );
}

