/* BOM — the detail pages of a software component (CMP-), an AI component (AIC-) and a vulnerability (CVE-), in the shared
 * drawer. All three answer "which of our applications does this touch?", so they share the Affected list. */
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ExternalLink, RefreshCw, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { AuditTrailsTabContent } from '../AuditTrailsTabContent';
import type { AuditEntry } from '../AuditTrailsTabContent';
import { matchesFilter, matchesSearch, optionsFrom, TabListToolbar } from '../ComplianceTabFilter';
import type { FilterValue } from '../ComplianceTabFilter';
import { SeverityShield } from '../columnLooks';
import { HeaderCopyButton } from '../HeaderCopyButton';
import { Card, Cvss, cvssColor, kpi, PropCard, td, th, useShellTab, ViewPills, VmDetailShell } from '../vm/VmShared';
import type { StackProps } from '../vm/VmShared';
import { Pagination } from '../Pagination';
import { AI_KIND_LABEL, AI_SCAN, advisoryUrl, aiCatalog, bomVulnerability, componentCves, ECOSYSTEM_LANG, hasProvider, isAiComponent, isRetired, latestFix, osFamily, softwareComponents, sourceLabel, useBom, whereAiComponent, whereComponent } from './bomStore';
import type { AiComponent, BomAgent, BomVuln, Where } from './bomStore';
import { body, CiPill, Dash, EndpointPill, iconBtn, idPill, LicenceTag, linkBtn, muted, SourceTag, ToneTag, useBomLinks, sub } from './BomUi';
import { aiShutdown, providerName } from './bomKpis';

/* Shield and word in one colour, as on the Vulnerability (New) and Patch severity columns (Zeni, 21 Dec 2026). */
const SEV_COLOR: Record<string, string> = { Critical: 'var(--vm-p0,var(--sev-critical,#D92D20))', High: 'var(--vm-p1,var(--sev-high,#EA580C))', Medium: 'var(--vm-p2,var(--sev-medium,#EAB308))', Low: 'var(--vm-p3,var(--sev-low,#16A34A))' };
const ORDER = ['Critical', 'High', 'Medium', 'Low'];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const Sev = ({ s }: { s?: string | null }) => (s && SEV_COLOR[s] ? <SeverityShield label={s} color={SEV_COLOR[s]} /> : <span className={muted}>Not rated</span>);
const none = (t = 'Not reported') => <span className={muted}>{t}</span>;
/* KEV / exploited is Phase 2 (BOM KPI decision, 23 Dec 2026): nothing on these pages shows it. */
const Wrap = ({ children }: { children: ReactNode }) => <span className="break-all">{children}</span>;

