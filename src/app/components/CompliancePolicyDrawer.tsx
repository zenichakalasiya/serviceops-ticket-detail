import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Archive, ArchiveRestore, CalendarClock, CircleStop, Copy, ListChecks, Loader2, MoreVertical, Pencil, Play, Plus, Power, Trash2, X } from 'lucide-react';
import { DrawerTabStrip } from './DrawerTabStrip';
import { MinimizedDrawerRail } from './MinimizedDrawerRail';
import { HeaderIdPill } from './HeaderIdPill';
import { HeaderKpiRow } from './HeaderKpiRow';
import type { HeaderKpiItem } from './HeaderKpiRow';
import { HeaderCopyButton } from './HeaderCopyButton';
import { ckpi, RuleDetailPanel } from './ComplianceShared';
import { StatsCardsRow } from './AssetStatsRow';
import { scoreColor } from './complianceVizData';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';
import { benchmarkRuleIds, benchmarksUsingRule, BENCHMARKS_SEED, platformOf, ruleById, ruleNumbers } from './complianceData';
import { useDrawerStack } from './DrawerStack';
import {
  benchmarkOf, endpointResults, fmtStamp, nextRun, openPolicyEditor, policyStore, POLICY_STATUS_OPTIONS, ruleResults,
  runHistory, scheduleLabel, scoreOf, statusOf, useExceptions, usePolicies,
} from './compliancePolicyData';
import type { CompliancePolicy, EndpointOutcome } from './compliancePolicyData';
import { PolicyScheduleDrawer } from './CompliancePolicyEditor';
import { ComplianceEndpointPanel, RuleGroupTree, ruleTreeCount } from './ComplianceEndpointPanel';
import { AuditTrailsTabContent } from './AuditTrailsTabContent';
import type { AuditEntry } from './AuditTrailsTabContent';
import { useOpenComplianceEndpoint } from './ComplianceEndpointDrawer';
import { DateRangeFilter } from './AuditTrailsTabContent';
import { anyFilter, cardActive, cardToggle, matchesFilter, matchesSearch, NoMatch, optionsFrom, TabListToolbar } from './ComplianceTabFilter';
import type { FilterValue } from './ComplianceTabFilter';
import { findingsOf } from './compliancePolicyData';
import { SEVERITIES } from './complianceData';
import { SEVERITY_COLOR } from './complianceVizData';

/* Compliance Policy — the detail page. Opened from the listing through the shared DrawerStack,
 * so it is a tab in the same drawer every other module's record opens in (tab strip, minimise to
 * the rail, full / small view, close). Read only; Edit opens the full-screen form.
 *
 * It reads the policy LIVE from the store by id — Run Now, a schedule change or an edit made
 * elsewhere shows here at once. Tabs: Endpoints (the one place compliance % is shown; count
 * cards filter the list) · Rules (the benchmark's rules, 1 · 1.1 · 1.3.1, names only) · Run
 * History · Audit Trail. An endpoint row (or its View rule results action) opens the side panel
 * of that device's rule results — a rule there opens its metadata in place, with a back arrow;
 * the EP ID opens the endpoint's own page. A rule in the Rules tab opens the rule side panel. */

