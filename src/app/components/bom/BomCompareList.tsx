/* BOM — the list view of "Compare versions". One plain table per BOM type with ONLY the columns that type has, so a
 * certificate never shows an empty PURL or licence, and a value is written once. A row opens for what has no column. */
import { Fragment, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowRight, ChevronDown, ExternalLink } from 'lucide-react';
import { AI_KIND_LABEL, cryptoLocation } from './bomStore';
import type { BomType, DiffEntry } from './bomStore';
import { body, Dash, LicenceTag, muted } from './BomUi';
import { th as TH } from '../vm/VmShared';
import { CountTile } from './RefId';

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
const Name: Col = { label: 'Component', cell: (e) => <span className="block truncate font-medium" title={e.name}>{e.name}</span> };
const COLS: Record<BomType, Col[]> = {
  SBOM: [
    Name,
    { label: 'Version', w: 'w-[230px]', cell: (e) => <Moved from={e.fromVersion} to={e.version} /> },
    { label: 'Ecosystem', w: 'w-[130px]', cell: (e) => <Text v={e.ecosystem} /> },
    { label: 'Licence', w: 'w-[190px]', cell: (e) => (e.license && e.license !== '—' ? <LicenceTag licence={e.license} /> : <Text v={e.license} />) },
    { label: 'CVEs', w: 'w-[90px]', cell: (e) => (e.cves?.length ? <CountTile n={e.cves.length} title={e.cves.join(', ')} /> : <Dash />) },
  ],
  CBOM: [
    { ...Name, label: 'Asset' },
    { label: 'Type', w: 'w-[130px]', cell: (e) => <Text v={e.componentType} /> },
    { label: 'Algorithm', w: 'w-[170px]', cell: (e) => { const c = e.crypto; return <Text v={c ? [known(c.algorithm), known(c.keyLength)].filter(Boolean).join(' · ') : e.ecosystem} />; } },
    { label: 'Expires', w: 'w-[230px]', cell: (e) => (e.crypto?.expiry ? <Moved from={e.fromVersion} to={e.version} /> : <Dash />) },
    { label: 'Found in', w: 'w-[270px]', cell: (e) => <Text v={e.crypto ? cryptoLocation(e.crypto) : undefined} /> },
  ],
  'AI BOM': [
    Name,
    { label: 'Type', w: 'w-[160px]', cell: (e) => <Text v={AI_KIND_LABEL[e.componentType ?? ''] ?? e.componentType} /> },
    { label: 'Provider', w: 'w-[190px]', cell: (e) => <Text v={e.ecosystem} /> },
    { label: 'Runs as', w: 'w-[140px]', cell: (e) => <Text v={e.origin} /> },
    /* A model's version IS its name in the file, so it is not written twice. */
    { label: 'Version', w: 'w-[200px]', cell: (e) => (e.version === e.name ? <Dash /> : <Moved from={e.fromVersion} to={e.version} />) },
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

/** What a row has beyond its columns. Nothing = the row does not open. */
const factsOf = (e: DiffEntry): [string, string][] => {
  const c = e.crypto;
  return ([
    ['PURL', e.purl?.startsWith('pkg:') ? e.purl : null],
    ['Type', c || AI_KIND_LABEL[e.componentType ?? ''] ? null : e.componentType],
    ['Change', e.bump ? `${e.bump[0].toUpperCase()}${e.bump.slice(1)} update` : null],
    ['Issuer', c?.issuer], ['Signature', c?.signature], ['Valid from', c?.validFrom], ['Posture', c?.posture],
  ] as [string, string | null | undefined][]).filter((x): x is [string, string] => !!known(x[1]));
};

export function BomCompareList({ type, rows, onOpenCve }: { type: BomType; rows: DiffEntry[]; onOpenCve: (id: string) => void }) {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const cols = COLS[type];
  const toggle = (i: number) => setOpen((s) => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n; });
  return (
    <table className="w-full table-fixed">
      <colgroup>{cols.map((c) => <col key={c.label} className={c.w} />)}<col className="w-[44px]" /></colgroup>
      {/* The listing grid (Zeni, 21 Dec 2026): end to end, the listing header and row colours; the first column sits on the 20px page edge. */}
      <thead data-grid-head="" className="border-b border-[color:var(--detail-border-soft,#E5E7EB)]">
        <tr>{cols.map((c, ci) => <th key={c.label} className={`${TH} uppercase ${ci === 0 ? 'pl-5' : ''}`}>{c.label}</th>)}<th /></tr>
      </thead>
      <tbody>
        {rows.map((e, i) => {
          const facts = factsOf(e), cves = e.cves ?? [];
          const opens = facts.length > 0 || cves.length > 0, on = open.has(i);
          return (
            <Fragment key={`${e.name}@${e.version}#${i}`}>
              <tr onClick={opens ? () => toggle(i) : undefined} className={`text-[13px] ${body} ${on ? '' : 'border-b border-[color:var(--detail-border-soft,#E5E7EB)]'} ${opens ? 'cursor-pointer transition-colors hover:bg-[color:var(--grid-row-hover,#FBFCFD)]' : 'hover:bg-[color:var(--grid-row-hover,#FBFCFD)]'}`}>
                {cols.map((c, ci) => <td key={c.label} className={`px-4 py-3 ${ci === 0 ? 'pl-5' : ''}`}>{c.cell(e)}</td>)}
                <td className="pr-5 text-right">{opens && <button type="button" aria-expanded={on} aria-label={`${on ? 'Hide' : 'Show'} details of ${e.name}`} onClick={(ev) => { ev.stopPropagation(); toggle(i); }} className={`inline-flex size-6 items-center justify-center rounded hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] ${muted}`}><ChevronDown size={14} className={`transition-transform ${on ? 'rotate-180' : ''}`} /></button>}</td>
              </tr>
              {on && (
                <tr className="border-b border-[color:var(--detail-border-soft,#E5E7EB)]"><td colSpan={cols.length + 1} className="px-5 pb-3.5">
                  <dl className="flex flex-wrap gap-x-8 gap-y-2 text-[13px]">
                    {facts.map(([k, v]) => <div key={k} className="flex min-w-0 gap-2"><dt className={`flex-shrink-0 ${muted}`}>{k}</dt><dd className={`break-all ${body}`}>{v}</dd></div>)}
                  </dl>
                  {cves.length > 0 && (
                    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] ${facts.length ? 'mt-2' : ''}`}><span className={muted}>CVEs</span>
                      {cves.map((c) => <button key={c} type="button" title="Open this vulnerability" onClick={() => onOpenCve(c)} className="inline-flex items-center gap-1 font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{c}<ExternalLink size={12} /></button>)}
                    </div>
                  )}
                </td></tr>
              )}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}
