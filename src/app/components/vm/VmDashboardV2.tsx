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
import { BarChart, GaugeChart, HeatmapChart, LineChart, SankeyChart, ScatterChart, SunburstChart, TreemapChart } from 'echarts/charts';
import { GridComponent, LegendComponent, MarkLineComponent, TooltipComponent, VisualMapComponent } from 'echarts/components';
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
  cveFixWord, EPSS_BANDS, fixArrival, epssBand, isExploitedWild, isZeroDay, PRIO_COLOR, PRIO_HINT, PRIO_ORDER, PRIOS,
  pubAge, PUB_AGE_BANDS, sevLabel, VM_CVES, VM_ENDPOINTS, VM_FIXES, VM_NOW, VM_PATCHES,
} from './vmData';
import type { Prio } from './vmData';
import { setVmDrill } from './vmFilterAttrs';
import { useVmDeployments } from './vmDeployStore';
import { cveFixPath, FIX_PATHS, vmSoftware } from './vmData';
import { useVmExceptions } from './vmExceptions';

(echarts as any).use([CanvasRenderer, BarChart, GaugeChart, HeatmapChart, LineChart, SankeyChart, ScatterChart, SunburstChart, TreemapChart, GridComponent, LegendComponent, MarkLineComponent, TooltipComponent, VisualMapComponent]);

type Rule = { field: string; condition: 'is' | 'is not' | 'contains'; values: string[] };
const is = (field: string, ...values: string[]): Rule => ({ field, condition: 'is', values });
const RED = 'var(--red-60,#DC2626)', DARK_RED = 'var(--detail-tag-danger-text,#912018)', ORANGE = 'var(--orange-65,#EA580C)', AMBER = 'var(--orange-80,#B45309)', GREEN = 'var(--green-60,#16A34A)';
const SEVS = ['Critical', 'High', 'Medium', 'Low', 'Not rated'] as const;
const SEV_COLOR: Record<string, string> = { Critical: 'var(--lvl-4,var(--red-60,#D92D20))', High: 'var(--lvl-3,var(--orange-65,#EA580C))', Medium: 'var(--lvl-2,var(--yellow-60,#EAB308))', Low: 'var(--lvl-1,var(--green-60,#16A34A))', 'Not rated': 'var(--detail-text-faint,#94A3B8)' };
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
  const probe = document.createElement('div'); probe.className = 'dash-root'; probe.setAttribute('data-theme', palette !== 'blue' && theme === 'dark' ? 'dark' : 'light'); probe.style.display = 'none';
  document.body.appendChild(probe);
  const cs = getComputedStyle(probe);
  const v = (n: string, f: string) => cs.getPropertyValue(n).trim() || f;
  const out = { ink: v('--ink', '#364658'), ink2: v('--ink-2', '#4f6075'), muted: v('--dash-text-muted', '#7b8fa5'), border: v('--border', '#dfe5ed'), surface: v('--surface', '#ffffff'), font: v('--font', 'Inter, sans-serif'), rule: v('--border-hairline', '#eef2f6') };
  probe.remove();
  return out;
}
const tip = (t: ReturnType<typeof useTokens>) => ({
  backgroundColor: t.surface, borderColor: t.border, borderWidth: 1, padding: [6, 10],
  extraCssText: 'box-shadow: 0 8px 28px rgba(27,28,46,.18); border-radius: 4px;', textStyle: { color: t.ink2, fontSize: 12, fontFamily: t.font },
});
/* Theme Final (16 Dec 2026, Zeni): chart colours are SOFTENED in Light and Dark — each colour keeps its meaning (red
 * stays red) but is mixed 25% into the card it sits on, so nothing glares. Other themes keep the full colours. */
const softOn = () => document.documentElement.getAttribute('data-skin') === 'shad';
const cardHex = () => { const h = document.documentElement; if (h.getAttribute('data-theme') !== 'dark-theme') return [255, 255, 255];
  return h.getAttribute('data-tf-base') === 'black' ? [9, 9, 11] : [24, 24, 27]; };
