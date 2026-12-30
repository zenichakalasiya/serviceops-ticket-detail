/* BOM — everything inside ONE version: its components (SBOM), crypto assets (CBOM) or AI components (AI BOM), with the
 * dependency tree for an SBOM. */
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { ColumnFilterSearch, useColumnFilter } from '../ColumnFilterSearch';
import { GridExport } from '../vm/VmShared';
import { Pagination } from '../Pagination';
import { AI_KIND_LABEL, aiByName, aiByRef, aiCatalog, aiComponents, cryptoLocation, cryptoRows, dependencyGraph, hasProvider, inventoryAt, plural, sbomRows, scopeKey, severityOf, softwareComponent, softwareComponents } from './bomStore';
import { providerName } from './bomKpis';
import { SeverityShield } from '../columnLooks';
import { BOM_SEVERITY_OPTIONS } from './bomFilterAttrs';
import type { BomApp, BomType } from './bomStore';
import { BomDependencyTree } from './BomDependencyTree';
import { CountTile } from './RefId';
import { body, Dash, idPill, LicenceTag, muted, POSTURE_TONE, SideDrawer, ToneTag, useBomLinks } from './BomUi';

interface Row { id: string; v: Record<string, string>; cves: string[]; findings?: number; worst?: string | null; eolPast?: boolean }
const COLS: Record<BomType, { label: string; w: string }[]> = {
  /* Decision md 4.3: the Software Components list's order minus the "used where" columns; header "ID". */
  SBOM: [{ label: 'ID', w: 'w-[120px]' }, { label: 'Component', w: 'w-[190px]' }, { label: 'Version', w: 'w-[100px]' }, { label: 'Severity', w: 'w-[110px]' }, { label: 'CVEs', w: 'w-[90px]' }, { label: 'Fix Version', w: 'w-[110px]' }, { label: 'Type', w: 'w-[100px]' }, { label: 'Ecosystem', w: 'w-[100px]' }, { label: 'Licence', w: 'w-[140px]' }, { label: 'PURL', w: 'w-[260px]' }],
  CBOM: [{ label: 'Asset', w: 'w-[190px]' }, { label: 'Type', w: 'w-[110px]' }, { label: 'Algorithm', w: 'w-[110px]' }, { label: 'Key Length', w: 'w-[100px]' }, { label: 'Signature', w: 'w-[140px]' }, { label: 'Issuer', w: 'w-[190px]' }, { label: 'Location', w: 'w-[220px]' }, { label: 'Expiry', w: 'w-[120px]' }, { label: 'Posture', w: 'w-[160px]' }],
  /* Decision md 4.7: the AI Components list's order minus the "used where" columns. */
  'AI BOM': [{ label: 'ID', w: 'w-[120px]' }, { label: 'Component', w: 'w-[280px]' }, { label: 'Type', w: 'w-[160px]' }, { label: 'Version', w: 'w-[130px]' }, { label: 'Provider', w: 'w-[160px]' }, { label: 'End of Life', w: 'w-[140px]' }, { label: 'CVEs', w: 'w-[120px]' }],
};
const RANK: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
const cap = (x: string) => (x ? x[0].toUpperCase() + x.slice(1).toLowerCase() : x);
const TITLE = { SBOM: 'Software components', CBOM: 'Cryptographic assets', 'AI BOM': 'AI components' };
const NAME = { SBOM: 'Component', CBOM: 'Asset', 'AI BOM': 'Component' };

/** The rows of one version. The scan's full rows carry the detail; what that version's own inventory holds decides which
 *  of them are in it, and an item only an older version had is added from that inventory. */
