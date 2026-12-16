/* Compliance › Endpoint page › Overview (Zeni's spec, AC4–AC11, 10 Dec 2026).
 *
 * Everything reads the endpoint's audits and their last scans, so the cards agree with the
 * Compliance tab:
 *   Compliance Audits        — audits checking it: Compliant / Non-Compliant / Not Scanned (→ Compliance tab)
 *   Rule Results             — every rule in those audits' benchmarks: Passed / Failed / Error / Manual,
 *                              + Not Scanned for audits not yet run here (shown only when > 0) — adds up
 *   Compliance Score by Audit — the endpoint's score in each audit, banded (→ Compliance tab)
 *   Failed Rules by Severity — failed of checked, per severity; Manual and Error not counted
 *   Top 10 Failing Rules     — failing in the most audits first, then higher severity; a row opens
 *                              that rule's result on this endpoint for the first audit shown.
 * Rule counts are rule × audit results: the same rule in two audits is two results. */
import { useMemo } from 'react';
import { Gauge, ListChecks, ShieldCheck } from 'lucide-react';
import { BarListKpiCard, ColumnKpiCard } from './OverviewKpiCards';
import { SeverityPill } from './ComplianceShared';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';
import { benchmarkRuleIds, ruleById, ruleNumbers, SEVERITIES } from './complianceData';
import type { Severity } from './complianceData';
import { benchmarkOf, findingResult, findingsOf } from './compliancePolicyData';
import type { CompliancePolicy, EndpointResult } from './compliancePolicyData';
import { SEVERITY_COLOR } from './complianceVizData';

const GREEN = 'var(--green-50,#22C55E)';
const RED = 'var(--red-60,#DC2626)';
const AMBER = 'var(--yellow-60,#F59E0B)';
const ORANGE = 'var(--orange-65,#F97316)';
const GREY = 'var(--pal-neutral-40,#94A3B8)';
const BLUE = 'var(--chart-blue,#3D8BD0)';