const toRgb = (c: string): number[] | null => { const m = /^#([0-9a-f]{6})$/i.exec(c.trim()); if (m) { const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  const r = /^rgba?\(([^)]+)\)/.exec(c.trim()); if (r) { const v = r[1].split(/[,\s/]+/).filter(Boolean).map(Number); return v.slice(0, 3); } return null; };
const soft = (c: string) => { if (!softOn()) return c; const v = toRgb(c); if (!v) return c; const b = cardHex();
  const k = document.documentElement.getAttribute('data-theme') === 'dark-theme' ? 0.6 : 0.75;
  return '#' + v.map((x, i) => Math.round(x * k + b[i] * (1 - k)).toString(16).padStart(2, '0')).join(''); };
const col = (c: string) => soft(resolveCssColor(c) || c);
/* The same softening for the colour maps handed to ChartTile. */
/* Donuts take the APPROVED chart palette (the same --chart-1..10 the Dashboard module uses), picked by each slice's
 * colour family so meaning holds (blue = OS, red = urgent…). A second slice of the same family in one donut keeps its
 * own softened colour instead, so two slices never share a colour. */
const SLOT: Record<string, number> = { blue: 1, green: 2, amber: 3, red: 4, purple: 5, cyan: 6, pink: 7, grey: 8, lime: 9, orange: 10 };
const famOf = (c: string) => { const v = toRgb(c); if (!v) return null; const [r, g, b] = v.map((x) => x / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < 0.12) return 'grey'; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360;
  return h < 15 || h >= 345 ? 'red' : h < 38 ? 'orange' : h < 65 ? 'amber' : h < 95 ? 'lime' : h < 170 ? 'green' : h < 200 ? 'cyan' : h < 250 ? 'blue' : h < 300 ? 'purple' : 'pink'; };
const chartPal = () => { const p = document.createElement('div'); p.className = 'dash-root'; p.style.display = 'none';
  p.setAttribute('data-theme', document.documentElement.getAttribute('data-theme') === 'dark-theme' ? 'dark' : 'light'); document.body.appendChild(p);
  const s = getComputedStyle(p); const out = Array.from({ length: 10 }, (_, i) => s.getPropertyValue('--chart-' + (i + 1)).trim()); p.remove(); return out; };
const softMap = (m?: Record<string, string>) => { if (!m) return m; if (!softOn()) return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, col(v)]));
  const pal = chartPal(); const used = new Set<string>();
  return Object.fromEntries(Object.entries(m).map(([k, v]) => { const raw = resolveCssColor(v) || v; const fam = famOf(raw);
    if (fam && !used.has(fam) && pal[SLOT[fam] - 1]) { used.add(fam); return [k, pal[SLOT[fam] - 1]]; } return [k, soft(raw)]; })); };
