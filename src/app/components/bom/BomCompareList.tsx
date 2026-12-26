/* BOM — the list view of "Compare versions". One plain table per BOM type with ONLY the columns that type has, so a
 * certificate never shows an empty PURL or licence, and a value is written once. A row opens for what has no column. */
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { AI_KIND_LABEL, cryptoLocation } from './bomStore';
import type { BomType, DiffEntry } from './bomStore';
import { body, Dash, LicenceTag, muted } from './BomUi';
import { th as TH } from '../vm/VmShared';

type Col = { label: string; w?: string; cell: (e: DiffEntry) => ReactNode };
const known = (v?: string | null) => (v && v !== '—' && v !== 'Not reported' ? v : null);
const Text = ({ v }: { v?: string | null }) => (known(v) ? <span className="block truncate" title={v!}>{v}</span> : <Dash />);

/** A value that moved: the old one quiet and struck through, then the new one. */
function Moved({ from, to }: { from?: string; to?: string }) {
  if (!from) return <Text v={to} />;
  return (
    <span className="flex min-w-0 items-center gap-1.5" title={`${from} → ${to}`}>
      <span className={`truncate line-through ${muted}`}>{from}</span><ArrowRight size={12} className={`flex-shrink-0 ${muted}`} /><span className="flex-shrink-0 font-medium">{to}</span>
    </span>
  );
}
const Name: Col = { label: 'Component', w: 'w-[220px]', cell: (e) => <span className="block truncate font-medium" title={e.name}>{e.name}</span> };
const CHANGE: Col = { label: 'Change', w: 'w-[130px]', cell: (e) => <Text v={e.bump ? `${e.bump[0].toUpperCase()}${e.bump.slice(1)} update` : null} /> };
const COLS: Record<BomType, Col[]> = {
  SBOM: [
    Name,
    { label: 'Version', w: 'w-[230px]', cell: (e) => <Moved from={e.fromVersion} to={e.version} /> },
    { label: 'Ecosystem', w: 'w-[130px]', cell: (e) => <Text v={e.ecosystem} /> },
    { label: 'Licence', w: 'w-[190px]', cell: (e) => (e.license && e.license !== '—' ? <LicenceTag licence={e.license} /> : <Text v={e.license} />) },
    { label: 'PURL', w: 'w-[300px]', cell: (e) => <Text v={e.purl?.startsWith('pkg:') ? e.purl : null} /> },
    { label: 'Type', w: 'w-[120px]', cell: (e) => <Text v={e.componentType} /> },
    CHANGE,
  ],
  CBOM: [
    { ...Name, label: 'Asset' },
    { label: 'Type', w: 'w-[130px]', cell: (e) => <Text v={e.componentType} /> },
    { label: 'Algorithm', w: 'w-[170px]', cell: (e) => { const c = e.crypto; return <Text v={c ? [known(c.algorithm), known(c.keyLength)].filter(Boolean).join(' · ') : e.ecosystem} />; } },
    { label: 'Expires', w: 'w-[230px]', cell: (e) => (e.crypto?.expiry ? <Moved from={e.fromVersion} to={e.version} /> : <Dash />) },
    { label: 'Found in', w: 'w-[270px]', cell: (e) => <Text v={e.crypto ? cryptoLocation(e.crypto) : undefined} /> },
    { label: 'Issuer', w: 'w-[200px]', cell: (e) => <Text v={e.crypto?.issuer} /> },
    { label: 'Signature', w: 'w-[160px]', cell: (e) => <Text v={e.crypto?.signature} /> },
    { label: 'Valid From', w: 'w-[150px]', cell: (e) => <Text v={e.crypto?.validFrom} /> },
    { label: 'Posture', w: 'w-[150px]', cell: (e) => <Text v={e.crypto?.posture} /> },
    { label: 'PURL', w: 'w-[260px]', cell: (e) => <Text v={e.purl?.startsWith('pkg:') ? e.purl : null} /> },
    CHANGE,
  ],
  'AI BOM': [
    Name,
    { label: 'Type', w: 'w-[160px]', cell: (e) => <Text v={AI_KIND_LABEL[e.componentType ?? ''] ?? e.componentType} /> },
    { label: 'Provider', w: 'w-[190px]', cell: (e) => <Text v={e.ecosystem} /> },
    { label: 'Runs as', w: 'w-[140px]', cell: (e) => <Text v={e.origin} /> },
    /* A model's version IS its name in the file, so it is not written twice. */
    { label: 'Version', w: 'w-[200px]', cell: (e) => (e.version === e.name ? <Dash /> : <Moved from={e.fromVersion} to={e.version} />) },
    { label: 'PURL', w: 'w-[300px]', cell: (e) => <Text v={e.purl?.startsWith('pkg:') ? e.purl : null} /> },
    CHANGE,
  ],
};