function rowsOf(app: BomApp, type: BomType, version: number): Row[] {
  const key = scopeKey(app);
  const cat = type === 'AI BOM' ? aiCatalog() : [];
  let all: Row[];
  if (type === 'SBOM') all = sbomRows(app.id, key).map((r, i) => {
    const cves = r.cves ?? [], sc = softwareComponent(r.name, r.version);
    const worst = cves.map(severityOf).filter(Boolean).sort((a, b) => RANK[a!] - RANK[b!])[0] ?? null;
    return {
      id: `${r.name}@${r.version}#${i}`, cves, worst,
      v: { ID: sc?.id ?? '—', Component: r.name, Version: r.version, Severity: worst ?? '—', CVEs: cves.length ? String(cves.length) : '—', 'Fix Version': cves.length ? sc?.fixVersion ?? '—' : '—', Type: r.type, Ecosystem: r.ecosystem, Licence: r.license, PURL: r.purl },
    };
  });
  else if (type === 'CBOM') all = cryptoRows(app.id, key).map((r, i) => ({
    id: `${r.name}#${i}`, cves: [],
    v: { Asset: r.name, Type: r.primitive, Algorithm: r.algorithm, 'Key Length': r.keyLength, Signature: r.signature ?? '—', Issuer: r.issuer ?? '—', Location: cryptoLocation(r), Expiry: r.expiry ?? '—', Posture: r.posture },
  }));
  else all = aiComponents(app.id, key).map((r, i) => {
    const c = r.ref ? aiByRef(r.ref) : aiByName(r.name);
    const n = c?.findings?.length ?? 0;
    const listed = cat.find((x) => (r.ref ? x.ref === r.ref : x.name === r.name));
    const kind = c?.kind ?? r.kind;
    const worst = (c?.findings ?? []).map((x: any) => cap(String(x.severity ?? ''))).filter((x: string) => x in RANK).sort((a: string, b: string) => RANK[a] - RANK[b])[0] ?? null;
    const iso: string | undefined = c?.eol?.shutdown;
    const eol = iso ? new Date(`${iso}T00:00:00`) : null;
    return {
      id: `${r.name}#${i}`, cves: [], findings: n, worst, eolPast: !!eol && eol.getTime() < Date.now(),
      v: {
        ID: listed?.id ?? '—', Component: r.name, Type: kind ? AI_KIND_LABEL[kind] ?? kind : 'Model',
        /* Version: libraries and frameworks only; hosted and embedding models show — (decision 5.2). */
        Version: kind === 'hosted-llm' || kind === 'embedding-model' ? '—' : (c?.version ?? r.version) || '—',
        Provider: c ? (hasProvider(c) ? providerName(c.provider) || '—' : '—') : providerName(r.provider) || '—',
        'End of Life': eol && !Number.isNaN(eol.getTime()) ? eol.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—',
        CVEs: n ? String(n) : '—',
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
    if (type === 'SBOM') { v.Version = x.version; v.Licence = x.license ?? '—'; v.PURL = x.purl ?? '—'; v.ID = softwareComponent(x.name, x.version)?.id ?? '—'; }
    rows.push({ id: `v${version}:${x.name}#${i}`, cves: [], v });
  });
  return rows;
}

/* Same tiles as the AI Components listing's CVEs column (TicketTable x_aiCves). */
const AI_CVE_TILE: Record<string, [string, string]> = {
  Critical: ['var(--tf-tile-red,var(--detail-tag-danger-bg,#FEF3F2))', 'var(--tf-ink-red,var(--detail-tag-danger-text,#B42318))'],
  High: ['var(--tf-tile-orange,var(--orange-05,#FFF4ED))', 'var(--tf-ink-orange,var(--orange-70,#C4320A))'],
  Medium: ['var(--tf-tile-yellow,var(--yellow-05,#FEFBE8))', 'var(--tf-ink-yellow,var(--yellow-80,#A15C07))'],
  Low: ['var(--tf-tile-green,var(--detail-tag-success-bg,#ECFDF3))', 'var(--tf-ink-green,var(--detail-tag-success-text,#067647))'],
};

function cellOf(r: Row, label: string, onOpen: (id: string) => void): ReactNode {
  const v = r.v[label];
  if (!v || v === '—') return <Dash />;
  if (label === 'ID') return <button type="button" onClick={() => onOpen(v)} className={`${idPill} hover:bg-[color:var(--neutral-lighter,#d0e8f9)]`}>{v}</button>;
  if (label === 'Severity') return <SeverityShield label={v} color={BOM_SEVERITY_OPTIONS.find((o) => o.label === v)?.color ?? '#94A3B8'} />;
  /* The CVE count as the listings draw it (Zeni, 27 Dec 2026): SBOM = the red count tile of Software › CVEs (ids on
     hover); AI = the count on a tile in its worst severity's colour, as AI Components › CVEs. */
  if (label === 'CVEs') {
    const n = Number(v);
    const tone = r.findings && r.worst ? AI_CVE_TILE[r.worst] : undefined;
    if (!tone) return <CountTile n={n} title={r.cves.length ? r.cves.join(', ') : undefined} />;
    return <span title={`Worst: ${r.worst!.toLowerCase()}`} className="inline-flex min-w-[24px] items-center justify-center rounded px-1.5 py-0.5 text-[12px] font-medium tabular-nums" style={{ backgroundColor: tone[0], color: tone[1] }}>{n}</span>;
  }
  if (label === 'End of Life') return <span className="tabular-nums" style={r.eolPast ? { color: 'var(--detail-tag-danger-text,#B42318)' } : undefined}>{v}</span>;
  /* A copyleft licence wears the amber chip (decision 5.1, Licence flagged). */
  if (label === 'Licence') return <LicenceTag licence={v} />;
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
          <GridExport name={`${app.id}-${type}-v${version}`} title={`${name} · ${TITLE[type]} · v${version}`} columns={cols.map((c) => c.label)} rows={() => f.filtered.map((r) => cols.map((c) => (c.label === 'CVEs' && r.cves.length ? r.cves.join(', ') : r.v[c.label])))} />
        </div>
        {/* End to end (Zeni, 27 Dec 2026): no side inset on the scroll box; the first / last cells take the toolbar's 20px. */}
        <div className="min-h-0 flex-1 overflow-auto">
          <table className="w-full table-fixed [&_tr>:first-child]:!pl-5 [&_tr>:last-child]:!pr-5" style={{ minWidth: 1160 }}>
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
