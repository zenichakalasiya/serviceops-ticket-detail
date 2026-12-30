/* Vulnerability (New) — what a CVE is made of, drawn once: risk indicators, the dated timeline,
 * the EPSS card with its 30-day trend, the CVSS 3.1 breakdown, weaknesses (CWE), advisories and
 * known exploits. The CVE detail page and the endpoint's "View details" side panel both read
 * these, so a CVE says the same thing wherever it is opened. */
import { Fragment, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Bug, CalendarClock, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Info, ShieldAlert, Skull } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Card, Empty, extLink, FoldBox, PropCard } from './VmShared';
import { SeverityCell } from '../columnLooks';
import { cveStatus, fmtDay, fmtPct, sevLabel, toDate, VM_DATA_UPDATED } from './vmData';
import type { VmCve, VmExploit } from './vmData';
import { useDrawerStack } from '../DrawerStack';
import { vmCve, vmEndpoint, vmFix, cveTitle, fixToPatchShape } from './vmData';

/** One way to open any record of the module — as a tab in the shared drawer. */
export function useVmOpen() {
  const { open } = useDrawerStack();
  return {
    endpoint: (id: string) => { const e = vmEndpoint(id); if (e) open('vm-endpoints', e.id, e.name, undefined); },
    cve: (id: string) => { const c = vmCve(id); if (c) open('vm-cves', c.id, cveTitle(c), undefined); },
    fix: (id: string) => { const f = vmFix(id); if (f) open('vm-vulnerabilities', f.id, f.title, fixToPatchShape(f)); },
  };
}

const srcName = (x: VmExploit) => (x.source === 'metasploit' ? 'Metasploit' : 'Exploit-DB');
const exploitUrl = (x: VmExploit) => (x.source === 'metasploit'
  ? `https://www.rapid7.com/db/modules/${x.id.split('/').map(encodeURIComponent).join('/')}/`
  : `https://www.exploit-db.com/exploits/${encodeURIComponent(x.id)}`);

/* ── Risk indicators ─────────────────────────────────────────────────────────
   Up to three facts — actively exploited, used in ransomware, known exploits — and a CVE can carry
   one, two or all of them. Three layouts to compare (Zeni, 25 Nov 2026), picked from the small
   R1 | R2 | R3 pill on the section's own heading (the detail page covers the product header):
     R1 = Cards    small cards in one row; a missing indicator simply leaves its slot empty.
     R2 = Chips    one slim line of chips.
     R3 = Stacked  one full-width row each (the first version). */
type RiskUi = 'r1' | 'r2' | 'r3';
/* R2 (chips) was REJECTED (Zeni, 25 Nov 2026): it stays built but is not offered. */
const RISK_UIS: { id: RiskUi; name: string }[] = [{ id: 'r1', name: 'Cards in one row' }, { id: 'r3', name: 'Stacked rows' }];
/* ⚠️ R1 (cards in one row) is FINAL (Zeni, 26 Nov 2026): the R1 | R3 switch is off and a stored
   'r3' is ignored. R2 and R3 stay built. */
