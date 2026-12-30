/* ── Compliance Policies listing ─────────────────────────────────────────────
   The shared register chrome (saved views, filter builder, quick filters, multi-sort,
   grouping, pagination, List + KPI) over the live policy store.

   A policy is ONE benchmark bound to endpoints and a schedule — the only compliance record
   that RUNS. So the row answers: what it assesses, against how many machines, how the last
   scan went, when it runs next, and whether it is on. Row actions: Run Now · Schedule · Edit
   · ⋮ (Clone, Delete); the Enable switch is its own column. Create opens the full-screen
   form; a row click opens the policy's detail page in the shared drawer. */
import { ComplianceVersionMenu } from './ComplianceVersionMenu';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Archive, CircleStop, Power, PowerOff, ShieldCheck } from 'lucide-react';
import { AssetRegisterPage } from './AssetRegisterPage';
import { postureColor, postureOf, scoreColor } from './complianceVizData';
import { platformOf } from './complianceData';
import { scoreBand, POLICY_STATUS_OPTIONS, POLICY_FILTER_ATTRS, POLICY_QUICK_FILTERS, takeComplianceDrill, ARCHIVED_POLICY_VIEW } from './complianceFilterAttrs';
import {
  benchmarkOf, getPolicy, nextRun, openPolicyEditor, policyStore, resolvedEndpoints, resultOf, runStatusOf, scheduleLabel, scoreOf, usePolicies,
} from './compliancePolicyData';
import type { CompliancePolicy } from './compliancePolicyData';
import { PolicyScheduleDrawer } from './CompliancePolicyEditor';
import { ComplianceDashboardBody } from './ComplianceDashboardPage';
import type { StatCard } from './AssetStatsRow';
import type { Ticket } from './TicketListPage';

const toRow = (p: CompliancePolicy): Ticket => {
  const b = benchmarkOf(p.benchmarkId);
  const created = new Date(p.createdAt);
  const score = scoreOf(p.lastScan);
  return {
    id: p.id,
    subject: p.name,
    requester: '',
    assignedTo: { name: '', initials: '' },
    dueBy: created,
    createdBy: created,
    status: runStatusOf(p) as Ticket['status'],
    x_cpResult: resultOf(p),
    priority: 'Medium' as Ticket['priority'],
    x_cpPolicy: true,
    x_benchmark: b?.name ?? '—',
    x_platform: b ? platformOf(b.osVersion).platform : '',
    x_type: b?.type ?? '',
    x_osVersion: b?.osVersion ?? '',
    x_profile: b?.profile ?? '',
    x_endpoints: resolvedEndpoints(p).length,
    x_cpScore: score,
    x_scoreBand: scoreBand(score),
    x_posture: postureOf(score) ?? 'Not assessed',
    x_nonCompliant: p.lastScan?.nonCompliant ?? 0,
    x_failedChecks: p.lastScan?.failed ?? 0,
    x_lastExecution: p.lastScan ? new Date(p.lastScan.at) : null,
    x_nextExecution: p.enabled ? nextRun(p.schedule) : null,
    x_schedule: scheduleLabel(p.schedule),
    x_scheduled: p.schedule.frequency === 'none' ? 'Not scheduled' : 'Scheduled',
    x_enabled: p.enabled ? 'Enabled' : 'Disabled',
    x_scanning: !!p.scanning,
    x_createdBy: p.createdBy,
    x_createdAt: created,
    x_updatedAt: new Date(p.updatedAt),
    x_updatedBy: p.updatedBy ?? p.createdBy,
    x_tags: p.tags ?? [],
    x_archived: !!p.archived,
  } as unknown as Ticket;
};

const num = (t: Ticket, k: string) => Number((t as any)[k] ?? 0);

/* What a compliance lead checks first: how much is on, how clean the estate is, how many
   machines are failing, and what has never been looked at. Each card filters the list to
   exactly the rows it counted. */
