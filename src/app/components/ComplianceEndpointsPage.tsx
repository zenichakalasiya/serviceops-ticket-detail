/* Compliance › Endpoints — #/compliance-endpoints, the last page of the sidebar's Compliance
 * flyout. Every endpoint some policy assesses, read across all its policies: posture, failed
 * checks, whether the last scan reached it. A row opens the endpoint's compliance detail page
 * (Overview · Rules · Policies · Exceptions · Audit Trail). It was the old Compliance Visualization page's
 * Explorer › Resources tab. */
import { ComplianceVersionMenu } from './ComplianceVersionMenu';
import { useMemo, useState } from 'react';
import { Layers } from 'lucide-react';
import { useOpenComplianceEndpoint } from './ComplianceEndpointDrawer';
import { AssetRegisterPage } from './AssetRegisterPage';
import { usePolicies } from './compliancePolicyData';
import { scoreColor, vizSnapshot } from './complianceVizData';
import { endpointRow } from './complianceRows';
import { takeComplianceDrill, VIZ_RESOURCE_FILTER_ATTRS, VIZ_RESOURCE_QUICK_FILTERS } from './complianceFilterAttrs';
import type { StatCard } from './AssetStatsRow';
import type { Ticket } from './TicketListPage';

/* What a technician checks first: how many machines are in scope, how clean they are on
   average, and which the scan never reached. Each card filters the list. */
const buildCards = (rows: Ticket[]): StatCard[] => {
  const scored = rows.filter((t) => (t as any).x_cpScore !== null && (t as any).x_cpScore !== undefined);
  const avg = scored.length ? Math.round(scored.reduce((a, t) => a + Number((t as any).x_cpScore), 0) / scored.length) : null;
  const unreached = rows.filter((t) => (t as any).x_scanStatus === 'Not reached');
  return [
    { label: 'Endpoints', value: rows.length, sub: `${scored.length} scanned` },
    { label: 'Average Compliance', value: avg === null ? '—' : `${avg}%`, sub: 'across scanned endpoints', valueColor: avg === null ? undefined : scoreColor(avg) },
    { label: 'Not Reached', value: unreached.length, sub: 'agent offline on the last scan', valueColor: unreached.length ? 'var(--orange-80,#B45309)' : undefined, filter: [{ field: 'x_scanStatus', condition: 'is', values: ['Not reached'] }] },
  ];
};

export function ComplianceEndpointsPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const policies = usePolicies();
  const rows = useMemo(() => vizSnapshot(policies).endpoints.map(endpointRow), [policies]);
  /* Quick filters: Compliance Result · OS Name (Zeni, 23 Nov 2026). OS Name's options are the names the
     fleet actually carries, so the picker never offers a dead option — and the attr becomes a select with
     the same list so a chip and the Filters picker agree. */
  const osNames = useMemo(() => [...new Set(rows.map((r) => String((r as any).x_osName ?? '')).filter(Boolean))].sort().map((label) => ({ label })), [rows]);
  const attrs = useMemo(() => VIZ_RESOURCE_FILTER_ATTRS.map((a) => (a.key === 'x_osName' ? { ...a, type: 'select' as const, options: osNames } : a)), [osNames]);
  const quick = useMemo(() => [
    VIZ_RESOURCE_QUICK_FILTERS[0],
    { field: 'x_osName', icon: Layers, tip: 'Filter by OS name', title: 'OS Name is', width: 260, row: 'plain' as const, options: osNames },
  ], [osNames]);
  const openEndpoint = useOpenComplianceEndpoint();
  /* A Dashboard click lands here already filtered (read once). */
  const [drill] = useState(() => takeComplianceDrill('compliance-endpoints'));

  return (
    <>
      <AssetRegisterPage
        activePage="compliance-endpoints"
        titleExtra={<ComplianceVersionMenu />}
        stackModule="endpoints"
        initialFilters={drill}
        viewsStore="cviz-resource"
        noun="endpoint"
        moduleCols="cviz-resource"
        defaultViewName="All Endpoints"
        footerNoun="endpoints"
        rows={rows}
        recordOf={() => null}
        filterAttrs={attrs}
        quickFilters={quick}
        layouts={['list-kpi', 'list']}
        buildCards={buildCards}
        searchFields={['x_ip', 'x_osVersion', 'x_office', 'x_policyNames']}
        hideSelection
        moreActions={[]}
        onOpenRow={(t) => openEndpoint(t.id)}
        onNavigate={onNavigate}
      />
    </>
  );
}
