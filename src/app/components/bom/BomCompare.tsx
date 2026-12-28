import { useState, useEffect } from 'react';
import { X, Search, ChevronDown, Check, ShieldAlert, CirclePlus, CircleMinus, RefreshCw, CircleEqual, List as ListIcon, Columns2 } from 'lucide-react';
import { BomCompareList, FILTER_FIELDS } from './BomCompareList';

/* DEMO (Zeni, 28 Dec 2026): sample CVEs so every group (Added, Updated, Removed, Unchanged) shows on the CVEs tab, and
   Unchanged has enough rows to need "Show all". Rows that already carry real CVEs keep them. */
const DEMO_CVE_ROWS: Record<string, number> = { Added: 99, Updated: 99, Removed: 99, Unchanged: 9 };
const demoCveIds = (seed: number) => {
  const n = 1 + (seed % 3), out: string[] = [];
  for (let i = 0; i < n; i++) out.push(`CVE-${2021 + ((seed + i) % 4)}-${String(10000 + ((seed * 7919 + i * 104729) % 89999)).padStart(5, '0')}`);
  return out;
};
function withDemoCves<T extends { cves?: string[] }>(kind: string, rows: T[]): T[] {
  let left = DEMO_CVE_ROWS[kind] ?? 0;
  return rows.map((e, i) => {
    if ((e.cves?.length ?? 0) > 0) return e;
    if (left <= 0) return e;
    left--;
    return { ...e, cves: demoCveIds(i + kind.length * 13) };
  });
}
const PREVIEW_ROWS = 5;
import { useBomLinks, useEscape } from './BomUi';
import { matchesFilter, matchesSearch, optionsFrom, TabListToolbar } from '../ComplianceTabFilter';
import type { FilterGroup, FilterValue } from '../ComplianceTabFilter';
import { BomDiffView } from './BomDiffView';
import type { DiffKind } from './BomDiffView';
import { bomVersions, inventoryAt, versionDiff } from './bomStore';
import type { BomType, DiffEntry as BomDiffEntry } from './bomStore';

/* Compare two versions of one BOM scope — a side drawer, so the version rail stays behind it.
 * Reading order in the All tab: the components carrying CVEs first (that is why anyone opens a
 * diff), then Added / Updated / Removed / Unchanged as their own sections. */

const KIND_META: Record<BomDiffEntry['kind'], { color: string; bg: string; text: string; Icon: typeof CirclePlus }> = {
  Added: { color: 'var(--detail-tag-success-text,#22C55E)', bg: 'var(--detail-tag-success-bg,#ECFDF3)', text: 'var(--detail-tag-success-text,#22A06B)', Icon: CirclePlus },
  /* Updated reads ORANGE (Zeni, 28 Dec 2026): the warning brown was too close to Removed's red. */
  Updated: { color: 'var(--orange-50,#F97316)', bg: 'var(--orange-05,#FFF4ED)', text: 'var(--orange-70,#C2410C)', Icon: RefreshCw },
  Removed: { color: 'var(--detail-tag-danger-text,#EF4444)', bg: 'var(--detail-tag-danger-bg,#FEF3F2)', text: 'var(--detail-tag-danger-text,#DC2626)', Icon: CircleMinus },
  Unchanged: { color: '#94A3B8', bg: 'var(--detail-segment-active-bg,#F1F5F9)', text: 'var(--detail-text-secondary,#64748B)', Icon: CircleEqual } /* the Plus / Minus family, not the dashed circle the product uses for 'pending' (Zeni, 21 Dec 2026) */,
};

type TabKey = 'CVEs' | 'Added' | 'Updated' | 'Removed' | 'Unchanged';
const KINDS: BomDiffEntry['kind'][] = ['Added', 'Updated', 'Removed', 'Unchanged'];

/** How a comparison tab maps onto the document diff. CVEs has no line-level equivalent — a
 *  vulnerability is a property of a package, not of a line — so it spotlights nothing. */
const TAB_TO_DIFF_KIND: Record<TabKey, DiffKind | null> = {
  CVEs: null, Added: 'inserted', Updated: 'modified', Removed: 'deleted', Unchanged: 'same',
};

/** One version end of the comparison — a single line, so it sits level with the scope select:
 *  "v3, Jun 14, 2026 (99)". The same shape repeats in the dropdown. */