const buildCards = (rows: Ticket[]): StatCard[] => {
  const on = rows.filter((t) => (t as any).x_enabled === 'Enabled');
  const scored = rows.filter((t) => (t as any).x_cpScore !== null && (t as any).x_cpScore !== undefined);
  const avg = scored.length ? Math.round(scored.reduce((a, t) => a + num(t, 'x_cpScore'), 0) / scored.length) : null;
  const failingPolicies = rows.filter((t) => (t as any).x_cpResult === 'Non-Compliant');
  const failingEndpoints = rows.reduce((a, t) => a + num(t, 'x_nonCompliant'), 0);
  const never = rows.filter((t) => t.status === ('Draft' as Ticket['status']));
  return [
    {
      label: 'Active Audits', value: on.length, sub: `${rows.length - on.length} disabled`,
      valueColor: on.length ? 'var(--green-70,#15803D)' : undefined,
      filter: [{ field: 'x_enabled', condition: 'is', values: ['Enabled'] }],
    },
    {
      label: 'Average Compliance', value: avg === null ? '—' : `${avg}%`, sub: `across ${scored.length} scanned audit${scored.length === 1 ? 'y' : 'ies'}`,
      valueColor: avg === null ? undefined : avg >= 90 ? 'var(--green-70,#15803D)' : avg >= 70 ? 'var(--orange-80,#B45309)' : 'var(--red-60,#DC2626)',
    },
    {
      label: 'Non-Compliant Endpoints', value: failingEndpoints, sub: `in ${failingPolicies.length} audit${failingPolicies.length === 1 ? 'y' : 'ies'}`,
      valueColor: failingEndpoints ? 'var(--red-60,#DC2626)' : undefined,
      filter: [{ field: 'x_cpResult', condition: 'is', values: ['Non-Compliant'] }],
    },
    {
      label: 'Draft Audits', value: never.length, sub: 'saved as draft or never scanned',
      valueColor: never.length ? 'var(--pal-neutral-80,#64748B)' : undefined,
      filter: [{ field: 'status', condition: 'is', values: ['Draft'] }],
    },
  ];
};

/* ── Policy tile — the Tiles layout (moved here from the old Compliance Visualization page's
   Policies tab, 23 Oct 2026). Name and benchmark on top, the score and the endpoint count as
   the two numbers, the last scan's failed checks at the foot. ───────────────────────────── */
/* Redesigned 23 Nov 2026 (Zeni: "looks bad, not clean"). Every tile has the SAME skeleton so a grid
   lines up: ID + run status · result tag, a name with room for two lines, the benchmark and the OS on
   one line each (no chips that wrap), then three equal metrics and the last scan. The words are the
   listing's own — Status (Draft / In Progress / Completed / Cancelled) and Compliance Result — not the
   old posture bands. */
const RESULT_TAG: Record<string, string> = {
  Compliant: 'bg-[color:var(--detail-tag-success-bg,#ECFDF3)] text-[color:var(--detail-tag-success-text,#15803D)]',
  'Non-Compliant': 'bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] text-[color:var(--detail-tag-danger-text,#B42318)]',
};
const fmtScan = (d: Date | null) =>
  d ? d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : null;

