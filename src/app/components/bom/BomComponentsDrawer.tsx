/* BOM — everything inside ONE version: its components (SBOM), crypto assets (CBOM) or AI components (AI BOM), with the
 * dependency tree for an SBOM. */
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { ColumnFilterSearch, useColumnFilter } from '../ColumnFilterSearch';
import { GridExport } from '../vm/VmShared';
import { Pagination } from '../Pagination';
import { AI_KIND_LABEL, aiByName, aiByRef, aiCatalog, aiComponents, cryptoLocation, cryptoRows, dependencyGraph, hasModelOrVersion, hasProvider, inventoryAt, modelOrVersion, plural, sbomRows, scopeKey, softwareComponent, softwareComponents } from './bomStore';
import type { BomApp, BomType } from './bomStore';
import { BomDependencyTree } from './BomDependencyTree';
import { body, Dash, idPill, muted, POSTURE_TONE, SideDrawer, ToneTag, useBomLinks } from './BomUi';

interface Row { id: string; v: Record<string, string>; cves: string[]; findings?: number }
const COLS: Record<BomType, { label: string; w: string }[]> = {
  SBOM: [{ label: 'Component ID', w: 'w-[130px]' }, { label: 'Component', w: 'w-[210px]' }, { label: 'Version', w: 'w-[110px]' }, { label: 'Vulnerabilities', w: 'w-[125px]' }, { label: 'Type', w: 'w-[100px]' }, { label: 'Ecosystem', w: 'w-[105px]' }, { label: 'PURL', w: 'w-[290px]' }, { label: 'License', w: 'w-[150px]' }],
  CBOM: [{ label: 'Asset', w: 'w-[190px]' }, { label: 'Type', w: 'w-[110px]' }, { label: 'Algorithm', w: 'w-[110px]' }, { label: 'Key Length', w: 'w-[100px]' }, { label: 'Signature', w: 'w-[140px]' }, { label: 'Issuer', w: 'w-[190px]' }, { label: 'Location', w: 'w-[220px]' }, { label: 'Expiry', w: 'w-[120px]' }, { label: 'Posture', w: 'w-[160px]' }],
  'AI BOM': [{ label: 'Component ID', w: 'w-[130px]' }, { label: 'Component', w: 'w-[260px]' }, { label: 'Component type', w: 'w-[170px]' }, { label: 'Model ID / Version', w: 'w-[240px]' }, { label: 'Provider', w: 'w-[150px]' }, { label: 'Vulnerabilities', w: 'w-[140px]' }],
};
const TITLE = { SBOM: 'Software components', CBOM: 'Cryptographic assets', 'AI BOM': 'AI components' };
const NAME = { SBOM: 'Component', CBOM: 'Asset', 'AI BOM': 'Component' };

/** The rows of one version. The scan's full rows carry the detail; what that version's own inventory holds decides which
 *  of them are in it, and an item only an older version had is added from that inventory. */