export function ComplianceEndpointOverview({ endpointId, mine, onOpenCompliance, onOpenRule }: {
  endpointId: string;
  mine: { policy: CompliancePolicy; result: EndpointResult }[];
  onOpenCompliance: () => void;
  onOpenRule: (ruleId: string, policyId: string) => void;
}) {
  const d = useMemo(() => {
    const outcome = { Compliant: 0, 'Non-Compliant': 0, 'Not Scanned': 0 };
    const results = { Passed: 0, Failed: 0, Error: 0, Manual: 0, 'Not Scanned': 0 };
    const bands = { '90–100%': 0, '70–89%': 0, 'Below 70%': 0, 'Not Scanned': 0 };
    const sev = Object.fromEntries(SEVERITIES.map((s) => [s, { failed: 0, checked: 0 }])) as Record<Severity, { failed: number; checked: number }>;
    const failing = new Map<string, string[]>();
    for (const { policy, result } of mine) {
      outcome[result.outcome] += 1;
      const s = result.score;
      bands[s === null ? 'Not Scanned' : s >= 90 ? '90–100%' : s >= 70 ? '70–89%' : 'Below 70%'] += 1;
      const b = benchmarkOf(policy.benchmarkId);
      const mineF = findingsOf(policy).filter((f) => f.endpointId === endpointId);
      if (!mineF.length) { results['Not Scanned'] += b ? benchmarkRuleIds(b).length : 0; continue; }
      for (const f of mineF) {
        const k = findingResult(f);
        results[k] += 1;
        if (k !== 'Passed' && k !== 'Failed') continue;
        const r = ruleById(f.ruleId);
        if (!r) continue;
        sev[r.severity].checked += 1;
        if (k === 'Failed') {
          sev[r.severity].failed += 1;
          failing.set(f.ruleId, [...(failing.get(f.ruleId) ?? []), policy.id]);
        }
      }
    }
    const top = [...failing.entries()]
      .map(([ruleId, audits]) => ({ rule: ruleById(ruleId)!, audits }))
      .sort((a, b) => b.audits.length - a.audits.length
        || SEVERITIES.indexOf(a.rule.severity) - SEVERITIES.indexOf(b.rule.severity)
        || a.rule.name.localeCompare(b.rule.name))
      .slice(0, 10);
    return { outcome, results, bands, sev, top };
  }, [mine, endpointId]);

  const total = Object.values(d.results).reduce((a, b) => a + b, 0);
  const policyOf = (id: string) => mine.find((m) => m.policy.id === id)?.policy;
  const numberOf = (ruleId: string, policyId: string) => {
    const b = benchmarkOf(policyOf(policyId)?.benchmarkId ?? '');
    return b ? ruleNumbers(b).get(ruleId) : undefined;
  };
  const card = 'rounded-lg border border-[color:var(--widget-border-color,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] p-4';
  const th = 'px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[color:var(--detail-text,#364658)]';

  if (!mine.length) return <p className="py-16 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No audit checks this endpoint yet.</p>;

  return (
    <div className="space-y-4 px-6 py-4">
      <div className="grid grid-cols-3 gap-4">
        <BarListKpiCard
          label="Audits By Compliance Result" icon={ShieldCheck} color={BLUE} total={mine.length} totalLabel="audits"
          onClick={onOpenCompliance}
          segments={[
            { label: 'Compliant', value: d.outcome.Compliant, color: GREEN },
            { label: 'Non-Compliant', value: d.outcome['Non-Compliant'], color: RED },
            { label: 'Not Assessed', value: d.outcome['Not Scanned'], color: GREY },
          ]}
        />
        <ColumnKpiCard
          label="Rule Results" icon={ListChecks} color={BLUE} total={total} totalLabel="rules"
          segments={[
            { label: 'Passed', value: d.results.Passed, color: GREEN },
            { label: 'Failed', value: d.results.Failed, color: RED },
            { label: 'Error', value: d.results.Error, color: ORANGE },
            { label: 'Manual', value: d.results.Manual, color: GREY },
            ...(d.results['Not Scanned'] ? [{ label: 'Not Assessed', value: d.results['Not Scanned'], color: 'var(--pal-neutral-30,#CBD5E1)' }] : []),
          ]}
        />
        <BarListKpiCard
          label="Compliance Score by Audit" icon={Gauge} color={BLUE} total={mine.length} totalLabel="audits"
          onClick={onOpenCompliance}
          segments={[
            { label: '90–100%', value: d.bands['90–100%'], color: GREEN },
            { label: '70–89%', value: d.bands['70–89%'], color: AMBER },
            { label: 'Below 70%', value: d.bands['Below 70%'], color: RED },
            { label: 'Not Assessed', value: d.bands['Not Scanned'], color: GREY },
          ]}
        />
      </div>

      <div className={card}>
        <div className="text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">Failed Rules by Severity</div>
        <div className="mt-3 grid grid-cols-5 gap-3">
          {SEVERITIES.map((s) => {
            const v = d.sev[s];
            return (
              <div key={s} className="rounded-lg bg-[color:var(--detail-surface,#F8FAFC)] px-3 py-2.5">
                <div className="flex items-center gap-1.5 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">
                  <span className="size-2 rounded-full" style={{ backgroundColor: SEVERITY_COLOR[s] }} />{s}
                </div>
                <div className="mt-1 flex items-baseline gap-1 tabular-nums">
                  <span className="text-[20px] font-semibold" style={{ color: v.failed ? SEVERITY_COLOR[s] : 'var(--detail-text-faint,#94A3B8)' }}>{v.failed}</span>
                  <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">/ {v.checked} checked</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={`${card} !px-0 !pb-1`}>
        <div className="px-4 text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">
          Top 10 Failing Rules <span className="font-normal text-[color:var(--detail-text-muted,#7B8FA5)]">(from the last scan)</span>
        </div>
        {d.top.length ? (
          <table className="mt-2 w-full table-fixed">
            <colgroup><col /><col className="w-[110px]" /><col className="w-[320px]" /></colgroup>
            <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['Rule', 'Severity', 'Audit'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
              {d.top.map(({ rule, audits }) => {
                const first = policyOf(audits[0]);
                const rest = audits.slice(1).map(policyOf).filter(Boolean);
                const no = numberOf(rule.id, audits[0]);
                return (
                  <tr key={rule.id} onClick={() => onOpenRule(rule.id, audits[0])} className="group/row cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
                    <td className="px-4 py-2.5">
                      <span className="flex min-w-0 items-center gap-2 text-[13px] text-[color:var(--detail-text,#364658)]">
                        {no && <span className="flex-shrink-0 tabular-nums text-[color:var(--detail-text-secondary,#64748B)]">{no}</span>}
                        <span className="truncate group-hover/row:text-[color:var(--page-link-color,#3D8BD0)]" title={rule.name}>{rule.name}</span>
                      </span>
                    </td>
                    <td className="px-4 py-2.5"><SeverityPill severity={rule.severity} /></td>
                    <td className="px-4 py-2.5">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="flex-shrink-0 rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-1.5 py-0.5 text-[11px] font-medium text-[color:var(--detail-accent,#3D8BD0)]">{first?.id}</span>
                        <span className="truncate text-[13px] text-[color:var(--detail-text,#364658)]" title={first?.name}>{first?.name}</span>
                        {rest.length > 0 && (
                          <Tooltip delayDuration={0}>
                            <TooltipTrigger asChild>
                              <span onClick={(e) => e.stopPropagation()} className="flex-shrink-0 cursor-default rounded bg-[color:var(--detail-segment-active-bg,#F1F5F9)] px-1.5 py-0.5 text-[11px] font-medium text-[color:var(--detail-text-secondary,#64748B)]">+{rest.length}</span>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-[280px] text-wrap">
                              {rest.map((p) => <div key={p!.id}>{p!.id} · {p!.name}</div>)}
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="py-8 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No rule failed on this endpoint in the last scan.</p>
        )}
      </div>
    </div>
  );
}