function PolicyTile({ row, onOpen }: { row: Ticket; onOpen: () => void }) {
  const r = row as any;
  const score: number | null = r.x_cpScore;
  const scanned = score !== null && score !== undefined;
  const status = String(row.status);
  const statusColor = POLICY_STATUS_OPTIONS.find((o) => o.label === status)?.color ?? '#94A3B8';
  const result: string = scanned ? r.x_cpResult : '';
  const disabled = r.x_enabled === 'Disabled';
  const os = [r.x_platform, r.x_osVersion].filter(Boolean).join(' · ');
  const metric = 'text-[20px] font-semibold leading-7 tabular-nums';
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === 'Enter') onOpen(); }}
      className={`flex cursor-pointer flex-col rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] p-4 transition-all hover:border-[color:var(--border-color-hover,#C9D4E0)] hover:shadow-[0_2px_8px_rgba(16,24,40,0.06)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--detail-accent,#3D8BD0)] ${disabled ? 'opacity-75' : ''}`}
    >
      <div className="flex items-center gap-2">
        <span className="flex-shrink-0 whitespace-nowrap rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-1.5 py-0.5 text-[11px] font-semibold text-[color:var(--detail-accent,#3D8BD0)]">{row.id}</span>
        <span className="flex min-w-0 items-center gap-1.5 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">
          <span className="size-1.5 flex-shrink-0 rounded-full" style={{ backgroundColor: statusColor }} />
          <span className="truncate">{status}{disabled ? ' · Disabled' : ''}</span>
        </span>
        <span className={`ml-auto flex-shrink-0 whitespace-nowrap rounded-sm px-1.5 py-0.5 text-[11px] font-medium ${RESULT_TAG[result] ?? 'bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text-secondary,#64748B)]'}`}>
          {result || 'Not assessed'}
        </span>
      </div>

      <h3 className="mt-2.5 truncate text-[14px] font-semibold leading-5 text-[color:var(--page-text-color,#1E293B)]" title={row.subject}>{row.subject}</h3>
      <div className="mt-1 truncate text-[12px] text-[color:var(--detail-text-secondary,#64748B)]" title={r.x_benchmark}>{r.x_benchmark}</div>
      <div className="mt-0.5 truncate text-[12px] text-[color:var(--detail-text-faint,#94A3B8)]" title={os}>{os || '—'}</div>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[color:var(--detail-border-soft,#EEF2F6)] pt-3">
        <div className="min-w-0">
          <div className="truncate text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">Compliance Score</div>
          <div className={metric} style={{ color: scanned ? scoreColor(score) : 'var(--detail-text-faint,#94A3B8)' }}>{scanned ? `${score}%` : '—'}</div>
          <span className="mt-1 block h-1 overflow-hidden rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)]">
            <span className="block h-full rounded-full" style={{ width: `${scanned ? score : 0}%`, backgroundColor: score >= 90 ? `var(--score-good, ${scoreColor(score)})` : score >= 70 ? `var(--score-mid, ${scoreColor(score)})` : `var(--score-low, ${scoreColor(score)})` }} />
          </span>
        </div>
        <div className="min-w-0">
          <div className="truncate text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">Endpoints</div>
          <div className={`${metric} text-[color:var(--page-text-color,#1E293B)]`}>{r.x_endpoints}</div>
          <div className="truncate text-[11px] text-[color:var(--detail-text-faint,#94A3B8)]">{scanned ? `${r.x_nonCompliant} non-compliant` : 'not scanned'}</div>
        </div>
        <div className="min-w-0">
          <div className="truncate text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">Failed Checks</div>
          <div className={`${metric} ${scanned && r.x_failedChecks ? 'text-[color:var(--detail-tag-danger-text,#DC2626)]' : 'text-[color:var(--detail-text-faint,#94A3B8)]'}`}>{scanned ? r.x_failedChecks : '—'}</div>
          <div className="truncate text-[11px] text-[color:var(--detail-text-faint,#94A3B8)]">last scan</div>
        </div>
      </div>

      <div className="mt-3 truncate text-[11px] text-[color:var(--detail-text-faint,#94A3B8)]">
        {r.x_lastExecution ? `Last scan ${fmtScan(r.x_lastExecution)}` : 'Never scanned'}
      </div>
    </article>
  );
}