/* axis dates and counts: the secondary text colour, so they read on the card (they were blending in — Zeni, 1 Dec 2026) */
const AXIS = resolveCssColor('var(--detail-text-secondary,#64748B)') || 'var(--detail-text-muted,#64748B)';
function EChart({ option, height, onClick, onReady }: { option: any; height: number; onClick?: (p: any) => void; onReady?: (i: any) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const inst = useRef<any>(null);
  const click = useRef(onClick); click.current = onClick;
  useEffect(() => {
    const i = echarts.init(el.current!, null, { renderer: 'canvas' }); inst.current = i;
    i.on('click', (p: any) => click.current?.(p));
    onReady?.(i);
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
  const dashTheme = palette !== 'blue' && theme === 'dark' ? 'dark' : 'light';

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
  const fixDonut = { kind: 'donut', labels: [...FIX_PATHS], series: [{ name: 'CVEs', values: d.paths }], colors: { 'Deployable update': 'var(--green-60,#16A34A)', 'Manual patch': 'var(--chart-blue,#3D8BD0)', 'No fix yet': 'var(--red-60,#DC2626)' } };
  const AGE_LABELS = ['Over 90 days', '60 to 90 days', '30 to 60 days', 'Under 30 days', 'Unknown'];
  const ageDonut = { kind: 'donut', labels: AGE_LABELS, series: [{ name: 'CVEs', values: d.ageAll }], colors: { 'Over 90 days': 'var(--blue-70,#1E5FA0)', '60 to 90 days': 'var(--chart-blue,#3D8BD0)', '30 to 60 days': '#7FB3E3', 'Under 30 days': '#BFD9F2', Unknown: 'var(--detail-border-soft,#E2E8F0)' } };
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
  const [shown, setShown] = useState<string[]>(['P0', 'P1', 'kev']); /* opens on what matters most: P0, P1 and exploited (Zeni, 3 Dec 2026); All CVEs stays one tick away */
  const SERIES = [
    { k: 'all', name: 'All CVEs', c: col('var(--neutral-light,#94A3B8)'), n: d.C.length }, ...PRIOS.map((p) => ({ k: p, name: `${p} · ${PRIO_HINT_SHORT[p]}`, c: col(PRIO_COLOR[p]), n: d.byP[p] })),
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
    const cNew = col('var(--red-50,#E5484D)'), cRes = col('var(--green-60,#16A34A)'), cExc = col('var(--detail-text-faint,#94A3B8)'), cEp = col('var(--chart-blue,#3D8BD0)'), cKev = col('var(--red-80,#912018)'), cZd = col(t.ink);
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
  const typeDonut = { kind: 'donut', labels: ['OS', 'Software'], series: [{ name: 'CVEs', values: d.type }], colors: { OS: 'var(--chart-blue,#3D8BD0)', Software: '#7C4DDB' } }; /* no "OS and software" (Zeni, 2 Dec 2026) */
  const osDonut = { kind: 'donut', labels: ['Windows', 'Linux', 'macOS'], series: [{ name: 'Endpoints', values: d.os }], colors: { Windows: 'var(--chart-blue,#3D8BD0)', Linux: 'var(--yellow-60,#F59E0B)', macOS: 'var(--detail-text-muted,#64748B)' } };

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
      return <button type="button" onClick={act} className="tf-idpill whitespace-nowrap rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-2 py-0.5 text-[12px] font-semibold text-[color:var(--id-pill-text,var(--page-link-color,#3D8BD0))] hover:underline tf-idpill">{value}</button>;
    }
    if (typeof value === 'string' && /^P[0-4]$/.test(value)) return <PrioBars p={value} />;
    return value;
  };

  const legend = (items: { label: string; c: string }[]) => (
    <div className="flex flex-wrap gap-x-4 gap-y-1 px-1 pt-1 text-[11.5px] text-[color:var(--detail-text-secondary,#64748B)]">
      {items.map((i) => <span key={i.label} className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: i.c }} />{i.label}</span>)}
    </div>
  );

  const donut = (chart: any, onPick: (l: string) => void) => <ChartTile chart={{ ...chart, colors: softMap(chart.colors) }} height={230} onPick={onPick} />;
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
        <Widget title="Vulnerabilities Over Time" span={12} height={340} info="Running total of CVEs found, per series. Tick a series on the right to draw it."
          extra={<span className="flex items-center gap-2"><span className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{rangeLabel}</span>
            <button ref={dfBtn} type="button" title={`Date range: ${rangeLabel}`} className={`ti df-btn ${dfRect || rangeLabel !== 'Last 30 days' ? 'on' : ''}`} onClick={(e) => { e.stopPropagation(); setDfRect(dfRect ? null : rectOf(dfBtn.current!)); }}><Icon name="calendar" size={13} /></button></span>}>
          {/* B4 (Zeni, 2 Dec 2026); the old running-total chart and its series list are kept below, hidden */}
          <div className="flex min-h-0 flex-1 gap-4">
            <div className="min-w-0 flex-1"><EChart option={trend} height={270} /></div>
            <div className="w-[230px] flex-shrink-0 border-l border-[color:var(--detail-border,#E5E7EB)] pl-4">
              {SERIES.map((x) => {
                const on = shown.includes(x.k);
                return (
                  <label key={x.k} className="flex cursor-pointer items-center gap-2 rounded px-1 py-[5px] text-[12.5px] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">
                    <input type="checkbox" checked={on} onChange={() => setShown(on ? (shown.length > 1 ? shown.filter((k) => k !== x.k) : shown) : [...shown, x.k])} className="size-3.5 accent-[color:var(--detail-accent,#3D8BD0)]" />
                    <span className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: x.c }} />
                    <span className="flex-1 truncate text-[color:var(--detail-text,#364658)]">{x.name}</span>
                    <b className="font-semibold tabular-nums text-[color:var(--detail-text-secondary,#64748B)]">{x.n.toLocaleString()}</b>
                  </label>
                );
              })}
            </div>
          </div>
        </Widget>
        {/* Fixes Arrived, full width (Zeni, 3 Dec 2026) */}
        <FixArrivedWidget go={go} t={t} />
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
          <ChartTile chart={{ ...osDonut, colors: softMap(osDonut.colors) }} height={226} onPick={(l: string) => go('vm-endpoints', [is('x_os', l)])} />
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

/* ── Fixes Arrived (Zeni, 3 Dec 2026): CVEs that went from "no fix" to "fix available" in the last 7 / 15 / 30 days,
   the zero-days among them (P0 → P1 now that a fix exists), and every endpoint that carries those CVEs.
   Four looks on an A | B | C | D pill so one can be picked. ⚠️ Arrival dates are SAMPLE (`fixArrival`). */
