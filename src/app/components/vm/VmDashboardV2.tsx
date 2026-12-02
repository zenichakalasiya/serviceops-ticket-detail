/* Vulnerability (New) › Dashboard V2 (Zeni, 1 Dec 2026) — the whole module on one board.
 *
 * Built from the DASHBOARD module's own pieces (`.dc-WidgetCard` widget card without its action menu,
 * the KPI number, `ChartTile`, `DataTable`) plus a small ECharts host for the chart types ChartTile does
 * not draw (treemap, scatter, stacked bars, gauge). ECharts is the product's chart library
 * (Apache-2.0, safe to redistribute on-prem).
 *
 * The board reads top to bottom as the questions a security manager asks, in order:
 *   1. How exposed are we right now?             KPI row
 *   2. What kind of risk is it?                  priority · threat signals · OS vs software
 *   3. How bad, how likely, how old?             severity × EPSS matrix · exploited CVEs by time public
 *   4. Where is it?                              endpoints most at risk · endpoint coverage
 *   5. What is it in?                            most vulnerable software (treemap) · CVSS × EPSS (scatter)
 *   6. Is it getting better?                     new CVEs per day · fix availability (gauge)
 *   7. What do I do first?                       top fixes · CVEs to act on first
 * Every number, slice, bar, cell, node and row is a door: to a listing already filtered (Detected CVEs,
 * Endpoints, Vulnerabilities) or straight to a record's own page. Competitor patterns used: ManageEngine
 * Vulnerability Manager Plus (exploited / zero-day counts, aged exposure, vulnerable software, top
 * vulnerable systems), Tenable (severity × likelihood matrix, CVSS vs VPR scatter), Qualys (real-time
 * threat indicators). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Info } from 'lucide-react';
import * as echarts from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { BarChart, GaugeChart, ScatterChart, TreemapChart } from 'echarts/charts';
import { GridComponent, MarkLineComponent, TooltipComponent } from 'echarts/components';
import '../dashboard/dashboard.css';
import '../dashboard/components/WidgetCard.css';
import { ChartTile } from '../dashboard/components/ChartTile';
import { TimeRangePopover, rectOf } from '../dashboard/components/TimeRangePopover';
import { Icon } from '../dashboard/ui/primitives';
import { windowFor } from '../dashboard/data/timeRanges.js';
import { DataTable } from '../dashboard/components/DataTable';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { resolveCssColor, useAppPalette, useAppTheme } from '../appTheme';
import { useVmOpen } from './VmCveParts';
import { PrioBars } from './PrioBars';
import {
  cveFixWord, EPSS_BANDS, epssBand, isExploitedWild, isZeroDay, PRIO_COLOR, PRIO_HINT, PRIO_ORDER, PRIOS,
  pubAge, PUB_AGE_BANDS, sevLabel, VM_CVES, VM_ENDPOINTS, VM_FIXES, VM_NOW, VM_PATCHES,
} from './vmData';
import type { Prio } from './vmData';
import { setVmDrill } from './vmFilterAttrs';
import { useVmDeployments } from './vmDeployStore';
import { cveFixPath, FIX_PATHS, vmSoftware } from './vmData';
import { useVmExceptions } from './vmExceptions';

(echarts as any).use([CanvasRenderer, BarChart, GaugeChart, ScatterChart, TreemapChart, GridComponent, MarkLineComponent, TooltipComponent]);

type Rule = { field: string; condition: 'is' | 'is not' | 'contains'; values: string[] };
const is = (field: string, ...values: string[]): Rule => ({ field, condition: 'is', values });
const RED = 'var(--red-60,#DC2626)', DARK_RED = 'var(--detail-tag-danger-text,#912018)', ORANGE = 'var(--orange-65,#EA580C)', AMBER = 'var(--orange-80,#B45309)', GREEN = 'var(--green-60,#16A34A)';
const SEVS = ['Critical', 'High', 'Medium', 'Low', 'Not rated'] as const;
const SEV_COLOR: Record<string, string> = { Critical: 'var(--red-60,#D92D20)', High: 'var(--orange-65,#EA580C)', Medium: 'var(--yellow-60,#EAB308)', Low: 'var(--green-60,#16A34A)', 'Not rated': 'var(--detail-text-faint,#94A3B8)' };
const EPSS_SHORT = ['50%+', '10–50%', '1–10%', '<1%', 'Not scored'];
const PRIO_HINT_SHORT: Record<string, string> = { P0: 'Zero-day', P1: 'Exploited', P2: 'Likely exploited', P3: 'Serious', P4: 'Other' };
const sevOf = (s: string) => { const l = sevLabel(s); return (SEVS as readonly string[]).includes(l) ? l : 'Not rated'; };
const pct = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : '0%');

/* ── The widget card (the dashboard's, minus its action menu) ─────────────── */
function Widget({ title, info, span, height, flush, onClick, hint, extra, children }: {
  title: string; info?: string; span: number; height?: number; flush?: boolean; onClick?: () => void; hint?: string; extra?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className={`dc-WidgetCard tile card ${onClick ? 'cursor-pointer transition-shadow hover:shadow-md' : ''}`} style={{ gridColumn: `span ${span}`, minHeight: height }}
      role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} title={hint} onClick={onClick}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}>
      <div className="thead" style={{ cursor: 'default', minHeight: 34 }}>
        <div className="left">
          <span className="title ellip">{title}</span>
          {info && (
            <Tooltip delayDuration={200}>
              <TooltipTrigger asChild><span className="inline-grid cursor-help place-items-center text-[color:var(--detail-text-faint,#9CA3AF)] hover:text-[color:var(--detail-accent,#3D8BD0)]"><Info size={13} /></span></TooltipTrigger>
              <TooltipContent className="max-w-[280px] text-wrap">{info}</TooltipContent>
            </Tooltip>
          )}
        </div>
        {extra && <div className="ml-auto flex items-center pr-1 text-[11.5px] text-[color:var(--detail-text-muted,#7B8FA5)]">{extra}</div>}
      </div>
      <div className="tbody" style={flush ? { padding: 0 } : undefined}>{children}</div>
    </div>
  );
}
function Kpi({ value, color, sub }: { value: React.ReactNode; color?: string; sub?: React.ReactNode }) {
  return (
    <div className="kpi" style={{ padding: '6px 12px 10px' }}>
      <div className="kpinum" style={{ color, fontSize: 32 }}>{value}</div>
      {sub && <div className="mt-1.5 text-[12px] leading-4 text-[color:var(--detail-text-muted,#7B8FA5)]">{sub}</div>}
    </div>
  );
}