/** The filter tabs of each BOM type: its own columns that hold a few repeating values, plus vulnerabilities where the
 *  type carries them. One list per type, so the filter never offers a tab whose values the table does not show. */
const vulnWord = (e: DiffEntry) => (e.cves?.length ? 'With vulnerabilities' : 'No vulnerabilities');
export const FILTER_FIELDS: Record<BomType, { key: string; label: string; get: (e: DiffEntry) => string | null }[]> = {
  SBOM: [
    { key: 'eco', label: 'Ecosystem', get: (e) => known(e.ecosystem) },
    { key: 'lic', label: 'Licence', get: (e) => known(e.license) },
    { key: 'vuln', label: 'Vulnerabilities', get: vulnWord },
  ],
  CBOM: [
    { key: 'type', label: 'Type', get: (e) => known(e.componentType) },
    { key: 'alg', label: 'Algorithm', get: (e) => known(e.crypto?.algorithm ?? e.ecosystem) },
  ],
  'AI BOM': [
    { key: 'type', label: 'Type', get: (e) => known(AI_KIND_LABEL[e.componentType ?? ''] ?? e.componentType) },
    { key: 'prov', label: 'Provider', get: (e) => known(e.ecosystem) },
    { key: 'runs', label: 'Runs as', get: (e) => known(e.origin) },
    { key: 'vuln', label: 'Vulnerabilities', get: vulnWord },
  ],
};

/* No row opens any more (Zeni, 26 Dec 2026): every field that used to sit under a row is a column, and the CVE IDs
   are blue links at the grid's own 13px. Wider than the drawer, so the grid scrolls sideways. */
export function BomCompareList({ type, rows, onOpenCve }: { type: BomType; rows: DiffEntry[]; onOpenCve: (id: string) => void }) {
  const cve: Col = { label: 'CVE ID', w: 'w-[220px]', cell: (e) => (e.cves?.length
    ? <span className="flex flex-wrap gap-x-2 gap-y-0.5">{e.cves.map((c) => <button key={c} type="button" title="Open this vulnerability" onClick={() => onOpenCve(c)} className="whitespace-nowrap text-[13px] text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{c}</button>)}</span>
    : <Dash />) };
  /* CVE ID is the 3rd column (Zeni, 26 Dec 2026). */
  const cols = type === 'CBOM' ? COLS[type] : [...COLS[type].slice(0, 2), cve, ...COLS[type].slice(2)];
  const minW = cols.reduce((n, c) => n + (Number(/w-\[(\d+)px\]/.exec(c.w ?? '')?.[1]) || 200), 0);
  return (
    <div className="overflow-x-auto">
      <table className="w-full table-fixed" style={{ minWidth: minW }}>
        <colgroup>{cols.map((c) => <col key={c.label} className={c.w} />)}</colgroup>
        {/* The listing grid (Zeni, 21 Dec 2026): end to end, the listing header and row colours; the first column sits on the 20px page edge. */}
        <thead data-grid-head="" className="border-b border-[color:var(--detail-border-soft,#E5E7EB)]">
          <tr>{cols.map((c, ci) => <th key={c.label} className={`${TH} uppercase ${ci === 0 ? 'pl-5' : ''}`}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((e, i) => (
            <tr key={`${e.name}@${e.version}#${i}`} className={`border-b border-[color:var(--detail-border-soft,#E5E7EB)] text-[13px] ${body} transition-colors hover:bg-[color:var(--grid-row-hover,#FBFCFD)]`}>
              {cols.map((c, ci) => <td key={c.label} className={`px-4 py-3 align-top ${ci === 0 ? 'pl-5' : ''}`}>{c.cell(e)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
