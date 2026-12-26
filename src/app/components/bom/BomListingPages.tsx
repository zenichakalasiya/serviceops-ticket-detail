/* BOM › Software Components · AI Components · Vulnerabilities — three listings over the same BOMs, on the shared register
 * page. A row opens the record's own page (BomComponentPages). */
import { useMemo, useState } from 'react';
import { AssetRegisterPage } from '../AssetRegisterPage';
import type { StatCard } from '../AssetStatsRow';
import { baseRow } from '../complianceRows';
import type { Ticket } from '../TicketListPage';
import { BOM_AI_FILTER_ATTRS, BOM_AI_QUICK_FILTERS, BOM_SOFT_FILTER_ATTRS, BOM_SOFT_QUICK_FILTERS, BOM_VULN_FILTER_ATTRS, BOM_VULN_QUICK_FILTERS, takeBomDrill } from './bomFilterAttrs';
import { aiCatalog, AI_KIND_LABEL, bomVulnerabilities, hasProvider, isRetired, listApplications, softwareComponents, useBom, whereComponent } from './bomStore';
import { aiFindings, aiShutdown, aiVersion, appsUsingAi, commas, componentEndpoints, isDeprecatedAi, isFixable, listedAi, listedComponents, plainText, providerName } from './bomKpis';
import type { AiComponent, BomVuln, SoftComponent } from './bomStore';
void softwareComponents; void aiCatalog;
import { Affected } from './BomComponentPages';
import { SideDrawer } from './BomUi';
import { isCopyleftLicence } from './bomFilterAttrs';

type Nav = { onNavigate?: (page: string) => void };
const yes = (b: boolean) => (b ? 'Yes' : 'No');
const count = (rows: Ticket[], f: string, v = 'Yes') => rows.filter((r) => (r as any)[f] === v).length;
const card = (rows: Ticket[], label: string, sub: string, field: string, value: string, color?: string): StatCard => {
  const n = count(rows, field, value);
  return { label, value: n.toLocaleString('en-US'), sub, valueColor: n ? color : undefined, filter: [{ field, condition: 'is', values: [value] }] };
};
const RED = 'var(--red-60,#DC2626)', ORANGE = 'var(--orange-65,#EA580C)', GREEN = 'var(--green-70,#15803D)';
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/* Decision md rule 2/4: a number with thousands commas; red only when above 0 and it needs action. */
const SEV_RANK: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
const rank = (s?: string | null) => (s && s in SEV_RANK ? SEV_RANK[s] : 9);

/* ── Software Components ──────────────────────────────────────────────────── */
const softRow = (c: SoftComponent): Ticket => ({
  ...baseRow(c.id, c.name),
  /* No KEV tag: KEV is Phase 2 (decision md, scope). */
  x_bomVersion: c.version, x_ecosystem: c.ecosystem, x_purl: c.purl, x_bomApps: whereComponent(c).length, x_bomEps: componentEndpoints(c), x_bomVulns: c.vulnerabilities,
  x_bomCrit: c.topSeverity === 'None' ? '' : c.topSeverity, x_bomCritFilter: c.topSeverity === 'None' ? 'No known vulnerabilities' : c.topSeverity,
  x_fixVersion: c.fixVersion ?? '', x_license: c.license, x_licFlag: yes(isCopyleftLicence(c.license)),
  x_bomVulnerable: yes(c.vulnerabilities > 0), x_bomFixable: yes(isFixable(c)),
} as unknown as Ticket);
export function BomSoftwarePage({ onNavigate }: Nav) {
  const tick = useBom();
  const [initial] = useState(() => takeBomDrill('bom-software'));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  /* Default sort (decision 4.4): Severity Critical → none, then CVEs, then Applications. */
  const rows = useMemo(() => listedComponents().map(softRow).sort((a: any, b: any) => rank(a.x_bomCrit) - rank(b.x_bomCrit) || b.x_bomVulns - a.x_bomVulns || b.x_bomApps - a.x_bomApps), [tick]);
  return (
    <AssetRegisterPage activePage="bom-software" stackModule="bom-software" viewsStore="bom-soft" noun="component" moduleCols="bom-soft" defaultViewName="All Software Components" footerNoun="components"
      rows={rows} recordOf={(id) => softwareComponents().find((c) => c.id === id) ?? null} filterAttrs={BOM_SOFT_FILTER_ATTRS} quickFilters={BOM_SOFT_QUICK_FILTERS} quickFirst initialFilters={initial}
      layouts={['list-kpi']} searchFields={['x_bomVersion', 'x_purl', 'x_ecosystem', 'x_license']} hideSelection moreActions={[]} onNavigate={onNavigate}
      buildCards={(r) => [
        card(r, 'Vulnerable components', 'have at least one CVE', 'x_bomVulnerable', 'Yes', RED),
        card(r, 'Critical components', 'worst CVE is Critical', 'x_bomCrit', 'Critical', RED),
        card(r, 'Fix available', 'a newer version fixes the CVEs', 'x_bomFixable', 'Yes', GREEN),
        card(r, 'Licence risk', 'copyleft licence, needs legal review', 'x_licFlag', 'Yes', ORANGE),
      ]} />
  );
}