/* ── A plain ECharts host for the types ChartTile does not draw ──────────── */
function useTokens() {
  /* Read the tokens off a probe that carries the dashboard's own class and theme: on the first render the
     real .dash-root is not on the page yet, and <html> answers with unrelated values (a dark grid line,
     a black gap between the software blocks). */
  const palette = useAppPalette(), theme = useAppTheme();
  const probe = document.createElement('div'); probe.className = 'dash-root'; probe.setAttribute('data-theme', palette === 'black' && theme === 'dark' ? 'dark' : 'light'); probe.style.display = 'none';
  document.body.appendChild(probe);
  const cs = getComputedStyle(probe);
  const v = (n: string, f: string) => cs.getPropertyValue(n).trim() || f;
  const out = { ink: v('--ink', '#364658'), ink2: v('--ink-2', '#4f6075'), muted: v('--muted', '#7b8fa5'), border: v('--border', '#dfe5ed'), surface: v('--surface', '#ffffff'), font: v('--font', 'Inter, sans-serif'), rule: v('--border-hairline', '#eef2f6') };
  probe.remove();
  return out;
}
const tip = (t: ReturnType<typeof useTokens>) => ({
  backgroundColor: t.surface, borderColor: t.border, borderWidth: 1, padding: [6, 10],
  extraCssText: 'box-shadow: 0 8px 28px rgba(27,28,46,.18); border-radius: 4px;', textStyle: { color: t.ink2, fontSize: 12, fontFamily: t.font },
});
const col = (c: string) => resolveCssColor(c) || c;
/* axis dates and counts: the secondary text colour, so they read on the card (they were blending in — Zeni, 1 Dec 2026) */
const AXIS = resolveCssColor('var(--detail-text-secondary,#64748B)') || 'var(--detail-text-muted,#64748B)';
function EChart({ option, height, onClick }: { option: any; height: number; onClick?: (p: any) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const inst = useRef<any>(null);
  const click = useRef(onClick); click.current = onClick;
  useEffect(() => {
    const i = echarts.init(el.current!, null, { renderer: 'canvas' }); inst.current = i;
    i.on('click', (p: any) => click.current?.(p));
    const ro = new ResizeObserver(() => { if (!i.isDisposed()) i.resize(); }); ro.observe(el.current!);
    return () => { ro.disconnect(); i.dispose(); };
  }, []);
  useEffect(() => {
    const i = inst.current; if (!i) return;
    i.setOption(option, true);
    if (option?.series?.[0]?.type !== 'treemap') return;
    /* centre each label in its block (Zeni, 2 Dec 2026): ECharts sizes a treemap label to the whole block and draws the
     * text at its TOP, so once the blocks are laid out each label gets a top padding of half the spare height. */
    const centre = () => {
      i.getZr().storage.getDisplayList().forEach((el: any) => {
        const t = el.getTextContent?.(); if (!t || !el.shape || el.shape.height == null) return;
        const lines = String(t.style.text ?? '').split('\n').length, lineH = 17;
        const top = Math.max(0, Math.round((el.shape.height - lines * lineH) / 2));
        const pad = t.style.padding as number[] | undefined;
        if (!pad || pad[0] !== top) { t.setStyle({ padding: [top, 4, 0, 4] }); }
      });
    };
    i.on('finished', centre);
    return () => { if (!i.isDisposed()) i.off('finished', centre); };
  }, [option]);
  return <div ref={el} style={{ height, width: '100%' }} />;
}

/* ── The board ─────────────────────────────────────────────────────────────── */
export function VmDashboardV2({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const open = useVmOpen();
  const go = (page: string, rules: Rule[] = []) => { if (rules.length) setVmDrill(page, rules as any); onNavigate?.(page); };
  const cves = (rules: Rule[] = []) => () => go('vm-cves', rules);
  const t = useTokens();
  const palette = useAppPalette(), theme = useAppTheme();
  const dashTheme = palette === 'black' && theme === 'dark' ? 'dark' : 'light';

  const d = useMemo(() => {
    const C = VM_CVES, E = VM_ENDPOINTS;
    const byP = Object.fromEntries(PRIOS.map((p) => [p, C.filter((c) => c.priority === p).length])) as Record<Prio, number>;
    const wild = C.filter(isExploitedWild), zd = C.filter(isZeroDay), kev = C.filter((c) => c.kev), xp = C.filter((c) => c.exploitCount);
    const noFix = C.filter((c) => !c.fixAvailable);
    /* severity × EPSS */
    const matrix: Record<string, number[]> = Object.fromEntries(SEVS.map((s) => [s, [0, 0, 0, 0, 0]]));
    for (const c of C) { const b = epssBand(c.epss); const i = b === 'Not scored' ? 4 : EPSS_BANDS.findIndex((x) => x.label === b); matrix[sevOf(c.severity)][i]++; }
    const fixWord = { Yes: 0, Partly: 0, No: 0 } as Record<string, number>;
    for (const c of C) fixWord[cveFixWord(c)]++;
    /* software: the CVE's own software names (what the listing's Affected Software filter reads) */
    const sw = new Map<string, { n: number; top: Prio }>();
    for (const c of C) for (const name of c.software) { const r = sw.get(name); if (!r) sw.set(name, { n: 1, top: c.priority }); else { r.n++; if (PRIO_ORDER[c.priority] < PRIO_ORDER[r.top]) r.top = c.priority; } }
    const software = [...sw.entries()].sort((a, b) => PRIO_ORDER[a[1].top] - PRIO_ORDER[b[1].top] || b[1].n - a[1].n).slice(0, 24).sort((a, b) => b[1].n - a[1].n);
    /* new CVEs per day (first found) */
    const days = new Map<string, Record<string, number>>();
    for (const c of C) {
      const day = (c.firstFound || '').slice(0, 10); if (!day) continue;
      const k = c.priority === 'P0' || c.priority === 'P1' || c.priority === 'P2' ? 'urgent' : c.priority;
      const r = days.get(day) ?? { urgent: 0, P3: 0, P4: 0 }; r[k]++; days.set(day, r);
    }
    const dayKeys = [...days.keys()].sort();
    const stale = E.filter((e) => (VM_NOW.getTime() - new Date(e.scannedAt).getTime()) / 864e5 > 7);
    const osOf = (e: typeof E[number]) => (e.os === 'windows' ? 'Windows' : e.os === 'darwin' ? 'macOS' : 'Linux');
    const fixes = VM_FIXES.filter((f) => f.kind !== 'no_fix').sort((a, b) => b.exploited.length - a.exploited.length || PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority] || b.cves.length - a.cves.length).slice(0, 8);
    const first = [...C].sort((a, b) => PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority] || b.endpoints - a.endpoints || b.epss - a.epss).slice(0, 8);
    /* trend: CVEs first found per day, per series (cumulated over the chosen range when drawn) */
    const TREND = ['all', 'P0', 'P1', 'P2', 'P3', 'P4', 'kev', 'xp', 'fix'] as const;
    const perDayKey = new Map<string, Record<string, number>>();
    for (const c of C) {
      const day = (c.firstFound || '').slice(0, 10); if (!day) continue;
      const r = perDayKey.get(day) ?? Object.fromEntries(TREND.map((k) => [k, 0])); perDayKey.set(day, r);
      r.all++; r[c.priority]++; if (c.kev) r.kev++; if (c.exploitCount) r.xp++; if (c.fixAvailable) r.fix++;
    }
    const sev = SEVS.map((x) => C.filter((c) => sevOf(c.severity) === x).length);
    const paths = FIX_PATHS.map((p) => C.filter((c) => cveFixPath(c) === p).length);
    const ageAll = [...PUB_AGE_BANDS, 'Unknown'].map((b) => C.filter((c) => pubAge(c) === b).length);
    const manual = VM_FIXES.filter((f) => f.kind === 'upgrade');
    /* Most Vulnerable Software (Zeni, 1 Dec 2026): each program's CVEs and the endpoints it is on */
    const swMap = new Map<string, { cves: Set<string>; eps: Set<string> }>();
    /* software only — no operating systems (Zeni, 2 Dec 2026) */
    const isOs = (h: { softwareId: string }) => /^(os|operating system)$/i.test((vmSoftware(h.softwareId)?.type ?? '').trim());
    for (const c of C) for (const h of c.hits) { if (isOs(h)) continue; const r = swMap.get(h.component) ?? { cves: new Set<string>(), eps: new Set<string>() }; r.cves.add(c.id); r.eps.add(h.endpointId); swMap.set(h.component, r); }
    const swTop = [...swMap.entries()].map(([name, r]) => ({ name, cves: r.cves.size, eps: r.eps.size })).sort((a, b) => b.cves - a.cves || b.eps - a.eps).slice(0, 20);
    /* Vulnerability Age Matrix: how long each CVE has been public (rows) × priority (columns) */
    const AGE_ROWS = [...PUB_AGE_BANDS, 'Unknown'];
    const ageMatrix = Object.fromEntries(AGE_ROWS.map((b) => [b, PRIOS.map((p) => C.filter((c) => c.priority === p && (pubAge(c) || 'Unknown') === b).length)])) as Record<string, number[]>;
    const topPatches = [...VM_PATCHES].sort((a, b) => b.exploited.length - a.exploited.length || PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority] || b.cves.length - a.cves.length).slice(0, 6);
    const scatter = C.filter((c) => c.cvss > 0 && c.epss >= 0.0005 && c.priority !== 'P4');
    return {
      swTop, ageMatrix, AGE_ROWS, C, E, byP, wild, zd, kev, xp, noFix, perDayKey, sev, paths, ageAll, manual, topPatches, matrix, fixWord, software, days, dayKeys, stale, osOf, fixes, first, scatter,
      findings: E.reduce((n, e) => n + e.total, 0),
      atRisk: E.filter((e) => e.kev || e.zeroDays).length,
      exploitedCleared: new Set(VM_PATCHES.flatMap((f) => f.exploited)).size,
      urgentNoFix: noFix.filter((c) => ['P0', 'P1', 'P2'].includes(c.priority)).length,
      age: PUB_AGE_BANDS.map((b) => wild.filter((c) => pubAge(c) === b).length),
      type: ['OS', 'Software'].map((x) => C.filter((c) => c.type === x).length),
      os: ['Windows', 'Linux', 'macOS'].map((x) => E.filter((e) => osOf(e) === x).length),
    };
  }, []);

  /* ── Charts ─────────────────────────────────────────────────────────────── */
  const prioDonut = { kind: 'donut', labels: PRIOS, series: [{ name: 'CVEs', values: PRIOS.map((p) => d.byP[p]) }], colors: Object.fromEntries(PRIOS.map((p) => [p, PRIO_COLOR[p]])) };
  const sevDonut = { kind: 'donut', labels: [...SEVS], series: [{ name: 'CVEs', values: d.sev }], colors: SEV_COLOR };
  const fixDonut = { kind: 'donut', labels: [...FIX_PATHS], series: [{ name: 'CVEs', values: d.paths }], colors: { 'Deployable update': 'var(--green-60,#16A34A)', 'Manual patch': 'var(--blue-50,#3D8BD0)', 'No fix yet': 'var(--red-60,#DC2626)' } };
  const AGE_LABELS = ['Over 90 days', '60 to 90 days', '30 to 60 days', 'Under 30 days', 'Unknown'];
  const ageDonut = { kind: 'donut', labels: AGE_LABELS, series: [{ name: 'CVEs', values: d.ageAll }], colors: { 'Over 90 days': 'var(--blue-70,#1E5FA0)', '60 to 90 days': 'var(--blue-50,#3D8BD0)', '30 to 60 days': '#7FB3E3', 'Under 30 days': '#BFD9F2', Unknown: 'var(--detail-border-soft,#E2E8F0)' } };
  /* Remediation: a patch counts as deployed once a published (non-draft) deployment carries it */
  const deployments = useVmDeployments();
  const deployed = new Set(deployments.filter((x) => !x.draft).flatMap((x) => x.patches));
  const REM = ['Deployable, deployed', 'Deployable, pending', 'Manual, deployed', 'Manual, pending'];
  const remVals = [VM_PATCHES.filter((f) => deployed.has(f.id)).length, VM_PATCHES.filter((f) => !deployed.has(f.id)).length, d.manual.filter((f) => deployed.has(f.id)).length, d.manual.filter((f) => !deployed.has(f.id)).length];
  const remDonut = { kind: 'donut', labels: REM, series: [{ name: 'Patches', values: remVals }], colors: { 'Deployable, deployed': 'var(--green-60,#16A34A)', 'Deployable, pending': 'var(--yellow-60,#F59E0B)', 'Manual, deployed': '#0E8FA0', 'Manual, pending': '#FBBF24' } };

  /* Open CVEs Over Time — running total of CVEs found, per ticked series, over the chosen range (the data's own clock) */
  /* the dashboard's own date filter (icon + two-pane popover), replacing the Last 7 / 30 / 60 tabs (Zeni, 1 Dec 2026).
     A quick range is measured back from the scan's clock (VM_NOW); an absolute range uses its own dates. */
  const [rangeLabel, setRangeLabel] = useState('Last 30 days');
  const [dfRect, setDfRect] = useState<any>(null);
  const dfBtn = useRef<HTMLButtonElement>(null);
  const { days: rangeDays, last: rangeEnd } = (() => {
    const w = windowFor(rangeLabel), abs = /^\d{2}\/\d{2}\/\d{2}/.test(rangeLabel);
    const n = Math.max(1, Math.round((w.end.getTime() - w.start.getTime()) / 864e5));
    return { days: n, last: abs ? w.end.getTime() : VM_NOW.getTime() };
  })();
  const [shown, setShown] = useState<string[]>(['all']);
  const SERIES = [
    { k: 'all', name: 'All CVEs', c: col('var(--blue-50,#3D8BD0)'), n: d.C.length }, ...PRIOS.map((p) => ({ k: p, name: `${p} · ${PRIO_HINT_SHORT[p]}`, c: col(PRIO_COLOR[p]), n: d.byP[p] })),
    { k: 'kev', name: 'Exploited (KEV)', c: col('var(--red-80,#912018)'), n: d.kev.length }, { k: 'xp', name: 'Known exploits', c: col('var(--orange-65,#EA580C)'), n: d.xp.length }, { k: 'fix', name: 'Fix available', c: col('var(--green-60,#16A34A)'), n: d.C.length - d.noFix.length },
  ];
  const trend = useMemo(() => {
    const end = rangeEnd, days = Array.from({ length: rangeDays }, (_, i) => new Date(end - (rangeDays - 1 - i) * 864e5).toISOString().slice(0, 10));
    const before = (k: string) => [...d.perDayKey.entries()].filter(([day]) => day < days[0]).reduce((n, [, r]) => n + r[k], 0);
    const fmt = (k: string) => { const [, m, dd] = k.split('-'); return `${dd} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m - 1]}`; };
    const sel = SERIES.filter((x) => shown.includes(x.k));
    return {
      tooltip: { ...tip(t), trigger: 'axis' },
      grid: { left: 6, right: 16, top: 14, bottom: 4, containLabel: true },
      xAxis: { type: 'category', boundaryGap: false, data: days.map(fmt), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 11 } },
      yAxis: { type: 'value', axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 11 }, splitLine: { lineStyle: { color: t.rule, type: 'dashed' } } },
      series: sel.map((x) => { let run = before(x.k); return {
        name: x.name, type: 'line', smooth: 0.25, symbol: 'circle', symbolSize: 5, showSymbol: rangeDays <= 31, lineStyle: { width: 2, color: x.c }, itemStyle: { color: x.c },
        areaStyle: { color: x.c, opacity: sel.length > 1 ? 0.06 : 0.14 },
        data: days.map((day) => (run += d.perDayKey.get(day)?.[x.k] ?? 0)) }; }),
    };
  }, [rangeDays, rangeEnd, shown.join(), t.ink]);
  const excList = useVmExceptions();
  /* V1 = three lines · V2 = open line + New / Resolved as side-by-side columns (Zeni, 2 Dec 2026) */
  const [otVer, setOtVerS] = useState<'v1' | 'v2'>(() => { try { return localStorage.getItem('vmOverTimeVer') === 'v2' ? 'v2' : 'v1'; } catch { return 'v1'; } });
  const setOtVer = (v: 'v1' | 'v2') => { setOtVerS(v); try { localStorage.setItem('vmOverTimeVer', v); } catch { /* private mode */ } };
  const overTime = useMemo(() => {
    const end = rangeEnd, days = Array.from({ length: rangeDays }, (_, i) => new Date(end - (rangeDays - 1 - i) * 864e5).toISOString().slice(0, 10));
    const idx = new Map(days.map((k, i) => [k, i]));
    const z = () => days.map(() => 0);
    const NEW = z(), EXC = z(), KEV = z(), ZD = z();
    const firstHit = new Map<string, string>();
    for (const cv of d.C) {
      const day = (cv.firstFound || '').slice(0, 10);
      if (idx.has(day)) { NEW[idx.get(day)!]++; if (isZeroDay(cv)) ZD[idx.get(day)!]++; }
      const kd = (cv.kevAdded || '').slice(0, 10); if (idx.has(kd)) KEV[idx.get(kd)!]++;
      for (const h of cv.hits) { const hd = ((h as any).firstSeen || cv.firstFound || '').slice(0, 10); if (hd && (!firstHit.has(h.endpointId) || hd < firstHit.get(h.endpointId)!)) firstHit.set(h.endpointId, hd); }
    }
    for (const e of excList) { const day = (e.created || '').slice(0, 10); if (idx.has(day)) EXC[idx.get(day)!] += e.cves.length; }
    /* ⚠️ SAMPLE: the scan has no "resolved on" date, so resolved is dealt from the day's new count until the backend sends it */
    const RES = NEW.map((n, i) => Math.round(n * (0.45 + (((i * 7919) % 97) / 97) * 0.7)));
    const EP = days.map((day) => [...firstHit.values()].filter((v) => v <= day).length);
    const fmt = (k: string) => { const [, m, dd] = k.split('-'); return `${dd} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m - 1]}`; };
    const cNew = col('var(--red-50,#E5484D)'), cRes = col('var(--green-60,#16A34A)'), cExc = col('var(--detail-text-faint,#94A3B8)'), cEp = col('var(--blue-50,#3D8BD0)'), cKev = col('var(--red-80,#912018)'), cZd = col(t.ink);
    /* SIMPLE (Zeni, 2 Dec 2026): three lines only — open vulnerabilities (blue, right axis), newly arrived (red) and resolved (green) per day */
    const before = d.C.filter((cv) => (cv.firstFound || '').slice(0, 10) < days[0]).length;
    let open = before; const OPEN = NEW.map((n, k) => (open += n - RES[k]));
    const line = (name: string, data: number[], color: string, axis = 0) => ({ name, type: 'line', yAxisIndex: axis, data, smooth: 0.25, symbol: 'circle', symbolSize: 5, showSymbol: false, lineStyle: { width: 2, color }, itemStyle: { color } });
    return {
      tooltip: { ...tip(t), trigger: 'axis', formatter: (ps: any[]) => { const k = ps[0].dataIndex;
        /* tooltip (Zeni, 2 Dec 2026): the date with "(Vulnerabilities)", then one aligned row per series — dot, name, figure */
        const row = (c: string, label: string, n: number, note = '') => `<div style="display:flex;align-items:center;gap:8px;margin-top:6px"><span style="width:8px;height:8px;border-radius:2px;background:${c};flex-shrink:0"></span><span style="flex:1;opacity:.85">${label}${note}</span><b style="font-variant-numeric:tabular-nums;font-weight:600">${n.toLocaleString()}</b></div>`;
        const [y, m, dd] = days[k].split('-');
        const date = `${+dd} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m - 1]} ${y}`;
        return `<div style="min-width:200px"><div style="font-weight:600">${date} <span style="font-weight:400;opacity:.6">(Vulnerabilities)</span></div>`
          + row(cEp, 'Open', OPEN[k]) + row(cNew, 'Newly found', NEW[k]) + row(cRes, 'Resolved', RES[k], ' <span style="opacity:.55">· sample</span>') + '</div>'; } },
      legend: otVer === 'v1' ? { top: 0, left: 0, itemWidth: 14, itemHeight: 2, icon: 'rect', textStyle: { color: AXIS, fontSize: 12 } } : { top: 0, left: 0, itemWidth: 12, itemHeight: 8, textStyle: { color: AXIS, fontSize: 12 } },
      grid: { left: 6, right: 6, top: 40, bottom: 4, containLabel: true },
      xAxis: { type: 'category', boundaryGap: otVer === 'v2', data: days.map(fmt), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 11 } },
      yAxis: [
        { type: 'value', axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 11 }, splitLine: { lineStyle: { color: t.rule, type: 'dashed' } } },
        { type: 'value', show: false }, /* the right-hand axis is gone (Zeni, 2 Dec 2026): Open shares the left scale */
      ],
      series: otVer === 'v1'
        ? [line('Open vulnerabilities', OPEN, cEp, 0), line('New', NEW, cNew), line('Resolved', RES, cRes)]
        : [
            { name: 'New', type: 'bar', data: NEW, barGap: '10%', barMaxWidth: 14, itemStyle: { color: cNew, borderRadius: [2, 2, 0, 0] } },
            { name: 'Resolved', type: 'bar', data: RES, barMaxWidth: 14, itemStyle: { color: cRes, borderRadius: [2, 2, 0, 0] } },
            { ...line('Open vulnerabilities', OPEN, cEp, 0), z: 3 },
          ],
    };
  }, [rangeDays, rangeEnd, excList, t.ink, otVer]);
  const typeDonut = { kind: 'donut', labels: ['OS', 'Software'], series: [{ name: 'CVEs', values: d.type }], colors: { OS: 'var(--blue-50,#3D8BD0)', Software: '#7C4DDB' } }; /* no "OS and software" (Zeni, 2 Dec 2026) */
  const osDonut = { kind: 'donut', labels: ['Windows', 'Linux', 'macOS'], series: [{ name: 'Endpoints', values: d.os }], colors: { Windows: 'var(--blue-50,#3D8BD0)', Linux: 'var(--yellow-60,#F59E0B)', macOS: 'var(--detail-text-muted,#64748B)' } };

  const epRisk = useMemo(() => {
    const eps = [...d.E].sort((a, b) => (b.byPriority.P0 + b.byPriority.P1) - (a.byPriority.P0 + a.byPriority.P1) || b.urgent - a.urgent || b.total - a.total).slice(0, 10);
    return {
      eps,
      option: {
        tooltip: { ...tip(t), trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (ps: any[]) => { const e = eps[ps[0].dataIndex]; return `<b style="color:${t.ink}">${e.name}</b> · ${e.id}<br/>${ps.map((p) => `${p.marker}${p.seriesName}: <b>${p.value}</b>`).join('<br/>')}<br/><span style="color:${t.muted}">${e.total.toLocaleString()} vulnerabilities in all</span>`; } },
        grid: { left: 6, right: 40, top: 6, bottom: 4, containLabel: true },
        xAxis: { type: 'value', axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 11 }, splitLine: { lineStyle: { color: t.rule, type: 'dashed' } } },
        yAxis: { type: 'category', inverse: true, data: eps.map((e) => e.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: t.ink2, fontSize: 11.5, width: 150, overflow: 'truncate' } },
        series: (['P0', 'P1', 'P2'] as Prio[]).map((p, i) => ({
          name: p, type: 'bar', stack: 'risk', barMaxWidth: 16, data: eps.map((e) => e.byPriority[p]), itemStyle: { color: col(PRIO_COLOR[p]), borderRadius: i === 2 ? [0, 3, 3, 0] : 0 },
          label: i === 2 ? { show: true, position: 'right', color: t.ink, fontSize: 11, fontWeight: 600, formatter: (p2: any) => String(eps[p2.dataIndex].urgent) } : undefined,
        })),
      },
    };
  }, [t.ink]);

  /* ONE accent, the product blue, in shades (Zeni, 1 Dec 2026): size = how many CVEs the software carries, shade = how
     many endpoints it is on (darker = more widespread). No priority colours. */
  /* the palette's Purple ramp, 20 → 90 (Zeni, 1 Dec 2026) */
  const SW_SHADES = ['var(--shade-purple-1,#FAF5FF)', 'var(--shade-purple-2,#F2E5FF)', 'var(--shade-purple-3,#E6CCFF)', 'var(--shade-purple-4,#D9B3FF)', 'var(--shade-purple-5,#CC99FF)', 'var(--shade-purple-6,#BF80FF)'].map(col); /* Purple 05 → 50, never darker (Zeni, 1 Dec 2026) */
  const epMax = Math.max(1, ...d.swTop.map((x) => x.eps));
  const swShade = (n: number) => SW_SHADES[Math.min(SW_SHADES.length - 1, Math.floor((n / epMax) * (SW_SHADES.length - 1) + 0.0001))];
  const treemap = useMemo(() => ({
    tooltip: { ...tip(t), formatter: (p: any) => `<b style="color:${t.ink}">${p.name}</b><br/>on <b>${p.data.eps}</b> endpoint${p.data.eps === 1 ? '' : 's'} · ${p.value.toLocaleString()} CVEs` },
    series: [{
      type: 'treemap', roam: false, nodeClick: false, breadcrumb: { show: false }, left: 0, right: 0, top: 0, bottom: 0,
      itemStyle: { borderColor: t.surface, borderWidth: 2, gapWidth: 2 },
      label: { show: true, fontSize: 11.5, fontFamily: t.font, overflow: 'truncate', formatter: (p: any) => `${p.name}\n{n|${p.data.eps} endpoint${p.data.eps === 1 ? '' : 's'}}`, rich: { n: { fontSize: 12, fontWeight: 600, lineHeight: 18 } } },
      upperLabel: { show: false },
      data: d.swTop.map((x) => { const c = swShade(x.eps), dark = false; return { name: x.name, value: x.cves, eps: x.eps, itemStyle: { color: c }, label: { color: dark ? '#fff' : col('var(--shade-purple-text,#402060)'), rich: { n: { color: dark ? '#fff' : col('var(--shade-purple-text,#402060)') } } } }; }),
    }],
  }), [t.ink]);

  const scatter = useMemo(() => ({
    tooltip: { ...tip(t), trigger: 'item', formatter: (p: any) => `<b style="color:${t.ink}">${p.data.id}</b> · ${p.data.prio}<br/>CVSS <b>${p.data.value[0]}</b> · EPSS <b>${(p.data.value[1] * 100).toFixed(1)}%</b><br/><span style="color:${t.muted}">on ${p.data.eps} endpoint${p.data.eps === 1 ? '' : 's'} · click to open</span>` },
    grid: { left: 6, right: 16, top: 14, bottom: 6, containLabel: true },
    xAxis: { type: 'value', name: 'CVSS', nameLocation: 'end', nameTextStyle: { color: t.muted, fontSize: 10 }, min: 0, max: 10, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: t.muted, fontSize: 11 }, splitLine: { lineStyle: { color: t.rule, type: 'dashed' } } },
    yAxis: { type: 'log', name: 'EPSS', nameTextStyle: { color: t.muted, fontSize: 10 }, min: 0.0005, max: 1, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: t.muted, fontSize: 11, formatter: (v: number) => `${+(v * 100).toFixed(2)}%` }, splitLine: { lineStyle: { color: t.rule, type: 'dashed' } } },
    series: (['P3', 'P2', 'P1', 'P0'] as Prio[]).map((p) => ({
      name: p, type: 'scatter', large: true, largeThreshold: 3000, symbolSize: p === 'P3' ? 4 : 7, itemStyle: { color: col(PRIO_COLOR[p]), opacity: p === 'P3' ? 0.45 : 0.9 },
      data: d.scatter.filter((c) => c.priority === p).map((c) => ({ id: c.id, prio: p, eps: c.endpoints, value: [c.cvss, Math.max(c.epss, 0.0005)] })),
      markLine: p === 'P0' ? { silent: true, symbol: 'none', label: { color: t.muted, fontSize: 10, formatter: (m: any) => m.name }, lineStyle: { color: t.muted, type: 'dashed', opacity: 0.6 }, data: [{ xAxis: 7, name: 'CVSS 7' }, { yAxis: 0.1, name: 'EPSS 10%' }] } : undefined,
    })),
  }), [t.ink]);

  const aMax = Math.max(1, ...Object.values(d.ageMatrix).flat());
  /* the palette's Red 05 → 50 (Zeni, 1 Dec 2026): a cell takes the step of its count (log scale), never darker than 50 */
  /* non-empty cells start at Red 20 so even 1 CVE stands apart from an empty cell (empty = white, dashed) */
  const RED_STEPS = ['var(--heat-red-1,#FCCFCF)', 'var(--heat-red-2,#F6B1B1)', 'var(--heat-red-3,#F58A8A)', 'var(--heat-red-4,#EC5B5B)'];
  const aStep = (n: number) => (n ? RED_STEPS[Math.min(RED_STEPS.length - 1, Math.max(0, Math.ceil((Math.log(n + 1) / Math.log(aMax + 1)) * RED_STEPS.length) - 1))] : '');
  /* ── Matrix shading: one hue, stronger with the count (log), critical-high corner reads hottest ── */
  const mMax = Math.max(1, ...Object.values(d.matrix).flat());
  const shade = (n: number) => (n ? 0.08 + 0.82 * (Math.log(n + 1) / Math.log(mMax + 1)) : 0);
  const sevRule = (s: string): Rule => (s === 'Not rated' ? { field: 'x_severity', condition: 'is not', values: ['Critical', 'High', 'Medium', 'Low'] } : is('x_severity', s));
  const epssRule = (i: number) => is('x_epssBand', i === 4 ? 'Not scored' : EPSS_BANDS[i].label);

  const signals = [
    { label: 'Exploited in the wild', n: d.wild.length, c: RED, rules: [is('x_wild', 'Yes')], tip: 'CISA KEV, a vendor report, a zero-day, or priority P0 / P1' },
    { label: 'On CISA KEV', n: d.kev.length, c: DARK_RED, rules: [is('x_exploit', 'Yes')], tip: 'Confirmed exploitation, listed by CISA' },
    { label: 'Zero-day (no fix yet)', n: d.zd.length, c: DARK_RED, rules: [is('x_zd', 'Yes')], tip: 'Exploited, and no fix exists yet' },
    { label: 'Public exploit code', n: d.xp.length, c: ORANGE, rules: [is('x_hasExploits', 'Yes')], tip: 'Metasploit or Exploit-DB has a working exploit' },
    { label: 'EPSS 50% or more', n: d.C.filter((c) => c.epss >= 0.5).length, c: AMBER, rules: [is('x_epssBand', EPSS_BANDS[0].label)], tip: 'Likely to be exploited in the next 30 days' },
  ];
  const sigMax = Math.max(1, ...signals.map((s) => s.n));

  /* tables: an id becomes the product's id pill and opens its page */
  const cell = ({ value }: { value: any }) => {
    if (typeof value === 'string' && /^(CVE-|PCH-|EP-)/.test(value)) {
      const act = value.startsWith('CVE-') ? () => open.cve(value) : value.startsWith('PCH-') ? () => open.fix(value) : () => open.endpoint(value);
      return <button type="button" onClick={act} className="whitespace-nowrap rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-2 py-0.5 text-[12px] font-semibold text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{value}</button>;
    }
    if (typeof value === 'string' && /^P[0-4]$/.test(value)) return <PrioBars p={value} />;
    return value;
  };

  const legend = (items: { label: string; c: string }[]) => (
    <div className="flex flex-wrap gap-x-4 gap-y-1 px-1 pt-1 text-[11.5px] text-[color:var(--detail-text-secondary,#64748B)]">
      {items.map((i) => <span key={i.label} className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: i.c }} />{i.label}</span>)}
    </div>
  );

  const donut = (chart: any, onPick: (l: string) => void) => <ChartTile chart={chart} height={230} onPick={onPick} />;
  const H_DONUT = 300, H_WIDE = 330;

  return (
    <div className="dash-root" data-theme={dashTheme} style={{ background: 'transparent' }}>
      <div className="grid grid-cols-12 gap-3 px-6 pb-8 pt-4">
        {/* R0 · KPIs, five equal (Manual Patches removed, Zeni 1 Dec 2026) */}
        <div className="col-span-12 grid grid-cols-5 gap-3 [&>*]:![grid-column:span_1]">
        <Widget title="Endpoints" span={2} onClick={() => go('vm-endpoints')} hint="Open Endpoints" info="Endpoints sending vulnerability scans.">
          <Kpi value={d.E.length} sub={`${d.atRisk} at risk (exploited CVEs)`} />
        </Widget>
        <Widget title="Detected CVEs" span={2} onClick={cves()} hint="Open Detected CVEs" info="Distinct CVEs found on the scanned endpoints.">
          <Kpi value={d.C.length.toLocaleString()} sub={`${d.findings.toLocaleString()} findings`} />
        </Widget>
        <Widget title="Exploited CVEs" span={2} onClick={cves([is('x_wild', 'Yes')])} hint="Open the exploited CVEs" info="CISA KEV, a vendor report, a zero-day, or priority P0 / P1.">
          <Kpi value={d.wild.length.toLocaleString()} color={RED} sub={`${d.kev.length} on CISA KEV: patch now`} />
        </Widget>
        <Widget title="Zero-days" span={2} onClick={cves([is('x_zd', 'Yes')])} hint="Open the zero-days" info="Exploited in the wild, and no fix exists yet.">
          <Kpi value={d.zd.length.toLocaleString()} color={DARK_RED} sub="No patch yet: mitigate now" />
        </Widget>
        <Widget title="Deployable Patches" span={2} onClick={() => go('vm-vulnerabilities')} hint="Open Vulnerabilities" info="Updates the product can deploy for you.">
          <Kpi value={VM_PATCHES.length} color={GREEN} sub={`Clear ${d.exploitedCleared} exploited CVEs`} />
        </Widget>
        </div>

        {/* R1 · the trend, full width */}
        <Widget title="Vulnerabilities Over Time" span={12} height={340} info="Blue: open vulnerabilities. Red: new CVEs found that day. Green: CVEs resolved that day (sample data until the backend sends it)."
          extra={<span className="flex items-center gap-2"><span className="pill-track w-fit !h-7 !p-0.5" title="Chart versions">{(['v1', 'v2'] as const).map((v) => <button key={v} type="button" aria-pressed={otVer === v} onClick={() => setOtVer(v)} title={v === 'v1' ? 'Three lines' : 'Open line, New and Resolved as columns'} className="!h-6 !px-2 !text-[11px]">{v.toUpperCase()}</button>)}</span><span className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{rangeLabel}</span>
            <button ref={dfBtn} type="button" title={`Date range: ${rangeLabel}`} className={`ti df-btn ${dfRect || rangeLabel !== 'Last 30 days' ? 'on' : ''}`} onClick={(e) => { e.stopPropagation(); setDfRect(dfRect ? null : rectOf(dfBtn.current!)); }}><Icon name="calendar" size={13} /></button></span>}>
          {/* B4 (Zeni, 2 Dec 2026); the old running-total chart and its series list are kept below, hidden */}
          <EChart option={overTime} height={280} />
          {false && <div className="flex min-h-0 flex-1 gap-4">
            <div className="min-w-0 flex-1"><EChart option={trend} height={270} /></div>
            <div className="w-[230px] flex-shrink-0 border-l border-[color:var(--detail-border,#E5E7EB)] pl-4">
              {SERIES.map((x) => {
                const on = shown.includes(x.k);
                return (
                  <label key={x.k} className="flex cursor-pointer items-center gap-2 rounded px-1 py-[5px] text-[12.5px] hover:bg-[color:var(--detail-surface,#F5F7FA)]">
                    <input type="checkbox" checked={on} onChange={() => setShown(on ? (shown.length > 1 ? shown.filter((k) => k !== x.k) : shown) : [...shown, x.k])} className="size-3.5 accent-[color:var(--detail-accent,#3D8BD0)]" />
                    <span className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: x.c }} />
                    <span className="flex-1 truncate text-[color:var(--detail-text,#364658)]">{x.name}</span>
                    <b className="font-semibold tabular-nums text-[color:var(--detail-text-secondary,#64748B)]">{x.n.toLocaleString()}</b>
                  </label>
                );
              })}
            </div>
          </div>}
        </Widget>
        {/* R5 · software, two-thirds + one-third */}
        <Widget title="Most Vulnerable Software" span={8} height={340} info="The software carrying the most CVEs. Size is its CVE count, shade is how many endpoints it is on (darker = on more endpoints). Click a block to open its CVEs." extra={<span className="inline-flex items-center gap-1.5 px-1 pt-1 text-[11.5px] text-[color:var(--detail-text-secondary,#64748B)]">Fewer<span className="inline-flex">{SW_SHADES.map((c) => <span key={c} className="h-2 w-3" style={{ backgroundColor: c }} />)}</span>More endpoints</span>}>
          <EChart option={treemap} height={290} onClick={(p) => p.name && go('vm-cves', [{ field: 'x_software', condition: 'contains', values: [p.name] }])} />
        </Widget>
        <Widget title="Vulnerability Type" span={4} height={340} info="Where the CVEs sit: the operating system, installed software, or both.">
          {donut(typeDonut, (l) => go('vm-cves', [is('x_vulnType', l)]))}
        </Widget>

        {/* R4 · endpoints, two-thirds + one-third */}
        <Widget title="Endpoints Most at Risk" span={8} height={H_WIDE} info="Each endpoint's high-risk CVEs (P0 zero-day, P1 exploited, P2 likely exploited), worst first. Click a bar to open that endpoint." extra={legend((['P0', 'P1', 'P2'] as Prio[]).map((p) => ({ label: p, c: PRIO_COLOR[p] })))}>
          <EChart option={epRisk.option} height={280} onClick={(p) => { const e = epRisk.eps[p.dataIndex]; if (e) open.endpoint(e.id); }} />
        </Widget>
        <Widget title="Endpoints by OS" span={4} height={H_WIDE} info="Scanned endpoints by OS platform, and how fresh their last scan is.">
          <ChartTile chart={osDonut} height={226} onPick={(l: string) => go('vm-endpoints', [is('x_os', l)])} />
          <button type="button" onClick={() => go('vm-endpoints', [is('x_stale', 'Yes')])} className="mt-2 flex w-full items-center justify-between gap-3 rounded-md bg-[color:var(--detail-surface,#F5F7FA)] px-3 py-2 text-left text-[12px] hover:bg-[color:var(--detail-segment-active-bg,#EEF2F6)]">
            <span className="text-[color:var(--detail-text-secondary,#64748B)]">Not scanned in the last 7 days</span>
            <b className="font-semibold tabular-nums" style={{ color: d.stale.length ? AMBER : GREEN }}>{d.stale.length} of {d.E.length}</b>
          </button>
        </Widget>

        {/* R3 · Vulnerability Age Matrix (2/3) + Fix Availability (1/3): rows = days since the CVE went public, columns = priority */}
        <Widget title="Vulnerability Age Matrix: Age × Priority" span={8} height={H_WIDE} info="Rows are how long each CVE has been public; columns are its priority. Old, high-priority CVEs (top-left) have been open the longest. Click a cell to open those CVEs.">
          <div className="flex flex-1 flex-col justify-center">
            <div className="grid gap-[3px]" style={{ gridTemplateColumns: '120px repeat(5, minmax(0,1fr))' }}>
              <span />
              {PRIOS.map((p) => <span key={p} className="pb-1 text-center text-[12px] font-medium text-[color:var(--detail-text-secondary,#64748B)]">{p}</span>)}
              {d.AGE_ROWS.map((band) => (
                <div key={band} className="contents">
                  <span className="flex items-center text-[12px] text-[color:var(--detail-text,#364658)]">{band}</span>
                  {d.ageMatrix[band].map((n, i) => {
                    const bg = aStep(n);
                    return (
                      <button key={i} type="button" disabled={!n} title={`${PRIOS[i]}, public ${band.toLowerCase()}: ${n.toLocaleString()} CVEs`} onClick={cves([is('x_prio', PRIOS[i]), is('x_pubAge', band)])}
                        className="h-[38px] rounded-[4px] text-[12px] font-semibold tabular-nums transition-shadow enabled:hover:shadow-[0_0_0_1.5px_var(--detail-accent,#3D8BD0)] disabled:cursor-default"
                        style={{ backgroundColor: n ? bg : 'var(--page-background-color,#fff)', border: n ? undefined : '1px dashed var(--detail-border,#DFE5ED)', color: n ? 'var(--heat-red-text,#4B0B0B)' : 'var(--detail-text-faint,#B6C0CC)' }}>
                        {n ? n.toLocaleString() : '—'}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </Widget>
        <Widget title="Fix Availability" span={4} height={H_WIDE} info="How each CVE gets fixed: a patch the product can deploy, a manual upgrade, or nothing yet.">
          {donut(fixDonut, (l) => go('vm-cves', [is('x_fixPath', l)]))}
        </Widget>

        {/* R6 · action lists, two equal tables */}
        <Widget title="Top CVEs to Fix" span={6} flush info="Highest priority first, then the most endpoints, then the highest EPSS. Click an ID to open it.">
          <DataTable columns={['CVE', 'Priority', 'CVSS', 'EPSS', 'Endpoints']} slotCell={cell}
            rows={d.first.slice(0, 6).map((c) => [c.id, c.priority, c.cvss || '—', c.epss ? `${(c.epss * 100).toFixed(1)}%` : '—', c.endpoints])} />
        </Widget>
        <Widget title="Top Patches to Deploy" span={6} flush info="Deployable patches ranked by the exploited CVEs they clear. Click an ID to open it.">
          <DataTable columns={['Patch', 'Title', 'Exploited CVEs', 'Endpoints']} slotCell={cell}
            rows={d.topPatches.map((f) => [f.id, f.title, f.exploited.length, f.endpoints])} />
        </Widget>

      </div>
      {dfRect && <TimeRangePopover value={rangeLabel} rect={dfRect} note="Open CVEs Over Time" onPick={(r: string) => { setRangeLabel(r); setDfRect(null); }} onClear={() => { setRangeLabel('Last 30 days'); setDfRect(null); }} onClose={() => setDfRect(null)} />}
    </div>
  );
}