function VersionBox({
  value, options, onChange, dateOf, countOf,
}: {
  value: number;
  options: number[];
  onChange: (v: number) => void;
  dateOf: (v: number) => string;
  countOf: (v: number) => number;
}) {
  const [open, setOpen] = useState(false);
  const label = (v: number) => (
    <>
      <span className="font-semibold text-[color:var(--detail-text,#364658)]">v{v}</span>
      <span className="text-[color:var(--detail-text,#364658)]">, {dateOf(v)} </span>
      <span className="text-[color:var(--detail-text-muted,#7B8FA5)]">({countOf(v)})</span>
    </>
  );
  return (
    <div className="relative w-[220px] flex-shrink-0">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 w-full items-center justify-between gap-2 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3 text-left text-[13px] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)]"
      >
        <span className="truncate">{label(value)}</span>
        <ChevronDown size={15} className={`flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full z-50 mt-1 w-full rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-lg">
            {options.map((o) => (
              <button
                key={o}
                onClick={() => { onChange(o); setOpen(false); }}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] transition-colors ${
                  o === value ? 'bg-[color:var(--detail-surface,#F5FAFF)]' : 'hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]'
                }`}
              >
                <span className="truncate">{label(o)}</span>
                {o === value && <Check size={15} className="flex-shrink-0 text-[color:var(--detail-accent,#3D8BD0)]" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

interface BomCompareVersionsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  endpointId: string;
  /** The application, as "name version". */
  label: string;
  productKey: string;
  type: BomType;
  /** Opened from a change count: that version against the one before it, on that tab. */
  initialVersion?: number;
  initialTab?: TabKey;
}

