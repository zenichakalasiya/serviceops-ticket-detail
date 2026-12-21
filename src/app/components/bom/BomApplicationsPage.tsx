/* BOM › Applications (technician) — every application in BOM scope with what its BOMs hold. The scope itself is set in
 * Admin › BOM Management › BOM Scope; here a row opens the application's own page. */
import { useMemo, useState } from 'react';
import { AssetRegisterPage } from '../AssetRegisterPage';
import type { StatCard } from '../AssetStatsRow';
import { baseRow } from '../complianceRows';
import type { Ticket } from '../TicketListPage';
import { BOM_APP_FILTER_ATTRS, BOM_APP_QUICK_FILTERS, takeBomDrill } from './bomFilterAttrs';
import { applicationById, bomSummary, endpointCode, listApplications, sourceLabel, useBom } from './bomStore';
import type { BomApp } from './bomStore';
import { useBomLinks } from './BomUi';

const when = (s?: string) => { const d = new Date(s ?? ''); return Number.isNaN(d.getTime()) ? null : d; };

/** One listing row. `x_open*` are the two cells that open another record (TicketTable's bom-app cells call them). */
function appRow(a: BomApp, links: ReturnType<typeof useBomLinks>): Ticket {
  const s = bomSummary(a);
  const queued = a.scanState === 'Queued';
  return {
    ...baseRow(a.id, a.name),
    x_bomSource: sourceLabel(a.source),
    x_scanPath: a.scanPath ?? '',
    x_bomEndpoint: a.agent ? endpointCode(a.agent) : '',
    x_bomHost: a.agent?.hostName ?? '',
    x_bomOnline: a.agent?.agentOnline ?? false,
    x_openEndpoint: a.agent ? () => links.openEndpoint(a.agent!) : undefined,
    x_bomCi: a.linkedCi?.id ?? '',
    x_bomCiName: a.linkedCi?.name ?? '',
    x_openCi: a.linkedCi ? () => links.openCi(a.linkedCi!) : undefined,
    x_manufacturer: a.publisher,
    x_bomStatus: s.status ?? '',
    x_bomComponents: s.components,
    /* Not known until the first scan reports, so a dash rather than a clean 0. */
    x_bomVulns: queued ? null : s.vulnerabilities,
    x_bomCrypto: s.cryptoAssets,
    x_bomAi: s.aiComponents,
    x_bomVulnerable: s.vulnerabilities > 0 ? 'Yes' : 'No',
    x_createdAt: when(a.createdAt ?? a.addedOn),
    x_updatedAt: when(a.updatedAt ?? a.createdAt ?? a.addedOn),
  } as unknown as Ticket;
}

const buildCards = (rows: Ticket[]): StatCard[] => {
  const n = (f: string, v: string) => rows.filter((r) => (r as any)[f] === v).length;
  const vulnerable = n('x_bomVulnerable', 'Yes');
  return [
    { label: 'Endpoint-scanned applications', value: n('x_bomSource', 'Endpoint'), sub: 'scanned by an agent on their endpoint', filter: [{ field: 'x_bomSource', condition: 'is', values: ['Endpoint'] }] },
    { label: 'Ingested applications', value: n('x_bomSource', 'Ingest'), sub: 'their BOM files were uploaded', filter: [{ field: 'x_bomSource', condition: 'is', values: ['Ingest'] }] },
    { label: 'Vulnerable applications', value: vulnerable, sub: 'at least one component carries a CVE', valueColor: vulnerable ? 'var(--red-60,#DC2626)' : undefined, filter: [{ field: 'x_bomVulnerable', condition: 'is', values: ['Yes'] }] },
  ];
};

export function BomApplicationsPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const tick = useBom();
  const links = useBomLinks();
  const [initial] = useState(() => takeBomDrill('bom-applications'));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rows = useMemo(() => listApplications().map((a) => appRow(a, links)), [tick]);
  return (
    <AssetRegisterPage
      activePage="bom-applications"
      stackModule="bom-applications"
      viewsStore="bom-app"
      noun="application"
      moduleCols="bom-app"
      defaultViewName="All Applications"
      footerNoun="applications"
      rows={rows}
      recordOf={(id) => applicationById(id) ?? null}
      filterAttrs={BOM_APP_FILTER_ATTRS}
      quickFilters={BOM_APP_QUICK_FILTERS}
      layouts={['list-kpi']}
      buildCards={buildCards}
      searchFields={['x_scanPath', 'x_bomEndpoint', 'x_bomHost', 'x_bomCi', 'x_manufacturer']}
      initialFilters={initial}
      hideSelection
      moreActions={[]}
      onNavigate={onNavigate}
    />
  );
}