type Tab = 'endpoints' | 'rules' | 'runs' | 'audit';
const TABS: [Tab, string][] = [['endpoints', 'Endpoints'], ['rules', 'Rules'], ['runs', 'Run History'], ['audit', 'Audit Trail']];
const fmtDuration = (s: number | null) => (s === null ? '—' : s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`);
const OUTCOME_TONE: Record<EndpointOutcome, { bg: string; text: string }> = {
  Compliant: { bg: 'var(--detail-tag-success-bg,#ECFDF3)', text: 'var(--detail-tag-success-text,#15803D)' },
  'Non-Compliant': { bg: 'var(--detail-tag-danger-bg,#FEF3F2)', text: 'var(--detail-tag-danger-text,#B42318)' },
  'Not Scanned': { bg: 'var(--detail-segment-active-bg,#F1F5F9)', text: 'var(--detail-text-secondary,#64748B)' },
};
const statusColor = (s: string) => POLICY_STATUS_OPTIONS.find((o) => o.label === s)?.color ?? '#94A3B8';
const boxedBtn = 'inline-flex h-8 w-8 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-secondary,#6b7280)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] disabled:cursor-not-allowed disabled:opacity-50';
const AXIS_LABEL = { endpoint: 'Endpoint', office: 'Remote Office', tag: 'Tag' } as const;

function kpi(key: string, label: string, value: React.ReactNode, tip: string, dot?: string): HeaderKpiItem {
  return {
    key, tip, node: (
      <span className="inline-flex items-center gap-1.5">
        {dot && <span className="size-2 rounded-full" style={{ backgroundColor: dot }} />}
        <span className="text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{label}</span>
        <span className="text-[12px] font-medium text-[color:var(--detail-text,#364658)]">{value}</span>
      </span>
    ),
  };
}

const initials = (n: string) => n.split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase();

/** Where the scan RUN stands on one endpoint (Zeni, 12 Nov 2026) — separate from whether it passed.
 *  Derived: a running policy queues endpoints and works through them; a cancelled run cancels what was
 *  left; an offline agent fails; a deterministic few finish only part of their checks. */
type ExecStatus = 'Queued' | 'In Progress' | 'Completed' | 'Partially Completed' | 'Failed' | 'Cancelled';
const EXEC_TONE: Record<ExecStatus, string> = {
  Queued: '#94A3B8', 'In Progress': 'var(--blue-40,#3D8BD0)', Completed: 'var(--green-50,#22C55E)', 'Partially Completed': 'var(--yellow-60,#F59E0B)', Failed: 'var(--red-60,#DC2626)', Cancelled: 'var(--neutral-60,#7B8FA5)',
};
const hashOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
function execStatusOf(p: CompliancePolicy, epId: string, agentOnline: boolean, i: number): ExecStatus | null {
  if (p.scanning) return i % 3 === 0 ? 'In Progress' : 'Queued';
  if (p.cancelled) return 'Cancelled';
  if (!p.lastScan) return null;
  if (!agentOnline) return 'Failed';
  return hashOf(epId + p.id) % 9 === 0 ? 'Partially Completed' : 'Completed';
}
function ExecPill({ status }: { status: ExecStatus | null }) {
  if (!status) return <span className="text-[13px] text-[color:var(--input-placeholder-color,#B6C0CC)]">—</span>;
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] text-[color:var(--detail-text-secondary,#4A5568)]">
      <span className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: EXEC_TONE[status] }} />{status}
    </span>
  );
}

/** The Endpoints tab says Compliant / Non-Compliant / Not Assessed (Zeni, 12 Nov 2026). */
const outcomeLabel = (o: EndpointOutcome) => (o === 'Not Scanned' ? 'Not Assessed' : o);
function OutcomePill({ outcome }: { outcome: EndpointOutcome }) {
  const t = OUTCOME_TONE[outcome];
  return <span className="inline-block whitespace-nowrap rounded-sm px-2 py-0.5 text-[12px] font-medium" style={{ backgroundColor: t.bg, color: t.text }}>{outcomeLabel(outcome)}</span>;
}

export function CompliancePolicyDrawer({
  activeAssetId, stackTabs, onCloseTab, onTabChange, onClose, stackWidth, onStackWidthChange, stackMinimized, onStackMinimizedChange,
  stackActiveTab, onStackActiveTabChange,
}: {
  activeAssetId: string;
  stackTabs?: { id: string; subject?: string }[];
  onCloseTab?: (id: string) => void;
  onTabChange?: (id: string) => void;
  onClose: () => void;
  stackWidth?: number;
  onStackWidthChange?: (w: number) => void;
  stackMinimized?: boolean;
  onStackMinimizedChange?: (m: boolean) => void;
  stackActiveTab?: string;
  onStackActiveTabChange?: (t: string) => void;
}) {
  const policies = usePolicies();
  const p = policies.find((x) => x.id === activeAssetId);
  const [tabLocal, setTabLocal] = useState<Tab>('endpoints');
  const remembered = stackActiveTab ?? tabLocal;
  const tab: Tab = TABS.some(([t]) => t === remembered) ? (remembered as Tab) : 'endpoints';
  const setTab = (t: Tab) => { setTabLocal(t); onStackActiveTabChange?.(t); };
  const [widthLocal, setWidthLocal] = useState(stackWidth ?? 99999);
  const full = (stackWidth ?? widthLocal) > 1080;
  const toggleFull = () => { const w = full ? 1080 : 99999; setWidthLocal(w); onStackWidthChange?.(w); };
  const [menu, setMenu] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [ruleId, setRuleId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  /** Search + Filter per tab (ComplianceTabFilter). The Endpoints count cards set epF.result. */
  const [epQ, setEpQ] = useState('');
  const [epF, setEpF] = useState<FilterValue>({});
  const [ruleQ, setRuleQ] = useState('');
  const [ruleF, setRuleF] = useState<FilterValue>({});
  const [runQ, setRunQ] = useState('');
  const [runF, setRunF] = useState<FilterValue>({});
  /* Run History is filtered by a date range — the Audit Trail's own control. */
  const [runFrom, setRunFrom] = useState('');
  const [runTo, setRunTo] = useState('');
  useEffect(() => { setEpQ(''); setEpF({}); setRuleQ(''); setRuleF({}); setRunQ(''); setRunF({}); }, [activeAssetId]);
  /** The endpoint whose rule results are open in the side panel. */
  const [resultsFor, setResultsFor] = useState<string | null>(null);
  const { open: openInStack } = useDrawerStack();
  const exceptions = useExceptions();
  const openComplianceEndpoint = useOpenComplianceEndpoint();

  // A policy deleted elsewhere takes its tab with it.
  useEffect(() => { if (!p) onCloseTab?.(activeAssetId); }, [p, activeAssetId, onCloseTab]);

  const tabs = stackTabs ?? (p ? [{ id: p.id, subject: p.name }] : []);
  if (!p) return null;
  if (stackMinimized) {
    return <MinimizedDrawerRail items={tabs} activeId={p.id} onSelect={(id) => { onTabChange?.(id); onStackMinimizedChange?.(false); }} onRestore={() => onStackMinimizedChange?.(false)} />;
  }

  const benchmark = benchmarkOf(p.benchmarkId);
  const status = statusOf(p);
  const score = scoreOf(p.lastScan);
  const next = p.enabled ? nextRun(p.schedule) : null;
  const results = endpointResults(p);
  const run = () => policyStore.run(p.id, (done) => toast.success(`“${done.name}” scanned — ${scoreOf(done.lastScan) ?? 0}% compliant`));

  /* Sub-title row (Zeni, 3 Nov 2026): status badge · score · platform · created on · created by. */
  const platform = benchmark ? platformOf(benchmark.osVersion).platform : '—';
  const kpis = [
    ckpi('status', 'Status', p.archived ? 'Archived' : status, { chip: p.archived ? 'neutral' : status === 'Compliant' ? 'green' : status === 'Non-Compliant' ? 'red' : status === 'Scanning' ? 'blue' : 'neutral', tip: p.archived ? 'Archived — it does not run' : `Status: ${status}` }),
    ckpi('score', 'Compliance Score', score === null ? '—' : `${score}%`, { color: score === null ? '#94A3B8' : scoreColor(score), tip: 'Checks passed of checks run, on the last scan' }),
    ckpi('platform', 'OS Platform', platform, { tip: benchmark?.osVersion ?? '' }),
    ckpi('created', 'Created Date', fmtStamp(p.createdAt)),
    ckpi('createdBy', 'Created By', p.createdBy),
  ];

  /* Policy properties (Zeni, 3 Nov 2026) — Tags follow, as their own editable row. */
  const fields: [string, React.ReactNode][] = [
    ['Benchmark', benchmark?.name ?? '—'],
    ['OS Platform', platform],
    ['Notify To', p.notify.length ? p.notify.join(', ') : '—'],
    ['Created By', p.createdBy],
    ['Created Date', fmtStamp(p.createdAt)],
    ['Updated By', p.updatedBy ?? p.createdBy],
    ['Updated Date', fmtStamp(p.updatedAt)],
  ];
  /* The two scan fields sit in their own container ABOVE the properties (Zeni, 17 Nov 2026). */
  const scanFields: [string, React.ReactNode][] = [
    ['Last Scan', fmtStamp(p.lastScan?.at)],
    ['Next Scan', p.archived ? 'Archived — does not run' : !p.enabled ? 'Disabled — does not run on schedule'
      : next ? <>{fmtStamp(next)}<span className="block text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{scheduleLabel(p.schedule)}</span></> : 'Not scheduled'],
  ];

  /* An EP ID opens the endpoint's own detail page. */
  const openEndpoint = (id: string) => openComplianceEndpoint(id);
  /* ── Endpoints tab ── */
  const epGroups = [
    { key: 'office', label: 'Office', options: optionsFrom(results.map((r) => r.endpoint.office)) },
    { key: 'agent', label: 'Agent', options: [{ value: 'Online', dot: 'var(--green-50,#22C55E)' }, { value: 'Offline', dot: 'var(--yellow-60,#F59E0B)' }] },
    { key: 'exec', label: 'Execution Status', options: (Object.keys(EXEC_TONE) as ExecStatus[]).map((v) => ({ value: v, dot: EXEC_TONE[v] })) },
  ];
  const execOf = new Map(results.map((r, i) => [r.endpoint.id, execStatusOf(p, r.endpoint.id, r.endpoint.agentOnline, i)]));
  const shownResults = results.filter((r) =>
    matchesSearch(epQ, [r.endpoint.id, r.endpoint.hostName, r.endpoint.ip]) &&
    matchesFilter(epF, (k) => (k === 'result' ? outcomeLabel(r.outcome) : k === 'office' ? r.endpoint.office : k === 'agent' ? (r.endpoint.agentOnline ? 'Online' : 'Offline') : k === 'exec' ? (execOf.get(r.endpoint.id) ?? '') : r.endpoint.osName)));
  /* ── Rules tab: a rule FAILS here when any endpoint failed it on the last scan ── */
  const findings = findingsOf(p);
  const ruleNums = benchmark ? ruleNumbers(benchmark) : new Map<string, string>();
  const ruleResult = (id: string) => {
    const fs = findings.filter((f) => f.ruleId === id);
    return !fs.length ? 'Not Checked' : fs.some((f) => !f.passed) ? 'Fail' : 'Pass';
  };
  const ruleShow = anyFilter('', ruleF) ? (id: string) => {
    const r = ruleById(id);
    return !!r &&
      matchesFilter(ruleF, (k) => (k === 'result' ? ruleResult(id) : k === 'severity' ? r.severity : r.assessment));
  } : undefined;
  const ruleHits = anyFilter(ruleQ, ruleF) && benchmark ? ruleTreeCount(benchmark, ruleShow, ruleQ) : -1;
  const allRuns = runHistory(p);
  const runs = allRuns.filter((r) => matchesSearch(runQ, [r.id, fmtStamp(r.at)]) && matchesFilter(runF, (k) => (k === 'trigger' ? r.trigger : r.status))
    && (!runFrom || r.at.slice(0, 10) >= runFrom) && (!runTo || r.at.slice(0, 10) <= runTo));
  const audit: AuditEntry[] = [
    ...exceptions.filter((x) => x.policyId === p.id).map((x, i) => ({
      id: `x${i}`, timestamp: x.requestedAt.replace('T', ' ') + ':00', user: 'You', userInitials: 'YO', userColor: 'var(--detail-accent,#3D8BD0)',
      action: 'Exception Requested', details: `${x.endpointId} · ${ruleById(x.ruleId)?.name ?? x.ruleId} — ${x.reason}, expires ${x.expiresOn}`, changes: [],
    })),
    ...(p.lastScan ? [{
      id: 'scan', timestamp: p.lastScan.at.replace('T', ' ') + ':00', user: 'System', userInitials: 'SY', userColor: 'var(--pal-neutral-80,#64748B)',
      action: 'Scan Completed', details: `${results.length} endpoints assessed — ${score ?? 0}% compliant`,
      changes: [{ field: 'Compliance', oldValue: '—', newValue: `${score ?? 0}%` }],
    }] : []),
    ...(p.updatedAt !== p.createdAt ? [{
      id: 'upd', timestamp: p.updatedAt.replace('T', ' ') + ':00', user: p.createdBy, userInitials: initials(p.createdBy), userColor: 'var(--yellow-60,#F59E0B)',
      action: 'Audit Updated', details: `Schedule: ${scheduleLabel(p.schedule)}`, changes: [],
    }] : []),
    {
      id: 'new', timestamp: p.createdAt.replace('T', ' ') + ':00', user: p.createdBy, userInitials: initials(p.createdBy), userColor: 'var(--purple-60,#8B5CF6)',
      action: 'Audit Created', details: `Benchmark ${benchmark?.name ?? '—'} · ${results.length} endpoints`, changes: [],
    },
  ].sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  return (
    <>
      <div className={`fixed right-0 top-0 z-50 flex h-screen flex-col bg-[color:var(--page-background-color,#fff)] shadow-2xl ${full ? '' : 'border-l border-[color:var(--detail-border,#e5e7eb)]'}`} style={{ width: full ? '100vw' : 1080 }} data-drawer>
        <div className="flex items-center border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--detail-surface,#f9fafb)]">
          <DrawerTabStrip items={tabs} activeId={p.id} onSelect={(id) => onTabChange?.(id)} onClose={(id) => onCloseTab?.(id)} />
          <button onClick={() => onStackMinimizedChange?.(true)} className="border-l border-[color:var(--default-button-border,#e5e7eb)] p-2 hover:bg-[color:var(--neutral-lighter,#e5e7eb)]" title="Minimize">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14" stroke="var(--detail-text,#364658)" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
          <button onClick={toggleFull} className="p-2 hover:bg-[color:var(--neutral-lighter,#e5e7eb)]" title={full ? 'Switch to small view' : 'Switch to full view'}>
            {full ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="4" y="8" width="12" height="12" rx="1.5" stroke="var(--detail-text,#364658)" strokeWidth="2" /><path d="M8 8V6.5A1.5 1.5 0 0 1 9.5 5H18A1.5 1.5 0 0 1 19.5 6.5V15A1.5 1.5 0 0 1 18 16.5H16" stroke="var(--detail-text,#364658)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="5" y="5" width="14" height="14" rx="1.5" stroke="var(--detail-text,#364658)" strokeWidth="2" /></svg>
            )}
          </button>
          <button onClick={onClose} className="p-2 hover:bg-[color:var(--neutral-lighter,#e5e7eb)]" title="Close"><X size={18} className="text-[color:var(--detail-text,#364658)]" /></button>
        </div>

        {/* Header — ID pill + name, the KPI strip, actions right. */}
        <div className="flex flex-shrink-0 items-start justify-between border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] px-6 py-4">
          <div className="min-w-0 flex-1">
            <h1 className="flex min-w-0 items-center gap-2 text-[18px] font-semibold text-[color:var(--detail-text,#364658)]">
              <HeaderIdPill id={p.id} />
              <span className="truncate">{p.name}</span>
            </h1>
            <HeaderKpiRow items={kpis} gap="mt-[3px]" />
          </div>
          <div className="-my-[2.5px] flex flex-shrink-0 items-center gap-2">
            <HeaderCopyButton linkIcon variant="link" value={`/compliance-policies?open=${p.id}`} label="Copy Audit URL" />
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" onClick={() => openPolicyEditor({ mode: 'edit', id: p.id })} aria-label="Edit audit" className={boxedBtn}><Pencil size={16} /></button>
              </TooltipTrigger>
              <TooltipContent>Edit</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex">
                  <button
                    type="button"
                    disabled={!!p.scanning || !p.enabled || !!p.archived}
                    onClick={run}
                    className="inline-flex h-8 items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] hover:[--on-fill:var(--primary-button-text,#fff)] disabled:cursor-not-allowed disabled:opacity-60"
                  >{p.scanning ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}{p.scanning ? 'Scanning…' : 'Scan Now'}</button>
                </span>
              </TooltipTrigger>
              {(p.archived || !p.enabled) && <TooltipContent>{p.archived ? 'Unarchive the audit to scan it' : 'Enable the audit to scan it'}</TooltipContent>}
            </Tooltip>
            <div className="relative">
              <button type="button" onClick={() => setMenu((v) => !v)} aria-label="More actions" className={boxedBtn}><MoreVertical size={16} /></button>
              {menu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenu(false)} />
                  <div className="absolute right-0 top-full z-50 mt-1 w-[210px] rounded-lg border border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-lg">
                    {/* Zeni, 3 Nov 2026: Enable / Disable · Clone · Cancel scan (while one runs) · Archive.
                        No Schedule (it is set in Edit) and no Delete — Archive replaces it. */}
                    {([
                      ...(p.archived ? [] : [[p.enabled ? 'Disable' : 'Enable', <Power size={15} />, () => { policyStore.toggle(p.id); toast.success(`“${p.name}” ${p.enabled ? 'disabled' : 'enabled'}`); }]]),
                      ['Clone', <Copy size={15} />, () => openPolicyEditor({ mode: 'clone', id: p.id })],
                      ...(p.scanning ? [['Cancel scan', <CircleStop size={15} />, () => { policyStore.cancel(p.id); toast.success(`Scan of “${p.name}” cancelled`); }]] : []),
                    ] as [string, React.ReactNode, () => void][]).map(([label, icon, fn]) => (
                      <button key={label} type="button" onClick={() => { setMenu(false); fn(); }} className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">
                        <span className="text-[color:var(--detail-text-muted,#7B8FA5)]">{icon}</span>{label}
                      </button>
                    ))}
                    <div className="my-1 border-t border-[color:var(--detail-border-soft,#F1F5F9)]" />
                    {p.archived
                      ? <button type="button" onClick={() => { setMenu(false); policyStore.archive(p.id, false); toast.success(`“${p.name}” unarchived`); }} className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]"><span className="text-[color:var(--detail-text-muted,#7B8FA5)]"><ArchiveRestore size={15} /></span>Unarchive</button>
                      : <button type="button" onClick={() => { setMenu(false); setConfirmDelete(true); }} className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]"><span className="text-[color:var(--detail-text-muted,#7B8FA5)]"><Archive size={15} /></span>Archive</button>}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex min-h-0 flex-1">
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex flex-shrink-0 gap-2.5 border-b border-[color:var(--detail-border,#e5e7eb)] px-6">
              {TABS.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`-mb-px whitespace-nowrap border-b-2 px-2 py-3 text-[14px] font-medium transition-colors ${tab === id ? 'border-[color:var(--tab-active-color,#3D8BD0)] text-[color:var(--tab-active-color,#3D8BD0)]' : 'border-transparent text-[color:var(--tab-inactive-color,#6b7280)] hover:border-[color:var(--default-button-border,#CBD5E1)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]'}`}
                >
                  {label}
                  {id === 'endpoints' && <span className="ml-1.5 rounded-full bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 text-[11px] font-semibold text-[color:var(--detail-accent,#3D8BD0)]">{results.length}</span>}
                  {id === 'rules' && benchmark && <span className="ml-1.5 rounded-full bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 text-[11px] font-semibold text-[color:var(--detail-accent,#3D8BD0)]">{benchmarkRuleIds(benchmark).length}</span>}
                  {id === 'runs' && <span className="ml-1.5 rounded-full bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 text-[11px] font-semibold text-[color:var(--detail-accent,#3D8BD0)]">{allRuns.length}</span>}
                </button>
              ))}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {/* ── Endpoints: slim filter cards, then the list ── */}
              {tab === 'endpoints' && (
                <div className="pb-6 pt-4">
                  <StatsCardsRow
                    rules={[]}
                    onApplyFilter={() => {}}
                    activeLabel={cardActive(epF, 'result')}
                    onCardClick={(c) => setEpF(cardToggle(epF, 'result', c.label))}
                    cards={[
                      {
                        label: 'Compliance Score', value: score === null ? '—' : `${score}%`,
                        sub: p.lastScan ? `${p.lastScan.passed} of ${p.lastScan.passed + p.lastScan.failed} checks pass` : 'not scanned yet',
                        valueColor: score === null ? '#94A3B8' : scoreColor(score), static: true,
                      },
                      ...(['Compliant', 'Non-Compliant', 'Not Scanned'] as EndpointOutcome[]).map((o) => {
                        const n = results.filter((r) => r.outcome === o).length;
                        return { label: outcomeLabel(o), value: n, sub: `endpoint${n === 1 ? '' : 's'}`, valueColor: n ? OUTCOME_TONE[o].text : 'var(--detail-text-faint,#94A3B8)', hint: `Show only ${outcomeLabel(o)} endpoints` };
                      }),
                    ]}
                  />
                  <div className="px-6">
                    <TabListToolbar search={epQ} onSearch={setEpQ} groups={epGroups} value={epF} onChange={setEpF} />
                    <div className="overflow-x-auto"><table className="w-full min-w-[1160px] table-fixed">
                      <colgroup><col className="w-[210px]" /><col className="w-[120px]" /><col /><col className="w-[140px]" /><col className="w-[170px]" /><col className="w-[140px]" /><col className="w-[169px]" /></colgroup>
                      <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['Endpoint', 'IP Address', 'Remote Office', 'Result', 'Execution Status', 'Compliance Score', 'Actions'].map((h) => <th key={h} className="px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[color:var(--detail-text,#364658)]">{h}</th>)}</tr></thead>
                      <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                        {shownResults.map((r) => (
                          <tr key={r.endpoint.id} onClick={() => setResultsFor(r.endpoint.id)} className="group/row cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
                            <td className="px-4 py-3">
                              <span className="flex min-w-0 items-center gap-2">
                                <span className={`size-2 flex-shrink-0 rounded-full ${r.endpoint.agentOnline ? 'bg-[color:var(--green-50,#22C55E)]' : 'bg-[color:var(--yellow-60-fill,#F59E0B)]'}`} title={r.endpoint.agentOnline ? 'Agent online' : 'Agent offline'} />
                                {/* The EP ID opens the endpoint's own detail page; the rest of the row opens its rule results. */}
                                <button type="button" onClick={(e) => { e.stopPropagation(); openEndpoint(r.endpoint.id); }} title="Open endpoint details" className="flex-shrink-0 rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-1.5 py-0.5 text-[11px] font-medium text-[color:var(--id-pill-text,var(--page-link-color,#3D8BD0))] hover:underline tf-idpill">{r.endpoint.id}</button>
                                <span className="truncate text-[13px] text-[color:var(--detail-text,#364658)]" title={r.endpoint.osName}>{r.endpoint.hostName}</span>
                              </span>
                            </td>
                            <td className="px-4 py-3 text-[13px] tabular-nums text-[color:var(--detail-text-secondary,#64748B)]">{r.endpoint.ip}</td>
                            <td className="px-4 py-3"><span className="block truncate text-[13px] text-[color:var(--detail-text-secondary,#64748B)]">{r.endpoint.office}</span></td>
                            <td className="px-4 py-3"><OutcomePill outcome={r.outcome} /></td>
                            <td className="px-4 py-3"><ExecPill status={execOf.get(r.endpoint.id) ?? null} /></td>
                            <td className="px-4 py-3 text-[13px] font-medium tabular-nums" style={{ color: r.score === null ? 'var(--detail-text-faint,#94A3B8)' : scoreColor(r.score) }}>{r.score === null ? '—' : `${r.score}%`}</td>
                            <td className="px-4 py-2">
                              <button type="button" onClick={(e) => { e.stopPropagation(); setResultsFor(r.endpoint.id); }} className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-2.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)] hover:text-[color:var(--detail-accent,#3D8BD0)]"><ListChecks size={14} /> View rule results</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table></div>
                    {shownResults.length === 0 && results.length > 0 && <NoMatch what="endpoints" onClear={() => { setEpQ(''); setEpF({}); }} />}
                  </div>
                </div>
              )}

              {/* ── Rules: the benchmark's rules, numbered, nothing else ── */}
              {tab === 'rules' && (
                <div className="px-6 py-4">
                  <TabListToolbar search={ruleQ} onSearch={setRuleQ} groups={[]} value={ruleF} onChange={setRuleF} />
                  {benchmark && ruleHits !== 0 && <RuleGroupTree benchmark={benchmark} title={benchmark.name} onRule={setRuleId} plain show={ruleShow} query={ruleQ} />}
                  {ruleHits === 0 && <NoMatch what="rules" onClear={() => { setRuleQ(''); setRuleF({}); }} />}
                </div>
              )}

              {/* ── Run History: every scan run, newest first ── */}
              {tab === 'runs' && (
                <div className="pb-6 pt-4">
                  <div className="px-6">
                    {allRuns.length > 0 && (
                      <div className="mb-3 flex items-center gap-2">
                        <TabListToolbar className="flex-1" search={runQ} onSearch={setRunQ} groups={[]} value={runF} onChange={setRunF} />
                        <DateRangeFilter from={runFrom} to={runTo} onChange={(a, b) => { setRunFrom(a); setRunTo(b); }} />
                      </div>
                    )}
                    {allRuns.length > 0 && runs.length === 0 ? (
                      <NoMatch what="runs" onClear={() => { setRunQ(''); setRunF({}); setRunFrom(''); setRunTo(''); }} />
                    ) : runs.length === 0 ? (
                      <p className="py-10 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">This audit has not run yet. Press Run Now, or wait for its schedule.</p>
                    ) : (
                      <div className="overflow-x-auto"><table className="w-full min-w-[1060px] table-fixed">
                        <colgroup><col className="w-[130px]" /><col className="w-[190px]" /><col /><col className="w-[110px]" /><col className="w-[130px]" /><col className="w-[130px]" /><col className="w-[130px]" /></colgroup>
                        <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['Run ID', 'Scan Date', 'Triggered By', 'Duration', 'Endpoints', 'Compliance', 'Status'].map((h) => <th key={h} className="px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[color:var(--detail-text,#364658)]">{h}</th>)}</tr></thead>
                        <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                          {runs.map((r) => (
                            <tr key={r.id} className="transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
                              <td className="px-4 py-3"><span className="rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-1.5 py-0.5 text-[11px] font-medium text-[color:var(--detail-accent,#3D8BD0)]">{r.id}</span></td>
                              <td className="whitespace-nowrap px-4 py-3 text-[13px] text-[color:var(--detail-text,#364658)]">{fmtStamp(r.at)}</td>
                              <td className="px-4 py-3 text-[13px] text-[color:var(--detail-text-secondary,#64748B)]">{r.trigger}</td>
                              <td className="px-4 py-3 text-[13px] tabular-nums text-[color:var(--detail-text-secondary,#64748B)]">{fmtDuration(r.duration)}</td>
                              <td className="whitespace-nowrap px-4 py-3 text-[13px] tabular-nums text-[color:var(--detail-text,#364658)]" title={r.notScanned ? `${r.notScanned} not scanned — agent offline on this run` : undefined}>{r.notScanned > 0 ? <span className="text-[color:var(--detail-tag-warning-text,#B45309)]">{r.endpoints - r.notScanned} of {r.endpoints}</span> : r.endpoints}</td>
                              <td className="px-4 py-3 text-[13px] font-medium tabular-nums" style={{ color: r.score === null ? 'var(--detail-text-faint,#94A3B8)' : scoreColor(r.score) }}>{r.score === null ? '—' : `${r.score}%`}</td>
                              <td className="px-4 py-3">
                                <span className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-[12px] font-medium ${r.status === 'Running' ? 'bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]' : 'bg-[color:var(--detail-tag-success-bg,#ECFDF3)] text-[color:var(--detail-tag-success-text,#15803D)]'}`}>
                                  {r.status === 'Running' && <Loader2 size={12} className="animate-spin" />}{r.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table></div>
                    )}
                  </div>
                </div>
              )}

              {tab === 'audit' && <AuditTrailsTabContent entries={audit} />}
            </div>
          </div>

          <aside data-props-panel="" className="flex w-[380px] flex-shrink-0 flex-col border-l border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
            <div className="flex-shrink-0 border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-3 text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Audit Properties</div>
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
              <div className="overflow-hidden rounded-lg border border-[color:var(--detail-border,#e5e7eb)]">
                <div className="border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-3 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Scan Details</div>
                <dl className="space-y-3.5 px-4 py-4">
                  {scanFields.map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{label}</dt>
                      <dd className="mt-0.5 text-[13px] leading-[1.55] text-[color:var(--detail-text,#364658)]">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="overflow-hidden rounded-lg border border-[color:var(--detail-border,#e5e7eb)]">
                <div className="border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-3 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Audit Fields</div>
                <dl className="space-y-3.5 px-4 py-4">
                  {fields.map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{label}</dt>
                      <dd className="mt-0.5 text-[13px] leading-[1.55] text-[color:var(--detail-text,#364658)]">{value}</dd>
                    </div>
                  ))}
                  <div>
                    <dt className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">Tags</dt>
                    <dd className="mt-1"><PolicyTags tags={p.tags ?? []} onChange={(t) => policyStore.setTags(p.id, t)} /></dd>
                  </div>
                </dl>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* A rule opens its details only — results live on the Endpoints tab. */}
      {ruleId && ruleById(ruleId) && (
        <RuleDetailPanel
          rule={ruleById(ruleId)!}
          number={benchmark ? ruleNumbers(benchmark).get(ruleId) : undefined}
          usedIn={benchmarksUsingRule(BENCHMARKS_SEED, ruleId).map((b) => b.name)}
          onClose={() => setRuleId(null)}
        />
      )}
      {resultsFor && <ComplianceEndpointPanel key={resultsFor} endpointId={resultsFor} policyId={p.id} onClose={() => setResultsFor(null)} onOpenEndpoint={openEndpoint} />}
      {scheduleOpen && <PolicyScheduleDrawer policyId={p.id} onClose={() => setScheduleOpen(false)} />}
      {confirmDelete && (
        <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/30" onMouseDown={() => setConfirmDelete(false)}>
          <div className="w-[420px] rounded-lg bg-[color:var(--page-background-color,#fff)] p-5 shadow-xl" onMouseDown={(e) => e.stopPropagation()}>
            <h3 className="text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">Archive “{p.name}”?</h3>
            <p className="mt-1.5 text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">It stops running and moves to the Archived Audits view. Its scan results stay, and you can unarchive it from there.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmDelete(false)} className="h-9 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-4 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]">Cancel</button>
              <button type="button" onClick={() => { setConfirmDelete(false); policyStore.archive(p.id); toast.success(`“${p.name}” archived`); }} className="h-9 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-4 text-[13px] font-medium text-[color:var(--on-fill,#fff)] hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] hover:[--on-fill:var(--primary-button-text,#fff)]">Archive policy</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** The policy's tags — the ticket panel's chip row: chips with an X, then "+ Add tag" opening an input. */
function PolicyTags({ tags, onChange }: { tags: string[]; onChange: (t: string[]) => void }) {
  const [adding, setAdding] = useState(false);
  const [v, setV] = useState('');
  const add = () => { const t = v.trim(); if (t && !tags.includes(t)) onChange([...tags, t]); setV(''); };
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {tags.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-md bg-[color:var(--detail-segment-active-bg,#F3F4F6)] px-2 py-0.5 text-[11px] text-[color:var(--detail-text,#364658)]">
            {t}
            <button type="button" aria-label={'Remove ' + t} className="hover:text-[color:var(--detail-accent,#2563EB)]" onClick={() => onChange(tags.filter((x) => x !== t))}><X size={12} /></button>
          </span>
        ))}
        {!adding && (
          <button type="button" onClick={() => setAdding(true)} className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[12px] text-[color:var(--page-link-color,#3D8BD0)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)]"><Plus size={12} />Add tag</button>
        )}
      </div>
      {adding && (
        <input autoFocus type="text" placeholder="Add tags..." value={v} onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') add(); if (e.key === 'Escape') { setV(''); setAdding(false); } }}
          onBlur={() => { add(); setAdding(false); }}
          className="h-8 w-full rounded border border-[color:var(--field-border-color,#DFE5ED)] px-2.5 text-[12px] text-[color:var(--detail-text,#364658)] outline-none focus:border-[color:var(--focus-color,#3D8BD0)] focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]" />
      )}
    </div>
  );
}
