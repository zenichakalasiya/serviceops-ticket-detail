import { useState, useEffect } from 'react';
import { X, Search, ChevronDown, Check, ShieldAlert, SlidersHorizontal, CirclePlus, CircleMinus, RefreshCw, CircleDashed, List as ListIcon, Columns2 } from 'lucide-react';
import { BomCompareList } from './BomCompareList';
import { useBomLinks, useEscape } from './BomUi';
import { BomDiffView } from './BomDiffView';
import type { DiffKind } from './BomDiffView';
import { bomVersions, inventoryAt, versionDiff } from './bomStore';
import type { BomType, DiffEntry as BomDiffEntry } from './bomStore';

/* Compare two versions of one BOM scope — a side drawer, so the version rail stays behind it.
 * Reading order in the All tab: the components carrying CVEs first (that is why anyone opens a
 * diff), then Added / Updated / Removed / Unchanged as their own sections. */

const KIND_META: Record<BomDiffEntry['kind'], { color: string; bg: string; text: string; Icon: typeof CirclePlus }> = {
  Added: { color: 'var(--detail-tag-success-text,#22C55E)', bg: 'var(--detail-tag-success-bg,#ECFDF3)', text: 'var(--detail-tag-success-text,#22A06B)', Icon: CirclePlus },
  Updated: { color: 'var(--detail-tag-warning-text,#F59E0B)', bg: 'var(--detail-tag-warning-bg,#FEF7E6)', text: 'var(--detail-tag-warning-text,#D97706)', Icon: RefreshCw },
  Removed: { color: 'var(--detail-tag-danger-text,#EF4444)', bg: 'var(--detail-tag-danger-bg,#FEF3F2)', text: 'var(--detail-tag-danger-text,#DC2626)', Icon: CircleMinus },
  Unchanged: { color: '#94A3B8', bg: 'var(--detail-segment-active-bg,#F1F5F9)', text: 'var(--detail-text-secondary,#64748B)', Icon: CircleDashed },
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
  // One filter popup holds every dimension, so the toolbar stays a search box and an icon.
  const [showFilter, setShowFilter] = useState(false);
  const [kindFilter, setKindFilter] = useState<string[]>([]);
  const [ecoFilter, setEcoFilter] = useState<string[]>([]);
  const [cveOnly, setCveOnly] = useState(false);

  const links = useBomLinks();
  const openCve = (id: string) => { onClose(); links.openVuln(id); };

  const versions = bomVersions(endpointId, productKey, type);
  const nums = versions.map((v) => v.v).sort((a, b) => b - a);

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab ?? 'CVEs'); setView('list'); setSearch('');
    setKindFilter([]); setEcoFilter([]); setCveOnly(false); setShowFilter(false);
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
  const cveCarriers = everything.filter((e) => (e.cves?.length ?? 0) > 0);
  const TABS: { key: TabKey; n: number }[] = [
    { key: 'CVEs', n: cveCarriers.reduce((n, e) => n + (e.cves?.length ?? 0), 0) },
    ...KINDS.map((k) => ({ key: k as TabKey, n: byKind[k].length })),
  ];

  const ecosystems = Array.from(new Set(everything.map((e) => e.ecosystem).filter(Boolean))).sort();
  const activeFilters = kindFilter.length + ecoFilter.length + (cveOnly ? 1 : 0);

  const q = search.trim().toLowerCase();
  const passes = (e: BomDiffEntry) =>
    (!q || e.name.toLowerCase().includes(q)) &&
    (kindFilter.length === 0 || kindFilter.includes(e.kind)) &&
    (ecoFilter.length === 0 || ecoFilter.includes(e.ecosystem)) &&
    (!cveOnly || (e.cves?.length ?? 0) > 0);

  // CVEs tab keeps the same four-way split, but only the packages that carry vulnerabilities.
  const cveRows = (k: BomDiffEntry['kind']) => byKind[k].filter((e) => (e.cves?.length ?? 0) > 0).filter(passes);
  const sectionRows = (k: BomDiffEntry['kind']) => byKind[k].filter(passes);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const visibleCount = tab === 'CVEs'
    ? KINDS.reduce((n, k) => n + cveRows(k).length, 0)
    : byKind[tab as BomDiffEntry['kind']].filter(passes).length;

  const SectionHeader = ({ k, n }: { k: BomDiffEntry['kind']; n: number }) => {
    const m = KIND_META[k];
    return (
      <div className="mb-2 flex items-center gap-2">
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

        {/* Search + one filter icon — list view only; the diff has its own per-pane search */}
        <div className={`flex items-center gap-2 px-5 pt-3 ${view === 'diff' ? 'hidden' : ''}`}>
          <div className="relative flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search components..."
              className="h-8 w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] pl-3 pr-10 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]"
            />
            {search ? (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)] hover:text-[color:var(--detail-text,#364658)]"><X size={16} /></button>
            ) : (
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)]" size={16} />
            )}
          </div>
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShowFilter((v) => !v)}
              title="Filter"
              className={`flex h-8 items-center gap-1.5 rounded border px-2.5 transition-colors ${
                activeFilters > 0 || showFilter
                  ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]'
                  : 'border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-muted,#7B8FA5)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-text,#364658)]'
              }`}
            >
              <SlidersHorizontal size={16} />
              {activeFilters > 0 && (
                <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-1 text-[11px] font-semibold text-[color:var(--on-fill,#fff)]">{activeFilters}</span>
              )}
            </button>
            {showFilter && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowFilter(false)} />
                <div className="absolute right-0 top-full z-50 mt-1 w-[280px] rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-lg">
                  <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">Change</div>
                  {KINDS.map((k) => (
                    <button
                      key={k}
                      onClick={() => toggle(kindFilter, setKindFilter, k)}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <span className="size-2 rounded-full" style={{ backgroundColor: KIND_META[k].color }} />
                        {k}
                      </span>
                      {kindFilter.includes(k) && <Check size={15} className="text-[color:var(--detail-accent,#3D8BD0)]" />}
                    </button>
                  ))}

                  <div className="my-1 border-t border-[color:var(--detail-border-soft,#F0F2F5)]" />
                  <button
                    onClick={() => setCveOnly((v) => !v)}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]"
                  >
                    <span className="inline-flex items-center gap-2"><ShieldAlert size={14} className="text-[color:var(--detail-tag-danger-text,#DC2626)]" />With vulnerabilities</span>
                    {cveOnly && <Check size={15} className="text-[color:var(--detail-accent,#3D8BD0)]" />}
                  </button>

                  {ecosystems.length > 0 && (
                    <>
                      <div className="my-1 border-t border-[color:var(--detail-border-soft,#F0F2F5)]" />
                      <div className="px-3 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">Ecosystem</div>
                      <div className="max-h-[160px] overflow-y-auto">
                        {ecosystems.map((eco) => (
                          <button
                            key={eco}
                            onClick={() => toggle(ecoFilter, setEcoFilter, eco)}
                            className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]"
                          >
                            <span className="truncate">{eco}</span>
                            {ecoFilter.includes(eco) && <Check size={15} className="flex-shrink-0 text-[color:var(--detail-accent,#3D8BD0)]" />}
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  <div className="mt-1 flex items-center justify-between border-t border-[color:var(--detail-border-soft,#F0F2F5)] px-3 py-2">
                    <button
                      onClick={() => { setKindFilter([]); setEcoFilter([]); setCveOnly(false); }}
                      className="text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline"
                    >Clear all</button>
                    <button
                      onClick={() => setShowFilter(false)}
                      className="inline-flex h-7 items-center rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-2.5 text-[12px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3479b5)] hover:[--on-fill:var(--primary-button-text,#fff)]"
                    >Done</button>
                  </div>
                </div>
              </>
            )}
          </div>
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
        <div className={`min-h-0 flex-1 overflow-y-auto px-5 py-4 ${view === 'diff' ? 'hidden' : ''}`}>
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
                return (
                  <div key={k} className="mb-8">
                    <SectionHeader k={k} n={rows.length} />
                    <BomCompareList type={type} rows={rows} onOpenCve={openCve} />
                  </div>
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