/* ── AI Components ────────────────────────────────────────────────────────── */
const aiRow = (c: AiComponent): Ticket => {
  const n = aiFindings(c), eol = aiShutdown(c);
  return {
    ...baseRow(c.id, c.name),
    /* Only the Deprecated tag on the name; no Hosted API tag (Type already says it) — decision 4.6. */
    x_nameTag: isDeprecatedAi(c) ? 'Deprecated' : undefined,
    x_nameTagTip: isRetired(c) ? 'The provider has shut this model down' : isDeprecatedAi(c) ? 'The provider has announced a shutdown date' : undefined,
    x_aiKind: AI_KIND_LABEL[c.kind], x_aiModel: aiVersion(c), x_aiProvider: hasProvider(c) ? providerName(c.provider) : '',
    x_aiEol: eol?.date ?? '', x_aiEolPast: !!eol?.past,
    x_bomApps: c.apps, x_bomEps: c.endpoints, x_aiCves: n, x_bomFindings: n, x_bomWorst: c.worst ? cap(c.worst) : '', x_bomRef: c.ref,
    x_aiDeprecated: yes(isDeprecatedAi(c)), x_aiExternal: yes(c.hosted), x_bomVulnerable: yes(n > 0),
  } as unknown as Ticket;
};
export function BomAiPage({ onNavigate }: Nav) {
  const tick = useBom();
  const [initial] = useState(() => takeBomDrill('bom-ai'));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  /* Default sort (decision 4.6): deprecated first, then has CVEs, then hosted models, then Applications. */
  const rows = useMemo(() => listedAi().map(aiRow).sort((a: any, b: any) => (b.x_aiDeprecated === 'Yes' ? 1 : 0) - (a.x_aiDeprecated === 'Yes' ? 1 : 0) || (b.x_aiCves > 0 ? 1 : 0) - (a.x_aiCves > 0 ? 1 : 0) || (b.x_aiExternal === 'Yes' ? 1 : 0) - (a.x_aiExternal === 'Yes' ? 1 : 0) || b.x_bomApps - a.x_bomApps), [tick]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const usingAi = useMemo(() => appsUsingAi().length, [tick]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const allApps = useMemo(() => listApplications().length, [tick]);
  return (
    <AssetRegisterPage activePage="bom-ai" stackModule="bom-ai" viewsStore="bom-ai" noun="AI component" moduleCols="bom-ai" defaultViewName="All AI Components" footerNoun="AI components"
      rows={rows} recordOf={(id) => aiCatalog().find((c) => c.id === id) ?? null} filterAttrs={BOM_AI_FILTER_ATTRS} quickFilters={BOM_AI_QUICK_FILTERS} quickFirst initialFilters={initial}
      layouts={['list-kpi']} searchFields={['x_aiKind', 'x_aiModel', 'x_aiProvider', 'x_bomRef']} hideSelection moreActions={[]} onNavigate={onNavigate}
      buildCards={(r) => [
        card(r, 'Deprecated AI models', 'deprecated or already shut down', 'x_aiDeprecated', 'Yes', RED),
        card(r, 'Vulnerable AI components', 'known CVE in the package', 'x_bomVulnerable', 'Yes', RED),
        card(r, 'Hosted AI models', 'data goes to an outside provider', 'x_aiExternal', 'Yes'),
        /* Counts applications, not rows here, so it has no filter on this list. */
        { label: 'Applications using AI', value: commas(usingAi), valueSuffix: `of ${commas(allApps)}`, sub: 'at least one AI component found', static: true },
      ]} />
  );
}

/* ── Vulnerabilities ──────────────────────────────────────────────────────── */
const when = (s?: string) => { const d = new Date(s ?? ''); return Number.isNaN(d.getTime()) ? null : d; };
const vulnRow = (v: BomVuln, openEps: (id: string) => void): Ticket => ({
  ...baseRow(v.id, v.adv?.title ? plainText(v.adv.title) : 'No description reported'),
  x_severity: v.severity ?? '', x_cwe: v.adv?.cwe ?? '', x_bomComps: v.components.map((c) => `${c.name}${c.version === '—' ? '' : ` ${c.version}`}`).join('|'),
  x_bomApps: v.apps.length, x_bomEps: v.endpoints.length, x_openEps: () => openEps(v.id), x_bomPatch: yes(v.fixAvailable), x_bomCvss: v.adv?.cvss || null,
  x_vulnTypes: v.vulnTypes.join(', '), x_bomPublished: when(v.adv?.published), x_bomPrio: yes(v.severity === 'Critical' || v.severity === 'High'),
} as unknown as Ticket);
export function BomVulnerabilitiesPage({ onNavigate }: Nav) {
  const tick = useBom();
  const [initial] = useState(() => takeBomDrill('bom-vulnerabilities'));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const [eps, setEps] = useState<string | null>(null);
  /* Default sort (decision 4.5): Severity, then CVSS Score highest first. */
  const rows = useMemo(() => bomVulnerabilities().map((v) => vulnRow(v, setEps)).sort((a: any, b: any) => rank(a.x_severity) - rank(b.x_severity) || (b.x_bomCvss ?? -1) - (a.x_bomCvss ?? -1)), [tick]);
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
      rows={rows} recordOf={(id) => bomVulnerabilities().find((v) => v.id === id) ?? null} filterAttrs={BOM_VULN_FILTER_ATTRS} quickFilters={BOM_VULN_QUICK_FILTERS} quickFirst initialFilters={initial}
      layouts={['list-kpi']} searchFields={['x_cwe', 'x_bomComps']} hideSelection moreActions={[]} onNavigate={onNavigate}
      buildCards={(r) => [
        { label: 'All CVEs', value: commas(r.length), sub: 'across all applications' },
        { ...card(r, 'Critical & high CVEs', '', 'x_bomPrio', 'Yes', RED), sub: `${commas(count(r, 'x_severity', 'Critical'))} critical · ${commas(count(r, 'x_severity', 'High'))} high` },
        card(r, 'Fix available', 'a newer version fixes it', 'x_bomPatch', 'Yes', GREEN),
        card(r, 'No fix available', 'needs mitigation or exception', 'x_bomPatch', 'No', ORANGE),
      ]} />
  </>);
}
