/* Compliance Dashboard — the body of #/compliance-dashboard (it was the Overview tab of the
 * old Compliance Visualization page until 23 Oct 2026).
 *
 * Built from the DASHBOARD module's own widget pieces, so it reads as one more board: the
 * widget card (`.dc-WidgetCard` — header band, title, info, body), the KPI number, the ECharts
 * `ChartTile` and the `DataTable`. The board-only furniture a WidgetCard carries (Edit, Delete
 * card, Move to group, per-widget date range) is left out — this page is fixed, not authored.
 *
 * What it answers, top to bottom (content from the ObserveOps compliance prototype):
 *   how compliant is the estate, and is it getting better?   → KPIs · trend
 *   what failed, and how bad is it?                        → pass/fail · failed by severity
 *   which policies and which endpoints are worst?           → policy scores · posture · top endpoints
 *   what changed since the last scan, and which rules break most? → two tables
 * Every number comes from vizSnapshot(), so the widgets always agree. */
import { useAppPalette, useAppTheme } from './appTheme';
import { useMemo } from 'react';
import { Info } from 'lucide-react';
import './dashboard/dashboard.css';
import './dashboard/components/WidgetCard.css';
import { ChartTile } from './dashboard/components/ChartTile';
import { DataTable } from './dashboard/components/DataTable';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';
import { osVersionOf, ruleById, SEVERITIES } from './complianceData';
import type { Severity } from './complianceData';
import { resultOf, runStatusOf, scoreOf, usePolicies } from './compliancePolicyData';
import { ruleEndpointResults, ruleScore, scoreColor, SEVERITY_COLOR, trendTo, vizSnapshot } from './complianceVizData';

const TOP_N = 10;
/* Axis dates and counts in the secondary text colour, as on the Vulnerability dashboard — the muted one blended into the card. */
const AXIS = 'var(--detail-text-secondary,#64748B)';

