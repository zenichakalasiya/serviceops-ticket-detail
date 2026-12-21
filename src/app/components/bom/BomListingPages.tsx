/* BOM › Software Components · AI Components · Vulnerabilities — three listings over the same BOMs, on the shared register
 * page. A row opens the record's own page (BomComponentPages). */
import { useMemo, useState } from 'react';
import { AssetRegisterPage } from '../AssetRegisterPage';
import type { StatCard } from '../AssetStatsRow';
import { baseRow } from '../complianceRows';
import type { Ticket } from '../TicketListPage';
import { BOM_AI_FILTER_ATTRS, BOM_AI_QUICK_FILTERS, BOM_SOFT_FILTER_ATTRS, BOM_SOFT_QUICK_FILTERS, BOM_VULN_FILTER_ATTRS, BOM_VULN_QUICK_FILTERS, takeBomDrill } from './bomFilterAttrs';
import { aiCatalog, AI_KIND_LABEL, bomVulnerabilities, hasModelOrVersion, hasProvider, isDeprecated, isRetired, modelOrVersion, softwareComponents, useBom, whereComponent } from './bomStore';
import type { AiComponent, BomVuln, SoftComponent } from './bomStore';
import { Affected } from './BomComponentPages';
import { SideDrawer } from './BomUi';

type Nav = { onNavigate?: (page: string) => void };
const yes = (b: boolean) => (b ? 'Yes' : 'No');
const count = (rows: Ticket[], f: string, v = 'Yes') => rows.filter((r) => (r as any)[f] === v).length;
const card = (rows: Ticket[], label: string, sub: string, field: string, value: string, color?: string): StatCard => {
  const n = count(rows, field, value);
  return { label, value: n, sub, valueColor: n ? color : undefined, filter: [{ field, condition: 'is', values: [value] }] };
};
const RED = 'var(--red-60,#DC2626)', ORANGE = 'var(--orange-65,#EA580C)', GREEN = 'var(--green-70,#15803D)';
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/* ── Software Components ──────────────────────────────────────────────────── */
const softRow = (c: SoftComponent): Ticket => ({
  ...baseRow(c.id, c.name),
  x_nameTag: c.kev ? 'KEV' : undefined, x_nameTagTip: c.kev ? "On CISA's Known Exploited Vulnerabilities list" : undefined,
  x_bomVersion: c.version, x_ecosystem: c.ecosystem, x_purl: c.purl, x_bomApps: whereComponent(c).length, x_bomVulns: c.vulnerabilities,
  x_bomCrit: c.topSeverity === 'None' ? '' : c.topSeverity, x_bomCritFilter: c.topSeverity === 'None' ? 'No known vulnerabilities' : c.topSeverity,
  x_fixVersion: c.fixVersion ?? '', x_license: c.license, x_licFlag: yes(c.licenseFlag),
  x_bomVulnerable: yes(c.vulnerabilities > 0), x_bomFixable: yes(c.vulnerabilities > 0 && !!c.fixVersion),
} as unknown as Ticket);
export function BomSoftwarePage({ onNavigate }: Nav) {
  const tick = useBom();
  const [initial] = useState(() => takeBomDrill('bom-software'));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rows = useMemo(() => softwareComponents().map(softRow).filter((r) => (r as any).x_bomApps > 0), [tick]);
  return (
    <AssetRegisterPage activePage="bom-software" stackModule="bom-software" viewsStore="bom-soft" noun="component" moduleCols="bom-soft" defaultViewName="All Software Components" footerNoun="components"
      rows={rows} recordOf={(id) => softwareComponents().find((c) => c.id === id) ?? null} filterAttrs={BOM_SOFT_FILTER_ATTRS} quickFilters={BOM_SOFT_QUICK_FILTERS} initialFilters={initial}
      layouts={['list-kpi']} searchFields={['x_bomVersion', 'x_purl', 'x_ecosystem', 'x_license']} hideSelection moreActions={[]} onNavigate={onNavigate}
      buildCards={(r) => [
        card(r, 'Vulnerable components', 'carry at least one known CVE', 'x_bomVulnerable', 'Yes', RED),
        card(r, 'Critical components', 'their worst CVE is Critical', 'x_bomCrit', 'Critical', RED),
        card(r, 'Fix available', 'a version that clears them is out', 'x_bomFixable', 'Yes', GREEN),
      ]} />
  );
}

