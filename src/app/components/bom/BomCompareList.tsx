/* BOM — the list view of "Compare versions". One plain table per BOM type with ONLY the columns that type has, so a
 * certificate never shows an empty PURL or licence, and a value is written once. A row opens for what has no column. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { AI_KIND_LABEL, cryptoLocation } from './bomStore';
import type { BomType, DiffEntry } from './bomStore';
import { body, Dash, LicenceTag, muted } from './BomUi';
import { th as TH } from '../vm/VmShared';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

/* DEMO (Zeni, 28 Dec 2026): one row carrying many CVE IDs, so "1 ID + N" and the popup's "+N more" can be seen.
   zlib 1.2.11 keeps its real CVE first; the rest are sample ids. */
const DEMO_CVES: Record<string, string[]> = {
  'zlib@1.2.11': ['CVE-2022-37434', 'CVE-2023-45853', 'CVE-2016-9840', 'CVE-2016-9841', 'CVE-2016-9842', 'CVE-2016-9843',
    'CVE-2005-2096', 'CVE-2005-1849', 'CVE-2004-0797', 'CVE-2003-0107', 'CVE-2002-0059', 'CVE-2018-1000654', 'CVE-2019-12900',
    'CVE-2020-14155', 'CVE-2021-22946', 'CVE-2021-3520', 'CVE-2022-0391', 'CVE-2022-1271', 'CVE-2022-23852', 'CVE-2022-43680',
    'CVE-2023-0466', 'CVE-2023-2650', 'CVE-2023-38545'],
};
const cvesOf = (e: DiffEntry) => [...(e.cves ?? []), ...(e.cves?.length ? DEMO_CVES[`${e.name}@${e.version}`] ?? [] : [])];
const POPUP_MAX = 15;

/** One CVE ID up front, the rest behind "+N"; hovering it lists up to 15 more as plain text, then "+N more". */
function CveIds({ ids, onOpen }: { ids: string[]; onOpen: (id: string) => void }) {
  if (!ids.length) return <Dash />;
  const [open, setOpen] = useState(false), [all, setAll] = useState(false);
  const rest = ids.slice(1), shown = all ? rest : rest.slice(0, POPUP_MAX), more = rest.length - shown.length;
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <button type="button" title="Open this vulnerability" onClick={() => onOpen(ids[0])} className="truncate whitespace-nowrap text-[13px] text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{ids[0]}</button>
      {rest.length > 0 && (
        <Tooltip delayDuration={0} open={open} onOpenChange={(o) => { setOpen(o); if (!o) setAll(false); }}>
          <TooltipTrigger asChild>
            <span className="inline-flex h-5 flex-shrink-0 cursor-default items-center rounded bg-[color:var(--detail-pill-bg,#EEF2F6)] px-1.5 text-[12px] font-medium tabular-nums text-[color:var(--detail-text,#364658)]">+{rest.length}</span>
          </TooltipTrigger>
          <TooltipContent side="bottom" align="start" className="max-w-[260px] text-wrap">
            <span className="block pb-1 text-[11px] opacity-70">{rest.length} more CVE ID{rest.length === 1 ? '' : 's'}</span>
            <span className={`grid grid-cols-1 gap-0.5 text-[12px] tabular-nums`}>{shown.map((c) => <span key={c}>{c}</span>)}</span>
            {/* "+N more" expands the list in place; "Show less" folds it back (Zeni, 28 Dec 2026). */}
            {more > 0 && <button type="button" onClick={(ev) => { ev.preventDefault(); setAll(true); }} className="mt-1 block text-[12px] underline-offset-2 opacity-80 hover:underline hover:opacity-100">+{more} more</button>}
            {all && rest.length > POPUP_MAX && <button type="button" onClick={(ev) => { ev.preventDefault(); setAll(false); }} className="mt-1 block text-[12px] underline-offset-2 opacity-80 hover:underline hover:opacity-100">Show less</button>}
          </TooltipContent>
        </Tooltip>
      )}
    </span>
  );
}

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
/** `indent`: the first column starts under a group header's NAME (20px edge + 24px icon tile + 8px gap), CVEs tab groups (Zeni, 28 Dec 2026). */
export function BomCompareList({ type, rows, onOpenCve, indent }: { type: BomType; rows: DiffEntry[]; onOpenCve: (id: string) => void; indent?: boolean }) {
  const first = indent ? 'pl-[52px]' : 'pl-5';
  const cve: Col = { label: 'CVE ID', w: 'w-[220px]', cell: (e) => <CveIds ids={cvesOf(e)} onOpen={onOpenCve} /> };
  /* CVE ID is the 3rd column (Zeni, 26 Dec 2026). */
  const cols = type === 'CBOM' ? COLS[type] : [...COLS[type].slice(0, 2), cve, ...COLS[type].slice(2)];
  const minW = cols.reduce((n, c) => n + (Number(/w-\[(\d+)px\]/.exec(c.w ?? '')?.[1]) || 200), 0);
  return (
    <div className="overflow-x-auto">
      <table className="w-full table-fixed" style={{ minWidth: minW }}>
        <colgroup>{cols.map((c) => <col key={c.label} className={c.w} />)}</colgroup>
        {/* The listing grid (Zeni, 21 Dec 2026): end to end, the listing header and row colours; the first column sits on the 20px page edge. */}
        <thead data-grid-head="" className="border-b border-[color:var(--detail-border-soft,#E5E7EB)]">
          <tr>{cols.map((c, ci) => <th key={c.label} className={`${TH} uppercase ${ci === 0 ? first : ''}`}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((e, i) => (
            <tr key={`${e.name}@${e.version}#${i}`} className={`border-b border-[color:var(--detail-border-soft,#E5E7EB)] text-[13px] ${body} transition-colors hover:bg-[color:var(--grid-row-hover,#FBFCFD)]`}>
              {cols.map((c, ci) => <td key={c.label} className={`px-4 py-3 align-top ${ci === 0 ? first : ''}`}>{c.cell(e)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