/** The dashboard's widget card, minus the board's authoring actions. */
function Widget({ title, info, span, height, flush, onClick, hint, children }: {
  title: string; info?: string; span: number; height?: number; flush?: boolean;
  /** Makes the whole card a click-through (the KPI cards). */
  onClick?: () => void; hint?: string; children: React.ReactNode;
}) {
  return (
    <div
      className={`dc-WidgetCard tile card ${onClick ? 'cursor-pointer transition-shadow hover:shadow-md' : ''}`}
      style={{ gridColumn: `span ${span}`, minHeight: height }}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      title={hint}
      onClick={onClick}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
    >
      <div className="thead" style={{ cursor: 'default', minHeight: 34 }}>
        <div className="left">
          <span className="title ellip">{title}</span>
          {info && (
            <Tooltip delayDuration={200}>
              <TooltipTrigger asChild>
                <span className="inline-grid cursor-help place-items-center text-[color:var(--detail-text-faint,#9CA3AF)] hover:text-[color:var(--detail-accent,#3D8BD0)]"><Info size={13} /></span>
              </TooltipTrigger>
              <TooltipContent className="max-w-[260px] text-wrap">{info}</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
      <div className="tbody" style={flush ? { padding: 0 } : undefined}>{children}</div>
    </div>
  );
}

/** The dashboard KPI tile's number, with an optional line under it. */
function Kpi({ value, unit, color, sub }: { value: React.ReactNode; unit?: string; color?: string; sub?: React.ReactNode }) {
  return (
    <div className="kpi" style={{ padding: '6px 12px 10px' }}>
      <div className="kpinum" style={{ color, fontSize: 32 }}>{value}{unit && <span className="unit">{unit}</span>}</div>
      {sub && <div className="mt-1.5 text-[12px] leading-4 text-[color:var(--detail-text-muted,#7B8FA5)]">{sub}</div>}
    </div>
  );
}

/** Where a dashboard click goes. 'policies' / 'endpoints' open those pages filtered; 'rules'
 *  opens the rule list (filtered) over the dashboard; 'rule' opens one rule's results. */
export type ComplianceDrill =
  | { to: 'policies' | 'endpoints'; rules?: { field: string; condition: string; values: string[] }[] }
  | { to: 'rules'; title: string; rules: { field: string; condition: string; values: string[] }[] }
  | { to: 'rule'; ruleId: string };

export function ComplianceVizOverview({ onOpenEndpoint, onDrill }: {
  onOpenPolicy?: (policyId: string) => void;
  onOpenEndpoint: (endpointId: string) => void;
  onDrill?: (d: ComplianceDrill) => void;
}) {
  const drill = (d: ComplianceDrill) => () => onDrill?.(d);
  const policies = usePolicies();
  const v = useMemo(() => vizSnapshot(policies), [policies]);

  /* Zeni's spec, 2 Dec 2026. An ACTIVE audit is one that is switched on and not archived. */
  const active = policies.filter((p) => p.enabled && !p.archived);
  const compliant = active.filter((p) => resultOf(p) === 'Compliant').length;
  const nonCompliant = active.filter((p) => resultOf(p) === 'Non-Compliant').length;
  /* Overall score = the average of every COMPLETED audit's compliance %. */
  const done = policies
    .filter((p) => !p.archived && runStatusOf(p) === 'Completed')
    .map((p) => scoreOf(p.lastScan))
    .filter((s): s is number => s !== null);
  const overall = done.length ? Math.round(done.reduce((a, b) => a + b, 0) / done.length) : null;
  const onFilter = { field: 'x_enabled', condition: 'is', values: ['Enabled'] };

  const trend = useMemo(() => trendTo(overall ?? 0), [overall]);
  const trendChart = {
    kind: 'line',
    labels: trend.map((t) => t.day),
    series: [{ name: 'Average compliance %', values: trend.map((t) => t.score) }],
    colors: { 'Average compliance %': 'var(--chart-blue,#3D8BD0)' },
    axisColor: AXIS,
  };

  /* A rule PASSES when it passes on every endpoint it was checked on; it FAILS when it fails on at least one. */
  const passedRules = v.rules.filter((r) => r.failing === 0).length;
  const failedRules = v.rules.filter((r) => r.failing > 0).length;
  const resultChart = {
    kind: 'donut', labels: ['Passed', 'Failed'], series: [{ name: 'Rules', values: [passedRules, failedRules] }],
    colors: { Passed: 'var(--green-50,#22C55E)', Failed: 'var(--red-60,#DC2626)' },
  };

  /* Top 10 failed rules = the lowest Rule Score (endpoints passing ÷ endpoints checked), the
     same score the Rules page shows. */
  const topRules = useMemo(() => v.rules
    .filter((r) => r.failing > 0)
    .map((r) => ({ rule: r.rule, score: ruleScore(ruleEndpointResults(r.rule.id, policies)) }))
    .filter((r) => r.score !== null)
    .sort((a, b) => (a.score! - b.score!) || a.rule.name.localeCompare(b.rule.name))
    .slice(0, TOP_N), [v, policies]);

  const topEndpoints = v.endpoints
    .filter((e) => e.score !== null)
    .sort((a, b) => b.failed - a.failed || (a.score ?? 0) - (b.score ?? 0))
    .slice(0, TOP_N);
  const topEndpointChart = {
    kind: 'bar',
    labels: topEndpoints.map((e) => e.endpoint.hostName),
    series: [{ name: 'Failed checks', values: topEndpoints.map((e) => e.failed) }],
    colors: { 'Failed checks': 'var(--orange-65,#F97316)' },
    axisColor: AXIS,
  };

  /* DataTable cells: a rule (passed as "rule:<id>" — the same CIS rule exists once per OS
     version, so the name alone is not unique) opens its details and shows its OS version;
     a severity gets its dot, a score its colour. */
  const cell = ({ value }: { value: any }) => {
    if (typeof value === 'string' && value.startsWith('rule:')) {
      const r = ruleById(value.slice(5));
      if (!r) return value;
      return (
        <button type="button" onClick={() => onDrill?.({ to: 'rule', ruleId: r.id })} title={r.name} className="flex min-w-0 max-w-full items-baseline gap-2 text-left">
          <span className="truncate text-[color:var(--detail-text,#364658)] hover:text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{r.name}</span>
          <span className="flex-shrink-0 text-[11px] text-[color:var(--detail-text-secondary,#64748B)]">{osVersionOf(r)}</span>
        </button>
      );
    }
    if (typeof value === 'string' && (SEVERITIES as string[]).includes(value)) {
      return (
        <span className="inline-flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ backgroundColor: SEVERITY_COLOR[value as Severity] }} />
          {value}
        </span>
      );
    }
    if (typeof value === 'string' && /^\d+%$/.test(value)) {
      return <span className="font-semibold tabular-nums" style={{ color: scoreColor(parseInt(value, 10)) }}>{value}</span>;
    }
    return value;
  };

  const sevTotal = Math.max(1, v.failed);
  const appPalette = useAppPalette();
  const appTheme = useAppTheme();
  const dashTheme = appPalette !== 'blue' && appTheme === 'dark' ? 'dark' : 'light';

  return (
    <div className="dash-root" data-theme={dashTheme} style={{ background: 'transparent' }}>
      <div className="grid grid-cols-12 gap-3 px-6 pb-8 pt-4">
        {/* ── KPIs ─────────────────────────────────────────────────────────── */}
        <Widget title="Overall Compliance Score" span={3} info="The average compliance % of every completed compliance audit.">
          <Kpi value={overall ?? '—'} unit={overall === null ? undefined : '%'} color={scoreColor(overall)} sub={`across ${done.length} completed audit${done.length === 1 ? '' : 's'}`} />
        </Widget>
        <Widget title="Active Audits" span={3} onClick={drill({ to: 'policies', rules: [onFilter] })} hint="Open the enabled audits" info="Compliance audits that are enabled.">
          <Kpi value={active.length} sub={`of ${policies.filter((p) => !p.archived).length} audits`} />
        </Widget>
        <Widget title="Compliant Audits" span={3} onClick={drill({ to: 'policies', rules: [onFilter, { field: 'x_cpResult', condition: 'is', values: ['Compliant'] }] })} hint="Open the compliant audits" info="Active audits whose last scan is Compliant.">
          <Kpi value={compliant} color={compliant ? 'var(--green-70,#15803D)' : undefined} sub="active audits" />
        </Widget>
        <Widget title="Non-Compliant Audits" span={3} onClick={drill({ to: 'policies', rules: [onFilter, { field: 'x_cpResult', condition: 'is', values: ['Non-Compliant'] }] })} hint="Open the non-compliant audits" info="Active audits whose last scan is Non-Compliant.">
          <Kpi value={nonCompliant} color={nonCompliant ? 'var(--red-60,#DC2626)' : undefined} sub="active audits" />
        </Widget>

        {/* ── trend + rule results ─────────────────────────────────────────── */}
        <Widget title="Compliance Trend" span={8} height={290} info="The average compliance % of the audits, day by day, for the last 30 days.">
          <ChartTile chart={trendChart} height={232} legend={false} />
        </Widget>
        <Widget title="Rule Assessment Results" span={4} height={290} info="Passed = the rule passes on every endpoint. Failed = the rule fails on at least one endpoint.">
          <ChartTile chart={resultChart} height={232} onPick={onDrill ? (l: string) => onDrill(l === 'Failed'
            ? { to: 'rules', title: 'Failed Rules', rules: [{ field: 'x_result', condition: 'is', values: ['Failing'] }] }
            : { to: 'rules', title: 'Passed Rules', rules: [{ field: 'x_result', condition: 'is', values: ['All passing'] }] }) : undefined} />
        </Widget>

        {/* ── severity + top rules ─────────────────────────────────────────── */}
        <Widget title="Failed by Severity" span={4} height={300} info="Failed checks by the severity of the rule they broke, with each one's share of all failed checks.">
          <div className="flex flex-1 flex-col gap-1 pt-1">
            {SEVERITIES.map((s) => {
              const n = v.failedBySeverity[s];
              return (
                <button
                  key={s}
                  type="button"
                  title={`Open the failed ${s} rules`}
                  onClick={drill({ to: 'rules', title: `Failed ${s} Rules`, rules: [{ field: 'x_result', condition: 'is', values: ['Failing'] }, { field: 'x_severity', condition: 'is', values: [s] }] })}
                  className="-mx-2 flex items-center gap-3 rounded px-2 py-1 text-left transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]"
                >
                  <span className="flex w-[78px] items-center gap-2 text-[12px] text-[color:var(--detail-text,#364658)]">
                    <span className="size-2 rounded-full" style={{ backgroundColor: SEVERITY_COLOR[s] }} />{s}
                  </span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)]">
                    <span className="block h-full rounded-full" style={{ width: `${(n / sevTotal) * 100}%`, backgroundColor: SEVERITY_COLOR[s] }} />
                  </span>
                  <span className="w-[44px] text-right text-[13px] font-semibold tabular-nums text-[color:var(--detail-text,#364658)]">{n.toLocaleString('en-US')}</span>
                  <span className="w-[34px] text-right text-[11px] tabular-nums text-[color:var(--detail-text-secondary,#64748B)]">{Math.round((n / sevTotal) * 100)}%</span>
                </button>
              );
            })}
          </div>
        </Widget>
        <Widget title={`Top ${TOP_N} Failed Rules`} span={8} height={300} flush info="The rules with the lowest Rule Score (endpoints passing ÷ endpoints checked). Click a rule for its details.">
          {/* first / last column at the card title's 12px inset, so the table lines up with its title */}
          <div className="min-w-0 [&_td:first-child]:!pl-3 [&_td:last-child]:!pr-3 [&_th:first-child]:!pl-3 [&_th:last-child]:!pr-3">
          <DataTable
            columns={['Rule', 'Severity', 'Rule Score']}
            rows={topRules.map((r) => [`rule:${r.rule.id}`, r.rule.severity, `${r.score}%`])}
            emptyText="No rule is failing"
            slotCell={cell}
          />
          </div>
        </Widget>

        {/* ── top endpoints ────────────────────────────────────────────────── */}
        <Widget title={`Top ${TOP_N} Endpoints Failed in Last Scan`} span={12} height={300} info="Endpoints with the most failed checks on their last scan. Click a bar to open the endpoint.">
          <ChartTile chart={topEndpointChart} height={240} legend={false} onPick={(host: string) => { const e = topEndpoints.find((x) => x.endpoint.hostName === host); if (e) onOpenEndpoint(e.endpoint.id); }} />
        </Widget>
      </div>
    </div>
  );
}