export function BomCompareVersionsPanel({
  isOpen, onClose, endpointId, label, productKey, type, initialVersion, initialTab,
}: BomCompareVersionsPanelProps) {
  useEscape(onClose);
  const [newer, setNewer] = useState(0);
  const [older, setOlder] = useState(0);
  const [tab, setTab] = useState<TabKey>('CVEs');
  const [view, setView] = useState<'list' | 'diff'>('list');
  const [search, setSearch] = useState('');
  /* The Package Deployment tab's filter: one button, a tab per field, chips of what is picked, Clear all / Done. */
  const [filter, setFilter] = useState<FilterValue>({});
  /* CVEs tab groups (Zeni, 28 Dec 2026): each group folds; Unchanged starts folded; a group shows 5 rows until "Show all". */
  const [folded, setFolded] = useState<Set<string>>(() => new Set(['Unchanged']));
  const [showAll, setShowAll] = useState<Set<string>>(() => new Set());
  const flip = (set: Set<string>, k: string) => { const n = new Set(set); n.has(k) ? n.delete(k) : n.add(k); return n; };

  const links = useBomLinks();
  const openCve = (id: string) => { onClose(); links.openVuln(id); };

  const versions = bomVersions(endpointId, productKey, type);
  const nums = versions.map((v) => v.v).sort((a, b) => b - a);

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab ?? 'CVEs'); setView('list'); setSearch('');
    setFilter({}); setFolded(new Set(['Unchanged'])); setShowAll(new Set());
  }, [isOpen, productKey, type, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const vs = bomVersions(endpointId, productKey, type).map((v) => v.v).sort((a, b) => b - a);
    const top = initialVersion && vs.includes(initialVersion) ? initialVersion : vs[0] ?? 0;
    setNewer(top);
    setOlder(vs.find((v) => v < top) ?? top);
  }, [isOpen, productKey, type, endpointId, initialVersion]);

  if (!isOpen) return null;

  const dateOf = (v: number) => versions.find((x) => x.v === v)?.generatedAt.split(' ').slice(0, 3).join(' ') ?? '—';
  const countOf = (v: number) => inventoryAt(endpointId, productKey, type, v).length;

  // Always diff oldest → newest, whichever box holds which, so the labels stay truthful.
  const lo = Math.min(newer, older);
  const hi = Math.max(newer, older);
  const diff = lo === hi
    ? { added: [], updated: [], removed: [], unchangedEntries: [], unchanged: 0 }
    : versionDiff(endpointId, productKey, type, lo, hi);

  const byKind: Record<BomDiffEntry['kind'], BomDiffEntry[]> = {
    Added: diff.added, Updated: diff.updated, Removed: diff.removed, Unchanged: diff.unchangedEntries,
  };
  const everything = [...diff.added, ...diff.updated, ...diff.removed, ...diff.unchangedEntries];

  // CVEs leads — the vulnerable packages are why anyone opens a diff. "All" is gone: it
  // duplicated the four category tabs underneath it.
  const cveKind = (k: BomDiffEntry['kind']) => (type === 'CBOM' ? byKind[k] : withDemoCves(k, byKind[k])).filter((e) => (e.cves?.length ?? 0) > 0);
  const cveCarriers = KINDS.flatMap((k) => cveKind(k));
  const TABS: { key: TabKey; n: number }[] = [
    { key: 'CVEs', n: cveCarriers.reduce((n, e) => n + (e.cves?.length ?? 0), 0) },
    ...KINDS.map((k) => ({ key: k as TabKey, n: byKind[k].length })),
  ];

  const fields = FILTER_FIELDS[type];
  /* Change is a filter only on the CVEs tab: every other tab IS one change kind already. */
  const groups: FilterGroup[] = [
    ...(tab === 'CVEs' ? [{ key: 'kind', label: 'Change', options: KINDS.filter((k) => cveCarriers.some((e) => e.kind === k)).map((k) => ({ value: k, dot: KIND_META[k].color })) }] : []),
    ...fields.map((f) => ({ key: f.key, label: f.label, options: optionsFrom(everything.map(f.get)) })),
  ];
  const passes = (e: BomDiffEntry) =>
    matchesSearch(search, [e.name, e.version, e.fromVersion, e.ecosystem, e.license, e.purl, e.componentType, e.origin, e.crypto?.algorithm]) &&
    matchesFilter(filter, (k) => (k === 'kind' ? e.kind : fields.find((f) => f.key === k)?.get(e)));

  // CVEs tab keeps the same four-way split, but only the packages that carry vulnerabilities.
  const cveRows = (k: BomDiffEntry['kind']) => cveKind(k).filter(passes);
  const sectionRows = (k: BomDiffEntry['kind']) => byKind[k].filter(passes);


  const visibleCount = tab === 'CVEs'
    ? KINDS.reduce((n, k) => n + cveRows(k).length, 0)
    : byKind[tab as BomDiffEntry['kind']].filter(passes).length;

  const SectionHeader = ({ k, n }: { k: BomDiffEntry['kind']; n: number }) => {
    const m = KIND_META[k];
    return (
      <div className="mb-2 flex items-center gap-2 px-5">
        <m.Icon size={15} style={{ color: m.color }} />
        <span className="text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">{k}</span>
        <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)] px-1 text-[11px] font-semibold text-[color:var(--detail-text-secondary,#64748B)]">{n}</span>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-end bg-black/50" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {/* Wide enough that an expanded component's six identity fields sit on one line */}
      <div className="flex h-full w-[1240px] max-w-[96vw] flex-col bg-[color:var(--page-background-color,#fff)] shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--detail-border,#DFE5ED)] px-5 py-3">
          <div className="min-w-0">
            <h3 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Compare versions</h3>
            <p className="mt-0.5 text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">{endpointId} · {label} · {type}</p>
          </div>
          <button onClick={onClose} className="flex size-8 flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] hover:text-[color:var(--detail-text,#364658)]">
            <X size={18} />
          </button>
        </div>

        {/* Versions lead — they are what is being compared. The scope is settled context, so it
            reads as a value with a way to change it rather than a second picker. */}
        <div className="flex flex-wrap items-end gap-x-8 gap-y-3 border-b border-[color:var(--detail-border-soft,#F0F2F5)] px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <VersionBox value={newer} options={nums} onChange={setNewer} dateOf={dateOf} countOf={countOf} />
              <span className="flex-shrink-0 text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">with</span>
              <VersionBox value={older} options={nums} onChange={setOlder} dateOf={dateOf} countOf={countOf} />
            </div>
          </div>

          {/* View toggle — belongs to the comparison as a whole, so it sits on this row and the
              version pickers above stay put when the view changes. */}
          <div className="pill-track ml-auto">
            {(['list', 'diff'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className="inline-flex items-center gap-1.5"
              >
                {v === 'list' ? <ListIcon size={14} /> : <Columns2 size={14} />}
                {v === 'list' ? 'List' : 'Diff'}
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2.5 border-b border-[color:var(--detail-border,#e5e7eb)] px-5">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 whitespace-nowrap border-b-2 px-2 py-3 text-[14px] font-medium transition-colors ${
                tab === t.key ? 'border-[color:var(--detail-accent,#3D8BD0)] text-[color:var(--detail-accent,#3D8BD0)]' : 'border-transparent text-[color:var(--detail-text-secondary,#6b7280)] hover:border-[color:var(--default-button-border,#CBD5E1)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-text,#364658)]'
              }`}
            >
              {t.key}
              <span className={`rounded px-1 py-0.5 text-[12px] font-medium ${tab === t.key ? 'bg-[color:var(--detail-pill-bg,#E8F4FD)] text-[color:var(--detail-accent,#3D8BD0)]' : 'bg-[color:var(--neutral-lighter,#E5E7EB)] text-[color:var(--detail-text,#364658)]'}`}>{t.n}</span>
            </button>
          ))}
        </div>

        {/* Search + the tabbed filter — list view only; the diff has its own per-pane search */}
        <div className={`px-5 pt-3 ${view === 'diff' ? 'hidden' : ''}`}>
          <TabListToolbar insetItems className="" search={search} onSearch={setSearch} groups={groups} value={filter} onChange={setFilter} placeholder="Search components..." />
        </div>

        {/* Diff view — the two CycloneDX documents, line by line. The active tab spotlights its
            change kind inside the diff, so the tab strip means the same thing in both views. */}
        {view === 'diff' && (
          lo === hi ? (
            <div className="py-14 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">Pick two different versions to compare.</div>
          ) : (
            <BomDiffView
              endpointId={endpointId}
              productKey={productKey}
              type={type}
              older={lo}
              newer={hi}
              spotlight={TAB_TO_DIFF_KIND[tab]}
            />
          )
        )}

        {/* Body */}
        <div className={`min-h-0 flex-1 overflow-y-auto py-4 ${view === 'diff' ? 'hidden' : ''}`}>
          {lo === hi ? (
            <div className="py-14 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">Pick two different versions to compare.</div>
          ) : visibleCount === 0 ? (
            <div className="py-14 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No components match your search and filters.</div>
          ) : tab === 'CVEs' ? (
            /* Vulnerable packages only, still split by what the version did to them — a CVE that
               arrived with an added package is a different problem from one that was already
               there and stayed. */
            <>
              {KINDS.map((k) => {
                const rows = cveRows(k);
                if (!rows.length) return null;
                const m = KIND_META[k], shut = folded.has(k), all = showAll.has(k) || !!search;
                const shown = all ? rows : rows.slice(0, PREVIEW_ROWS);
                return (
                  <section key={k} className="mb-2">
                    {/* The group header sticks while its rows scroll, so the four groups stay findable. */}
                    <button type="button" onClick={() => setFolded((f) => flip(f, k))} aria-expanded={!shut}
                      className="sticky top-0 z-10 flex w-full items-center gap-2 border-b border-[color:var(--detail-border-soft,#EEF2F6)] bg-[color:var(--page-background-color,#fff)] px-5 py-2.5 text-left">
                      {/* Icon on a tinted tile, its left edge on the Component column's 20px edge; the fold chevron sits at the far right. */}
                      <span className="flex size-6 flex-shrink-0 items-center justify-center rounded" style={{ backgroundColor: m.bg }}><m.Icon size={14} style={{ color: m.color }} /></span>
                      <span className="text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">{k}</span>
                      <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)] px-1 text-[11px] font-semibold text-[color:var(--detail-text-secondary,#64748B)]">{rows.length}</span>
                      <ChevronDown size={15} className={`ml-auto flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)] transition-transform ${shut ? '-rotate-90' : ''}`} />
                    </button>
                    {!shut && (
                      <div className="pb-3">
                        <BomCompareList indent type={type} rows={shown} onOpenCve={openCve} />
                        {rows.length > PREVIEW_ROWS && !search && (
                          <button type="button" onClick={() => setShowAll((s) => flip(s, k))} className="ml-5 mt-2 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">
                            {showAll.has(k) ? 'Show fewer' : `Show all ${rows.length}`}
                          </button>
                        )}
                      </div>
                    )}
                  </section>
                );
              })}
            </>
          ) : (
            <BomCompareList key={tab} type={type} rows={byKind[tab as BomDiffEntry['kind']].filter(passes)} onOpenCve={openCve} />
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[color:var(--detail-border-soft,#F0F2F5)] px-5 py-3 text-center text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">
          Comparing v{lo} → v{hi} of {label} · {diff.unchanged} unchanged
        </div>
      </div>
    </div>
  );
}
