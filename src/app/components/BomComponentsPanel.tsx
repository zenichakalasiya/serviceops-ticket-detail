import { useState, useEffect, useRef } from 'react';
import { X, Search, Download, Columns3, ChevronRight, Check, Filter, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { Pagination } from './Pagination';
import { bomComponents, bomCryptoAssets, bomAiModels, bomDiff, bomCiId } from './bomData';
import type { BomType } from './bomData';

/* Side drawer listing every record in ONE BOM scope — opened from "View components / crypto
 * assets / models · N" on a version card. Columns differ per BOM type; filtering is a single
 * search box that builds field → operator → value conditions, so adding a column never adds
 * another select to the toolbar. */

const ORIGIN_STYLE: Record<string, { bg: string; text: string }> = {
  'Open-source': { bg: 'var(--detail-tag-success-bg,#ECFDF3)', text: 'var(--detail-tag-success-text,#22A06B)' },
  Proprietary: { bg: 'var(--detail-pill-bg,#EFF6FF)', text: 'var(--detail-accent,#3D8BD0)' },
  'Third-party': { bg: 'var(--detail-tag-warning-bg,#FEF7E6)', text: 'var(--detail-tag-warning-text,#D97706)' },
};
const COMPLIANCE_STYLE: Record<string, { bg: string; text: string }> = {
  Compliant: { bg: 'var(--detail-tag-success-bg,#ECFDF3)', text: 'var(--detail-tag-success-text,#22A06B)' },
  Deprecated: { bg: 'var(--detail-tag-warning-bg,#FEF7E6)', text: 'var(--detail-tag-warning-text,#D97706)' },
  'Quantum-vulnerable': { bg: 'var(--detail-tag-danger-bg,#FEF3F2)', text: 'var(--detail-tag-danger-text,#DC2626)' },
};
/** What this version did to a component — the listing leads with these before the unchanged bulk. */
const CHANGE_STYLE: Record<string, { bg: string; text: string }> = {
  Added: { bg: 'var(--detail-tag-success-bg,#ECFDF3)', text: 'var(--detail-tag-success-text,#22A06B)' },
  Updated: { bg: 'var(--detail-tag-warning-bg,#FEF7E6)', text: 'var(--detail-tag-warning-text,#D97706)' },
  Removed: { bg: 'var(--detail-tag-danger-bg,#FEF3F2)', text: 'var(--detail-tag-danger-text,#DC2626)' },
  Unchanged: { bg: 'var(--detail-segment-active-bg,#F1F5F9)', text: 'var(--detail-text-secondary,#64748B)' },
};
const CHANGE_ORDER: Record<string, number> = { Added: 0, Updated: 1, Removed: 2, Unchanged: 3 };

function TintPill({ value, map }: { value: string; map: Record<string, { bg: string; text: string }> }) {
  const s = map[value] ?? { bg: 'var(--detail-segment-active-bg,#F1F5F9)', text: 'var(--detail-text-secondary,#64748B)' };
  return (
    <span className="inline-block rounded-sm px-2 py-0.5 text-[12px] font-medium" style={{ backgroundColor: s.bg, color: s.text }}>
      {value}
    </span>
  );
}

type Operator = 'is' | 'is not' | 'contains' | 'does not contain';
const OPERATORS: Operator[] = ['is', 'is not', 'contains', 'does not contain'];
/** is / is not pick from the column's real values; contains takes free text. */
const isListOperator = (op: Operator) => op === 'is' || op === 'is not';

interface Condition { field: string; op: Operator; value: string }

const matches = (cellValue: string, c: Condition): boolean => {
  const a = cellValue.toLowerCase();
  const b = c.value.toLowerCase();
  switch (c.op) {
    case 'is': return a === b;
    case 'is not': return a !== b;
    case 'contains': return a.includes(b);
    case 'does not contain': return !a.includes(b);
  }
};

/** How this version's listing can be narrowed: by what it changed, or by what carries a CVE. */
export type ChangeTab = 'All' | 'CVEs' | 'Added' | 'Updated' | 'Removed' | 'Unchanged';
// CVEs sits second — it is the cut a reviewer makes most often, and it is not a change kind.
const CHANGE_TABS: ChangeTab[] = ['All', 'CVEs', 'Added', 'Updated', 'Removed', 'Unchanged'];

interface BomComponentsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  endpointId: string;
  hostName: string;
  productKey: string;
  productLabel: string;
  type: BomType;
  version: number;
  format: string;
  /** Opened from a version's CVE metric — lead with the vulnerable components. */
  cveFirst?: boolean;
  /** Which change tab to open on — set by whichever count the user clicked. */
  initialTab?: ChangeTab;
}