const FA_LOOKS = ['d', 'f', 'g', 'h', 'i'] as const; /* A, B, C, E, J removed (Zeni, 3 Dec 2026); their render blocks stay, unreachable */
type FaLook = typeof FA_LOOKS[number];
const FA_RANGES = [7, 15, 30] as const;
const FA_LOOK_NAME: Record<FaLook, string> = { a: 'Numbers + daily bars', b: 'Step-down', c: 'Before → after', d: 'Bars + endpoints line', e: 'Sankey flow', f: 'Cumulative area', g: 'Day heatmap', h: 'Bubble timeline (one dot per CVE)', i: 'Radial gauge + numbers', j: 'Sunburst' };
/* a fix arriving is GOOD news, so both kinds are green (Zeni, 3 Dec 2026): dark green = zero-days, light green = other CVEs (names kept) */
const FA_RED = 'var(--green-70-fill,#067647)', FA_GREY = 'var(--green-30-fill,#75E0A7)', FA_BLUE = 'var(--chart-blue,#3D8BD0)', FA_GREEN = 'var(--green-60-fill,#16A34A)';
const epsOf = (c: any): string[] => (c.hits?.length ? [...new Set<string>(c.hits.map((h: any) => h.endpointId))] : []);

function FixArrivedWidget({ go, t }: { go: (page: string, rules?: Rule[]) => void; t: ReturnType<typeof useTokens> }) {
  const open = useVmOpen();
  const [look, setLookS] = useState<FaLook>(() => { try { const v = localStorage.getItem('vmFixArrivedUi') as FaLook; return FA_LOOKS.includes(v) ? v : 'd'; } catch { return 'd'; } });
  const setLook = (v: FaLook) => { setLookS(v); try { localStorage.setItem('vmFixArrivedUi', v); } catch { /* private mode */ } };
  const [range, setRange] = useState<number>(30);
  const d = useMemo(() => {
    const days = Array.from({ length: range }, (_, i) => range - 1 - i); // daysAgo, oldest first
    const per = days.map(() => ({ all: 0, zd: 0, eps: new Set<string>() }));
    const eps = new Set<string>(); let all = 0, zd = 0, epCountFallback = 0; const list: { id: string; daysAgo: number; zd: boolean; eps: number; path: string; title: string }[] = [];
    for (const c of VM_CVES) {
      const a = fixArrival(c); if (!a || a.daysAgo >= range) continue;
      const slot = per[range - 1 - a.daysAgo];
      const ids = epsOf(c);
      list.push({ id: c.id, daysAgo: a.daysAgo, zd: a.wasZeroDay, eps: ids.length || c.endpoints || 0, path: cveFixPath(c), title: (c as any).title || c.id }); slot.all++; all++; if (a.wasZeroDay) { slot.zd++; zd++; }
      if (ids.length) ids.forEach((id) => { eps.add(id); slot.eps.add(id); }); else epCountFallback += c.endpoints || 0;
    }
    const fmt = (n: number) => { const dt = new Date(VM_NOW.getTime() - n * 864e5); return `${dt.getDate()} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][dt.getMonth()]}`; };
    return { labels: days.map(fmt), per, all, zd, other: all - zd, endpoints: eps.size + epCountFallback, list };
  }, [range]);
  const drill = () => go('vm-cves', [{ field: 'x_newFix', condition: 'is', values: ['Yes'] }]);
  const ink = 'var(--detail-text,#364658)', muted = 'var(--detail-text-secondary,#64748B)';
  const Num = ({ n, label, c, sub }: { n: number; label: string; c?: string; sub?: string }) => (
    <button type="button" onClick={drill} className="flex min-w-0 flex-1 flex-col items-start rounded-lg border border-[color:var(--widget-border-color,#E3E8F2)] px-4 py-3 text-left hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">
      <span className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{label}</span>
      <span className="mt-1 text-[26px] font-semibold leading-none tabular-nums" style={{ color: c ?? ink }}>{n.toLocaleString()}</span>
      {sub && <span className="mt-1.5 text-[11.5px] text-[color:var(--detail-text-muted,#7B8FA5)]">{sub}</span>}
    </button>
  );
  const bars = (withLine: boolean) => ({
    tooltip: { ...tip(t), trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { top: 0, left: 0, itemWidth: 10, itemHeight: 8, textStyle: { color: AXIS, fontSize: 12 } },
    grid: { left: 6, right: 6, top: 30, bottom: 4, containLabel: true },
    xAxis: { type: 'category', data: d.labels, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 11 } },
    yAxis: [
      { type: 'value', minInterval: 1, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 11 }, splitLine: { lineStyle: { color: t.rule, type: 'dashed' } } },
      ...(withLine ? [{ type: 'value', minInterval: 1, position: 'right', axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 11 }, splitLine: { show: false } }] : []),
    ],
    series: [
      { name: 'Zero-days (P0 → P1)', type: 'bar', stack: 'f', barMaxWidth: 16, data: d.per.map((p) => p.zd), itemStyle: { color: col(FA_RED) } },
      { name: 'Other CVEs', type: 'bar', stack: 'f', barMaxWidth: 16, data: d.per.map((p) => p.all - p.zd), itemStyle: { color: col(FA_GREY), borderRadius: [2, 2, 0, 0] } },
      ...(withLine ? [{ name: 'Endpoints', type: 'line', yAxisIndex: 1, smooth: 0.25, symbol: 'circle', symbolSize: 5, data: d.per.map((p) => p.eps.size), lineStyle: { width: 2, color: col(FA_BLUE) }, itemStyle: { color: col(FA_BLUE) } }] : []),
    ],
  });
  /* E–J (Zeni, 3 Dec 2026): more chart types to compare, Highcharts-gallery style */
  const C = (v: string) => col(v);
  const paths = ['Deployable update', 'Manual patch'] as const;
  const cnt = (zd: boolean, p?: string) => d.list.filter((x) => x.zd === zd && (!p || x.path === p)).length;
  const sankey = {
    tooltip: { ...tip(t), trigger: 'item' },
    series: [{ type: 'sankey', left: 10, right: 160, top: 10, bottom: 10, nodeWidth: 14, nodeGap: 14, draggable: false,
      label: { color: AXIS, fontSize: 12 }, lineStyle: { color: 'gradient', opacity: 0.35, curveness: 0.5 },
      data: [
        { name: 'No fix before', itemStyle: { color: C(FA_GREY) } },
        { name: 'Zero-days (P0 → P1)', itemStyle: { color: C(FA_RED) } },
        { name: 'Other CVEs', itemStyle: { color: C('var(--orange-65,#F97316)') } },
        { name: 'Deployable update', itemStyle: { color: C(FA_GREEN) } },
        { name: 'Manual patch', itemStyle: { color: C(FA_BLUE) } },
      ],
      links: [
        { source: 'No fix before', target: 'Zero-days (P0 → P1)', value: d.zd },
        { source: 'No fix before', target: 'Other CVEs', value: d.other },
        ...paths.flatMap((p) => [{ source: 'Zero-days (P0 → P1)', target: p, value: cnt(true, p) }, { source: 'Other CVEs', target: p, value: cnt(false, p) }]),
      ].filter((l) => l.value > 0),
    }],
  };
  let ra = 0, rz = 0; const runAll = d.per.map((p) => (ra += p.all - p.zd)), runZd = d.per.map((p) => (rz += p.zd));
  const epsSeen = new Set<string>(); /* running endpoints = per-day sets unioned */
  const runEps = d.per.map((p) => { p.eps.forEach((e) => epsSeen.add(e)); return epsSeen.size; });
  const cumulative = {
    tooltip: { ...tip(t), trigger: 'axis' },
    legend: { top: 0, left: 0, itemWidth: 10, itemHeight: 8, textStyle: { color: AXIS, fontSize: 12 } },
    grid: { left: 6, right: 6, top: 30, bottom: 4, containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: d.labels, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 11 } },
    yAxis: [{ type: 'value', minInterval: 1, axisLabel: { color: AXIS, fontSize: 11 }, splitLine: { lineStyle: { color: t.rule, type: 'dashed' } } },
      { type: 'value', minInterval: 1, position: 'right', axisLabel: { color: AXIS, fontSize: 11 }, splitLine: { show: false } }],
    series: [
      { name: 'Zero-days (P0 → P1)', type: 'line', stack: 'c', smooth: 0.3, symbol: 'none', data: runZd, lineStyle: { width: 1.5, color: C(FA_RED) }, itemStyle: { color: C(FA_RED) }, areaStyle: { color: C(FA_RED), opacity: 0.25 } },
      { name: 'Other CVEs', type: 'line', stack: 'c', smooth: 0.3, symbol: 'none', data: runAll, lineStyle: { width: 1.5, color: C(FA_GREY) }, itemStyle: { color: C(FA_GREY) }, areaStyle: { color: C(FA_GREY), opacity: 0.2 } },
      { name: 'Endpoints (running)', type: 'line', step: 'end', yAxisIndex: 1, symbol: 'none', data: runEps, lineStyle: { width: 2, color: C(FA_BLUE), type: 'dashed' }, itemStyle: { color: C(FA_BLUE) } },
    ],
  };
  const ROWS = ['Endpoints', 'Other CVEs', 'Zero-days (P0 → P1)'];
  const cells = d.per.flatMap((p, i) => [[i, 2, p.zd], [i, 1, p.all - p.zd], [i, 0, p.eps.size]]);
  const heat = {
    /* one day = one column (Zeni, 3 Dec 2026): hovering any tile lights the whole column and lists all three rows in one popup */
    tooltip: { ...tip(t), trigger: 'item', formatter: (p: any) => { const x = p.value[0], pp = d.per[x]; const rowL = (c: string, l: string, n: number) => `<div style="display:flex;align-items:center;gap:8px;margin-top:6px"><span style="width:8px;height:8px;border-radius:2px;background:${c}"></span><span style="flex:1;opacity:.85">${l}</span><b style="font-variant-numeric:tabular-nums">${n}</b></div>`; return `<div style="min-width:190px"><b>${d.labels[x]}</b>` + rowL(C(FA_RED), 'Zero-days (P0 → P1)', pp.zd) + rowL(C(FA_GREY), 'Other CVEs', pp.all - pp.zd) + rowL(C('var(--blue-30-fill,#84CAFF)'), 'Endpoints', pp.eps.size) + '</div>'; } },
    grid: { left: 6, right: 6, top: 6, bottom: 4, containLabel: true },
    xAxis: { type: 'category', data: d.labels, splitArea: { show: false }, axisPointer: { show: true, type: 'line', triggerTooltip: false, z: 10, label: { show: false }, lineStyle: { color: C('var(--detail-text-faint,#94A3B8)'), width: 1, type: 'dashed' } } /* one thin dashed line through the day's centre, like the Over Time chart (Zeni) */, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 11 } },
    yAxis: { type: 'category', data: ROWS, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 12 } },
    visualMap: { show: false, min: 0, max: 1, inRange: { opacity: 1 } }, /* ECharts' heatmap refuses to draw without one; per-cell colours below win */
    /* G colours (Zeni, 3 Dec 2026): a 0 cell is grey; a fix arriving is GOOD, so zero-day and other-CVE tiles are green, deeper as the count grows; endpoint tiles are one fixed blue. Every tile carries its number. */
    series: [{ type: 'heatmap', data: cells.map(([x, y, v]) => { const n = v as number; const top = Math.max(1, ...cells.filter((c) => c[1] === y).map((c) => c[2] as number)); const ramp = y === 2 ? ['var(--green-50-fill,#17B26A)', 'var(--green-60-fill,#079455)', 'var(--green-70-fill,#067647)', 'var(--green-80-fill,#085D3A)'] : ['var(--green-20-fill,#ABEFC6)', 'var(--green-30-fill,#75E0A7)', 'var(--green-40-fill,#47CD89)', 'var(--green-50-fill,#17B26A)']; const g = ramp[Math.min(3, Math.floor((n / top) * 3.999))]; return { value: [x, y, n], itemStyle: { color: C(!n ? 'var(--detail-segment-active-bg,#E2E8F0)' : y === 0 ? 'var(--blue-30-fill,#84CAFF)' : g), opacity: n ? 1 : 0.45 }, label: { color: !n ? C('var(--detail-text-faint,#94A3B8)') : y === 1 && n / top < 0.75 ? C('var(--green-90-fill,#074D31)') : '#fff' } }; }), itemStyle: { borderColor: C('var(--page-background-color,#FFFFFF)'), borderWidth: 2, borderRadius: 3 }, emphasis: { disabled: true }, label: { show: false /* counts on hover only (Zeni, 3 Dec 2026) */, fontSize: range > 15 ? 9 : 11, formatter: (p: any) => (p.value[2] ? String(p.value[2]) : '') } }], /* no number on an empty day (Zeni) */
  };
  const bubbles = {
    tooltip: { ...tip(t), trigger: 'item', formatter: (p: any) => `<b>${p.data.id}</b><br/>${p.data.when}<br/>${p.data.zd ? 'Zero-day: P0 → P1' : 'Fix arrived'}<br/>On <b>${p.data.eps}</b> endpoint${p.data.eps === 1 ? '' : 's'}<br/><span style="opacity:.6">Click to open</span>` },
    grid: { left: 6, right: 20, top: 16, bottom: 4, containLabel: true },
    xAxis: { type: 'category', data: d.labels, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 11 }, splitLine: { show: true, lineStyle: { color: t.rule, type: 'dashed' } } },
    yAxis: { type: 'category', data: ['Other CVEs', 'Zero-days (P0 → P1)'], axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: AXIS, fontSize: 12 } },
    series: [{ type: 'scatter', symbolSize: (v: any, p: any) => 8 + Math.sqrt(p.data.eps) * 6,
      data: d.list.map((x, i) => ({ value: [range - 1 - x.daysAgo, x.zd ? 1 : 0], id: x.id, eps: x.eps, zd: x.zd, when: d.labels[range - 1 - x.daysAgo], itemStyle: { color: C(x.zd ? FA_RED : FA_GREY), opacity: 0.75, borderColor: '#fff', borderWidth: 1 }, symbolOffset: [0, ((i % 5) - 2) * 6] })) }],
  };
  const share = d.all ? Math.round((d.zd / d.all) * 100) : 0;
  const gauge = {
    series: [{ type: 'gauge', startAngle: 220, endAngle: -40, min: 0, max: 100, radius: '92%', progress: { show: true, roundCap: true, width: 16, itemStyle: { color: C(FA_RED) } },
      axisLine: { roundCap: true, lineStyle: { width: 16, color: [[1, C('var(--detail-segment-active-bg,#F1F5F9)')]] } }, axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false }, pointer: { show: false }, anchor: { show: false },
      title: { offsetCenter: [0, '30%'], color: AXIS, fontSize: 12 }, detail: { offsetCenter: [0, '-5%'], valueAnimation: true, formatter: '{value}%', fontSize: 30, fontWeight: 600, color: C('var(--detail-text,#364658)') },
      data: [{ value: share, name: 'were zero-days' }] }],
  };
  const sunburst = {
    tooltip: { ...tip(t), trigger: 'item' },
    series: [{ type: 'sunburst', radius: ['18%', '92%'], sort: undefined, label: { color: '#fff', fontSize: 11, minAngle: 12 }, itemStyle: { borderColor: C('var(--page-background-color,#FFFFFF)'), borderWidth: 2 },
      data: [
        { name: 'Zero-days', value: d.zd, itemStyle: { color: C(FA_RED) }, children: paths.map((p) => ({ name: p === 'Deployable update' ? 'Deployable' : 'Manual', value: cnt(true, p), itemStyle: { color: C(p === 'Deployable update' ? 'var(--red-40,#F87171)' : 'var(--red-30,#FDA29B)') } })).filter((x) => x.value) },
        { name: 'Other', value: d.other, itemStyle: { color: C(FA_GREY) }, children: paths.map((p) => ({ name: p === 'Deployable update' ? 'Deployable' : 'Manual', value: cnt(false, p), itemStyle: { color: C(p === 'Deployable update' ? 'var(--slate-40,#B4C0CF)' : 'var(--slate-30,#CBD5E1)') } })).filter((x) => x.value) },
      ] }],
  };
  /* G: hovering a tile outlines its whole day column, so the three tiles read as one (Zeni, 3 Dec 2026) */
  const bindColumn = (i: any) => {
    let cur = -1;
    const off = () => { if (cur < 0) return; i.dispatchAction({ type: 'downplay', seriesIndex: 0 }); cur = -1; };
    i.on('mouseover', (p: any) => { const x = p.value?.[0]; if (x == null || x === cur) return; off(); cur = x; i.dispatchAction({ type: 'highlight', seriesIndex: 0, dataIndex: [x * 3, x * 3 + 1, x * 3 + 2] }); });
    i.on('globalout', off);
  };
  const max = Math.max(1, d.all, d.endpoints);
  const Step = ({ label, n, c, unit }: { label: string; n: number; c: string; unit: string }) => (
    <button type="button" onClick={drill} className="grid w-full grid-cols-[200px_1fr_110px] items-center gap-3 rounded px-1 py-2 text-left hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">
      <span className="text-[13px] text-[color:var(--detail-text,#364658)]">{label}</span>
      <span className="h-6 rounded" style={{ width: `${Math.max(2, (n / max) * 100)}%`, backgroundColor: c }} />
      <span className="text-right text-[13px] tabular-nums"><b className="font-semibold">{n.toLocaleString()}</b> <span style={{ color: muted }}>{unit}</span></span>
    </button>
  );
  return (
    <Widget title="Fixes Arrived" span={12} height={340}
      info="CVEs that had no fix and now have one, in the chosen period. Zero-days among them move from P0 to P1 once a fix exists. Endpoints = every endpoint that carries those CVEs. Arrival dates are sample data."
      extra={<span className="flex items-center gap-2">
        <span className="pill-track w-fit !h-7 !p-0.5" title="Chart options">{FA_LOOKS.map((v) => <button key={v} type="button" aria-pressed={look === v} onClick={() => setLook(v)} title={FA_LOOK_NAME[v]} className="!h-6 !px-2 !text-[11px]">{v.toUpperCase()}</button>)}</span>
        <span className="pill-track w-fit !h-7 !p-0.5" title="Period">{FA_RANGES.map((r) => <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)} className="!h-6 !px-2 !text-[11px]">Last {r} days</button>)}</span>
      </span>}>
      {look === 'a' && <div className="flex flex-col gap-3">
        <div className="flex gap-3">
          <Num n={d.all} label="CVEs now fixable" sub="had no fix before" />
          <Num n={d.zd} label="Zero-days now P1" c={FA_RED} sub="were P0, a fix now exists" />
          <Num n={d.endpoints} label="Endpoints carrying them" c={FA_BLUE} sub="can now be patched" />
        </div>
        <EChart option={bars(false)} height={190} onClick={drill} />
      </div>}
      {look === 'b' && <div className="flex flex-col justify-center gap-1 py-4">
        <Step label="No fix → Fix available" n={d.all} c={col(FA_GREEN)} unit="CVEs" />
        <Step label="of which zero-days (P0 → P1)" n={d.zd} c={col(FA_RED)} unit="CVEs" />
        <Step label="Endpoints carrying them" n={d.endpoints} c={col(FA_BLUE)} unit="endpoints" />
        <p className="mt-3 px-1 text-[12px]" style={{ color: muted }}>Bars share one scale, so CVEs and endpoints compare by length only.</p>
      </div>}
      {look === 'c' && <div className="flex h-full items-center gap-6 py-6">
        <div className="flex flex-1 items-center justify-center gap-4">
          <button type="button" onClick={drill} className="rounded-xl border-2 px-6 py-4 text-center" style={{ borderColor: col(FA_RED) }}>
            <div className="text-[12px]" style={{ color: muted }}>Before · no fix</div>
            <div className="mt-1 text-[13px] font-semibold" style={{ color: FA_RED }}>P0 Zero-day</div>
            <div className="mt-1 text-[30px] font-semibold tabular-nums" style={{ color: ink }}>{d.zd}</div>
          </button>
          <span className="text-[26px]" style={{ color: muted }}>→</span>
          <button type="button" onClick={drill} className="rounded-xl border-2 px-6 py-4 text-center" style={{ borderColor: resolveCssColor('var(--red-40,#F87171)') }}>
            <div className="text-[12px]" style={{ color: muted }}>After · fix arrived</div>
            <div className="mt-1 text-[13px] font-semibold" style={{ color: 'var(--red-60,#EF4444)' }}>P1 Exploited</div>
            <div className="mt-1 text-[30px] font-semibold tabular-nums" style={{ color: ink }}>{d.zd}</div>
          </button>
        </div>
        <div className="flex w-[320px] flex-col gap-3 border-l border-[color:var(--detail-border,#E5E7EB)] pl-6">
          <Num n={d.all} label="All CVEs now fixable" sub={`${d.other.toLocaleString()} were not zero-days`} />
          <Num n={d.endpoints} label="Endpoints carrying them" c={FA_BLUE} />
        </div>
      </div>}
      {look === 'd' && <EChart option={bars(true)} height={270} onClick={drill} />}
      {look === 'e' && <EChart option={sankey} height={270} onClick={drill} />}
      {look === 'f' && <EChart option={cumulative} height={270} onClick={drill} />}
      {look === 'g' && <EChart option={heat} height={200} onClick={drill} />}
      {look === 'h' && <EChart option={bubbles} height={270} onClick={(p) => p.data?.id && open.cve(p.data.id)} />}
      {look === 'i' && <div className="flex items-center gap-6">
        <div className="w-[300px] flex-shrink-0"><EChart option={gauge} height={250} onClick={drill} /></div>
        <div className="flex flex-1 gap-3">
          <Num n={d.all} label="CVEs now fixable" sub="had no fix before" />
          <Num n={d.zd} label="Zero-days now P1" c={FA_RED} sub="were P0" />
          <Num n={d.endpoints} label="Endpoints carrying them" c={FA_BLUE} />
        </div>
      </div>}
      {look === 'j' && <div className="flex items-center gap-6">
        <div className="w-[320px] flex-shrink-0"><EChart option={sunburst} height={270} onClick={drill} /></div>
        <div className="flex flex-1 flex-col gap-3">
          <Num n={d.all} label="CVEs now fixable" sub={`${d.zd} zero-days (P0 → P1) · ${d.other} other`} />
          <Num n={d.endpoints} label="Endpoints carrying them" c={FA_BLUE} />
        </div>
      </div>}
    </Widget>
  );
}
