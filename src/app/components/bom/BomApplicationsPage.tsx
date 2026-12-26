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
import { appCves, appsUsingAi } from './bomKpis';

const when = (s?: string) => { const d = new Date(s ?? ''); return Number.isNaN(d.getTime()) ? null : d; };

/** One listing row. `x_open*` are the two cells that open another record (TicketTable's bom-app cells call them). */
function appRow(a: BomApp, links: ReturnType<typeof useBomLinks>, aiIds: Set<string>): Ticket {
  const s = bomSummary(a);
  const cves = appCves(a);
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
    /* Distinct CVEs in the current SBOM, with its critical ones (decision md 4.1). Crypto Assets and Created Date left the list. */
    x_bomCves: queued ? null : cves?.ids.length ?? null,
    x_bomCvesCrit: cves?.critical ?? 0,
    x_bomAi: s.aiComponents,
    x_bomVulnerable: s.vulnerabilities > 0 ? 'Yes' : 'No',
    x_bomCritApp: cves && cves.critical > 0 ? 'Yes' : 'No',
    x_bomUsesAi: aiIds.has(a.id) ? 'Yes' : 'No',
    x_updatedAt: when(a.updatedAt ?? a.createdAt ?? a.addedOn),
  } as unknown as Ticket;
}

/* Decision md 3.2: four cards. "Scanned by agent" and "Uploaded BOMs" became card 1's helper; "Scan failed" is gone (a failed
   scan shows in the BOM Status column). */
const buildCards = (rows: Ticket[]): StatCard[] => {
  const n = (f: string, v: string) => rows.filter((r) => (r as any)[f] === v).length;
  const fmt = (x: number) => x.toLocaleString('en-US');
  const RED = 'var(--red-60,#DC2626)';
  const card = (label: string, sub: string, field: string, red: boolean): StatCard => { const v = n(field, 'Yes'); return { label, value: fmt(v), sub, valueColor: red && v ? RED : undefined, filter: [{ field, condition: 'is', values: ['Yes'] }] }; };
  return [
    { label: 'Applications', value: fmt(rows.length), sub: `${fmt(n('x_bomSource', 'Endpoint'))} scanned by agent · ${fmt(n('x_bomSource', 'Ingest'))} uploaded`, static: true },
    card('Vulnerable applications', 'have at least one CVE', 'x_bomVulnerable', true),
    card('Applications with critical CVEs', 'worst CVE is Critical', 'x_bomCritApp', true),
    card('Applications using AI', 'at least one AI component found', 'x_bomUsesAi', false),
  ];
};

export function BomApplicationsPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const tick = useBom();
  const links = useBomLinks();
  const [initial] = useState(() => takeBomDrill('bom-applications'));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rows = useMemo(() => { const ai = new Set(appsUsingAi().map((a) => a.id)); return listApplications().map((a) => appRow(a, links, ai)); }, [tick]);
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
      quickFirst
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