export function BomComponentsPanel({
  isOpen, onClose, endpointId, hostName, productKey, productLabel, type, version, format,
  cveFirst = false, initialTab = 'All',
}: BomComponentsPanelProps) {
  const [tab, setTab] = useState<ChangeTab>(initialTab);
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  // Filter builder: null = closed, else which step of field → operator → value we are on.
  const [builder, setBuilder] = useState<{ field?: string; op?: Operator } | null>(null);
  const [valueQuery, setValueQuery] = useState('');
  const valueInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setCurrentPage(1); }, [conditions]);
  // A different BOM type / scope / version means different columns — start clean.
  useEffect(() => {
    if (!isOpen) return;
    setConditions([]); setSelected(new Set()); setCurrentPage(1); setBuilder(null); setValueQuery('');
  }, [isOpen, type, productKey, version]);
  // Each opening honours the count that was clicked, so re-opening on a different metric lands
  // on that metric's tab rather than wherever the panel was last left.
  useEffect(() => { if (isOpen) { setTab(initialTab); setCurrentPage(1); } }, [isOpen, initialTab, version]);

  if (!isOpen) return null;

  const title = type === 'SBOM' ? 'Software components' : type === 'CBOM' ? 'Cryptographic assets' : 'AI models';
  const noun = type === 'SBOM' ? 'components' : type === 'CBOM' ? 'crypto assets' : 'models';

  // Every row is a field map (drives filtering) plus the cells to render.
  type Cell = string | { pill: string; map: Record<string, { bg: string; text: string }> } | { cves: string[] };
  interface Row { id: string; fields: Record<string, string>; cells: Cell[]; mono: number[]; link?: number; cveCount?: number }

  let headers: string[] = [];
  let rows: Row[] = [];

  /* What this version changed. Keyed by name AND version, because a real host carries several
   * BUILDS of the same library and the catalog reflects that — keying on name alone tagged every
   * build of a changed component, so the tab counts disagreed with the version card. The
   * name-only map is the fallback for types whose rows carry no comparable version (CBOM). */
  const diff = version > 1 ? bomDiff(endpointId, productKey, type, version - 1, version) : null;
  const changeOf = new Map<string, string>();
  const changeOfName = new Map<string, string>();
  const tag = (e: { name: string; version: string; fromVersion?: string }, kind: string) => {
    changeOf.set(`${e.name}@${e.version}`, kind);
    // An update is one component at two builds. The grid renders the host's current inventory,
    // so the row may still carry the version it was updated FROM — tag both, or the change
    // silently disappears from the listing while the version card still counts it.
    if (e.fromVersion) changeOf.set(`${e.name}@${e.fromVersion}`, kind);
    changeOfName.set(e.name, kind);
  };
  diff?.added.forEach((e) => tag(e, 'Added'));
  diff?.updated.forEach((e) => tag(e, 'Updated'));
  const change = (name: string, ver?: string) => {
    if (version === 1) return 'Added';
    if (ver !== undefined) return changeOf.get(`${name}@${ver}`) ?? 'Unchanged';
    return changeOfName.get(name) ?? 'Unchanged';
  };

  if (type === 'SBOM') {
    headers = ['Component', 'Version', 'Vulnerabilities', 'Type', 'Ecosystem', 'PURL', 'License', 'Origin'];
    rows = bomComponents(endpointId, productKey).map((c, i) => ({
      id: `${c.name}@${c.version}#${i}`,
      fields: { Component: c.name, Version: c.version, Vulnerabilities: c.cves?.length ? 'Yes' : 'No', Type: c.type, Ecosystem: c.ecosystem, PURL: c.purl, License: c.license, Origin: c.origin },
      cells: [c.name, c.version, { cves: c.cves ?? [] }, c.type, c.ecosystem, c.purl, c.license, { pill: c.origin, map: ORIGIN_STYLE }],
      mono: [0, 1, 5],
      link: 5,
      cveCount: c.cves?.length ?? 0,
    }));
  } else if (type === 'CBOM') {
    // CBOM columns are genuinely different from SBOM: an algorithm has no ecosystem or PURL,
    // it has a primitive, a key length, where it is used and whether it survives PQC migration.
    headers = ['Asset', 'Primitive', 'Algorithm', 'Key Length', 'Protocol', 'Location', 'Expiry', 'Compliance'];
    rows = bomCryptoAssets(endpointId, productKey).map((c, i) => ({
      id: `${c.name}#${i}`,
      fields: { Asset: c.name, Primitive: c.primitive, Algorithm: c.algorithm, 'Key Length': c.keyLength, Protocol: c.protocol, Location: c.location, Expiry: c.expiry ?? '—', Compliance: c.compliance },
      cells: [c.name, c.primitive, c.algorithm, c.keyLength, c.protocol, c.location, c.expiry ?? '—', { pill: c.compliance, map: COMPLIANCE_STYLE }],
      mono: [2, 3, 5],
    }));
  } else {
    headers = ['Model', 'Provider', 'Version', 'Task', 'Parameters', 'Source', 'License', 'Used For'];
    rows = bomAiModels(endpointId, productKey).map((m, i) => ({
      id: `${m.name}#${i}`,
      fields: { Model: m.name, Provider: m.provider, Version: m.version, Task: m.task, Parameters: m.parameters, Source: m.source, License: m.license, 'Used For': m.usage },
      cells: [m.name, m.provider, m.version, m.task, m.parameters, m.source, m.license, m.usage],
      mono: [0, 2],
    }));
  }

  // Removed components are no longer in the BOM, but they are part of what this version did —
  // append them so the listing tells the whole change story, then sort changes to the top.
  const nameKey = headers[0];
  // SBOM and AI BOM rows carry a Version column that pins a change to one build; CBOM does not.
  const verKey = headers.includes('Version') ? 'Version' : undefined;
  if (diff) {
    const present = new Set(rows.map((r) => `${r.fields[nameKey] ?? ''}@${verKey ? r.fields[verKey] ?? '' : ''}`));
    diff.removed.forEach((e, i) => {
      tag(e, 'Removed');
      // Only synthesise a row when the component is genuinely gone from the current list —
      // otherwise the existing row just gets tagged Removed and we'd render it twice.
      if (present.has(`${e.name}@${verKey ? e.version : ''}`)) return;
      const blank = headers.slice(1).map((h) => (verKey && h === verKey ? e.version : '—'));
      rows.push({
        id: `removed:${e.name}#${i}`,
        fields: {
          ...Object.fromEntries(headers.map((h) => [h, '—'])),
          [nameKey]: e.name,
          ...(verKey ? { [verKey]: e.version } : {}),
        },
        cells: [e.name, ...blank],
        mono: [0],
      });
    });
  }

  /* The change kind rides on the row as a FIELD, not a column — the tab above already says which
   * change you are looking at, so a column repeating it on every row is dead width. */
  rows = rows
    .map((r) => ({
      ...r,
      fields: { ...r.fields, Change: change(String(r.fields[nameKey] ?? ''), verKey ? String(r.fields[verKey] ?? '') : undefined) },
    }))
    // Arriving from a version's CVE metric, the vulnerable components are the whole point, so
    // they lead — most CVEs first. Otherwise the change order stands.
    .sort((a, b) => {
      if (cveFirst) {
        const d = (b.cveCount ?? 0) - (a.cveCount ?? 0);
        if (d !== 0) return d;
      }
      return CHANGE_ORDER[a.fields.Change] - CHANGE_ORDER[b.fields.Change];
    });

  // Change is a tab, not a searchable column — offering it in the filter builder too would give
  // two controls for one thing that could disagree.
  const fieldNames = (rows.length ? Object.keys(rows[0].fields) : headers).filter((h) => h !== 'Excluded Paths' && h !== 'Change');
  const valuesFor = (field: string) => Array.from(new Set(rows.map((r) => r.fields[field]).filter(Boolean))).sort();

  // Counts come from the unfiltered set, so a tab badge always says how many exist rather than
  // how many survive the current search.
  const inTab = (r: Row, t: ChangeTab) =>
    t === 'All' ? true : t === 'CVEs' ? (r.cveCount ?? 0) > 0 : r.fields.Change === t;
  const tabCount = (t: ChangeTab) => rows.filter((r) => inTab(r, t)).length;
  // Only SBOM rows carry vulnerabilities, so the CVEs tab is offered only where it can mean
  // something rather than sitting permanently at zero.
  const shownTabs = CHANGE_TABS.filter((t) => t !== 'CVEs' || rows.some((r) => (r.cveCount ?? 0) > 0));
  /* The version card counts CVEs; this tab counts the COMPONENTS carrying them, because a tab
   * badge has to match the number of rows behind it. One component can carry several, so the two
   * legitimately differ — the tooltip says so rather than leaving it looking like a bug. */
  const totalCves = rows.reduce((n, r) => n + (r.cveCount ?? 0), 0);

  const filtered = rows
    .filter((r) => inTab(r, tab))
    .filter((r) => conditions.every((c) => matches(r.fields[c.field] ?? '', c)));
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const pageRows = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const toggleRow = (id: string, on: boolean) =>
    setSelected((prev) => { const n = new Set(prev); on ? n.add(id) : n.delete(id); return n; });
  const pageAllSelected = pageRows.length > 0 && pageRows.every((r) => selected.has(r.id));

  const addCondition = (value: string) => {
    if (!builder?.field || !builder.op || !value.trim()) return;
    setConditions((prev) => [...prev, { field: builder.field!, op: builder.op!, value: value.trim() }]);
    setBuilder(null); setValueQuery('');
  };

  // Export acts on the selection when there is one, otherwise on everything filtered.
  const exportCount = selected.size > 0 ? selected.size : filtered.length;
  const exportLabel = selected.size > 0 ? `Export ${selected.size}` : 'Export All';

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-end bg-black/50">
      <div className="flex h-full w-[1240px] max-w-[96vw] flex-col bg-[color:var(--page-background-color,#fff)] shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--detail-border,#DFE5ED)] px-5 py-3">
          <div className="min-w-0">
            <h3 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">{title}</h3>
            <p className="mt-0.5 text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">
              {bomCiId(endpointId)} · {hostName} · {productLabel} · {type} v{version} · {format}
            </p>
          </div>
          <button onClick={onClose} className="flex size-8 flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] hover:text-[color:var(--detail-text,#364658)]">
            <X size={18} />
          </button>
        </div>

        {/* What this version changed. The tab is the first cut a reviewer makes — "show me only
            what came in" — so it sits above the search rather than inside it. */}
        <div className="flex items-center gap-2.5 border-b border-[color:var(--detail-border-soft,#EEF2F6)] px-5">
          {shownTabs.map((t) => {
            const n = tabCount(t);
            const on = tab === t;
            // CVEs is a risk cut, not a change kind — its badge stays red so it never reads as
            // one more category of edit.
            const risk = t === 'CVEs' && n > 0;
            return (
              <button
                key={t}
                onClick={() => { setTab(t); setCurrentPage(1); }}
                title={t === 'CVEs' ? `${n} component${n === 1 ? '' : 's'} carrying ${totalCves} CVE${totalCves === 1 ? '' : 's'}` : undefined}
                className={`flex items-center gap-1.5 border-b-2 px-2 py-3 text-[13px] transition-colors ${
                  on
                    ? 'border-[color:var(--detail-accent,#3D8BD0)] font-medium text-[color:var(--detail-accent,#3D8BD0)]'
                    : 'border-transparent text-[color:var(--detail-text-secondary,#64748B)] hover:border-[color:var(--default-button-border,#CBD5E1)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]'
                }`}
              >
                {t === 'CVEs' && <ShieldAlert size={13} className={risk ? 'text-[color:var(--detail-tag-danger-text,#DC2626)]' : 'text-[color:var(--detail-text-faint,#9CA3AF)]'} />}
                {t}
                <span className={`rounded-sm px-1.5 py-px text-[11px] font-semibold ${
                  risk ? 'bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] text-[color:var(--detail-tag-danger-text,#DC2626)]' : on ? 'bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]' : 'bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text-secondary,#64748B)]'
                }`}>{n}</span>
              </button>
            );
          })}
        </div>

        {/* Search that builds filters — one control instead of a select per column */}
        <div className="flex items-start gap-2 px-5 py-3">
          <div className="relative flex-1">
            <div
              onClick={() => { if (!builder) setBuilder({}); }}
              className={`flex min-h-8 w-full cursor-text flex-wrap items-center gap-1.5 rounded border bg-[color:var(--page-background-color,#fff)] px-2.5 py-1 transition-colors ${
                builder ? 'border-[color:var(--detail-accent,#3D8BD0)] ring-1 ring-[color:var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--detail-border,#d1d5db)]'
              }`}
            >
              {conditions.map((c, i) => (
                <span key={i} className="inline-flex items-center gap-1 rounded-sm bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 py-0.5 text-[12px] text-[color:var(--detail-accent,#3D8BD0)]">
                  <span className="font-medium">{c.field}</span>
                  <span className="text-[color:var(--detail-text-muted,#7B8FA5)]">{c.op}</span>
                  <span className="font-medium">{c.value}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); setConditions((p) => p.filter((_, j) => j !== i)); }}
                    className="text-[color:var(--page-link-color,#3D8BD0)]/70 hover:text-[color:var(--detail-tag-danger-text,#DC2626)]"
                  ><X size={12} /></button>
                </span>
              ))}
              {conditions.length === 0 && !builder && (
                <span className="text-[13px] text-[color:var(--detail-text-faint,#9ca3af)]">Select field to search...</span>
              )}
              {builder && (
                <span className="inline-flex items-center gap-1 text-[13px] text-[color:var(--detail-text,#364658)]">
                  {builder.field && <span className="font-medium">{builder.field}</span>}
                  {builder.field && <ChevronRight size={13} className="text-[color:var(--detail-text-faint,#9CA3AF)]" />}
                  {builder.op && <span className="text-[color:var(--detail-text-muted,#7B8FA5)]">{builder.op}</span>}
                  {builder.op && <ChevronRight size={13} className="text-[color:var(--detail-text-faint,#9CA3AF)]" />}
                </span>
              )}
              <Search className="ml-auto flex-shrink-0 text-[color:var(--detail-text-faint,#9ca3af)]" size={16} />
            </div>

            {/* Three-step popup: field → operator → value */}
            {builder && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => { setBuilder(null); setValueQuery(''); }} />
                <div className="absolute left-0 top-full z-50 mt-1 w-[320px] rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-lg">
                  {!builder.field && (
                    <>
                      <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">Filter by field</div>
                      <div className="max-h-[300px] overflow-y-auto">
                        {fieldNames.map((f) => (
                          <button
                            key={f}
                            onClick={() => setBuilder({ field: f })}
                            className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]"
                          >
                            {f}<ChevronRight size={14} className="text-[color:var(--detail-text-faint,#9CA3AF)]" />
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  {builder.field && !builder.op && (
                    <>
                      <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">Operator</div>
                      {OPERATORS.map((op) => (
                        <button
                          key={op}
                          onClick={() => { setBuilder({ ...builder, op }); setValueQuery(''); setTimeout(() => valueInputRef.current?.focus(), 0); }}
                          className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]"
                        >
                          {op}<ChevronRight size={14} className="text-[color:var(--detail-text-faint,#9CA3AF)]" />
                        </button>
                      ))}
                    </>
                  )}

                  {builder.field && builder.op && (
                    <>
                      <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">Value</div>
                      <div className="px-3 pb-2">
                        <input
                          ref={valueInputRef}
                          type="text"
                          value={valueQuery}
                          onChange={(e) => setValueQuery(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') addCondition(valueQuery); }}
                          placeholder={isListOperator(builder.op) ? 'Search values...' : 'Type a value, then Enter'}
                          className="h-8 w-full rounded border border-[color:var(--field-border-color,#E5E7EB)] bg-[color:var(--detail-surface,#F9FAFB)] px-3 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9CA3AF)] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[color:var(--focus-color,#3D8BD0)]"
                        />
                      </div>
                      {isListOperator(builder.op) && (
                        <div className="max-h-[240px] overflow-y-auto">
                          {valuesFor(builder.field)
                            .filter((v) => !valueQuery.trim() || v.toLowerCase().includes(valueQuery.trim().toLowerCase()))
                            .map((v) => (
                              <button
                                key={v}
                                onClick={() => addCondition(v)}
                                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]"
                              >
                                <span className="truncate">{v}</span>
                                <Check size={14} className="flex-shrink-0 text-transparent" />
                              </button>
                            ))}
                          {valuesFor(builder.field).filter((v) => !valueQuery.trim() || v.toLowerCase().includes(valueQuery.trim().toLowerCase())).length === 0 && (
                            <div className="px-3 py-3 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No matching values</div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {conditions.length > 0 && (
            <button
              onClick={() => setConditions([])}
              className="inline-flex h-8 flex-shrink-0 items-center gap-1.5 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-2.5 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]"
            >
              <Filter size={14} className="text-[color:var(--detail-text-muted,#7B8FA5)]" /> Clear all
            </button>
          )}
          <button className="flex size-8 flex-shrink-0 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-text,#364658)]" title="Columns">
            <Columns3 size={16} />
          </button>
          {/* Export sits with the controls that decide WHAT gets exported — the tab, the search
              and the selection — rather than up in the title bar away from all of them. */}
          <button
            onClick={() => toast.success(`${exportCount} ${noun} exported`)}
            className="inline-flex h-8 flex-shrink-0 items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3479b5)] hover:[--on-fill:var(--primary-button-text,#fff)]"
          >
            <Download size={15} /> {exportLabel}
          </button>
        </div>

        {/* Selection bar */}
        {selected.size > 0 && (
          <div className="mx-5 mb-3 flex items-center gap-3 rounded border border-[color:var(--detail-border,#E3E8EF)] bg-[color:var(--page-background-color,#fff)] px-3.5 py-2 text-[13px]">
            <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-md bg-[color:var(--detail-pill-bg,#EAF2FB)] px-1.5 text-[12px] font-semibold tabular-nums text-[color:var(--detail-accent,#3D8BD0)]">{selected.size}</span>
            <span className="text-[color:var(--detail-text-secondary,#64748B)]">{selected.size === 1 ? 'record' : 'records'} selected</span>
            <span className="h-4 w-px bg-[color:var(--neutral-lighter,#E3E8EF)]" />
            <button onClick={() => setSelected(new Set())} className="text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">Unselect all</button>
          </div>
        )}

        {/* Grid */}
        <div className="min-h-0 flex-1 overflow-auto px-5">
          {/* SBOM carries a long PURL column, so it needs more room than the other two. */}
          <table className={`w-full ${type === 'SBOM' ? 'min-w-[1320px]' : 'min-w-[1180px]'}`}>
            <thead className="sticky top-0 z-10 border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
              <tr>
                <th className="w-[40px] px-4 py-2.5 text-left">
                  <input
                    type="checkbox"
                    checked={pageAllSelected}
                    onChange={(e) => {
                      const on = e.target.checked;
                      setSelected((prev) => {
                        const n = new Set(prev);
                        pageRows.forEach((r) => (on ? n.add(r.id) : n.delete(r.id)));
                        return n;
                      });
                    }}
                    className="h-3.5 w-3.5 cursor-pointer rounded border-[color:var(--field-border-color,#d1d5db)] text-[color:var(--detail-accent,#3D8BD0)] focus:ring-[color:var(--focus-color,#3D8BD0)] focus:ring-offset-0"
                  />
                </th>
                {headers.map((h) => (
                  <th key={h} className="whitespace-nowrap px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[color:var(--detail-text,#364658)]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
              {pageRows.length === 0 ? (
                <tr><td colSpan={headers.length + 1} className="px-4 py-12 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No {noun} match your filters.</td></tr>
              ) : pageRows.map((r) => (
                <tr key={r.id} className="transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selected.has(r.id)}
                      onChange={(e) => toggleRow(r.id, e.target.checked)}
                      className="h-3.5 w-3.5 cursor-pointer rounded border-[color:var(--field-border-color,#d1d5db)] text-[color:var(--detail-accent,#3D8BD0)] focus:ring-[color:var(--focus-color,#3D8BD0)] focus:ring-offset-0"
                    />
                  </td>
                  {r.cells.map((c, ci) => (
                    <td key={ci} className="whitespace-nowrap px-4 py-3 text-[12px] text-[color:var(--detail-text,#364658)]">
                      {typeof c === 'string' ? (
                        <span
                          className={`block max-w-[300px] truncate ${r.mono.includes(ci) ? 'font-mono' : ''} ${r.link === ci ? 'text-[color:var(--detail-accent,#3D8BD0)]' : ''}`}
                          title={c}
                        >{c}</span>
                      ) : 'cves' in c ? (
                        c.cves.length ? (
                          <span
                            className="inline-flex items-center gap-1 rounded-sm bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] px-1.5 py-0.5 text-[11px] font-semibold text-[color:var(--detail-tag-danger-text,#DC2626)]"
                            title={c.cves.join(', ')}
                          >
                            <ShieldAlert size={11} />{c.cves.length} CVE
                          </span>
                        ) : <span className="text-[12px] text-[color:var(--detail-text-faint,#9ca3af)]">—</span>
                      ) : (
                        <TintPill value={c.pill} map={c.map} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer note + pagination */}
        <div className="border-t border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)]">
          <div className="px-5 pt-2 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">
            Showing {filtered.length} of {rows.length} {noun} for {productLabel}
            {type === 'SBOM' && ' · captures the CERT-In minimum elements (supplier, license, origin, direct + transitive dependencies, hash).'}
            {type === 'CBOM' && ' · algorithms, keys and certificates in use, with post-quantum posture.'}
            {type === 'AI BOM' && ' · models this product invokes, with provider, licence and purpose.'}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            itemsPerPage={itemsPerPage}
            totalItems={filtered.length}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(v) => { setItemsPerPage(v); setCurrentPage(1); }}
          />
        </div>
      </div>
    </div>
  );
}