/* ── one table look for every list on these pages ─────────────────────────── */
interface Col<T> { label: string; w?: string; cell: (r: T) => ReactNode }
export function BomTable<T>({ rows, cols, rowKey, minW = 820, empty, onRow }: { rows: T[]; cols: Col<T>[]; rowKey: (r: T) => string; minW?: number; empty: ReactNode; onRow?: (r: T) => void }) {
  const [page, setPage] = useState(1);
  const [per, setPer] = useState(20);
  const last = Math.max(1, Math.ceil(rows.length / per)), p = Math.min(page, last);
  return (<>
    <div className="-mx-4 overflow-x-auto">
      <table className="w-full table-fixed" style={{ minWidth: minW }}>
        <colgroup>{cols.map((c) => <col key={c.label} className={c.w} />)}</colgroup>
        <thead className="border-b border-[color:var(--detail-border,#e5e7eb)]"><tr>{cols.map((c) => <th key={c.label} className={th}>{c.label}</th>)}</tr></thead>
        <tbody className="divide-y divide-[color:var(--detail-border-soft,#e5e7eb)]">
          {rows.slice((p - 1) * per, p * per).map((r) => <tr key={rowKey(r)} onClick={onRow && (() => onRow(r))} className={`group transition-colors hover:bg-[color:var(--grid-row-hover,#FBFCFD)] ${onRow ? 'cursor-pointer' : ''}`}>{cols.map((c) => <td key={c.label} className={`${td} align-top`}>{c.cell(r)}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
    {rows.length === 0 && <div className={`py-12 text-center text-[13px] ${muted}`}>{empty}</div>}
    <Pagination currentPage={p} totalPages={last} itemsPerPage={per} totalItems={rows.length} onPageChange={setPage} onItemsPerPageChange={(n) => { setPer(n); setPage(1); }} />
  </>);
}
const Cut = ({ v }: { v?: string | null }) => (v ? <span className="block truncate" title={v}>{v}</span> : <Dash />);
const OpenId = ({ id, onClick }: { id?: string | null; onClick: () => void }) => (id ? <button type="button" onClick={onClick} className={`${idPill} hover:bg-[color:var(--neutral-lighter,#d0e8f9)]`}>{id}</button> : <Dash />);

/* ── Affected: the applications and endpoints that carry it ───────────────── */
const endpointsOf = (rows: Where[]): BomAgent[] => [...new Map(rows.filter((r) => r.product.agent).map((r) => [r.product.agent!.id, r.product.agent!])).values()];

export function Affected({ rows, pathOf, pathLabel, start = 'apps' }: { rows: Where[]; pathLabel: string; pathOf: (w: Where) => string | null; /** the view it opens on */ start?: 'apps' | 'eps' }) {
  const links = useBomLinks();
  const [view, setView] = useState<'apps' | 'eps'>(start);
  const [q, setQ] = useState('');
  const [f, setF] = useState<FilterValue>({});
  const eps = endpointsOf(rows);
  const groups = view === 'apps' ? [{ key: 'source', label: 'BOM Source', options: optionsFrom(rows.map((r) => sourceLabel(r.product.source))) }] : [{ key: 'os', label: 'OS', options: optionsFrom(eps.map((e) => osFamily(e.os))) }];
  const apps = rows.filter((r) => matchesFilter(f, () => sourceLabel(r.product.source)) && matchesSearch(q, [r.product.id, r.product.name, r.product.publisher, r.product.agent?.hostName, r.product.linkedCi?.id, r.foundIn]));
  const on = (e: BomAgent) => rows.filter((r) => r.product.agent?.id === e.id);
  const list = eps.filter((e) => matchesFilter(f, () => osFamily(e.os)) && matchesSearch(q, [e.hostName, e.os, e.ipAddress, e.endpointId, ...on(e).map((r) => r.product.name)]));
  const pick = (v: 'apps' | 'eps') => { setView(v); setF({}); setQ(''); };
  const empty = (what: string, has: boolean) => (has ? <>No {what} matches. <button type="button" onClick={() => { setQ(''); setF({}); }} className={linkBtn}>Clear search and filters</button></> : `Not found on any ${what} in BOM scope.`);
  return (
    <div className="px-6 py-5">
      <div className="mb-3"><ViewPills value={view} onChange={pick} options={[{ value: 'apps', label: 'Applications', n: rows.length }, { value: 'eps', label: 'Endpoints', n: eps.length }]} /></div>
      <TabListToolbar search={q} onSearch={setQ} groups={groups} value={f} onChange={setF} placeholder={`Search ${view === 'apps' ? 'applications' : 'endpoints'}`} />
      {view === 'apps' ? (
        <BomTable key="a" rows={apps} rowKey={(r) => r.product.id} minW={940} empty={empty('application', rows.length > 0)} cols={[
          { label: 'ID', w: 'w-[110px]', cell: (r) => <OpenId id={r.product.id} onClick={() => links.openApp(r.product)} /> },
          { label: 'Application', cell: (r) => <><Cut v={r.product.name} /><span className={`block truncate text-[12px] ${sub}`}>{r.product.publisher}</span></> },
          { label: 'BOM Source', w: 'w-[120px]', cell: (r) => <SourceTag source={r.product.source} /> },
          { label: 'Endpoint', w: 'w-[130px]', cell: (r) => (r.product.agent ? <EndpointPill agent={r.product.agent} onOpen={() => links.openEndpoint(r.product.agent!)} /> : <Dash />) },
          { label: 'CI', w: 'w-[120px]', cell: (r) => (r.product.linkedCi ? <CiPill ci={r.product.linkedCi} onOpen={() => links.openCi(r.product.linkedCi!)} /> : <Dash />) },
          { label: pathLabel, w: 'w-[270px]', cell: (r) => <Cut v={pathOf(r)} /> },
        ]} />
      ) : (
        <BomTable key="e" rows={list} rowKey={(e) => e.id} empty={empty('endpoint', eps.length > 0)} cols={[
          { label: 'Endpoint', w: 'w-[130px]', cell: (e) => <EndpointPill agent={e} onOpen={() => links.openEndpoint(e)} /> },
          { label: 'Host Name', w: 'w-[170px]', cell: (e) => <Cut v={e.hostName} /> },
          { label: 'OS', w: 'w-[210px]', cell: (e) => <Cut v={e.os} /> },
          { label: 'IP Address', w: 'w-[130px]', cell: (e) => e.ipAddress },
          { label: 'Applications', cell: (e) => <span className="flex flex-col items-start gap-1">{on(e).map((r) => <button key={r.product.id} type="button" onClick={() => links.openApp(r.product)} className="max-w-full truncate text-left text-[13px] hover:text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{r.product.name}</button>)}</span> },
        ]} />
      )}
    </div>
  );
}

const Refresh = ({ say }: { say: string }) => <button type="button" aria-label="Refresh" title="Refresh" onClick={() => toast.success(say)} className={iconBtn}><RefreshCw size={15} /></button>;
const NoVulns = ({ title, text }: { title: string; text: ReactNode }) => (
  <div className="flex flex-col items-center px-6 py-20 text-center"><ShieldCheck size={26} className="text-[color:var(--detail-tag-success-text,#22A06B)]" /><p className={`mt-3 text-[14px] font-semibold ${body}`}>{title}</p>{text && <p className={`mt-1 max-w-[480px] text-[13px] leading-[1.6] ${muted}`}>{text}</p>}</div>
);

/* ── Software component ───────────────────────────────────────────────────── */
const C_TABS = [{ id: 'affected', label: 'Affected' }, { id: 'vulns', label: 'Vulnerabilities' }];
export function BomSoftwareDrawer(stack: StackProps) {
  const tick = useBom();
  const links = useBomLinks();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const c = useMemo(() => softwareComponents().find((x) => x.id === stack.activeAssetId), [tick, stack.activeAssetId]);
  const [tab, setTab] = useShellTab(stack, C_TABS, 'affected');
  const [q, setQ] = useState('');
  const [f, setF] = useState<FilterValue>({});
  if (!c) return null;
  const where = whereComponent(c), cves = componentCves(c);
  const shown = cves.filter((v) => matchesFilter(f, (k) => (k === 'sev' ? v.severity ?? 'Not rated' : k === 'type' ? v.vulnType : v.fixedIn ? 'Yes' : 'No')) && matchesSearch(q, [v.id, v.title, v.severity, v.cwe, v.vulnType]));
  return (
    <VmDetailShell key={c.id} stack={stack} idLabel={c.id} title={c.name} tabs={C_TABS.map((t) => (t.id === 'vulns' ? { ...t, count: c.vulnerabilities } : { ...t, count: where.length }))} tab={tab} onTab={setTab} panelTitle="Component Properties"
      kpis={[
        kpi('v', 'Version', c.version), kpi('s', 'Severity', c.topSeverity === 'None' ? 'None' : <Sev s={c.topSeverity} />, `Severity: ${c.topSeverity}`),
        kpi('f', 'Fix Version', c.fixVersion ?? '—'), /* Exploited (KEV) hidden: Phase 2 (decision md) */
      ]}
      actions={<><HeaderCopyButton variant="id" value={c.purl} label="Copy package URL" /><Refresh say="Component reconciled from the latest scans" /></>}
      panel={<PropCard title="Component Fields" rows={[
        ['Component ID', c.id], ['Name', c.name], ['Version', c.version], ['Ecosystem', `${c.ecosystem} · ${ECOSYSTEM_LANG[c.ecosystem] ?? 'Native'}`], ['PURL', <Wrap key="p">{c.purl}</Wrap>],
        ['Licence', <LicenceTag key="l" licence={c.license} />], ['Fix Version', c.fixVersion ?? none('—')],
        ['Applications', String(where.length)], ['Endpoints', String(endpointsOf(where).length)],
      ]} />}
    >
      {tab === 'affected' && <Affected rows={where} pathLabel="Path" pathOf={(w) => (w.product.source === 'Ingest' ? null : w.foundIn)} />}
      {tab === 'vulns' && (cves.length === 0 ? <NoVulns title="No known vulnerabilities" text={`Nothing is published against ${c.name} ${c.version} today.`} /> : (
        <div className="px-6 py-5">
          <TabListToolbar search={q} onSearch={setQ} value={f} onChange={setF} placeholder="Search vulnerabilities" groups={[
            { key: 'sev', label: 'Severity', options: ORDER.filter((s) => cves.some((v) => v.severity === s)).map((s) => ({ value: s, dot: SEV_COLOR[s] })) },
            { key: 'type', label: 'Vulnerability Type', options: optionsFrom(cves.map((v) => v.vulnType)) }, { key: 'patch', label: 'Fix Available', options: optionsFrom(cves.map((v) => (v.fixedIn ? 'Yes' : 'No'))) },
          ]} />
          <BomTable rows={shown} rowKey={(v) => v.id} minW={900} empty="No vulnerabilities match." cols={[
            { label: 'CVE ID', w: 'w-[160px]', cell: (v) => <OpenId id={v.id} onClick={() => links.openVuln(v.id)} /> },
            { label: 'Description', cell: (v) => <><Tooltip delayDuration={0}><TooltipTrigger asChild><span className="block truncate">{v.title}</span></TooltipTrigger><TooltipContent side="top" className="max-w-[420px] text-wrap">{v.description || v.title}</TooltipContent></Tooltip><span className={`mt-0.5 block text-[12px] ${sub}`}>{[v.cvss != null ? `CVSS ${v.cvss.toFixed(1)}` : null, v.cwe, v.published ? `Published ${v.published}` : null].filter(Boolean).join(' · ') || 'Not reported'}</span></> },
            { label: 'Severity', w: 'w-[110px]', cell: (v) => <Sev s={v.severity} /> },
            { label: 'Vulnerability Type', w: 'w-[160px]', cell: (v) => v.vulnType },
            { label: 'Fix Available', w: 'w-[150px]', cell: (v) => (v.fixedIn
              /* Zeni, 26 Dec 2026: Yes green, No red; the version keeps the plain text colour. */
              ? <><span className="text-[color:var(--detail-tag-success-text,#067647)]">Yes</span> · {v.fixedIn}</>
              : <span className="text-[color:var(--detail-tag-danger-text,#B42318)]">No</span>) },
          ]} />
        </div>
      ))}
    </VmDetailShell>
  );
}

/* ── AI component ─────────────────────────────────────────────────────────── */
const A_TABS = [{ id: 'vulns', label: 'Vulnerabilities' }, { id: 'affected', label: 'Affected' }];
const bytes = (n: any) => (typeof n === 'number' ? (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${(n / 1024).toFixed(1)} KB`) : String(n));
function kindRows(c: AiComponent): [string, ReactNode][] {
  const provider: [string, ReactNode] = ['Provider', providerName(c.provider) || none()], version: [string, ReactNode] = ['Version', c.version ?? none()];
  const purl: [string, ReactNode] = ['PURL', c.purl ? <Wrap key="p">{c.purl}</Wrap> : none()];
  switch (c.kind) {
    /* No Model ID field: it repeats the name for every model (decision md 5.3). */
    case 'hosted-llm': case 'embedding-model': return [provider];
    case 'local-model-file': return [provider, ['Model format', c.file?.format ?? none()], ['SHA-256', c.file ? <Wrap key="s">{c.file.sha256}</Wrap> : none()], purl];
    case 'framework': case 'library': return [provider, version, purl];
    case 'dataset': return [['Data type', c.dataset?.type ?? none()], ['Size', c.dataset ? bytes(c.dataset.size) : none()]];
    case 'rag-pipeline': return [['Linked components', c.uses?.length ? c.uses.join(', ') : none()]];
    default: return hasProvider(c) ? [provider] : [];
  }
}
export function BomAiDrawer(stack: StackProps) {
  const tick = useBom();
  const links = useBomLinks();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const c = useMemo(() => aiCatalog().find((x) => x.id === stack.activeAssetId), [tick, stack.activeAssetId]);
  const [tab, setTab] = useShellTab(stack, A_TABS, 'vulns');
  if (!c) return null;
  const where = whereAiComponent(c.ref, c.name);
  const found = [...c.cves, ...c.risks].sort((a, b) => ORDER.indexOf(cap(a.severity)) - ORDER.indexOf(cap(b.severity)));
  const fix = latestFix(c.cves), fixable = c.cves.filter((v) => v.fixedVersion).length, unsafe = c.risks.find((r) => r.id === 'AIROM-RISK-UNSAFE-LOAD');
  const ended = c.eolState === 'retired' || c.eolState === 'deprecated';
  const at = c.evidence?.[0];
  const pathOf = (w: Where) => {
    const root = w.product.scanPath ?? '';
    if (!at) return root || null;
    const win = osFamily(w.product.agent?.os ?? '') === 'Windows';
    return `${win ? `${root}\\${at.file.replace(/\//g, '\\')}` : `${root.replace(/\/$/, '')}/${at.file}`}${at.line ? `:${at.line}` : ''}`;
  };
  const isPackage = !!c.purl && !c.purl.startsWith('pkg:generic/');
  return (
    <VmDetailShell key={c.id} stack={stack} idLabel={c.id} title={c.name} tabs={A_TABS.map((t) => ({ ...t, count: t.id === 'vulns' ? found.length : where.length }))} tab={tab} onTab={setTab} panelTitle="Component Properties"
      kpis={[
        kpi('k', 'Type', AI_KIND_LABEL[c.kind]), kpi('s', 'Severity', c.worst ? <Sev s={cap(c.worst)} /> : 'None', `Severity: ${c.worst ?? 'None'}`),
        ...(ended ? [kpi('l', 'Lifecycle', <span className="inline-flex items-center gap-2"><ToneTag tone={isRetired(c) ? 'danger' : 'warning'}>{c.lifecycleLabel}</ToneTag>{c.eol?.replacement && <span>move to {c.eol.replacement}</span>}</span>, `Lifecycle: ${c.lifecycleLabel}`)] : []),
        ...(c.hosted ? [kpi('x', 'Hosted AI model', providerName(c.provider), `Run by ${providerName(c.provider)}. App data is sent to them over the internet.`)] : []),
      ]}
      actions={<Refresh say={`Re-scan queued for ${c.name}`} />}
      panel={<>
        <PropCard title="Component Fields" rows={[
          /* CycloneDX type, bom-ref and the BOM Format are backend-only (decision md 5.3). */
          ['Component ID', c.id], ['Name', <Wrap key="n">{c.name}</Wrap>], ['Component type', AI_KIND_LABEL[c.kind]], ['Applications', String(where.length)], ['Endpoints', String(endpointsOf(where).length)],
          ['Detected by', AI_SCAN.tool],
        ]} />
        {/* End of life (decision md 5.2): shutdown date, the model to move to, and where it was announced. */}
        {(c as any).eol?.shutdown || c.eol?.replacement ? <PropCard title="End of Life" rows={[
          ['Shutdown date', aiShutdown(c) ? <span key="d" style={aiShutdown(c)!.past ? { color: 'var(--detail-tag-danger-text,#B42318)' } : undefined}>{aiShutdown(c)!.date}</span> : none()],
          ['Replacement', c.eol?.replacement ?? none()],
          ['Source', (c as any).eol?.sourceUrl ? <a key="s" href={(c as any).eol.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[color:var(--page-link-color,#3D8BD0)] hover:underline">Deprecation notice<ExternalLink size={12} /></a> : none()],
        ]} /> : null}
        {kindRows(c).length > 0 && <PropCard title={`${AI_KIND_LABEL[c.kind]} Fields`} rows={kindRows(c)} />}
      </>}
    >
      {tab === 'affected' && <Affected rows={where} pathLabel="Found at" pathOf={pathOf} />}
      {tab === 'vulns' && (found.length === 0 ? (
        <NoVulns title="No vulnerabilities reported" text={isPackage ? `${AI_SCAN.tool} looked up ${c.purl} on osv.dev and found no CVE.` : c.file ? `No load-time risk was found in this ${c.file.format} file. A model file has no package to look up, so CVEs don't apply.` : null} />
      ) : (
        <div className="px-6 py-5">
          {(c.cves.length > 0 || (c.risks.length > 0 && !c.file)) && <div className={`mb-4 space-y-2 rounded-lg bg-[color:var(--detail-surface,#F7F9FC)] px-4 py-3 text-[13px] leading-[1.6] ${body}`}>
            {c.cves.length > 0 && <p><b className="font-semibold">Upgrade {c.name}{fix ? ` to ${fix} or later` : ''}.</b> {fix ? `Clears every CVE below that has a published fix (${fixable} of ${c.cves.length}).` : 'No fixed version is published yet.'}</p>}
            {c.risks.length > 0 && !c.file && (<p><b className="font-semibold">Change the flagged call{unsafe?.evidence ? ` (${unsafe.evidence})` : ''} to a safe loader{unsafe && c.name === 'torch' ? ': torch.load(…, weights_only=True)' : ''}.</b> The call opens a model in an unsafe way; a malicious file would run code on load.</p>)}
          </div>}
          <BomTable rows={found} rowKey={(v) => v.id} minW={860} empty="" cols={[
            { label: 'ID', w: 'w-[220px]', cell: (v) => (bomVulnerability(v.id) ? <OpenId id={v.id} onClick={() => links.openVuln(v.id)} /> : <Cut v={v.id} />) },
            { label: 'Type', w: 'w-[130px]', cell: (v) => (c.cves.includes(v) ? 'CVE · osv.dev' : 'AIROM risk') },
            { label: 'Severity', w: 'w-[110px]', cell: (v) => <Sev s={cap(v.severity)} /> },
            { label: 'CVSS', w: 'w-[80px]', cell: (v) => (v.score ? <Cvss n={v.score} /> : <Dash />) },
            { label: 'Fixed In', w: 'w-[110px]', cell: (v) => v.fixedVersion ?? <Dash /> },
            { label: 'Description', cell: (v) => <>{v.description}{v.evidence && <span className={`mt-0.5 block text-[12px] ${sub}`}>at {v.evidence}</span>}</> },
          ]} />
        </div>
      ))}
    </VmDetailShell>
  );
}

/* ── Vulnerability ────────────────────────────────────────────────────────── */
const V_TABS = [{ id: 'overview', label: 'Overview' }, { id: 'inventory', label: 'BOM Inventory' }, { id: 'audit', label: 'Audit Trail' }];
export function BomVulnerabilityDrawer(stack: StackProps) {
  const tick = useBom();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const v = useMemo(() => bomVulnerability(stack.activeAssetId), [tick, stack.activeAssetId]);
  const [tab, setTab] = useShellTab(stack, V_TABS, 'overview');
  const [view, setView] = useState<'soft' | 'ai' | null>(null);
  if (!v) return null;
  const a = v.adv, soft = v.components.filter((c) => !isAiComponent(c)).length, ai = v.components.length - soft;
  const source = v.id.startsWith('GHSA-') ? 'GitHub Advisory' : 'NVD';
  const link = <a href={advisoryUrl(v.id)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{source}<ExternalLink size={12} /></a>;
  const go = (w: 'soft' | 'ai') => { setView(w); setTab('inventory'); };
  return (
    <VmDetailShell key={v.id} stack={stack} idLabel={v.id} title={a?.title ?? 'No description reported'} tabs={V_TABS} tab={tab} onTab={setTab} panelTitle="Vulnerability Properties"
      kpis={[
        kpi('s', 'Severity', <Sev s={v.severity} />, `Severity: ${v.severity ?? 'Not rated'}`), kpi('c', 'CVSS 3.1', a?.cvss != null ? <Cvss n={a.cvss} /> : '—', `CVSS 3.1: ${a?.cvss ?? 'Not reported'}`),
        kpi('p', 'Fix Available', v.fixAvailable ? 'Yes' : 'No'),
        kpi('a', 'Applications', String(v.apps.length)), kpi('e', 'Impacted Endpoints', String(v.endpoints.length)), kpi('d', 'Published', a?.published || '—'),
      ]}
      actions={<><HeaderCopyButton variant="id" value={v.id} label="Copy CVE ID" /><Refresh say="Vulnerability re-matched against the latest SBOMs" /></>}
      panel={<PropCard title="Vulnerability Fields" rows={[
        ['CVE ID', v.id], ['CWE ID', a?.cwe ?? none('—')], ['Severity', <Sev key="s" s={v.severity} />], ['CVSS 3.1 Score', a?.cvss != null ? a.cvss.toFixed(1) : none('—')], ['Source', a?.ratedBy ?? none('—')],
        ['Fix Available', v.fixAvailable ? 'Yes' : 'No'], ['Remediation', a?.recommendation ?? none('—')], ['Vulnerability Type', v.vulnTypes.join(', ')],
        ['Components', String(v.components.length)], ['Applications', String(v.apps.length)], ['Impacted Endpoints', String(v.endpoints.length)], ['Published Date', a?.published || none('—')], ['Reference URL', link],
      ]} />}
    >
      {tab === 'overview' && (
        <div className="space-y-4 px-6 py-5">
          <section className="rounded-lg border border-[color:var(--detail-border,#e5e7eb)] p-4"><h3 className={`text-[14px] font-semibold ${body}`}>Description</h3><p className={`mt-1.5 text-[13px] leading-[1.6] ${body}`}>{a?.description ?? 'No description reported.'}</p></section>
          <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-2">
            <Card title="BOM Inventory" fill>
              <div className="grid h-full grid-cols-2 content-center items-center gap-4">
                {([['soft', 'Software Components', soft], ['ai', 'AI Components', ai]] as const).map(([w, l, n]) => (
                  <button key={w} type="button" disabled={!n} onClick={() => go(w)} className="group/f text-center"><span className={`block text-[20px] font-semibold leading-7 tabular-nums ${n ? `${body} group-hover/f:text-[color:var(--page-link-color,#3D8BD0)]` : muted}`}>{n}</span><span className={`block text-[13px] ${muted}`}>{l}</span></button>
                ))}
              </div>
            </Card>
            <Card title="CVSS 3.1 Metrics" fill>
              <div className="flex items-center gap-6">
                {(() => { const c = a?.cvss ?? null; /* Score in a tinted tile (Zeni, 20 Dec 2026), the Vulnerability (New) CVSS tile pattern: tile + text in the severity colour. */ const t = c == null ? null : c >= 9 ? { fam: 'red', bg: 'var(--detail-tag-danger-bg,#FEF3F2)', fg: 'var(--detail-tag-danger-text,#B42318)' } : c >= 7 ? { fam: 'orange', bg: 'var(--detail-tag-warning-bg,#FFF4ED)', fg: 'var(--detail-tag-danger-text,#C4320A)' } : c >= 4 ? { fam: 'yellow', bg: 'var(--detail-tag-warning-bg,#FEFBE8)', fg: 'var(--detail-tag-warning-text,#A15C07)' } : { fam: 'green', bg: 'var(--detail-tag-success-bg,#ECFDF3)', fg: 'var(--detail-tag-success-text,#15803D)' };
                  return <div className="flex min-w-[104px] flex-col justify-center rounded-lg px-4 py-3" data-tf-tone={t?.fam} style={{ backgroundColor: t ? t.bg : 'var(--detail-surface,#F9FAFB)' }}><span className="block text-[28px] font-semibold leading-8 tabular-nums" style={{ color: t ? `var(--tone-ink, ${t.fg})` : undefined }}>{c != null ? c.toFixed(1) : '—'}</span><span className={`block text-[12px] ${sub}`}>Base score</span></div>; })()}
                <dl className="grid min-w-0 flex-1 grid-cols-[auto_1fr] gap-x-10 gap-y-2 text-[13px]">
                  {([['Severity', <Sev key="s" s={v.severity} />], ['Source', a?.ratedBy ?? '—'], ['Vulnerability Type', v.vulnTypes.join(', ')]] as [string, ReactNode][]).map(([k, x]) => <div key={k} className="contents"><dt className={muted}>{k}</dt><dd className={body}>{x}</dd></div>)}
                </dl>
              </div>
            </Card>
          </div>
          <Card title="References">
            <div className="flex flex-wrap items-center justify-between gap-3 text-[13px]"><a href={advisoryUrl(v.id)} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1 text-[color:var(--page-link-color,#3D8BD0)] hover:underline"><span className="truncate">{advisoryUrl(v.id)}</span><ExternalLink size={12} className="flex-shrink-0" /></a><span className="flex items-center gap-2"><ToneTag tone="neutral">Advisory</ToneTag></span></div>
          </Card>
        </div>
      )}
      {tab === 'inventory' && <Inventory v={v} view={view ?? (soft ? 'soft' : 'ai')} onView={setView} />}
      {tab === 'audit' && <AuditTrailsTabContent entries={auditOf(v)} />}
    </VmDetailShell>
  );
}

function Inventory({ v, view, onView }: { v: BomVuln; view: 'soft' | 'ai'; onView: (w: 'soft' | 'ai') => void }) {
  const links = useBomLinks();
  const [q, setQ] = useState('');
  const soft = v.components.filter((c) => !isAiComponent(c)), ai = v.components.filter(isAiComponent);
  const eps = (c: BomVuln['components'][number]) => new Set(v.affected.filter((x) => x.component === c && x.product.agent).map((x) => x.product.agent!.id)).size;
  const openSoft = (id: string | null) => { const c = softwareComponents().find((x) => x.id === id); if (c) links.openSoftware(c); };
  const openAi = (id?: string) => { const c = aiCatalog().find((x) => x.id === id); if (c) links.openAi(c); };
  const empty = q ? <>Nothing matches “{q}”. <button type="button" onClick={() => setQ('')} className={linkBtn}>Clear search</button></> : 'None found.';
  return (
    <div className="px-6 py-5">
      <div className="mb-3"><ViewPills value={view} onChange={(w) => { onView(w); setQ(''); }} options={[{ value: 'soft', label: 'Software Components', n: soft.length }, { value: 'ai', label: 'AI Components', n: ai.length }]} /></div>
      <TabListToolbar search={q} onSearch={setQ} groups={[]} value={{}} onChange={() => {}} placeholder="Search components" />
      {view === 'soft' ? (
        <BomTable key="s" rows={soft.filter((c) => matchesSearch(q, [c.componentId, c.name, c.version, c.ecosystem, c.purl, c.license, c.fixedIn]))} rowKey={(c) => `${c.name}@${c.version}`} minW={980} empty={empty} cols={[
          { label: 'Component ID', w: 'w-[140px]', cell: (c) => <OpenId id={c.componentId} onClick={() => openSoft(c.componentId)} /> },
          { label: 'Component', w: 'w-[180px]', cell: (c) => <><Cut v={c.name} /><span className={`block text-[12px] ${sub}`}>{c.ecosystem}</span></> },
          { label: 'Version', w: 'w-[110px]', cell: (c) => <Cut v={c.version} /> }, { label: 'PURL', cell: (c) => <Cut v={c.purl} /> },
          { label: 'Vulnerability Type', w: 'w-[160px]', cell: (c) => c.vulnType }, { label: 'Fix Version', w: 'w-[110px]', cell: (c) => c.fixedIn ?? <Dash /> },
          { label: 'Applications', w: 'w-[115px]', cell: (c) => c.apps.length }, { label: 'Endpoints', w: 'w-[105px]', cell: eps },
        ]} />
      ) : (
        <BomTable key="a" rows={ai.filter((c) => matchesSearch(q, [c.aiId, c.name, c.version, c.aiKind, c.provider, c.fixedIn]))} rowKey={(c) => c.aiId ?? c.name} minW={940} empty={empty} cols={[
          { label: 'AI Component ID', w: 'w-[150px]', cell: (c) => <OpenId id={c.aiId} onClick={() => openAi(c.aiId)} /> },
          { label: 'Component', cell: (c) => <Cut v={c.name} /> }, { label: 'Component Type', w: 'w-[150px]', cell: (c) => c.aiKind }, { label: 'Provider', w: 'w-[130px]', cell: (c) => <Cut v={c.provider} /> },
          { label: 'Version', w: 'w-[100px]', cell: (c) => (c.version === '—' ? <Dash /> : c.version) }, { label: 'Fix Version', w: 'w-[110px]', cell: (c) => c.fixedIn ?? <Dash /> },
          { label: 'Applications', w: 'w-[115px]', cell: (c) => c.apps.length }, { label: 'Endpoints', w: 'w-[105px]', cell: eps },
        ]} />
      )}
    </div>
  );
}

/** When each application was found to carry it, and when the advisory came out. */
function auditOf(v: BomVuln): AuditEntry[] {
  const two = (n: number) => String(n).padStart(2, '0');
  const iso = (s: string) => { const d = new Date(s); return Number.isNaN(d.getTime()) ? '2026-01-01 00:00:00' : `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:00`; };
  return [
    ...v.affected.map((x) => ({ at: x.product.createdAt ?? x.product.addedOn, by: 'System', action: 'Detected', text: `Found in ${x.product.id} ${x.product.name} · ${x.component.name} ${x.component.version} · ${x.product.source === 'Agent' ? 'agent scan' : 'ingested SBOM'}` })),
    ...(v.adv?.published ? [{ at: v.adv.published, by: v.adv.ratedBy ?? 'NVD', action: 'Published', text: `Advisory published · severity ${v.severity ?? 'not rated'}${v.adv.cvss != null ? ` · CVSS ${v.adv.cvss.toFixed(1)}` : ''}` }] : []),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).map((e, i) => ({ id: String(i), timestamp: iso(e.at), user: e.by, userInitials: e.by.slice(0, 2).toUpperCase(), userColor: 'var(--avatar-technician-bg,#3D8BD0)', action: e.action, details: e.text, changes: [] }));
}