function rowsOf(app: BomApp, type: BomType, version: number): Row[] {
  const key = scopeKey(app);
  const cat = type === 'AI BOM' ? aiCatalog() : [];
  let all: Row[];
  if (type === 'SBOM') all = sbomRows(app.id, key).map((r, i) => ({
    id: `${r.name}@${r.version}#${i}`, cves: r.cves ?? [],
    v: { 'Component ID': softwareComponent(r.name, r.version)?.id ?? '—', Component: r.name, Version: r.version, Vulnerabilities: r.cves?.length ? 'Yes' : 'No', Type: r.type, Ecosystem: r.ecosystem, PURL: r.purl, License: r.license },
  }));
  else if (type === 'CBOM') all = cryptoRows(app.id, key).map((r, i) => ({
    id: `${r.name}#${i}`, cves: [],
    v: { Asset: r.name, Type: r.primitive, Algorithm: r.algorithm, 'Key Length': r.keyLength, Signature: r.signature ?? '—', Issuer: r.issuer ?? '—', Location: cryptoLocation(r), Expiry: r.expiry ?? '—', Posture: r.posture },
  }));
  else all = aiComponents(app.id, key).map((r, i) => {
    const c = r.ref ? aiByRef(r.ref) : aiByName(r.name);
    const n = c?.findings?.length ?? 0;
    const listed = cat.find((x) => (r.ref ? x.ref === r.ref : x.name === r.name));
    return {
      id: `${r.name}#${i}`, cves: [], findings: n,
      v: {
        'Component ID': listed?.id ?? '—', Component: r.name, 'Component type': c ? AI_KIND_LABEL[c.kind] : r.kind ?? 'model',
        'Model ID / Version': c ? (hasModelOrVersion(c) ? modelOrVersion(c) ?? 'Not reported' : '—') : r.version,
        Provider: c ? (hasProvider(c) ? c.provider || 'Not reported' : '—') : r.provider, Vulnerabilities: n ? `${n} finding${plural(n)}` : '—',
      },
    };
  });
  const sig = (name: string, v?: string) => (type === 'SBOM' ? `${name}@${v ?? ''}` : name);
  const inv = inventoryAt(app.id, key, type, version);
  const here = new Set(inv.map((x) => sig(x.name, x.version)));
  const rows = all.filter((r) => here.has(sig(r.v[NAME[type]], r.v.Version)));
  const have = new Set(rows.map((r) => sig(r.v[NAME[type]], r.v.Version)));
  inv.forEach((x, i) => {
    if (have.has(sig(x.name, x.version))) return;
    const v = Object.fromEntries(COLS[type].map((c) => [c.label, '—']));
    v[NAME[type]] = x.name;
    if (type === 'SBOM') { v.Version = x.version; v.License = x.license ?? '—'; v.PURL = x.purl ?? '—'; v['Component ID'] = softwareComponent(x.name, x.version)?.id ?? '—'; }
    rows.push({ id: `v${version}:${x.name}#${i}`, cves: [], v });
  });
  return rows;
}

function cellOf(r: Row, label: string, onOpen: (id: string) => void): ReactNode {
  const v = r.v[label];
  if (!v || v === '—') return <Dash />;
  if (label === 'Component ID') return <button type="button" onClick={() => onOpen(v)} className={`${idPill} hover:bg-[color:var(--neutral-lighter,#d0e8f9)]`}>{v}</button>;
  if (label === 'Vulnerabilities') {
    if (r.findings) return <ToneTag tone="danger">{v}</ToneTag>;
    return r.cves.length ? <ToneTag tone="danger" title={r.cves.join(', ')}><ShieldAlert size={12} />{r.cves.length} CVE</ToneTag> : <Dash />;
  }
  if (label === 'Posture') return <ToneTag tone={POSTURE_TONE[v] ?? 'neutral'}>{v}</ToneTag>;
  return <span className="block truncate" title={v}>{v}</span>;
}