export function CompliancePoliciesListingPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const policies = usePolicies();
  const rows = useMemo(() => policies.map(toRow), [policies]);
  const [scheduleFor, setScheduleFor] = useState<string | null>(null);
  /* A Dashboard click lands here already filtered (read once). */
  const [drill] = useState(() => takeComplianceDrill('compliance-policies'));

  return (
    <>
      <AssetRegisterPage
        activePage="compliance-policies"
        titleExtra={<ComplianceVersionMenu />}
        stackModule="compliance-policies"
        initialFilters={drill}
        viewsStore="compliance"
        noun="audit"
        moduleCols="compliance-policy"
        defaultViewName="All Compliance Audits"
        viewScope={(view, all) => all.filter((t) => !!(t as any).x_archived === (view === ARCHIVED_POLICY_VIEW))}
        footerNoun="audits"
        rows={rows}
        recordOf={(id) => getPolicy(id)}
        filterAttrs={POLICY_FILTER_ATTRS}
        quickFilters={POLICY_QUICK_FILTERS}
        /* The Compliance dashboard is a VIEW of this listing, not a page of its own (Zeni, 10 Dec 2026).
           A card or chart that points at audits lands on this list, filtered, with the trail back. */
        /* PMG, 16 Dec 2026: no KPI cards on the audit listing — it opens on the plain List. */
        layouts={['list', 'dashboard']}
        renderDashboard={(drillDown) => <ComplianceDashboardBody onNavigate={onNavigate} onDrillPolicies={drillDown} />}
        buildCards={buildCards}
        /* Tiles sits beside List and KPI in the layout switch; List & KPI stays the default. */
        renderTiles={(tiles, openRow) => (
          tiles.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-3 px-6 py-3">
              {tiles.map((t) => <PolicyTile key={t.id} row={t} onOpen={() => openRow(t)} />)}
            </div>
          ) : (
            <div className="px-6 py-16 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No audit matches this search and filter.</div>
          )
        )}
        searchFields={['x_benchmark', 'x_platform', 'x_createdBy', 'x_updatedBy']}
        /* Status is the result of the last scan — the system sets it, nobody picks it. */
        lockedCells={['status', 'x_cpResult']}
        moreActions={[]}
        /* Bulk actions (Zeni, 12 Nov 2026): Enable · Disable · Cancel Policy · Archive. */
        bulkActions={[
          { label: 'Enable', icon: <Power size={13} />, onClick: (ids) => { ids.forEach((id) => policyStore.toggle(id, true)); toast.success(`${ids.length} audit${ids.length === 1 ? '' : 's'} enabled`); } },
          { label: 'Disable', icon: <PowerOff size={13} />, onClick: (ids) => { ids.forEach((id) => policyStore.toggle(id, false)); toast.success(`${ids.length} audit${ids.length === 1 ? '' : 's'} disabled`); } },
          { label: 'Cancel Audit', icon: <CircleStop size={13} />, onClick: (ids) => {
            const running = ids.filter((id) => getPolicy(id)?.scanning);
            running.forEach((id) => policyStore.cancel(id));
            if (running.length) toast.success(`Scan cancelled on ${running.length} audit${running.length === 1 ? '' : 's'}`);
            else toast('None of the selected audits is scanning — there is nothing to cancel');
          } },
          { label: 'Archive', icon: <Archive size={13} />, danger: true, onClick: (ids) => { ids.forEach((id) => policyStore.archive(id)); toast.success(`${ids.length} audit${ids.length === 1 ? '' : 's'} archived`); } },
        ]}
        primaryAction={{ label: 'Create Audit', onClick: () => openPolicyEditor({ mode: 'create' }) }}
        primaryActionInTitle
        onUpdateRow={(id, patch) => {
          const en = (patch as any).x_enabled;
          if (en) {
            policyStore.toggle(id, en === 'Enabled');
            toast.success(`“${getPolicy(id)?.name}” ${en === 'Enabled' ? 'enabled' : 'disabled'}`);
          }
        }}
        onRowAction={(t, action) => {
          const p = getPolicy(t.id);
          if (!p) return;
          if (action === 'edit') openPolicyEditor({ mode: 'edit', id: p.id });
          else if (action === 'duplicate') openPolicyEditor({ mode: 'clone', id: p.id });
          else if (action === 'schedule') setScheduleFor(p.id);
          else if (action === 'run') {
            toast(`Scanning “${p.name}” — ${resolvedEndpoints(p).length} endpoints`);
            policyStore.run(p.id, (done) => toast.success(`“${done.name}” scanned — ${scoreOf(done.lastScan) ?? 0}% compliant`));
          } else if (action === 'archive') {
            /* Archive replaces Delete (Zeni, 3 Nov 2026) — it moves to the All Archived Policies view. */
            policyStore.archive(p.id, !p.archived);
            toast.success(`“${p.name}” ${p.archived ? 'unarchived' : 'archived'}`);
          }
        }}
        onNavigate={onNavigate}
      />
      {scheduleFor && <PolicyScheduleDrawer policyId={scheduleFor} onClose={() => setScheduleFor(null)} />}
    </>
  );
}