const readRiskUi = (): RiskUi => 'r1';
export function RiskIndicators({ c, panel }: { c: VmCve; /** the right panel's shape: one outlined card, one indicator per row (Zeni, 26 Nov 2026) */ panel?: boolean }) {
  const [open, setOpen] = useState(false);
  const [ui, setUi] = useState<RiskUi>(readRiskUi);
  const pick = (v: RiskUi) => { setUi(v); try { localStorage.setItem('vmRiskUi', v); } catch { /* private mode */ } };
  const exploited = c.kev || c.vendorExploited || c.zeroDay === 'exploited_before_patch' || c.zeroDay === 'active_no_fix';
  const xs = c.exploits ?? [];
  const xpN = Math.max(xs.length, c.exploitCount ?? 0);
  if (!exploited && !c.ransom && !xpN) return panel ? <Card widget fill title="Risk indicators"><span className="text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">No sign of exploitation: it is not in CISA KEV and has no known public exploit.</span></Card> : null;
  type Item = { key: string; icon: React.ReactNode; title: string; sub: string; n?: number; bd: string; bg: string; chip: string; fg: string; expand?: boolean };
  const items: Item[] = [
    ...(exploited ? [{ key: 'ex', icon: <AlertTriangle size={15} />, title: 'Actively exploited', sub: c.kev ? `CISA KEV${c.kevAdded ? ` · listed ${fmtDay(c.kevAdded)}` : ''}` : 'Reported by Microsoft', bd: 'var(--red-20,#FECDCA)', bg: 'var(--detail-tag-danger-bg,#FEF3F2)', chip: 'var(--red-05,#FEE4E2)', fg: 'var(--detail-tag-danger-text,#D92D20)' }] : []),
    ...(c.ransom ? [{ key: 'rw', icon: <Skull size={15} />, title: 'Used in ransomware campaigns', sub: 'CISA KEV', bd: 'var(--yellow-30,#FEDF89)', bg: 'var(--detail-tag-warning-bg,#FFFAEB)', chip: 'var(--detail-tag-warning-bg,#FEF0C7)', fg: 'var(--detail-tag-warning-text,#DC6803)' }] : []),
    ...(xpN ? [{ key: 'xp', icon: <Bug size={15} />, title: 'Known exploits', n: xpN, sub: 'Metasploit, Exploit-DB', bd: 'var(--indigo-20,#D9D6FE)', bg: 'var(--detail-pill-bg,#F4F3FF)', chip: 'var(--dual-purple-10-100,#EBE9FE)', fg: 'var(--purple-70,#6938EF)', expand: xs.length > 0 }] : []),
  ];
  const list = open && xs.length > 0 && <div className="mt-2 rounded-lg border border-[color:var(--border-color-hover,#D9D6FE)] bg-[color:var(--detail-pill-bg,#F4F3FF)] px-4 py-3"><ExploitList xs={xs} /></div>;
  const chev = <ChevronDown size={15} className={`flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)] transition-transform ${open ? 'rotate-180' : ''}`} />;
  const ic = 'flex size-7 flex-shrink-0 items-center justify-center rounded';
  /* The Overview's card (Zeni, 27 Nov 2026): one indicator per row; Known exploits opens its links underneath. */
  if (panel) return (
    <Card widget fill title="Risk indicators" count={items.length}>
      <div className="space-y-2">
        {items.map((it) => {
          const body = (
            <>
              <span className={ic} style={{ backgroundColor: it.chip, color: it.fg }}>{it.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-[13px] font-medium text-[color:var(--detail-text,#364658)]">{it.title}{it.n !== undefined && <span className="rounded-full px-1.5 text-[11px] font-semibold" style={{ backgroundColor: it.chip, color: it.fg }}>{it.n}</span>}</span>
                <span className="block text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{it.sub}</span>
              </span>
              {it.expand && chev}
            </>
          );
          const cls = 'flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left';
          return it.expand
            ? <button key={it.key} type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={cls} style={{ borderColor: it.bd, backgroundColor: it.bg }}>{body}</button>
            : <div key={it.key} className={cls} style={{ borderColor: it.bd, backgroundColor: it.bg }}>{body}</div>;
        })}
        {open && xs.length > 0 && <div className="rounded-lg border border-[color:var(--border-color-hover,#D9D6FE)] bg-[color:var(--detail-pill-bg,#F4F3FF)] px-3 py-3"><ExploitList xs={xs} /></div>}
      </div>
    </Card>
  );
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Risk indicators</h3>
        {false && (
          <div className="pill-track w-fit" title="Layout options for this section">
            {RISK_UIS.map((u) => <button key={u.id} type="button" title={u.name} aria-pressed={ui === u.id} onClick={() => pick(u.id)}>{u.id.toUpperCase()}</button>)}
          </div>
        )}
      </div>

      {ui === 'r1' && (
        <>
          <div className="grid grid-cols-1 gap-3 @3xl:grid-cols-3">
            {items.map((it) => {
              const body = (
                <>
                  <span className={ic} style={{ backgroundColor: it.chip, color: it.fg }}>{it.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-[13px] font-medium text-[color:var(--detail-text,#364658)]"><span className="truncate">{it.title}</span>{it.n !== undefined && <span className="rounded-full px-1.5 text-[11px] font-semibold" style={{ backgroundColor: it.chip, color: it.fg }}>{it.n}</span>}</span>
                    <span className="block truncate text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{it.sub}</span>
                  </span>
                  {it.expand && chev}
                </>
              );
              const cls = 'flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left';
              return it.expand
                ? <button key={it.key} type="button" onClick={() => setOpen((o) => !o)} className={cls} style={{ borderColor: it.bd, backgroundColor: it.bg }}>{body}</button>
                : <div key={it.key} className={cls} style={{ borderColor: it.bd, backgroundColor: it.bg }}>{body}</div>;
            })}
          </div>
          {list}
        </>
      )}

      {ui === 'r2' && (
        <>
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] px-3 py-2.5">
            {items.map((it) => {
              const body = <><span style={{ color: it.fg }}>{it.icon}</span>{it.title}{it.n !== undefined && <b className="font-semibold">{it.n}</b>}<span className="font-normal text-[color:var(--detail-text-secondary,#64748B)]">· {it.sub}</span>{it.expand && chev}</>;
              const cls = 'inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[12.5px] font-medium text-[color:var(--detail-text,#364658)]';
              return it.expand
                ? <button key={it.key} type="button" onClick={() => setOpen((o) => !o)} className={cls} style={{ borderColor: it.bd, backgroundColor: it.bg }}>{body}</button>
                : <span key={it.key} className={cls} style={{ borderColor: it.bd, backgroundColor: it.bg }}>{body}</span>;
            })}
          </div>
          {list}
        </>
      )}

      {ui === 'r3' && (
        <div className="space-y-2">
          {items.map((it) => (
            <div key={it.key} className="rounded-lg border" style={{ borderColor: it.bd, backgroundColor: it.bg }}>
              <button type="button" disabled={!it.expand} onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-3 px-4 py-3 text-left text-[13px] font-medium text-[color:var(--detail-text,#364658)] disabled:cursor-default">
                <span className={ic} style={{ backgroundColor: it.chip, color: it.fg }}>{it.icon}</span>
                {it.title}
                {it.n !== undefined && <span className="rounded-full px-1.5 text-[11px] font-semibold" style={{ backgroundColor: it.chip, color: it.fg }}>{it.n}</span>}
                <span className="text-[12px] font-normal text-[color:var(--detail-text-secondary,#64748B)]">{it.sub}</span>
                {it.expand && <span className="ml-auto">{chev}</span>}
              </button>
              {it.expand && open && <div className="border-t px-4 py-3" style={{ borderColor: it.bd }}><ExploitList xs={xs} /></div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export function ExploitList({ xs }: { xs: VmExploit[] }) {
  return (
    <ul className="space-y-2">
      {xs.map((x) => (
        <li key={x.source + x.id} className="text-[13px]">
          <a href={exploitUrl(x)} target="_blank" rel="noopener noreferrer" className={`${extLink} inline-flex items-center gap-1`}>{x.title}<ExternalLink size={12} /></a>
          <div className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{[srcName(x) + (x.source === 'exploit-db' ? ` ${x.id}` : ''), x.kind, x.date ? fmtDay(x.date) : '', x.verified ? 'verified' : ''].filter(Boolean).join(' · ')}</div>
        </li>
      ))}
    </ul>
  );
}

/* ── Timeline: the CVE's dated events, oldest first ────────────────────────── */
export function CveTimeline({ c, seen, inPanel, fold }: { c: VmCve; seen?: { at?: string; title: string }; /** in a properties panel: the panel's own card */ inPanel?: boolean; /** an accordion (the endpoint page's CVE drawer) */ fold?: boolean }) {
  const Box = fold ? ({ children }: { children: React.ReactNode }) => <FoldBox title="Timeline">{children}</FoldBox> : inPanel ? ({ children }: { children: React.ReactNode }) => <PropCard title="Timeline" titleIcon={<CalendarClock size={16} className="text-[color:var(--detail-text,#364658)]" />}>{children}</PropCard> : ({ children }: { children: React.ReactNode }) => <Card title="Timeline">{children}</Card>;
  const ev: { t: Date; o: number; tone: 'bad' | 'base' | 'here'; title: string; text: string }[] = [];
  const x0 = (c.exploits ?? []).filter((x) => x.date).sort((a, b) => a.date.localeCompare(b.date))[0];
  const d = (s?: string) => toDate(s);
  if (x0 && d(x0.date)) ev.push({ t: d(x0.date)!, o: 0, tone: 'bad', title: 'Exploit published', text: `Earliest known exploit: ${x0.title} (${srcName(x0)}).` });
  if (d(c.published)) ev.push({ t: d(c.published)!, o: 1, tone: 'base', title: 'Vulnerability published', text: 'The CVE was published (NVD).' });
  if (d(c.kevAdded)) ev.push({ t: d(c.kevAdded)!, o: 2, tone: 'bad', title: 'Listed as exploited in the wild', text: "Added to CISA's Known Exploited Vulnerabilities catalog." });
  if (d(c.kevDue)) ev.push({ t: d(c.kevDue)!, o: 2, tone: 'bad', title: 'CISA KEV due date', text: "CISA's remediation deadline for US federal agencies." });
  if (seen && d(seen.at)) {
    const days = d(c.published) ? Math.round((d(seen.at)!.getTime() - d(c.published)!.getTime()) / 864e5) : 0;
    ev.push({ t: d(seen.at)!, o: 3, tone: 'here', title: seen.title, text: days > 0 ? `${days.toLocaleString()} day${days === 1 ? '' : 's'} after it was published.` : 'Its earliest scan on record.' });
  }
  /* Latest first (Zeni, 27 Nov 2026). */
  ev.sort((a, b) => b.t.getTime() - a.t.getTime() || b.o - a.o);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return (
    <Box>
      {!ev.length ? <Empty>No dated events.</Empty> : (
        <div>
          {ev.map((e, i) => (
            <div key={i} className="flex gap-3">
              <div className="w-[52px] flex-shrink-0 pt-0.5 text-left">
                <div className="text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">{String(e.t.getDate()).padStart(2, '0')} {MON[e.t.getMonth()]}</div>
                <div className="text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{e.t.getFullYear()}</div>
              </div>
              <div className="flex w-3 flex-shrink-0 flex-col items-center">
                <span className={`mt-1.5 size-2.5 flex-shrink-0 rounded-full ${e.tone === 'bad' ? 'bg-[color:var(--red-60-fill,#EF4444)]' : e.tone === 'here' ? 'bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)]' : 'border-2 border-[color:var(--border-color-hover,#64748B)] bg-[color:var(--page-background-color,#fff)]'}`} />
                {i < ev.length - 1 && <span className="w-px flex-1 bg-[color:var(--neutral-lighter,#E5E7EB)]" />}
              </div>
              <div className={`min-w-0 flex-1 ${i < ev.length - 1 ? 'pb-5' : ''}`}>
                <div className="text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">{e.title}</div>
                <div className="mt-0.5 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{e.text}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Box>
  );
}

/* ── EPSS: today's probability, the 30-day high and the trend ──────────────── */
const pc = (x: number) => `${(x * 100).toFixed(x < 0.0001 ? 3 : x < 0.1 ? 2 : 1).replace(/\.?0+$/, '')}%`;
const shortDay = (s: string) => { const d = toDate(s); return d ? `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]} ${d.getDate()}` : s; };
const EPSS_INFO = 'EPSS estimates the chance of exploitation attempts being observed in the next 30 days. It is published daily by FIRST.';
/* The score's colour (Zeni, 26 Nov 2026): above 90% red, above 50% orange, above 10% yellow, else green. */
const epssTone = (x: number) => (x > 0.9 ? { fam: 'red', bg: 'var(--detail-tag-danger-bg,#FEF3F2)', fg: 'var(--detail-tag-danger-text,#B42318)' } : x > 0.5 ? { fam: 'orange', bg: 'var(--detail-tag-warning-bg,#FFF4ED)', fg: 'var(--detail-tag-danger-text,#C4320A)' } : x > 0.1 ? { fam: 'yellow', bg: 'var(--detail-tag-warning-bg,#FEFBE8)', fg: 'var(--detail-tag-warning-text,#A15C07)' } : { fam: 'green', bg: 'var(--detail-tag-success-bg,#ECFDF3)', fg: 'var(--detail-tag-success-text,#15803D)' });
const SCORE_TILE = 'flex min-h-[88px] flex-col justify-center rounded-lg px-4 py-3';
/* The score to two decimals ("99.93%"), and its likelihood word (Zeni, 1 Dec 2026). */
const pc2 = (x: number) => (x >= 0.0001 ? `${(x * 100).toFixed(2)}%` : pc(x));
const epssWord = (x: number) => (x > 0.9 ? 'Very high' : x > 0.5 ? 'High' : x > 0.1 ? 'Medium' : 'Low');
const dayMon = (s: string) => { const d = toDate(s); return d ? `${String(d.getDate()).padStart(2, '0')} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]}` : s; };
export function EpssCard({ c, noInfo }: { c: VmCve; /** no ⓘ beside the title (Overview O2) */ noInfo?: boolean }) {
  const series = c.epssSeries ?? [];
  const last = series[series.length - 1];
  const score = last ? last[1] : c.epss;
  const [hover, setHover] = useState<number | null>(null);
  if (!score && !series.length) return <Card widget fill title="EPSS Score"><Empty>FIRST has not scored this CVE yet.</Empty></Card>;
  const peak = series.length ? series.reduce((a, p) => (p[1] > a[1] ? p : a)) : null;
  const W = 600, H = 140;
  let chart: React.ReactNode = null;
  if (series.length >= 2) {
    const vals = series.map((p) => p[1]);
    const max = Math.max(...vals), min = Math.min(...vals);
    const top = Math.min(1, max === min ? max * 1.5 || 0.01 : max + (max - min) * 0.25), bot = max === min ? 0 : Math.max(0, min - (max - min) * 0.25);
    const x = (i: number) => (i / (series.length - 1)) * W, y = (v: number) => H - ((v - bot) / (top - bot)) * H;
    const line = series.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[1]).toFixed(1)}`).join('');
    const diff = last[1] - series[0][1];
    const at = hover ?? series.length - 1;
    chart = (
      <div className="mt-4">
        <div className="mb-11" />
        <div className="relative ml-11 h-[156px] border-b border-[color:var(--detail-border,#E5E7EB)]"
          onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(series.length - 1, Math.round(((e.clientX - r.left) / r.width) * (series.length - 1))))); }}
          onMouseLeave={() => setHover(null)}>
          <span className="absolute -left-11 top-0 w-9 -translate-y-1/2 text-left text-[10px] text-[color:var(--detail-text-faint,#94A3B8)]">{pc(top)}</span>
          <span className="absolute -left-11 top-full w-9 -translate-y-1/2 text-left text-[10px] text-[color:var(--detail-text-faint,#94A3B8)]">{pc(bot)}</span>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="var(--detail-border-soft,#E5E7EB)" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
            <path d={`${line}L${W},${H}L0,${H}Z`} fill="var(--chart-blue,#3D8BD0)" opacity="0.1" />
            <path d={line} fill="none" stroke="var(--chart-blue,#3D8BD0)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>
          {hover !== null && <span className="pointer-events-none absolute inset-y-0 w-px bg-[color:var(--border-color-hover,#CBD5E1)]" style={{ left: `${(at / (series.length - 1)) * 100}%` }} />}
          <span className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] ring-2 ring-[color:var(--page-background-color,#fff)]" style={{ left: `${(at / (series.length - 1)) * 100}%`, top: `${(y(series[at][1]) / H) * 100}%` }} />
          {/* The highest point of the 30 days, marked ON the line (Zeni, 26 Nov 2026) — it replaced the "Highest in 30 days" tile. */}
          {peak && (() => { const pk = series.indexOf(peak), lx = (pk / (series.length - 1)) * 100, ly = (y(peak[1]) / H) * 100, tone = epssTone(peak[1]); return (
            <>
              <span className="pointer-events-none absolute z-[1] size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[color:var(--page-background-color,#fff)]" style={{ left: `${lx}%`, top: `${ly}%`, backgroundColor: tone.fg }} />
              {hover === null && <span className={`pointer-events-none absolute z-[1] whitespace-nowrap rounded-sm px-1.5 py-0.5 text-[11px] font-medium ${lx > 80 ? '-translate-x-full' : lx < 20 ? '' : '-translate-x-1/2'}`} data-tf-tone={tone.fam} style={{ left: `calc(${lx}% + ${lx > 80 ? 8 : lx < 20 ? -8 : 0}px)`, top: `calc(${ly}% - 28px)`, backgroundColor: tone.bg, color: `var(--tone-ink, ${tone.fg})` }}>Highest {pc(peak[1])} · {shortDay(peak[0])}</span>}
            </>
          ); })()}
          {hover !== null && (
            <span className={`pointer-events-none absolute bottom-full z-10 mb-1.5 whitespace-nowrap ${at / (series.length - 1) > 0.85 ? "-translate-x-full" : at / (series.length - 1) < 0.15 ? "" : "-translate-x-1/2"} rounded bg-[color:var(--tooltip-background-color,#111827)] px-2 py-1 text-[11px] text-[color:var(--on-fill,#fff)]`} style={{ left: `${(at / (series.length - 1)) * 100}%` }}>
              <b>{pc2(series[at][1])}</b> · {at === series.length - 1 ? `Today, ${shortDay(series[at][0])}` : shortDay(series[at][0])}
            </span>
          )}
        </div>
        {/* six dates along the axis; the last point is TODAY (Zeni, 1 Dec 2026) */}
        <div className="relative ml-11 mt-1 h-4 text-[10px] text-[color:var(--detail-text-faint,#94A3B8)]">
          {[0, 1, 2, 3, 4, 5].map((k) => { const i = Math.round((k / 5) * (series.length - 1)); return <span key={k} className={`absolute top-0 whitespace-nowrap ${k === 0 ? '' : k === 5 ? '-translate-x-full font-medium text-[color:var(--detail-text-secondary,#64748B)]' : '-translate-x-1/2'}`} style={{ left: `${(i / (series.length - 1)) * 100}%` }}>{k === 5 ? 'Today' : dayMon(series[i][0])}</span>; })}
        </div>
      </div>
    );
  }
  return (
    <Card widget fill title="EPSS Score"
      /* The likelihood tag is gone and the footnote moved into this info icon (Zeni, 26 Nov 2026). */
      titleExtra={noInfo ? undefined : <Tooltip delayDuration={0}><TooltipTrigger asChild><button type="button" aria-label="What EPSS is" className="inline-flex text-[color:var(--detail-text-faint,#94A3B8)] hover:text-[color:var(--detail-accent,#3D8BD0)]"><Info size={14} /></button></TooltipTrigger><TooltipContent side="top" className="max-w-[300px] text-wrap">{EPSS_INFO}</TooltipContent></Tooltip>}>
      <div className="flex items-stretch gap-3">
        <div className={`${SCORE_TILE} min-w-0 flex-1`} data-tf-tone={epssTone(score).fam} style={{ backgroundColor: epssTone(score).bg }}>
          <div className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">Next 30 days</div>
          <div className="flex items-center gap-2"><span className="text-[34px] font-semibold leading-10 tabular-nums" style={{ color: `var(--tone-ink, ${epssTone(score).fg})` }}>{pc2(score)}</span><span className="inline-flex rounded-sm bg-[color:var(--page-background-color,#fff)] px-2 py-0.5 text-[12px] font-semibold" style={{ color: `var(--tone-ink, ${epssTone(score).fg})` }}>{epssWord(score)}</span></div>
          <div className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">chance of exploitation</div>
        </div>
      </div>
      {chart}
    </Card>
  );
}

/* ── CVSS 3.1: the base score and its vector, metric by metric ─────────────── */
const CVSS_M: [string, string, Record<string, string>][] = [
  ['AV', 'Attack Vector', { N: 'Network', A: 'Adjacent', L: 'Local', P: 'Physical' }], ['AC', 'Attack Complexity', { L: 'Low', H: 'High' }],
  ['PR', 'Privileges Required', { N: 'None', L: 'Low', H: 'High' }], ['UI', 'User Interaction', { N: 'None', R: 'Required' }],
  ['S', 'Scope', { U: 'Unchanged', C: 'Changed' }], ['C', 'Confidentiality', { N: 'None', L: 'Low', H: 'High' }],
  ['I', 'Integrity', { N: 'None', L: 'Low', H: 'High' }], ['A', 'Availability', { N: 'None', L: 'Low', H: 'High' }],
];
/* A CVE can be scored under more than one CVSS version. The card shows ONE version at a time and steps
   through them with the arrows beside the title: the first version has a right arrow only, the last a left
   arrow only (Zeni, 27 Nov 2026).
   ⚠️ SAMPLE DATA: the scan carries the 3.1 score only. The 4.0 score (CVEs from 2023 on) and the 2.0 score
   (CVEs before 2016) are DERIVED from the 3.1 vector so the arrows can be shown — replace them with the real
   scores when the backend sends them. */
type CvssDef = [string, string, Record<string, string>];
const NLH = { N: 'None', L: 'Low', H: 'High' };
const CVSS4_M: CvssDef[] = [
  ['AV', 'Attack Vector', { N: 'Network', A: 'Adjacent', L: 'Local', P: 'Physical' }], ['AC', 'Attack Complexity', { L: 'Low', H: 'High' }],
  ['AT', 'Attack Requirements', { N: 'None', P: 'Present' }], ['PR', 'Privileges Required', NLH], ['UI', 'User Interaction', { N: 'None', P: 'Passive', A: 'Active' }],
  ['VC', 'Confidentiality', NLH], ['VI', 'Integrity', NLH], ['VA', 'Availability', NLH],
];
const CVSS2_M: CvssDef[] = [
  ['AV', 'Access Vector', { N: 'Network', A: 'Adjacent network', L: 'Local' }], ['AC', 'Access Complexity', { L: 'Low', M: 'Medium', H: 'High' }],
  ['Au', 'Authentication', { N: 'None', S: 'Single', M: 'Multiple' }],
  ['C', 'Confidentiality', { N: 'None', P: 'Partial', C: 'Complete' }], ['I', 'Integrity', { N: 'None', P: 'Partial', C: 'Complete' }], ['A', 'Availability', { N: 'None', P: 'Partial', C: 'Complete' }],
];
const parseVec = (s: string) => { const v: Record<string, string> = {}; for (const p of s.split('/')) { const [k, x] = p.split(':'); if (x) v[k] = x; } return v; };
function cvssVersions(c: VmCve): { ver: string; score: number; vector: string; defs: CvssDef[] }[] {
  const out = [{ ver: '3.1', score: c.cvss, vector: c.vector, defs: CVSS_M as CvssDef[] }];
  const v = parseVec(c.vector), year = Number((/CVE-(\d{4})/.exec(c.id) ?? [])[1] ?? 0);
  if (!c.cvss || !v.AV) return out;
  let h = 0; for (const ch of c.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const clamp = (n: number) => Math.max(0.1, Math.min(10, Math.round(n * 10) / 10));
  if (year >= 2023) out.push({ ver: '4.0', score: clamp(c.cvss + ((h % 7) - 3) / 10), defs: CVSS4_M,
    vector: `CVSS:4.0/AV:${v.AV}/AC:${v.AC ?? 'L'}/AT:N/PR:${v.PR ?? 'N'}/UI:${v.UI === 'R' ? 'A' : 'N'}/VC:${v.C ?? 'N'}/VI:${v.I ?? 'N'}/VA:${v.A ?? 'N'}/SC:N/SI:N/SA:N` });
  if (year && year < 2016) { const m = (x?: string) => (x === 'H' ? 'C' : x === 'L' ? 'P' : 'N'); out.push({ ver: '2.0', score: clamp(c.cvss - (h % 5) / 10), defs: CVSS2_M,
    vector: `AV:${v.AV === 'P' ? 'L' : v.AV}/AC:${v.AC === 'H' ? 'H' : 'L'}/Au:${v.PR === 'N' ? 'N' : 'S'}/C:${m(v.C)}/I:${m(v.I)}/A:${m(v.A)}` }); }
  return out;
}
const CVSS_INFO = 'CVSS rates how severe a vulnerability is, from 0 to 10, by how it can be attacked and what an attack can affect. Pick the CVSS version on the right.';
export function CvssCard({ c, noInfo }: { c: VmCve; /** no ⓘ beside the title (Overview O2) */ noInfo?: boolean }) {
  const vers = useMemo(() => cvssVersions(c), [c]);
  /* it opens on 3.1, the version the header and the priority are built on */
  const [idx, setIdx] = useState(() => Math.max(0, vers.findIndex((x) => x.ver === '3.1')));
  useEffect(() => { setIdx(Math.max(0, vers.findIndex((x) => x.ver === '3.1'))); }, [vers]);
  const cur = vers[Math.min(idx, vers.length - 1)];
  const v = parseVec(cur.vector);
  const sev = !cur.score ? '' : cur.score >= 9 && cur.ver !== '2.0' ? 'Critical' : cur.score >= 7 ? 'High' : cur.score >= 4 ? 'Medium' : 'Low';
  /* Critical red · High orange · Medium yellow · Low green (Zeni, 26 Nov 2026) — the EPSS tiles' four tones. */
  const tone = sev === 'Critical' ? { fam: 'red', bg: 'var(--detail-tag-danger-bg,#FEF3F2)', fg: 'var(--detail-tag-danger-text,#B42318)' } : sev === 'High' ? { fam: 'orange', bg: 'var(--detail-tag-warning-bg,#FFF4ED)', fg: 'var(--detail-tag-danger-text,#C4320A)' } : sev === 'Medium' ? { fam: 'yellow', bg: 'var(--detail-tag-warning-bg,#FEFBE8)', fg: 'var(--detail-tag-warning-text,#A15C07)' } : { fam: 'green', bg: 'var(--detail-tag-success-bg,#ECFDF3)', fg: 'var(--detail-tag-success-text,#15803D)' };
  const arrow = 'flex size-7 items-center justify-center rounded border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)] hover:text-[color:var(--detail-accent,#3D8BD0)]';
  /* Title "CVSS Score" with an ⓘ like EPSS; the VERSION is a dropdown on the card's RIGHT (Zeni, 30 Nov 2026).
     With one version it is plain text — there is nothing to change to. */
  const [verOpen, setVerOpen] = useState(false);
  const picker = vers.length < 2 ? <span className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">CVSS {cur.ver}</span> : (
    <Popover open={verOpen} onOpenChange={setVerOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label="Choose the CVSS version" className={`-my-1 flex h-7 items-center gap-1 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] pl-2.5 pr-1.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:border-[color:var(--border-color-hover,#B6C0CC)] ${verOpen ? 'border-[color:var(--border-color-hover,#B6C0CC)]' : ''}`}>CVSS {cur.ver}<ChevronDown size={14} className={`text-[color:var(--detail-text-muted,#7B8FA5)] ${verOpen ? 'rotate-180' : ''}`} /></button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={6} className="z-[10200] w-[200px] p-1">
        {vers.map((x, i) => (
          <button key={x.ver} type="button" onClick={() => { setIdx(i); setVerOpen(false); }} className={`flex w-full items-center justify-between gap-3 rounded px-3 py-2 text-left text-[13px] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] ${i === idx ? 'font-medium text-[color:var(--detail-accent,#3D8BD0)]' : 'text-[color:var(--detail-text,#364658)]'}`}>
            <span>CVSS {x.ver}</span>
            <span className="tabular-nums text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{x.score ? x.score.toFixed(1) : '—'}</span>
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
  return (
    <Card widget fill title="CVSS Score" right={picker}
      titleExtra={noInfo ? undefined : <Tooltip delayDuration={0}><TooltipTrigger asChild><button type="button" aria-label="What CVSS is" className="inline-flex text-[color:var(--detail-text-faint,#94A3B8)] hover:text-[color:var(--detail-accent,#3D8BD0)]"><Info size={14} /></button></TooltipTrigger><TooltipContent side="top" className="max-w-[300px] text-wrap">{CVSS_INFO}</TooltipContent></Tooltip>}>
      <div className="flex h-full flex-col">
      <div className={`${SCORE_TILE} !flex-row !justify-start items-center gap-4`} data-tf-tone={cur.score ? tone.fam : undefined} style={{ backgroundColor: cur.score ? tone.bg : 'var(--detail-surface,#F9FAFB)' }}>
        <div className="text-[34px] font-semibold leading-10 tabular-nums" style={{ color: cur.score ? `var(--tone-ink, ${tone.fg})` : 'var(--detail-text-muted,#7B8FA5)' }}>{cur.score ? cur.score.toFixed(1) : '—'}</div>
        <div className="min-w-0">
          {/* One severity look (SeverityCell), Zeni 22 Dec 2026 */}
          {cur.score ? <span className="inline-flex"><SeverityCell label={sev} /></span> :<span className="text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">Not scored</span>}
          {cur.vector && <div className="mt-1 break-all text-[11px] text-[color:var(--detail-text-secondary,#64748B)]">{cur.vector}</div>}
        </div>
      </div>
      {/* SIX metrics (Zeni, 1 Dec 2026): Attack Vector · Attack Complexity · Privileges Required · User Interaction ·
          Scope · Impact (C · I · A in one cell). Plain label over value, no boxes; a value that makes the attack
          easier or the damage worse reads in the severity colour. The grid fills the card's height. */}
      {Object.keys(v).length > 1 && (() => {
        const IMPACT = ['C', 'I', 'A', 'VC', 'VI', 'VA'];
        const worse = (k: string, x: string) => (k === 'AV' && x === 'N') || (k === 'AC' && x === 'L') || ((k === 'PR' || k === 'Au') && x === 'N') || (k === 'UI' && x === 'N') || (k === 'AT' && x === 'N') || (k === 'S' && x === 'C') || (IMPACT.includes(k) && (x === 'H' || x === 'C'));
        const col = (_k: string, _x: string) => 'var(--detail-text,#364658)';
        const cells = cur.defs.filter(([k]) => v[k] && !IMPACT.includes(k)).map(([k, name, vals]) => ({ k, name, val: <span style={{ color: col(k, v[k]) }}>{vals[v[k]] ?? v[k]}</span> }));
        const imp = cur.defs.filter(([k]) => v[k] && IMPACT.includes(k));
        if (imp.length) cells.push({ k: 'impact', name: 'Impact', val: <>{imp.map(([k, , vals], i) => <Fragment key={k}>{i === 2 && <span className="px-1 text-[color:var(--detail-text-faint,#94A3B8)]">·</span>}{i === 2 && <br />}{i === 1 && <span className="px-1 text-[color:var(--detail-text-faint,#94A3B8)]">·</span>}<span className="text-[color:var(--detail-text-secondary,#64748B)]">{k.slice(-1)}:</span> <span style={{ color: col(k, v[k]) }}>{vals[v[k]] ?? v[k]}</span></Fragment>)}</> });
        return (
          /* six grey tiles sized to their text (Zeni, 2 Dec 2026): no stretching, free space stays under them */
          <div className="mt-8 grid grid-cols-3 gap-3">
            {cells.slice(0, 6).map((m) => (
              <div key={m.k} className="flex min-w-0 flex-col gap-1 rounded bg-[color:var(--detail-surface,#F9FAFB)] px-3 py-2.5">
                <div className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{m.name}</div>
                <div className="text-[14px] font-medium">{m.val}</div>
              </div>
            ))}
          </div>
        );
      })()}
      </div>
    </Card>
  );
}

export function CweCard({ c, fill = false, inPanel }: { c: VmCve; /** Stretch to a grid row's height (only inside a row of cards; in the right panel it hugs its content). */ fill?: boolean; /** in a properties panel: the panel's own card */ inPanel?: boolean }) {
  const Box = inPanel ? ({ children }: { children: React.ReactNode }) => <PropCard title="CWE information" titleIcon={<ShieldAlert size={16} className="text-[color:var(--detail-text,#364658)]" />}>{children}</PropCard> : ({ children }: { children: React.ReactNode }) => <Card fill={fill} title="CWE information" count={c.cwes?.length || undefined}>{children}</Card>;
  return (
    <Box>
      {!c.cwes?.length ? <span className="text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">No weakness (CWE) is assigned to this CVE.</span> : (
        <div className="grid grid-cols-1 gap-3">
          {c.cwes.map((w) => (
            <div key={w.id} className="rounded bg-[color:var(--detail-surface,#F9FAFB)] px-3 py-2.5 [:root[data-theme=dark-theme]_&]:border [:root[data-theme=dark-theme]_&]:border-[color:var(--detail-border,#e5e7eb)] [:root[data-theme=dark-theme]_&]:bg-transparent">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">{w.id}</span>
                <a className={`flex flex-shrink-0 items-center gap-1 text-[12px] ${extLink}`} href={`https://cwe.mitre.org/data/definitions/${w.id.replace('CWE-', '')}.html`} target="_blank" rel="noopener noreferrer">Reference<ExternalLink size={11} /></a>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate text-[13px] text-[color:var(--detail-text,#364658)]" title={w.name}>{w.name || w.id}</span>
                <span className="flex-shrink-0 text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{w.source}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Box>
  );
}

export function AdvisoryCards({ c }: { c: VmCve }) {
  const cards: { name: string; url: string; kv: [string, string, boolean?][] }[] = [];
  if (c.kev) cards.push({ name: 'CISA-US', url: `https://www.cisa.gov/known-exploited-vulnerabilities-catalog?search_api_fulltext=${c.id}`, kv: [['Added Date', fmtDay(c.kevAdded)], ['Due Date', fmtDay(c.kevDue), true]] });
  if (c.sources.includes('Microsoft')) cards.push({ name: 'Microsoft (MSRC)', url: `https://msrc.microsoft.com/update-guide/vulnerability/${c.id}`, kv: [['Published', fmtDay(c.published)]] });
  cards.push({ name: 'NVD', url: `https://nvd.nist.gov/vuln/detail/${c.id}`, kv: [['Published', fmtDay(c.published)], ['Status', cveStatus(c)]] });
  cards.push({ name: 'CVE.org', url: `https://www.cve.org/CVERecord?id=${c.id}`, kv: [['Published', fmtDay(c.published)]] });
  return (
    <Card widget fill title="Advisory details" count={cards.length}>
      <div className="grid grid-cols-2 gap-3">
        {cards.map((a) => (
          <div key={a.name} className="rounded bg-[color:var(--detail-surface,#F9FAFB)] px-3 py-2.5">
            <div className="flex items-center justify-between gap-2 text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">{a.name}<a href={a.url} target="_blank" rel="noopener noreferrer" className={`${extLink} inline-flex items-center gap-1 text-[12px] font-normal`}>Reference<ExternalLink size={11} /></a></div>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
              {a.kv.filter((k) => k[1] && k[1] !== '—').map(([k, val, due]) => (
                <span key={k} className="text-[11px] text-[color:var(--detail-text-secondary,#64748B)]">{k}<b className={`mt-0.5 block text-[12px] font-medium ${due ? 'text-[color:var(--detail-tag-danger-text,#B42318)]' : 'text-[color:var(--detail-text,#364658)]'}`}>{val}</b></span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
export const epssText = (c: VmCve) => (c.epss ? `${fmtPct(c.epss)} chance of exploitation in 30 days` : '');