/* ── AI Components ────────────────────────────────────────────────────────── */
const aiRow = (c: AiComponent): Ticket => {
  const n = c.cves.length + c.risks.length;
  return {
    ...baseRow(c.id, c.name),
    /* A red Deprecated tag beside the name (Zeni, 21 Dec 2026). */
    x_nameTag: isRetired(c) || isDeprecated(c) ? 'Deprecated' : undefined,
    x_nameTagTip: isRetired(c) ? 'The provider has shut this model down' : isDeprecated(c) ? 'The provider has announced a shutdown date' : undefined,
    x_aiKind: AI_KIND_LABEL[c.kind], x_aiModel: hasModelOrVersion(c) ? modelOrVersion(c) ?? 'Not reported' : '', x_aiProvider: hasProvider(c) ? c.provider || 'Not reported' : '',
    x_bomApps: c.apps, x_bomEps: c.endpoints, x_bomFindings: n, x_bomWorst: c.worst ? cap(c.worst) : '', x_bomRef: c.ref,
    x_aiDeprecated: yes(isRetired(c) || isDeprecated(c)), x_aiExternal: yes(c.hosted), x_bomVulnerable: yes(n > 0),
  } as unknown as Ticket;
};
export function BomAiPage({ onNavigate }: Nav) {
  const tick = useBom();
  const [initial] = useState(() => takeBomDrill('bom-ai'));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rows = useMemo(() => aiCatalog().filter((c) => !c.excluded).map(aiRow), [tick]);
  return (
    <AssetRegisterPage activePage="bom-ai" stackModule="bom-ai" viewsStore="bom-ai" noun="AI component" moduleCols="bom-ai" defaultViewName="All AI Components" footerNoun="AI components"
      rows={rows} recordOf={(id) => aiCatalog().find((c) => c.id === id) ?? null} filterAttrs={BOM_AI_FILTER_ATTRS} quickFilters={BOM_AI_QUICK_FILTERS} initialFilters={initial}
      layouts={['list-kpi']} searchFields={['x_aiKind', 'x_aiModel', 'x_aiProvider', 'x_bomRef']} hideSelection moreActions={[]} onNavigate={onNavigate}
      buildCards={(r) => [
        card(r, 'Deprecated AI models', 'shut down, or a shutdown is announced', 'x_aiDeprecated', 'Yes', RED),
        card(r, 'External AI models', 'app data is sent to an outside provider', 'x_aiExternal', 'Yes'),
        card(r, 'With vulnerabilities', 'carry a CVE or a risk in the file itself', 'x_bomVulnerable', 'Yes', RED),
      ]} />
  );
}

/* ── Vulnerabilities ──────────────────────────────────────────────────────── */
const when = (s?: string) => { const d = new Date(s ?? ''); return Number.isNaN(d.getTime()) ? null : d; };
const vulnRow = (v: BomVuln, openEps: (id: string) => void): Ticket => ({
  ...baseRow(v.id, v.adv?.title ?? 'No description reported'),
  x_severity: v.severity ?? '', x_cwe: v.adv?.cwe ?? '', x_bomComps: v.components.map((c) => `${c.name}${c.version === '—' ? '' : ` ${c.version}`}`).join('|'),
  x_bomApps: v.apps.length, x_bomEps: v.endpoints.length, x_openEps: () => openEps(v.id), x_bomPatch: yes(v.fixAvailable), x_bomCvss: v.adv?.cvss ?? null, x_bomExploit: yes(!!v.adv?.kev),
  x_vulnTypes: v.vulnTypes.join(', '), x_bomPublished: when(v.adv?.published), x_bomPrio: yes(v.severity === 'Critical' || v.severity === 'High'),
} as unknown as Ticket);
export function BomVulnerabilitiesPage({ onNavigate }: Nav) {
  const tick = useBom();
  const [initial] = useState(() => takeBomDrill('bom-vulnerabilities'));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const [eps, setEps] = useState<string | null>(null);
  const rows = useMemo(() => bomVulnerabilities().map((v) => vulnRow(v, setEps)), [tick]);
  const open = eps ? bomVulnerabilities().find((v) => v.id === eps) ?? null : null;
  /* one row per application that carries it, so the Endpoints view lists each machine once */
  const where = open ? [...new Map(open.affected.map((a) => [a.product.id, { product: a.product, foundIn: a.foundIn }])).values()] : [];
  return (<>
    {open && (
      <SideDrawer title={<>Impacted Endpoints<span className="text-[13px] font-normal text-[color:var(--detail-text-muted,#7B8FA5)]">{open.id}</span></>} width={1000} flush onClose={() => setEps(null)}>
        <Affected rows={where} start="eps" pathLabel="Found at" pathOf={(w) => (w.product.source === 'Ingest' ? null : w.foundIn)} />
      </SideDrawer>
    )}
    <AssetRegisterPage activePage="bom-vulnerabilities" stackModule="bom-vulnerabilities" viewsStore="bom-vuln" noun="vulnerability" moduleCols="bom-vuln" defaultViewName="All Vulnerabilities" footerNoun="vulnerabilities"
      rows={rows} recordOf={(id) => bomVulnerabilities().find((v) => v.id === id) ?? null} filterAttrs={BOM_VULN_FILTER_ATTRS} quickFilters={BOM_VULN_QUICK_FILTERS} initialFilters={initial}
      layouts={['list-kpi']} searchFields={['x_cwe', 'x_bomComps']} hideSelection moreActions={[]} onNavigate={onNavigate}
      buildCards={(r) => [
        { label: 'Detected CVEs', value: r.length, sub: 'in software and AI components' },
        card(r, 'High Priority CVEs', 'Critical or High severity', 'x_bomPrio', 'Yes', RED),
        card(r, 'Exploited CVEs', "on CISA's exploited list", 'x_bomExploit', 'Yes', RED),
        card(r, 'Fixable CVEs', 'every affected component has a fix', 'x_bomPatch', 'Yes', GREEN),
        card(r, 'No Fix Available', 'at least one component has no fix', 'x_bomPatch', 'No', ORANGE),
      ]} />
  </>);
}