export function BomComponentsDrawer({ app, type, version, cveFirst, onClose }: { app: BomApp; type: BomType; version: number; /** opened from a CVE count */ cveFirst?: boolean; onClose: () => void }) {
  const links = useBomLinks();
  /* Opens the component's own page; this drawer closes so the page is not behind it. */
  const openId = (id: string) => { const c = type === 'AI BOM' ? aiCatalog().find((x) => x.id === id) : softwareComponents().find((x) => x.id === id); if (!c) return; onClose(); type === 'AI BOM' ? links.openAi(c as any) : links.openSoftware(c as any); };
  const [tab, setTab] = useState<'items' | 'deps'>('items');
  const [only, setOnly] = useState<'All' | 'CVEs'>(cveFirst ? 'CVEs' : 'All');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const cols = COLS[type];
  const all = useMemo(() => rowsOf(app, type, version), [app, type, version]);
  const graph = useMemo(() => (type === 'SBOM' ? dependencyGraph(app.id, scopeKey(app)) : null), [app, type]);
  const fields = useMemo(() => cols.map((c) => ({ label: c.label, get: (r: Row) => r.v[c.label] ?? '' })), [cols]);
  const vulnerable = all.filter((r) => r.cves.length > 0);
  const cves = vulnerable.reduce((n, r) => n + r.cves.length, 0);
  const base = only === 'CVEs' ? vulnerable : all;
  const f = useColumnFilter(base, fields);
  useEffect(() => setPage(1), [only, f.query, f.conditions]);
  const pageRows = f.filtered.slice((page - 1) * perPage, page * perPage);
  const name = app.version !== '—' ? `${app.name} ${app.version}` : app.name;

  return (
    <SideDrawer width={1240} flush title={name} sub={`${TITLE[type]} · v${version}`} onClose={onClose}>
      {graph && (
        <div className="flex flex-shrink-0 gap-2.5 border-b border-[color:var(--detail-border,#e5e7eb)] px-5">
          {([['items', 'Components', all.length], ['deps', 'Dependencies', graph.edges]] as const).map(([id, label, n]) => (
            <button key={id} type="button" onClick={() => setTab(id)} className={`-mb-px border-b-2 px-2 py-3 text-[14px] font-medium transition-colors ${tab === id ? 'border-[color:var(--tab-active-color,#3D8BD0)] text-[color:var(--tab-active-color,#3D8BD0)]' : 'border-transparent text-[color:var(--tab-inactive-color,#6b7280)] hover:border-[color:var(--border-color-hover,#CBD5E1)]'}`}>
              {label}<span className="ml-1.5 rounded-full bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 text-[11px] font-semibold text-[color:var(--detail-pill-text,var(--detail-accent,#3D8BD0))]">{n.toLocaleString()}</span>
            </button>
          ))}
        </div>
      )}
      {tab === 'deps' && graph ? <BomDependencyTree graph={graph} onInspect={(n) => { setTab('items'); setOnly('All'); f.setQuery(''); f.setConditions([{ field: 'Component', op: 'is', value: n }]); }} /> : (<>
        <div className="flex flex-shrink-0 items-center gap-2 px-5 py-3">
          {vulnerable.length > 0 && (
            <div className="pill-track flex-shrink-0">
              <button type="button" aria-pressed={only === 'All'} onClick={() => setOnly('All')}>All {all.length}</button>
              <button type="button" aria-pressed={only === 'CVEs'} title={`${vulnerable.length} component${plural(vulnerable.length)} carrying ${cves} CVE${plural(cves)}`} onClick={() => setOnly('CVEs')}>CVEs {vulnerable.length}</button>
            </div>
          )}
          <ColumnFilterSearch rows={base} fields={fields} query={f.query} onQuery={f.setQuery} conditions={f.conditions} onConditions={f.setConditions} placeholder="Search, or filter by a column" className="min-w-0 flex-1" />
          <GridExport name={`${app.id}-${type}-v${version}`} title={`${name} · ${TITLE[type]} · v${version}`} columns={cols.map((c) => c.label)} rows={() => f.filtered.map((r) => cols.map((c) => (c.label === 'Vulnerabilities' && r.cves.length ? r.cves.join(', ') : r.v[c.label])))} />
        </div>
        <div className="min-h-0 flex-1 overflow-auto px-1">
          <table className="w-full table-fixed" style={{ minWidth: 1160 }}>
            <colgroup>{cols.map((c) => <col key={c.label} className={c.w} />)}</colgroup>
            <thead className="sticky top-0 z-[1] border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]"><tr>{cols.map((c) => <th key={c.label} className={`whitespace-nowrap px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider ${body}`}>{c.label}</th>)}</tr></thead>
            <tbody className="divide-y divide-[color:var(--detail-border-soft,#e5e7eb)]">
              {pageRows.map((r) => <tr key={r.id} className="transition-colors hover:bg-[color:var(--grid-row-hover,#FBFCFD)]">{cols.map((c) => <td key={c.label} className={`px-4 py-3 text-[13px] ${body}`}>{cellOf(r, c.label, openId)}</td>)}</tr>)}
            </tbody>
          </table>
          {f.filtered.length === 0 && <p className={`py-14 text-center text-[13px] ${muted}`}>No {TITLE[type].toLowerCase()} match your filters.</p>}
        </div>
        <div className="flex-shrink-0"><Pagination currentPage={page} totalPages={Math.max(1, Math.ceil(f.filtered.length / perPage))} itemsPerPage={perPage} totalItems={f.filtered.length} onPageChange={setPage} onItemsPerPageChange={(n) => { setPerPage(n); setPage(1); }} /></div>
      </>)}
    </SideDrawer>
  );
}
