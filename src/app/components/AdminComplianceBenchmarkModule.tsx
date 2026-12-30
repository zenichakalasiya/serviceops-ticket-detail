import { ComplianceVersionMenu } from './ComplianceVersionMenu';
import { isValidElement, useEffect, useMemo, useRef, useState, Fragment } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import {
  ArrowLeft, BadgeCheck, Check, FilePlus2, ChevronDown, ChevronRight, Copy, ExternalLink, FolderPlus, Layers, Link2, Lock, Monitor, MoreVertical,
  Pencil, Plus, PlusCircle, Search, ShieldAlert, Trash2, X, CornerDownRight, ArrowDown, ChevronsDownUp, GripVertical, History, GitBranch,
} from 'lucide-react';
import { useComplianceRuleUi } from './complianceRuleUi';
import { Pagination } from './Pagination';
import { HeaderKpiRow } from './HeaderKpiRow';
import type { HeaderKpiItem } from './HeaderKpiRow';
import { HeaderIdPill } from './HeaderIdPill';
import { DrawerTabStrip } from './DrawerTabStrip';
import { PickerDrawer } from './CreatePatchDeployment';
import type { PickerColumn } from './CreatePatchDeployment';
import { ErrorText, FieldLabel, RuleSelect, inputCls as formInputCls } from './FormRuleControls';
import { ckpi, matchRules, MetaChip, optionsOf, RuleDetailPanel, selectAttr, SeverityPill, useSortDragColumns } from './ComplianceShared';
import type { SortCol } from './ComplianceShared';
import { usePolicies } from './compliancePolicyData';
import { ExportButton, exportTable, fileSafe } from './ComplianceEndpointPanel';
import { TicketFilterBar } from './TicketFilterBar';
import type { FilterRule, QuickFilterDef } from './TicketFilterBar';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';
import {
  benchmarkCreated, benchmarkGroups, ruleCode, ruleNumbers, benchmarkRuleIds, benchmarkUpdated, platformOf, benchmarksUsingRule, BENCHMARKS_SEED, COMPLIANCE_TYPES, OS_VERSIONS, fmtDate, groupRuleIds, osVersionOf, osVersionsFor, RULES, ruleById,
  PROFILES, profileAllows, profileLabel, profileLevels, profileOf, SEVERITIES, SEVERITY_PILL,
} from './complianceData';
import type { Benchmark, BenchmarkProfile, ComplianceRule, ComplianceType, Profile, RuleGroup } from './complianceData';

/* Admin › Compliance › Benchmark.
 *
 * LISTING → a click opens the benchmark's DETAIL as a full-screen drawer over the listing, the
 * ticket detail page's shape: open-item tab bar with window controls, ID pill + name + KPI strip,
 * header actions (copy link · Edit · ⋮ Clone/Delete), a Rule Groups tab, and a Benchmark
 * Properties panel on the right. It is READ ONLY; the Edit icon opens the FORM (create / edit /
 * clone), a full page with the admin sidebar stood down, as the Form Rule editor is.
 *
 * A benchmark targets ONE Type and ONE OS version, and only that version's rules can be attached.
 * A Default benchmark ships with the product: Edit and Delete are disabled with the reason, Clone
 * is always offered. A benchmark a compliance policy uses cannot be deleted. Default and Custom
 * benchmarks read the same way — numbered rule groups that expand to their rules. */

type Screen = { kind: 'list'; open?: string } | { kind: 'form'; id?: string; from?: string; back?: string };

const iconBtn = 'flex size-8 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] hover:text-[color:var(--detail-text,#364658)] disabled:pointer-events-none disabled:opacity-40 disabled:hover:bg-transparent';
/** The drawer header's boxed icon button (ticket header: Watch, Edit). */
const boxedBtn = 'inline-flex h-8 w-8 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-secondary,#6b7280)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[color:var(--page-background-color,#fff)]';
const inputCls = formInputCls.replace('rounded-md', 'rounded');
const typeOptions = COMPLIANCE_TYPES.map((t) => ({ value: t, label: t }));

/* The product's secondary outlined CTA (the listings' Filters button, OS Upgrade's outlined CTAs): white, #DFE5ED border, 13px. */
const SECONDARY_CTA = 'inline-flex h-8 items-center gap-1.5 rounded border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] font-medium text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]';

const DEFAULT_READ_ONLY = 'A Predefined benchmark is read only — clone it to make an editable copy';
/** How a benchmark's origin reads on screen: the stored 'Default' shows as "Predefined" (Zeni, 17 Nov 2026). */
const originLabel = (o: Benchmark['origin']) => (o === 'Default' ? 'Predefined' : 'Custom');
const deleteReason = (b: Benchmark, used: number) =>
  b.origin === 'Default' ? 'A Predefined benchmark cannot be deleted'
    : used ? `Used by ${used} audit${used > 1 ? 's' : ''} — remove it from them first` : undefined;

/** How many compliance policies run each benchmark — read live from the policy store, so the
 *  admin side and the technician side count the same thing. */
function usePolicyCounts() {
  const policies = usePolicies();
  return useMemo(() => {
    const m = new Map<string, number>();
    for (const p of policies) m.set(p.benchmarkId, (m.get(p.benchmarkId) ?? 0) + 1);
    return (id: string) => m.get(id) ?? 0;
  }, [policies]);
}

let seq = 100;
const nextId = () => `BM-${++seq}`;

/** A rule's or benchmark's CIS profile — L1 must have (blue), L2 good to have (violet). A
 *  benchmark holding both shows both. */
function ProfileChip({ profile }: { profile: Profile | BenchmarkProfile }) {
  return (
    <span className="inline-flex items-center gap-1">
      {profileLevels(profile as BenchmarkProfile).map((l) => (
        <span key={l} className={`inline-block rounded-sm px-1.5 py-0.5 text-[11px] font-semibold ${l === 'L1' ? 'bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]' : 'bg-[color:var(--purple-05,#F3EEFF)] text-[color:var(--purple-70,#7C3AED)]'}`} title={l === 'L1' ? 'Level 1 — must have' : 'Level 2 — good to have'}>{l}</span>
      ))}
    </span>
  );
}

/** Default (ships with the product, read only) or Custom (built here), as a tag. */
function OriginTag({ origin }: { origin: Benchmark['origin'] }) {
  return origin === 'Default'
    ? <span className="inline-flex items-center gap-1 rounded-sm bg-[color:var(--detail-segment-active-bg,#F1F5F9)] px-1.5 py-0.5 text-[11px] font-semibold text-[color:var(--detail-text-secondary,#475569)]" title="Ships with the product — read only"><Lock size={10} />Predefined</span>
    : <span className="inline-block rounded-sm bg-[color:var(--detail-tag-success-bg,#ECFDF3)] px-1.5 py-0.5 text-[11px] font-semibold text-[color:var(--detail-tag-success-text,#15803D)]" title="Built in this workspace">Custom</span>;
}

/** A disabled control says WHY on hover — a Radix tooltip needs a wrapper to fire on a disabled button. */
function ActionIcon({ label, reason, onClick, danger, children }: {
  label: string;
  reason?: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <span className={`inline-flex ${reason ? 'cursor-not-allowed' : ''}`}>
          <button
            type="button"
            disabled={!!reason}
            onClick={(e) => { e.stopPropagation(); onClick(); }}
            className={`${iconBtn} ${danger ? 'hover:!bg-[color:var(--detail-tag-danger-bg,#FEF2F2)] hover:!text-[color:var(--detail-tag-danger-text,#DC2626)]' : ''}`}
          >{children}</button>
        </span>
      </TooltipTrigger>
      <TooltipContent className="text-wrap max-w-[260px]">{reason ?? label}</TooltipContent>
    </Tooltip>
  );
}


/* Add subgroup — Zeni's own glyph (18 Nov 2026): a group row, a branch dropping to a child row, and a plus. Drawn on lucide's 24 grid so it sits level with the other row icons. */
function AddSubgroupIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" role="img" aria-label="Add subgroup">
      <circle cx="5" cy="5" r="1.5" /><path d="M9 5h11" /><path d="M5 6.5V16a2 2 0 0 0 2 2h1.5" /><path d="M5 11.5h3.5M11 11.5h9" /><path d="M14 15.5v5M11.5 18h5" />
    </svg>
  );
}

export function AdminComplianceBenchmarkModule({ benchmarks, onChange, onEditor }: {
  benchmarks: Benchmark[];
  onChange: (b: Benchmark[]) => void;
  /** The form is a full page — the admin sidebar stands down while it is open. */
  onEditor: (open: boolean) => void;
}) {
  const [screen, setScreen] = useState<Screen>({ kind: 'list' });
  useEffect(() => { onEditor(screen.kind === 'form'); }, [screen.kind, onEditor]);
  useEffect(() => () => onEditor(false), [onEditor]);
  const [pendingDelete, setPendingDelete] = useState<Benchmark | null>(null);

  if (screen.kind === 'form') {
    const editing = screen.id ? benchmarks.find((x) => x.id === screen.id) : undefined;
    const source = screen.from ? benchmarks.find((x) => x.id === screen.from) : undefined;
    return (
      <BenchmarkForm
        editing={editing}
        source={source}
        names={benchmarks.filter((b) => b.id !== editing?.id).map((b) => b.name.toLowerCase())}
        // Cancel goes back to where the form was opened from — the detail drawer or the listing.
        onCancel={() => setScreen({ kind: 'list', open: screen.back })}
        onSave={(b) => {
          onChange(editing ? benchmarks.map((x) => (x.id === b.id ? b : x)) : [b, ...benchmarks]);
          toast.success(editing ? `“${b.name}” updated` : `“${b.name}” created`);
          setScreen({ kind: 'list', open: b.id });
        }}
      />
    );
  }

  const open = screen.open ? benchmarks.find((x) => x.id === screen.open) : undefined;
  return (
    <>
      <BenchmarkList
        benchmarks={benchmarks}
        onOpen={(id) => setScreen({ kind: 'list', open: id })}
        onCreate={() => setScreen({ kind: 'form' })}
        onEdit={(id) => setScreen({ kind: 'form', id })}
        onClone={(id) => setScreen({ kind: 'form', from: id })}
        onDelete={setPendingDelete}
      />
      {open && (
        <BenchmarkDrawer
          benchmark={open}
          benchmarks={benchmarks}
          onClose={() => setScreen({ kind: 'list' })}
          onEdit={() => setScreen({ kind: 'form', id: open.id, back: open.id })}
          onClone={() => setScreen({ kind: 'form', from: open.id, back: open.id })}
          onDelete={() => setPendingDelete(open)}
        />
      )}
      {pendingDelete && (
        <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/30" onMouseDown={() => setPendingDelete(null)}>
          <div className="w-[420px] rounded-lg bg-[color:var(--page-background-color,#fff)] p-5 shadow-xl" onMouseDown={(e) => e.stopPropagation()}>
            <h3 className="text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">Delete “{pendingDelete.name}”?</h3>
            <p className="mt-1.5 text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">The benchmark is removed. Its rules stay in the catalogue.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setPendingDelete(null)} className="h-9 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-4 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  onChange(benchmarks.filter((x) => x.id !== pendingDelete.id));
                  toast.success(`“${pendingDelete.name}” deleted`);
                  if (screen.open === pendingDelete.id) setScreen({ kind: 'list' });
                  setPendingDelete(null);
                }}
                className="h-9 rounded bg-[color:var(--red-60-fill,#DC2626)] px-4 text-[13px] font-medium text-[color:var(--on-fill,#fff)] hover:bg-[color:var(--red-70-fill,#B91C1C)]"
              >Delete benchmark</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ── Listing ─────────────────────────────────────────────────────────────────────────────── */

function BenchmarkList({ benchmarks, onOpen, onCreate, onEdit, onClone, onDelete }: {
  benchmarks: Benchmark[];
  onOpen: (id: string) => void;
  onCreate: () => void;
  onEdit: (id: string) => void;
  onClone: (id: string) => void;
  onDelete: (b: Benchmark) => void;
}) {
  const [search, setSearch] = useState('');
  const [historyFor, setHistoryFor] = useState<Benchmark | null>(null);
  const usedBy = usePolicyCounts();
  const [rules, setRulesRaw] = useState<FilterRule[]>([]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const setRules = (next: FilterRule[]) => { setRulesRaw(next); setPage(1); };

  const attrs = useMemo(() => {
    const plain = (o: { label: string }[]) => o.map(({ label }) => ({ label }));
    return [
      /* Zeni, 17 Nov 2026: one filter per column shown — no OS Type (no column; OS Platform replaces it). */
      selectAttr('platform', 'OS Platform', Monitor, plain(optionsOf(benchmarks, (b) => platformOf(b.osVersion).platform))),
      selectAttr('version', 'OS Version', GitBranch, plain(optionsOf(benchmarks, (b) => platformOf(b.osVersion).version))),
      selectAttr('origin', 'Source', BadgeCheck, plain(optionsOf(benchmarks, (b) => originLabel(b.origin), ['Predefined', 'Custom']))),
    ];
  }, [benchmarks]);
  // Quick filters = OS Platform · Source. OS Version is in the Filters pill only (Zeni, 20 Nov 2026),
  // so the Filters builder is ON here.
  const quick = useMemo<QuickFilterDef[]>(() => [
    { field: 'platform', icon: Monitor, tip: 'Filter by OS platform', title: 'OS Platform is', width: 240, row: 'plain', options: attrs[0].options! },
    { field: 'origin', icon: BadgeCheck, tip: 'Filter by source', title: 'Source is', width: 180, row: 'plain', options: attrs[2].options! },
  ], [attrs]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const byField = (b: Benchmark, f: string): string | string[] =>
      f === 'platform' ? platformOf(b.osVersion).platform : f === 'version' ? platformOf(b.osVersion).version : f === 'origin' ? originLabel(b.origin) : String((b as any)[f] ?? '');
    return matchRules(benchmarks, rules, byField).filter((b) =>
      !q || [b.id, b.name, b.description, b.osVersion].some((x) => x.toLowerCase().includes(q)));
  }, [benchmarks, search, rules]);

  /* Column sort + drag (PMG, 16 Dec 2026), as on the technician listing. Action stays last and fixed. */
  const cols = useMemo<SortCol<Benchmark>[]>(() => [
    { key: 'id', label: 'Benchmark ID', width: 'w-[110px]', tdClass: 'whitespace-nowrap px-4 py-3', sortValue: (b) => b.id, cell: (b) => <span className="rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-1.5 py-px text-[12px] font-medium text-[color:var(--detail-accent,#3D8BD0)]">{b.id}</span> },
    { key: 'name', label: 'Name', sortValue: (b) => b.name, cell: (b) => <span className="line-clamp-2 break-words text-[13px] font-medium text-[color:var(--detail-text,#364658)] hover:text-[color:var(--detail-accent,#3D8BD0)]" title={b.name}>{b.name}</span> },
    { key: 'platform', label: 'Platform', width: 'w-[190px]', sortValue: (b) => platformOf(b.osVersion).platform, cell: (b) => <span className="block truncate text-[13px] text-[color:var(--detail-text,#364658)]" title={platformOf(b.osVersion).platform}>{platformOf(b.osVersion).platform || '—'}</span> },
    { key: 'version', label: 'OS Version', width: 'w-[100px]', tdClass: 'whitespace-nowrap px-4 py-3 text-[13px] text-[color:var(--detail-text,#364658)]', sortValue: (b) => platformOf(b.osVersion).version, cell: (b) => platformOf(b.osVersion).version || '—' },
    { key: 'rules', label: 'Total Rules', width: 'w-[100px]', tdClass: 'whitespace-nowrap px-4 py-3 text-[13px] text-[color:var(--detail-text,#364658)]', sortValue: (b) => benchmarkRuleIds(b).length, cell: (b) => benchmarkRuleIds(b).length },
    { key: 'source', label: 'Source', width: 'w-[96px]', tdClass: 'whitespace-nowrap px-4 py-3', sortValue: (b) => originLabel(b.origin), cell: (b) => <OriginTag origin={b.origin} /> },
    { key: 'action', label: 'Action', width: 'w-[164px]', fixed: true, cell: () => null },
  ], []);
  const grid = useSortDragColumns(cols);
  const sorted = grid.apply(rows);
  const totalPages = Math.max(1, Math.ceil(rows.length / perPage));
  const pageRows = sorted.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="px-4 py-6">
      <div className="mb-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Benchmark</h1>
          <ComplianceVersionMenu />
        </div>
        <p className="mt-1 text-[13px] leading-[1.6] text-[color:var(--detail-text-muted,#7B8FA5)]">
          Named sets of rules for one OS version, assessed by compliance audits.{' '}
          <button type="button" onClick={() => toast.success('Opening the docs')} className="inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">
            View Docs <ExternalLink size={12} />
          </button>
        </p>
      </div>

      <div data-grid-toolbar="" className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative w-[280px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)]" size={15} />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search"
            className="h-9 w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] pl-9 pr-8 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]"
          />
          {search && (
            <button type="button" onClick={() => { setSearch(''); setPage(1); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)] hover:text-[color:var(--detail-text,#364658)]"><X size={15} /></button>
          )}
        </div>
        <TicketFilterBar rules={rules} setRules={setRules} noun="benchmark" attrs={attrs} quickFilters={quick} />
        <div className="ml-auto">
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-4 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] hover:[--on-fill:var(--primary-button-text,#fff)]"
          ><Plus size={15} /> Create Benchmark</button>
        </div>
      </div>

      <div className="-mx-4 overflow-x-auto">
        {/* Zeni, 16 Nov 2026: an Action column (Duplicate · History · Edit · Delete). Created / Updated
            By and Date left the listing — they are read in the History panel. */}
        <table className="w-full min-w-[1000px] table-fixed leading-5">
          <colgroup>{grid.shown.map((c) => <col key={c.key} className={c.width} />)}</colgroup>
          <thead className="border-b border-[color:var(--detail-border,#e5e7eb)]">
            <tr>
              {grid.shown.map((c) => grid.header(c))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
            {pageRows.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-12 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No benchmark matches these filters.</td></tr>
            ) : pageRows.map((b) => (
              <tr key={b.id} onClick={() => onOpen(b.id)} className="cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
                {grid.shown.map((c) => c.key === 'action' ? <Fragment key="action">
                <td className="whitespace-nowrap px-4 py-2" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center gap-0.5">
                    <ActionIcon label="Duplicate" onClick={() => onClone(b.id)}><Copy size={15} /></ActionIcon>
                    {/* No History on a predefined benchmark (PMG, 16 Dec 2026). */}
                    {b.origin !== 'Default' && <ActionIcon label="History" onClick={() => setHistoryFor(b)}><History size={15} /></ActionIcon>}
                    <ActionIcon label="Edit" reason={b.origin === 'Default' ? DEFAULT_READ_ONLY : undefined} onClick={() => onEdit(b.id)}><Pencil size={15} /></ActionIcon>
                    <ActionIcon label="Delete" danger reason={deleteReason(b, usedBy(b.id))} onClick={() => onDelete(b)}><Trash2 size={15} /></ActionIcon>
                  </div>
                </td>
                </Fragment> : <td key={c.key} className={c.tdClass ?? 'px-4 py-3'}>{c.cell(b)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        itemsPerPage={perPage}
        totalItems={rows.length}
        onPageChange={setPage}
        onItemsPerPageChange={(v) => { setPerPage(v); setPage(1); }}
      />
      {historyFor && <BenchmarkHistoryPanel benchmark={historyFor} onClose={() => setHistoryFor(null)} />}
    </div>
  );
}

/* ── History panel — the record's events, between two dates (the product's "History: <name>") ── */

type HistoryEvent = { event: string; at: string; by: string; summary: string };

/** Built from what the benchmark itself records — when it was made and by whom, and its last
 *  change. Nothing is invented: an update says only that the benchmark was changed. */
function historyOf(b: Benchmark): HistoryEvent[] {
  const cr = benchmarkCreated(b), up = benchmarkUpdated(b);
  const { platform, version } = platformOf(b.osVersion);
  const n = benchmarkRuleIds(b).length;
  const out: HistoryEvent[] = [{
    event: 'Create Benchmark',
    at: cr.at,
    by: cr.by,
    summary: `A new benchmark ${b.name} is created for ${[platform, version].filter(Boolean).join(' ') || b.osVersion} with ${n} rule${n === 1 ? '' : 's'}, Source as ${originLabel(b.origin)}.`,
  }];
  if (up.at && up.at !== cr.at) out.push({ event: 'Update Benchmark', at: up.at, by: up.by, summary: `Benchmark ${b.name} is updated.` });
  return out.sort((a, c) => c.at.localeCompare(a.at));
}

const dayStart = (iso: string) => `${iso.slice(0, 10)}T00:00`;
const todayEnd = () => { const d = new Date(); const p = (x: number) => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T23:59`; };

function BenchmarkHistoryPanel({ benchmark, onClose }: { benchmark: Benchmark; onClose: () => void }) {
  const all = useMemo(() => historyOf(benchmark), [benchmark]);
  const earliest = all.reduce((m, e) => (e.at < m ? e.at : m), all[0]?.at ?? todayEnd());
  const [from, setFrom] = useState(dayStart(earliest));
  const [to, setTo] = useState(todayEnd());
  const [range, setRange] = useState({ from: dayStart(earliest), to: todayEnd() });
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  const invalid = !from || !to || from > to;
  const rows = all.filter((e) => e.at.slice(0, 16) >= range.from && e.at.slice(0, 16) <= range.to);
  const pageRows = rows.slice((page - 1) * perPage, page * perPage);
  const dateCls = 'h-9 w-[230px] rounded border border-[color:var(--detail-border,#d1d5db)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] text-[color:var(--detail-text,#364658)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]';

  return createPortal(
    <div className="fixed inset-0 z-[10050] flex justify-end bg-black/30" onMouseDown={onClose}>
      <div className="flex h-full w-[940px] max-w-[95vw] flex-col bg-[color:var(--page-background-color,#fff)] shadow-xl" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-[color:var(--detail-border,#e5e7eb)] px-5 py-3.5">
          <h2 className="min-w-0 truncate text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">History: {benchmark.name}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-8 items-center justify-center rounded transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)]"><X size={18} className="text-[color:var(--detail-text-secondary,#64748B)]" /></button>
        </div>
        <div className="flex flex-wrap items-end gap-3 px-5 pt-4">
          <label className="block">
            <span className="mb-1 block text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">From <span className="text-[color:var(--detail-tag-danger-text,#DC2626)]">*</span></span>
            <input type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} className={dateCls} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">To <span className="text-[color:var(--detail-tag-danger-text,#DC2626)]">*</span></span>
            <input type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} className={dateCls} />
          </label>
          <button
            type="button"
            disabled={invalid}
            onClick={() => { setRange({ from, to }); setPage(1); }}
            className="h-9 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-4 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] hover:[--on-fill:var(--primary-button-text,#fff)] disabled:cursor-not-allowed disabled:opacity-50"
          >Search</button>
          {from && to && from > to && <span className="pb-2 text-[12px] text-[color:var(--detail-tag-danger-text,#DC2626)]">From must be before To.</span>}
        </div>
        <div className="mt-4 min-h-0 flex-1 overflow-auto">
          <table className="w-full table-fixed leading-5">
            <colgroup><col className="w-[170px]" /><col className="w-[210px]" /><col className="w-[150px]" /><col /></colgroup>
            <thead className="border-b border-[color:var(--detail-border,#e5e7eb)]">
              <tr>
                {['Event', 'Event Time', 'User', 'Change Summary'].map((h) => (
                  <th key={h} className="whitespace-nowrap px-5 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[color:var(--detail-text,#364658)]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
              {pageRows.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-12 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No history between these dates.</td></tr>
              ) : pageRows.map((e, i) => (
                <tr key={i} className="align-top">
                  <td className="px-5 py-3 text-[13px] text-[color:var(--detail-text,#364658)]">{e.event}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-[13px] text-[color:var(--detail-text,#364658)]">{fmtDate(e.at)}</td>
                  <td className="px-5 py-3"><span className="block truncate text-[13px] text-[color:var(--detail-text,#364658)]" title={e.by}>{e.by}</span></td>
                  <td className="px-5 py-3 text-[13px] leading-[1.6] text-[color:var(--detail-text,#364658)]">{e.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[color:var(--detail-border,#e5e7eb)] px-5">
          <Pagination
            currentPage={page}
            totalPages={Math.max(1, Math.ceil(rows.length / perPage))}
            itemsPerPage={perPage}
            totalItems={rows.length}
            onPageChange={setPage}
            onItemsPerPageChange={(v) => { setPerPage(v); setPage(1); }}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ── Rule groups — ONE card for the detail page and the form ─────────────────────────────── */

/** The empty group's picture: the OS the benchmark targets, feeding a stack of numbered rule
 *  cards, with the next one still to come (dashed, +). It says where the rules come from — the
 *  benchmark's OS Type and Version — and that they land here in order. */
function EmptyRulesArt() {
  return (
    <svg width="148" height="104" viewBox="0 0 148 104" fill="none" aria-hidden="true" focusable="false">
      <ellipse cx="78" cy="56" rx="66" ry="42" fill="#F3F7FC" />
      {/* OS badge — a monitor, with a version chip under it */}
      <rect x="10" y="30" width="42" height="42" rx="10" fill="#FFFFFF" stroke="var(--compliance-benchmark-art-border,#D6E2EF)" strokeWidth="1.25" />
      <rect x="19" y="39" width="24" height="16" rx="2.5" fill="#EBF5FF" stroke="var(--chart-blue,#3D8BD0)" strokeWidth="1.5" />
      <path d="M27 61 H35 M31 55 V61" stroke="var(--chart-blue,#3D8BD0)" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="23.5" y="44" width="9" height="1.8" rx=".9" fill="var(--chart-blue,#3D8BD0)" />
      <rect x="23.5" y="48" width="14" height="1.8" rx=".9" fill="var(--compliance-benchmark-blue-border,var(--blue-20,#9DC3E8))" />
      <rect x="14" y="77" width="34" height="11" rx="5.5" fill="#EBF5FF" />
      <rect x="19" y="81.2" width="10" height="2.6" rx="1.3" fill="var(--chart-blue,#3D8BD0)" />
      <rect x="31" y="81.2" width="12" height="2.6" rx="1.3" fill="var(--compliance-benchmark-blue-border,var(--blue-20,#9DC3E8))" />
      {/* the flow from the OS into the group */}
      <path d="M53 51 H66" stroke="var(--compliance-benchmark-blue-border,var(--blue-20,#9DC3E8))" strokeWidth="1.5" strokeDasharray="3 2.5" strokeLinecap="round" />
      <path d="M63 47.5 L67 51 L63 54.5" stroke="var(--compliance-benchmark-blue-border,var(--blue-20,#9DC3E8))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* rule cards: one behind, one attached (1.1, passing), the next one still empty */}
      <rect x="78" y="10" width="58" height="18" rx="4" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.25" />
      <rect x="72" y="22" width="64" height="26" rx="5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.25" />
      <rect x="78" y="30" width="15" height="10" rx="2.5" fill="#EEF2F6" />
      <text x="85.5" y="37.4" textAnchor="middle" fontSize="6.5" fontWeight="600" fill="var(--pal-neutral-80,#64748B)" fontFamily="Inter, system-ui, sans-serif">1.1</text>
      <rect x="97" y="30.5" width="22" height="2.4" rx="1.2" fill="#94A3B8" />
      <rect x="97" y="35.6" width="14" height="2.2" rx="1.1" fill="#CBD5E1" />
      <circle cx="127" cy="35" r="4.5" fill="var(--green-05,#DCFCE7)" />
      <path d="M125 35.1 L126.5 36.6 L129.2 33.6" stroke="var(--green-60,#16A34A)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="72" y="54" width="64" height="26" rx="5" fill="#FFFFFF" stroke="var(--compliance-benchmark-blue-border,var(--blue-20,#8DB7E0))" strokeWidth="1.25" strokeDasharray="3.5 2.5" />
      <rect x="78" y="62" width="15" height="10" rx="2.5" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 1.5" />
      <rect x="97" y="62.5" width="22" height="2.4" rx="1.2" fill="#E2E8F0" />
      <rect x="97" y="67.6" width="14" height="2.2" rx="1.1" fill="#EEF2F6" />
      <circle cx="133" cy="80" r="9.5" fill="var(--chart-blue,#3D8BD0)" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M133 75.8 V84.2 M128.8 80 H137.2" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** A button that explains itself when it cannot be used — a Radix tooltip needs a wrapper to
 *  fire on a disabled button. */
/** A reason node as plain text, for a native title. */
const textOf = (n: React.ReactNode): string =>
  typeof n === 'string' || typeof n === 'number' ? String(n)
    : Array.isArray(n) ? n.map(textOf).join('')
    : isValidElement(n) ? textOf((n.props as { children?: React.ReactNode }).children) : '';

function ReasonButton({ reason, onClick, className, children }: { reason?: React.ReactNode; onClick?: () => void; className: string; children: React.ReactNode }) {
  const btn = <button type="button" disabled={!!reason} style={reason ? { pointerEvents: 'none' } : undefined} onClick={(e) => { e.stopPropagation(); onClick?.(); }} className={className}>{children}</button>;
  if (!reason) return btn;
  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild><span className="inline-flex cursor-not-allowed">{btn}</span></TooltipTrigger>
      <TooltipContent className="text-wrap max-w-[260px]">{reason}</TooltipContent>
    </Tooltip>
  );
}

/** A name that reads as a title and becomes a field on hover/focus. It SIZES TO ITS TEXT (a
 *  hidden twin sets the width), so whatever follows sits right after the name. */
function GroupName({ value, placeholder, onChange, invalid, small }: { value: string; placeholder: string; onChange: (v: string) => void; invalid?: boolean; small?: boolean }) {
  const text = small ? 'text-[13px] font-medium' : 'text-[13px] font-semibold';
  return (
    <span className="inline-grid min-w-0 max-w-[420px]">
      <span aria-hidden className={`invisible col-start-1 row-start-1 overflow-hidden whitespace-pre border border-transparent px-2 ${text}`}>{value || placeholder}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        size={1}
        className={`col-start-1 row-start-1 h-8 w-full min-w-[60px] rounded border bg-transparent px-2 ${text} text-[color:var(--detail-text,#364658)] placeholder:font-normal placeholder:text-[color:var(--detail-text-faint,#9CA3AF)] hover:border-[color:var(--field-border-color,#DFE5ED)] hover:bg-[color:var(--page-background-color,#fff)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:bg-[color:var(--page-background-color,#fff)] focus:outline-none ${invalid ? 'border-[color:var(--red-50,#F25C4E)]' : 'border-transparent'}`}
      />
    </span>
  );
}

const countChip = (n: number) => (
  <span className="flex-shrink-0 rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[color:var(--detail-text-secondary,#64748B)]" title={`${n} rule${n === 1 ? '' : 's'}`}>{n}</span>
);

/** The quiet "+ Attach rules / + Add sub-group" links that sit UNDER what they add to. */
const ADD_LINK = 'inline-flex h-7 items-center gap-1.5 rounded px-2 text-[12px] font-medium text-[color:var(--detail-accent,#3D8BD0)] transition-colors hover:bg-[color:var(--detail-pill-bg,#EBF5FF)] disabled:cursor-not-allowed disabled:text-[color:var(--detail-text-faint,#9CA3AF)] disabled:hover:bg-transparent';

/* ── The rule-group TREE — the live product's flow, any depth up to 7 ───────────────────────
 * A group is a row: chevron · number · name, actions on the right. A new group arrives with its
 * name field open (✓ saves it; ⊕ refuses until it has a name). Once named: ✎ Edit name ·
 * ⊕ Add sub-group · 🔗 Attach rules · 🗑 Delete. ⊕ adds a child group under it, numbered from
 * the parent (1 → 1.1 → 1.1.1). A group's rules number first (1.1, 1.2), its sub-groups take
 * the next numbers (1.3). A group holding only sub-groups takes no rules directly (no Attach). */

export const MAX_GROUP_DEPTH = 7;

interface TreeOps {
  editable?: boolean;
  showErrors?: boolean;
  attachReason?: React.ReactNode;
  ruleScope?: string;
  open: Set<string>;
  onToggle: (id: string) => void;
  editingNames?: Set<string>;
  onName?: (id: string, v: string) => void;
  onSaveName?: (id: string) => void;
  onEditName?: (id: string) => void;
  /** ⊕ menu: a sub-group INSIDE this group / a group BELOW it at the same level. */
  onAddChild?: (id: string) => void;
  onAddBelow?: (id: string) => void;
  /** Where a group would land while an ⊕ menu item is hovered — drawn as a dashed ghost row. */
  preview?: { at: string; mode: 'inside' | 'below' } | null;
  setPreview?: (p: { at: string; mode: 'inside' | 'below' } | null) => void;
  /** Keys while naming: Enter → a group below · Tab → make it a sub-group · Shift+Tab → move it out. */
  onNameKey?: (id: string, e: React.KeyboardEvent<HTMLInputElement>) => void;
  onAttach?: (id: string) => void;
  onDelete?: (g: RuleGroup) => void;
  deleteReason?: (id: string) => string | undefined;
  onRemoveRule?: (groupId: string, ruleId: string) => void;
  onOpenRule?: (id: string) => void;
}

/** The dashed row that shows where a group will land, with the number it will get. */
function GhostRow({ number, depth, label }: { number: string; depth: number; label: string }) {
  return (
    <div style={{ paddingLeft: 12 + depth * 24 + 28 }} className="flex h-10 items-center gap-2 border-t border-[color:var(--detail-border-soft,#EEF1F4)] pr-3">
      <span className="flex h-7 flex-1 items-center gap-2 rounded border border-dashed border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-surface,#F5FAFF)] px-2 text-[13px]">
        <span className="font-semibold tabular-nums text-[color:var(--detail-accent,#3D8BD0)]">{number}</span>
        <span className="italic text-[color:var(--detail-accent,#3D8BD0)]">{label}</span>
      </span>
    </div>
  );
}

/** One group of the tree and, while open, its rules then its sub-groups. `siblingNext` is the
 *  number a group added BELOW this one would take. */
function GroupNode({ g, number, depth, ops, siblingNext }: { g: RuleGroup; number: string; depth: number; ops: TreeOps; siblingNext?: string }) {
  const kids = g.children ?? [];
  const isOpen = ops.open.has(g.id);
  const naming = !!ops.editable && !!ops.editingNames?.has(g.id);
  const parentOnly = kids.length > 0 && g.ruleIds.length === 0;
  const total = groupRuleIds(g).length;
  const pad = 12 + depth * 24;
  const blank = !g.name.trim();
  const [menu, setMenu] = useState<{ top: number; right: number } | null>(null);
  const plusRef = useRef<HTMLSpanElement>(null);
  const openMenu = () => {
    if (menu) { setMenu(null); return; }
    const r = plusRef.current?.getBoundingClientRect();
    if (r) setMenu({ top: r.bottom + 4, right: window.innerWidth - r.right });
  };
  const insideReason = depth + 1 >= MAX_GROUP_DEPTH ? `Groups go ${MAX_GROUP_DEPTH} levels deep at most` : undefined;
  const addReason = blank ? 'Name this group first' : undefined;
  const childNext = `${number}.${g.ruleIds.length + kids.length + 1}`;
  const pv = ops.preview;
  const closeMenu = () => { setMenu(null); ops.setPreview?.(null); };

  const ruleRow = (id: string, n: string) => {
    const r = ruleById(id);
    if (!r) return null;
    return (
      <div key={id} onClick={() => ops.onOpenRule?.(id)} style={{ paddingLeft: pad + 28 }} className={`group/row flex items-center gap-3 border-t border-[color:var(--detail-border-soft,#EEF1F4)] py-2 pr-3 transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] ${ops.onOpenRule ? 'cursor-pointer' : ''}`}>
        <span className="h-4 w-[3px] flex-shrink-0 rounded-full" style={{ backgroundColor: SEVERITY_PILL[r.severity].bar }} title={r.severity} />
        <span className="flex-shrink-0 text-[12px] tabular-nums text-[color:var(--detail-text-muted,#7B8FA5)]">{n}</span>
        <span className="line-clamp-2 min-w-0 flex-1 break-words text-[13px] text-[color:var(--detail-text,#364658)] decoration-[color:var(--detail-text-faint,#94A3B8)] decoration-dotted underline-offset-[3px] group-hover/row:underline" title={r.name}>{r.name}</span>
        {/* At rest the two tags sit at the row's right edge; on hover the action takes the edge
            and the tags step left — nothing is reserved for a control that isn't showing. */}
        <ProfileChip profile={r.profile} />
        <SeverityPill severity={r.severity} />
        {ops.editable ? (
          <span className="-my-[6px] inline-flex flex-shrink-0" onClick={(e) => e.stopPropagation()}>
            <ActionIcon label="Remove from group" onClick={() => ops.onRemoveRule?.(g.id, id)}><X size={15} /></ActionIcon>
          </span>
        ) : null}
      </div>
    );
  };

  /* ⊕ → a two-item menu. Hovering an item draws the ghost row where the group will land. */
  const addMenu = (
    <span ref={plusRef} className="relative inline-flex">
      <ActionIcon label="Add group" reason={addReason} onClick={openMenu}><PlusCircle size={15} /></ActionIcon>
      {menu && createPortal(
        <>
          <div className="fixed inset-0 z-[10040]" onClick={(e) => { e.stopPropagation(); closeMenu(); }} />
          <div style={{ top: menu.top, right: menu.right }} data-popup="" className="fixed z-[10041] w-[220px] rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] py-1 shadow-lg" onClick={(e) => e.stopPropagation()}>
            {([
              ['inside', <CornerDownRight size={15} />, 'Add sub-group inside', insideReason, () => ops.onAddChild?.(g.id)],
              ['below', <ArrowDown size={15} />, 'Add group below', undefined, () => ops.onAddBelow?.(g.id)],
            ] as ['inside' | 'below', React.ReactNode, string, string | undefined, () => void][]).map(([mode, icon, label, reason, fn]) => (
              <Tooltip key={mode}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    disabled={!!reason}
                    onMouseEnter={() => ops.setPreview?.({ at: g.id, mode })}
                    onMouseLeave={() => ops.setPreview?.(null)}
                    onClick={() => { closeMenu(); fn(); }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
                  >
                    <span className="text-[color:var(--detail-text-muted,#7B8FA5)]">{icon}</span>{label}
                  </button>
                </TooltipTrigger>
                {reason && <TooltipContent side="left">{reason}</TooltipContent>}
              </Tooltip>
            ))}
          </div>
        </>,
        document.body,
      )}
    </span>
  );

  return (
    <>
    {/* The group box clips to its rounded corners; the ⊕ menu is portalled, so the clip cannot cut it. */}
    <div className={depth ? '' : `overflow-hidden rounded-lg border ${ops.showErrors && blank ? 'border-[color:var(--red-50,#F25C4E)]' : 'border-[color:var(--detail-border,#E5E7EB)]'}`}>
      <div
        onClick={(e) => { if (!(e.target as HTMLElement).closest('input,button')) ops.onToggle(g.id); }}
        style={{ paddingLeft: pad }}
        className={`group/gr flex min-h-[44px] cursor-pointer items-center gap-2 py-1.5 pr-3 transition-colors ${depth ? 'border-t border-[color:var(--detail-border-soft,#EEF1F4)] bg-[color:var(--detail-surface,#FAFBFC)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]' : 'bg-[color:var(--detail-surface,#F6F9FC)]'} ${ops.showErrors && blank && depth ? 'ring-1 ring-inset ring-[color:var(--red-50,#F25C4E)]' : ''}`}
      >
        <button type="button" onClick={() => ops.onToggle(g.id)} aria-label={isOpen ? 'Collapse group' : 'Expand group'} aria-expanded={isOpen} className="flex size-5 flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-text-muted,#7B8FA5)] hover:bg-[color:var(--detail-segment-active-bg,#EEF2F6)] hover:text-[color:var(--detail-text,#364658)]">
          <ChevronRight size={14} className={`transition-transform ${isOpen ? 'rotate-90' : ''}`} />
        </button>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className={`flex-shrink-0 cursor-default tabular-nums text-[color:var(--detail-text,#364658)] ${depth ? 'text-[13px] font-semibold' : 'text-[13px] font-bold'}`}>{number}</span>
          </TooltipTrigger>
          <TooltipContent>Level {depth + 1} of {MAX_GROUP_DEPTH}</TooltipContent>
        </Tooltip>
        {naming ? (
          <input
            autoFocus
            value={g.name}
            onChange={(e) => ops.onName?.(g.id, e.target.value)}
            onKeyDown={(e) => { if (ops.onNameKey) ops.onNameKey(g.id, e); else if (e.key === 'Enter') ops.onSaveName?.(g.id); }}
            placeholder="Enter Name"
            title="Enter: save the name · Tab: make it a sub-group · Shift+Tab: move it out"
            className={`h-8 min-w-0 flex-1 rounded border bg-[color:var(--page-background-color,#fff)] px-2 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9CA3AF)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none ${ops.showErrors && blank ? 'border-[color:var(--red-50,#F25C4E)]' : 'border-[color:var(--field-border-color,#DFE5ED)]'}`}
          />
        ) : (
          <span className={`min-w-0 truncate text-[13px] text-[color:var(--detail-text,#364658)] ${depth ? 'font-medium' : 'font-semibold'}`} title={g.name}>{g.name || <span className="font-normal text-[color:var(--detail-text-faint,#9CA3AF)]">Untitled group</span>}</span>
        )}
        {!naming && total > 0 && countChip(total)}
        {ops.editable && (
          <span className={`ml-auto flex flex-shrink-0 items-center gap-0.5 ${naming || menu ? '' : 'opacity-0 transition-opacity focus-within:opacity-100 group-hover/gr:opacity-100'}`}>
            {naming ? (
              <>
                <ActionIcon label="Save name" onClick={() => ops.onSaveName?.(g.id)}><Check size={15} className="text-[color:var(--green-60,#16A34A)]" /></ActionIcon>
                {addMenu}
              </>
            ) : (
              <>
                <ActionIcon label="Edit name" onClick={() => ops.onEditName?.(g.id)}><Pencil size={14} /></ActionIcon>
                {addMenu}
                {!parentOnly && <ReasonButton reason={ops.attachReason} onClick={() => ops.onAttach?.(g.id)} className={ADD_LINK}><Link2 size={14} /> Attach rules</ReasonButton>}
                <ActionIcon label={kids.length ? 'Delete group and its sub-groups' : 'Delete group'} danger reason={ops.deleteReason?.(g.id)} onClick={() => ops.onDelete?.(g)}><Trash2 size={15} className={ops.deleteReason?.(g.id) ? '' : 'text-[color:var(--detail-tag-danger-text,#DC2626)]'} /></ActionIcon>
              </>
            )}
          </span>
        )}
      </div>
      {(isOpen || (pv?.at === g.id && pv.mode === 'inside')) && (
        <div className="relative">
          {isOpen && g.ruleIds.map((id, j) => ruleRow(id, `${number}.${j + 1}`))}
          {isOpen && kids.map((k, i) => <GroupNode key={k.id} g={k} number={`${number}.${g.ruleIds.length + i + 1}`} depth={depth + 1} ops={ops} siblingNext={`${number}.${g.ruleIds.length + i + 2}`} />)}
          {pv?.at === g.id && pv.mode === 'inside' && <GhostRow number={childNext} depth={depth + 1} label="New sub-group" />}
          {isOpen && !g.ruleIds.length && !kids.length && !(pv?.at === g.id) && (
            <div style={{ paddingLeft: pad + 28 }} className="border-t border-[color:var(--detail-border-soft,#EEF1F4)] py-3 pr-3 text-[12px] text-[color:var(--detail-text-faint,#9CA3AF)]">
              {ops.editable
                ? (ops.attachReason ?? <>No rules yet — attach rules written for <span className="font-medium text-[color:var(--detail-text-secondary,#64748B)]">{ops.ruleScope}</span>, or add a sub-group with ⊕.</>)
                : 'No rules in this group.'}
            </div>
          )}
        </div>
      )}
    </div>
    {pv?.at === g.id && pv.mode === 'below' && siblingNext && (
      depth ? <GhostRow number={siblingNext} depth={depth} label="New group" />
        : <div className="rounded-lg border border-dashed border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-surface,#F5FAFF)] px-3 py-2.5 text-[13px]"><span className="font-semibold tabular-nums text-[color:var(--detail-accent,#3D8BD0)]">{siblingNext}</span> <span className="italic text-[color:var(--detail-accent,#3D8BD0)]">New group</span></div>
    )}
    </>
  );
}

/* ── V2 of the rule-group builder — the VS Code explorer's rule ───────────────────────────────
 * Click a row to SELECT it. "+" adds a group INSIDE the selected group — open or closed, it opens.
 * Main groups come from the "Add rule group" button under the last one, as in V1 (there is no
 * benchmark row at the top). A selected RULE sends a new group into that rule's own group.
 * "+" and Attach rules sit on a hovered row (acting on that row). Right-click a row for Add group ·
 * Attach rules · Rename · Delete; F2 renames, Delete deletes. A new group arrives with its name
 * field open — Enter saves, Esc on an empty name drops it. Nothing is ever added on its own. */

type ExplorerSel = { kind: 'root' } | { kind: 'group'; id: string } | { kind: 'rule'; groupId: string; ruleId: string };

function GroupExplorer({ groups, setGroups, rootName, naming, setNaming, expanded, setExpanded, showErrors, attachReason, onAttach, onOpenRule, onDelete, deleteReason }: {
  groups: RuleGroup[];
  setGroups: React.Dispatch<React.SetStateAction<RuleGroup[]>>;
  rootName: string;
  naming: Set<string>;
  setNaming: React.Dispatch<React.SetStateAction<Set<string>>>;
  expanded: Set<string>;
  setExpanded: React.Dispatch<React.SetStateAction<Set<string>>>;
  showErrors: boolean;
  attachReason?: React.ReactNode;
  onAttach: (groupId: string) => void;
  onOpenRule: (ruleId: string) => void;
  onDelete: (g: RuleGroup) => void;
  deleteReason: (id: string) => string | undefined;
}) {
  const [sel, setSel] = useState<ExplorerSel>({ kind: 'root' });
  const [rootOpen, setRootOpen] = useState(true);
  const [ctx, setCtx] = useState<{ x: number; y: number; sel: ExplorerSel } | null>(null);
  /* Dragging a group by its grip: it moves among the groups at its OWN level (its siblings). */
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropAt, setDropAt] = useState<{ id: string; after: boolean } | null>(null);
  // The move is applied when the drag ENDS, at the last valid spot — kept in a ref so the end
  // handler reads the latest one. Leaving the groups clears it, so a drag let go elsewhere is a no-op.
  const dropRef = useRef<{ id: string; after: boolean } | null>(null);
  const markDrop = (v: { id: string; after: boolean } | null) => { dropRef.current = v; setDropAt(v); };
  const endDrag = () => {
    const id = dragId, at = dropRef.current;
    if (id && at) setGroups((gs) => moveGroupTo(gs, id, at.id, at.after));
    setDragId(null); markDrop(null);
  };
  const siblings = (a: string, b: string) => (locate(groups, a)?.parent?.id ?? null) === (locate(groups, b)?.parent?.id ?? null);
  const nums = groupNumbers(groups);
  const all = allGroups(groups);
  const find = (id: string) => all.find((g) => g.id === id);
  const depthOf = (id: string) => (locate(groups, id)?.depth ?? 0);
  // A selection whose row has gone falls back to the root.
  useEffect(() => {
    if (sel.kind === 'group' && !find(sel.id)) setSel({ kind: 'root' });
    if (sel.kind === 'rule' && !find(sel.groupId)?.ruleIds.includes(sel.ruleId)) setSel({ kind: 'root' });
  });

  /** The group a new group goes INTO for a selection — null = top level. */
  const targetOf = (s: ExplorerSel): string | null => (s.kind === 'root' ? null : s.kind === 'group' ? s.id : s.groupId);
  const addReasonFor = (s: ExplorerSel) => {
    const t = targetOf(s);
    if (t === null) return undefined;
    const g = find(t);
    if (!g?.name.trim()) return 'Name this group first';
    if (depthOf(t) + 1 >= MAX_GROUP_DEPTH) return `Groups go ${MAX_GROUP_DEPTH} levels deep at most`;
    return undefined;
  };
  const attachReasonFor = (s: ExplorerSel) => attachReason ?? (s.kind === 'root' ? 'Select a group to attach rules to it' : undefined);
  const addInside = (s: ExplorerSel) => {
    if (addReasonFor(s)) return;
    const t = targetOf(s);
    const fresh = newGroup('');
    if (t === null) { setGroups((gs) => [...gs, fresh]); setRootOpen(true); }
    else { setGroups((gs) => mapGroup(gs, t, (y) => ({ ...y, children: [...(y.children ?? []), fresh] }))); setExpanded((x) => new Set(x).add(t)); }
    setExpanded((x) => new Set(x).add(fresh.id));
    setNaming((x) => new Set(x).add(fresh.id));
    setSel({ kind: 'group', id: fresh.id });
  };
  const attach = (s: ExplorerSel) => { const t = targetOf(s); if (t && !attachReasonFor(s)) onAttach(t); };
  const rename = (s: ExplorerSel) => { if (s.kind === 'group') setNaming((x) => new Set(x).add(s.id)); };
  const remove = (s: ExplorerSel) => {
    if (s.kind === 'group') { const g = find(s.id); if (g && !deleteReason(s.id)) onDelete(g); }
    if (s.kind === 'rule') setGroups((gs) => mapGroup(gs, s.groupId, (x) => ({ ...x, ruleIds: x.ruleIds.filter((y) => y !== s.ruleId) })));
  };
  const saveName = (id: string) => {
    if (!find(id)?.name.trim()) { toast.error('Please enter name'); return; }
    setNaming((x) => { const n = new Set(x); n.delete(id); return n; });
  };
  const cancelName = (id: string) => {
    const g = find(id);
    if (g && !g.name.trim() && !g.ruleIds.length && !(g.children ?? []).length && !(groups.length === 1 && groups[0].id === id)) {
      setGroups((gs) => dropGroup(gs, id)); setSel({ kind: 'root' }); return;
    }
    if (g?.name.trim()) setNaming((x) => { const n = new Set(x); n.delete(id); return n; });
  };
  const isSel = (s: ExplorerSel) => JSON.stringify(s) === JSON.stringify(sel);
  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input')) return;
    if (e.key === 'F2') { e.preventDefault(); rename(sel); }
    if (e.key === 'Delete') { e.preventDefault(); remove(sel); }
  };

  const TONE = { top: 'min-h-[44px] bg-[color:var(--detail-surface,#F6F9FC)]', sub: 'h-10 border-t border-[color:var(--detail-border-soft,#EEF1F4)] bg-[color:var(--detail-surface,#FAFBFC)]', rule: 'h-10 border-t border-[color:var(--detail-border-soft,#EEF1F4)] bg-[color:var(--page-background-color,#fff)]' } as const;
  const rowCls = (s: ExplorerSel, tone: keyof typeof TONE = 'rule') => `group/ex relative flex cursor-pointer select-none items-center gap-1.5 pr-2 transition-colors ${TONE[tone]} ${isSel(s) ? '!bg-[color:var(--detail-pill-bg,#EBF5FF)] before:absolute before:inset-y-0 before:left-0 before:w-[2px] before:bg-[color:var(--primary-button-bg,#3D8BD0)] before:[--on-fill:var(--primary-button-text,#fff)]' : 'hover:!bg-[color:var(--detail-surface,#F5F7FA)]'}`;
  const hoverIcons = (s: ExplorerSel, extra?: React.ReactNode) => (
    <span className={`ml-auto flex flex-shrink-0 items-center ${isSel(s) ? '' : 'invisible group-hover/ex:visible'}`} onClick={(e) => e.stopPropagation()}>
      <ActionIcon label="Add subgroup" reason={addReasonFor(s)} onClick={() => addInside(s)}><AddSubgroupIcon size={15} /></ActionIcon>
      <ActionIcon label="Attach rules" reason={attachReasonFor(s)} onClick={() => attach(s)}><FilePlus2 size={15} /></ActionIcon>
      {extra}
    </span>
  );
  const chevron = (open: boolean, onToggle: () => void, show: boolean) => show ? (
    <button type="button" onClick={(e) => { e.stopPropagation(); onToggle(); }} aria-label={open ? 'Collapse' : 'Expand'} className="flex size-5 flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-text-muted,#7B8FA5)] hover:bg-[color:var(--detail-segment-active-bg,#EEF2F6)] hover:text-[color:var(--detail-text,#364658)]">
      <ChevronRight size={14} className={`transition-transform ${open ? 'rotate-90' : ''}`} />
    </button>
  ) : <span className="size-5 flex-shrink-0" />;
  const toggle = (id: string) => setExpanded((x) => { const n = new Set(x); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const openCtx = (e: React.MouseEvent, s: ExplorerSel) => { e.preventDefault(); setSel(s); setCtx({ x: e.clientX, y: e.clientY, sel: s }); };

  /* The drag handle. A main group's sits OUTSIDE its card and always shows; a deeper group's sits
     in the whitespace before its arrow, on hover — and always while that group is selected. */
  const grip = (g: RuleGroup, cls: string) => (
    <span
      draggable
      onDragStart={(e) => { e.stopPropagation(); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', g.id); setDragId(g.id); }}
      onDragEnd={endDrag}
      onClick={(e) => e.stopPropagation()}
      title="Drag to reorder"
      className={`flex size-5 flex-shrink-0 cursor-grab items-center justify-center rounded text-[color:var(--detail-text-faint,#9CA3AF)] hover:bg-[color:var(--detail-segment-active-bg,#EEF2F6)] hover:text-[color:var(--detail-text,#364658)] active:cursor-grabbing ${cls}`}
    ><GripVertical size={14} /></span>
  );
  const renderGroup = (g: RuleGroup, depth: number): React.ReactNode => {
    const s: ExplorerSel = { kind: 'group', id: g.id };
    const kids = g.children ?? [];
    const open = expanded.has(g.id);
    const num = nums.get(g.id) ?? '';
    const isNaming = naming.has(g.id);
    const blank = !g.name.trim();
    const total = groupRuleIds(g).length;
    return (
      <div key={g.id}>
        <div
          style={{ paddingLeft: depth ? 4 + depth * 22 : 8 }}
          className={`${rowCls(s, depth ? 'sub' : 'top')} ${dragId === g.id ? 'opacity-50' : ''}`}
          onClick={() => setSel(s)}
          onContextMenu={(e) => openCtx(e, s)}
          onDoubleClick={() => toggle(g.id)}
          onDragOver={(e) => {
            if (!dragId || dragId === g.id || !siblings(dragId, g.id)) return;
            e.preventDefault();
            e.stopPropagation();
            const r = e.currentTarget.getBoundingClientRect();
            const after = e.clientY > r.top + r.height / 2;
            if (dropAt?.id !== g.id || dropAt.after !== after) markDrop({ id: g.id, after });
          }}
          onDrop={(e) => e.preventDefault()}
        >
          {dropAt?.id === g.id && <span className={`pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] ${dropAt.after ? 'bottom-0' : 'top-0'}`} />}
          {/* Zeni, 23 Nov 2026: a VISIBLE gap (~4px) between the arrow and the number and between the grip and
              the arrow — 1px read as touching. The NUMBER stays where it was (in line with its sibling rules):
              the arrow moves 4px left and the grip 7.5px left. */}
          {depth > 0 && grip(g, `!w-3 ml-[22.5px] -mr-[14.5px] ${isSel(s) ? '' : 'invisible group-hover/ex:visible'}`)}
          {/* A sub-group's arrow sits in the column of its sibling rules' severity bars. */}
          <span className={depth ? "-mr-[7px] ml-[7px] flex" : "-ml-[4px] -mr-[7px] flex"}>{chevron(open, () => toggle(g.id), g.ruleIds.length > 0 || kids.length > 0)}</span>
          <Tooltip>
            <TooltipTrigger asChild><span className={`flex-shrink-0 cursor-default text-[13px] tabular-nums text-[color:var(--detail-text,#364658)] ${depth ? 'font-semibold' : 'font-bold'}`}>{num}</span></TooltipTrigger>
            <TooltipContent>Level {depth + 1} of {MAX_GROUP_DEPTH}</TooltipContent>
          </Tooltip>
          {isNaming ? (
            <input
              autoFocus
              value={g.name}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setGroups((gs) => mapGroup(gs, g.id, (x) => ({ ...x, name: e.target.value })))}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); saveName(g.id); } if (e.key === 'Escape') { e.preventDefault(); cancelName(g.id); } }}
              placeholder="Enter Name"
              className={`h-7 min-w-0 flex-1 rounded border bg-[color:var(--page-background-color,#fff)] px-2 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9CA3AF)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none ${showErrors && blank ? 'border-[color:var(--red-50,#F25C4E)]' : 'border-[color:var(--field-border-color,#DFE5ED)]'}`}
            />
          ) : (
            <span className={`min-w-0 truncate text-[13px] text-[color:var(--detail-text,#364658)] ${depth ? 'font-medium' : 'font-semibold'} ${blank ? (showErrors ? 'italic !text-[var(--red-50,#F25C4E)]' : 'italic !text-[color:var(--detail-text-faint,#9CA3AF)]') : ''}`} title={g.name}>{g.name || 'Untitled group'}</span>
          )}
          {!isNaming && total > 0 && countChip(total)}
          {isNaming
            ? <span className="ml-auto flex-shrink-0" onClick={(e) => e.stopPropagation()}><ActionIcon label="Save name" onClick={() => saveName(g.id)}><Check size={15} className="text-[color:var(--green-60,#16A34A)]" /></ActionIcon></span>
            : hoverIcons(s, <>
              <ActionIcon label="Rename" onClick={() => rename(s)}><Pencil size={14} /></ActionIcon>
              <ActionIcon label={kids.length ? 'Delete group and its subgroups' : 'Delete group'} danger reason={deleteReason(g.id)} onClick={() => remove(s)}><Trash2 size={15} className={deleteReason(g.id) ? '' : 'text-[color:var(--detail-tag-danger-text,#DC2626)]'} /></ActionIcon>
            </>)}
        </div>
        {open && (
          <>
            {g.ruleIds.map((rid, j) => {
              const r = ruleById(rid);
              if (!r) return null;
              const rs: ExplorerSel = { kind: 'rule', groupId: g.id, ruleId: rid };
              return (
                <div key={rid} style={{ paddingLeft: (depth + 1) * 22 + 47 }} className={rowCls(rs, 'rule')} onClick={() => { setSel(rs); onOpenRule(rid); }} onContextMenu={(e) => openCtx(e, rs)}>
                  <span className="h-4 w-[3px] flex-shrink-0 rounded-full" style={{ backgroundColor: SEVERITY_PILL[r.severity].bar }} title={r.severity} />
                  <span className="flex-shrink-0 text-[12px] tabular-nums text-[color:var(--detail-text-muted,#7B8FA5)]">{num}.{j + 1}</span>
                  <span className="line-clamp-2 min-w-0 flex-1 break-words text-[13px] text-[color:var(--detail-text,#364658)] decoration-[color:var(--detail-text-faint,#94A3B8)] decoration-dotted underline-offset-[3px] group-hover/ex:underline" title={r.name}>{r.name}</span>
                  <ProfileChip profile={r.profile} />
                  <SeverityPill severity={r.severity} />
                  <span className="flex flex-shrink-0 items-center" onClick={(e) => e.stopPropagation()}>
                    <ActionIcon label="Remove from group" onClick={() => remove(rs)}><X size={15} /></ActionIcon>
                  </span>
                </div>
              );
            })}
            {kids.map((k) => renderGroup(k, depth + 1))}
          </>
        )}
      </div>
    );
  };

  const groupCount = all.length;
  const ruleCount = groups.flatMap(groupRuleIds).length;
  const ctxItems = ctx ? ([
    ['Add subgroup', <AddSubgroupIcon size={15} />, addReasonFor(ctx.sel), () => addInside(ctx.sel)],
    ['Attach rules', <FilePlus2 size={15} />, attachReasonFor(ctx.sel), () => attach(ctx.sel)],
    ...(ctx.sel.kind === 'group' ? [['Rename', <Pencil size={14} />, undefined, () => rename(ctx.sel)] as const] : []),
    ...(ctx.sel.kind === 'group' ? [['Delete', <Trash2 size={15} />, deleteReason(ctx.sel.id), () => remove(ctx.sel)] as const] : []),
    ...(ctx.sel.kind === 'rule' ? [['Remove from group', <X size={15} />, undefined, () => remove(ctx.sel)] as const] : []),
  ] as (readonly [string, React.ReactNode, React.ReactNode, () => void])[]) : [];

  return (
    <div className="space-y-3 outline-none" tabIndex={0} onKeyDown={onKey} onDragOver={() => { if (dragId && dropRef.current) markDrop(null); }}>
      {/* One card per main group (1, 2, 3 …), as in V1. */}
      {groups.map((g) => (
        <div key={g.id} className="relative">
          <span className="absolute -left-7 top-3">{grip(g, '')}</span>
          <div className={`overflow-hidden rounded-lg border ${showErrors && !g.name.trim() ? 'border-[color:var(--red-50,#F25C4E)]' : 'border-[color:var(--detail-border,#E5E7EB)]'}`}>
            {renderGroup(g, 0)}
          </div>
        </div>
      ))}
      {/* A main group is added here, after the last one — the same button V1 has. */}
      <button
        type="button"
        onClick={() => addInside({ kind: 'root' })}
        className="flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[color:var(--default-button-border,#CBD5E1)] text-[13px] font-medium text-[color:var(--detail-accent,#3D8BD0)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)] hover:bg-[color:var(--dropdown-hover-background,#F5FAFF)]"
      ><Plus size={15} /> Add rule group</button>
      {ctx && createPortal(
        <>
          <div className="fixed inset-0 z-[10040]" onClick={() => setCtx(null)} onContextMenu={(e) => { e.preventDefault(); setCtx(null); }} />
          <div style={{ top: Math.min(ctx.y, window.innerHeight - 200), left: Math.min(ctx.x, window.innerWidth - 230) }} data-popup="" className="fixed z-[10041] w-[210px] rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] py-1 shadow-lg">
            {ctxItems.map(([label, icon, reason, fn]) => (
              <button
                key={label}
                type="button"
                disabled={!!reason}
                title={reason ? textOf(reason) : undefined}
                onClick={() => { setCtx(null); fn(); }}
                className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent ${label === 'Delete' ? 'text-[color:var(--detail-tag-danger-text,#DC2626)]' : 'text-[color:var(--detail-text,#364658)]'}`}
              >
                <span className={label === 'Delete' ? 'text-[color:var(--detail-tag-danger-text,#DC2626)]' : 'text-[color:var(--detail-text-muted,#7B8FA5)]'}>{icon}</span>{label}
              </button>
            ))}
          </div>
        </>,
        document.body,
      )}
    </div>
  );
}

let gseq = 0;
const newGroup = (name = ''): RuleGroup => ({ id: `grp-${++gseq}`, name, ruleIds: [] });
/** A deep copy — optionally with fresh ids (a clone must not share ids with its source). */
const copyGroup = (g: RuleGroup, freshIds = false): RuleGroup => ({ ...g, id: freshIds ? newGroup().id : g.id, ruleIds: [...g.ruleIds], children: (g.children ?? []).map((c) => copyGroup(c, freshIds)) });
/** Every group id in a tree. */
const allGroupIds = (gs: RuleGroup[]): string[] => gs.flatMap((g) => [g.id, ...allGroupIds(g.children ?? [])]);
/** Every group in a tree. */
const allGroups = (gs: RuleGroup[]): RuleGroup[] => gs.flatMap((g) => [g, ...allGroups(g.children ?? [])]);
/** The tree with the group `id` replaced by fn(group). */
const mapGroup = (gs: RuleGroup[], id: string, fn: (g: RuleGroup) => RuleGroup): RuleGroup[] =>
  gs.map((g) => (g.id === id ? fn(g) : { ...g, children: g.children ? mapGroup(g.children, id, fn) : g.children }));
/** The tree with `g` placed right after the group `id`, at the same level. */
const insertAfter = (gs: RuleGroup[], id: string, g: RuleGroup): RuleGroup[] => {
  const i = gs.findIndex((x) => x.id === id);
  if (i >= 0) return [...gs.slice(0, i + 1), g, ...gs.slice(i + 1)];
  return gs.map((x) => ({ ...x, children: x.children ? insertAfter(x.children, id, g) : x.children }));
};
/** Where a group sits: the list it is in, its index there, and its depth. */
const locate = (gs: RuleGroup[], id: string, depth = 0, parent: RuleGroup | null = null): { list: RuleGroup[]; i: number; depth: number; parent: RuleGroup | null } | null => {
  const i = gs.findIndex((g) => g.id === id);
  if (i >= 0) return { list: gs, i, depth, parent };
  for (const g of gs) { const hit = locate(g.children ?? [], id, depth + 1, g); if (hit) return hit; }
  return null;
};
/** The tree with group `id` moved before / after `target` — only ever among siblings. */
const moveGroupTo = (gs: RuleGroup[], id: string, target: string, after: boolean): RuleGroup[] => {
  const from = locate(gs, id), to = locate(gs, target);
  if (!from || !to || (from.parent?.id ?? null) !== (to.parent?.id ?? null) || id === target) return gs;
  const moving = from.list[from.i];
  const rest = from.list.filter((g) => g.id !== id);
  const at = rest.findIndex((g) => g.id === target) + (after ? 1 : 0);
  const list = [...rest.slice(0, at), moving, ...rest.slice(at)];
  return from.parent ? mapGroup(gs, from.parent.id, (p) => ({ ...p, children: list })) : list;
};
/** How many levels a group's subtree spans (a group with no sub-groups = 1). */
const heightOf = (g: RuleGroup): number => 1 + Math.max(0, ...(g.children ?? []).map(heightOf));
/** Tab: the group becomes the LAST sub-group of the group just above it. */
const indentGroup = (gs: RuleGroup[], id: string): { gs: RuleGroup[]; parentId: string } | string => {
  const at = locate(gs, id);
  if (!at || at.i === 0) return 'There is no group above it to go under';
  const g = at.list[at.i];
  if (at.depth + 1 + heightOf(g) > MAX_GROUP_DEPTH) return `Groups go ${MAX_GROUP_DEPTH} levels deep at most`;
  const above = at.list[at.i - 1];
  const moved = dropGroup(gs, id);
  return { gs: mapGroup(moved, above.id, (x) => ({ ...x, children: [...(x.children ?? []), g] })), parentId: above.id };
};
/** Shift+Tab: the group leaves its parent and lands right after it. */
const outdentGroup = (gs: RuleGroup[], id: string): RuleGroup[] | string => {
  const at = locate(gs, id);
  if (!at?.parent) return 'It is already a top-level group';
  const g = at.list[at.i];
  return insertAfter(dropGroup(gs, id), at.parent.id, g);
};

/** The tree without the group `id` (and its sub-groups). */
const dropGroup = (gs: RuleGroup[], id: string): RuleGroup[] =>
  gs.filter((g) => g.id !== id).map((g) => ({ ...g, children: g.children ? dropGroup(g.children, id) : g.children }));
/** The tree with these rules taken out of every group. */
const withoutRules = (gs: RuleGroup[], ids: string[]): RuleGroup[] =>
  gs.map((g) => ({ ...g, ruleIds: g.ruleIds.filter((y) => !ids.includes(y)), children: g.children ? withoutRules(g.children, ids) : g.children }));
/** Group id → its number (1, 1.3, 1.3.2 …). */
const groupNumbers = (gs: RuleGroup[]) => {
  const m = new Map<string, string>();
  const walk = (g: RuleGroup, n: string) => { m.set(g.id, n); (g.children ?? []).forEach((c, k) => walk(c, `${n}.${g.ruleIds.length + k + 1}`)); };
  gs.forEach((g, i) => walk(g, String(i + 1)));
  return m;
};

/** A filter the picker cannot drop — it comes from the benchmark itself. */
function LockedChip({ label, value }: { label: string; value: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex h-8 cursor-default items-center gap-1.5 rounded border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--detail-surface,#F8FAFC)] px-2.5 text-[12px]">
          <Lock size={12} className="text-[color:var(--detail-text-faint,#9CA3AF)]" />
          <span className="text-[color:var(--detail-text-muted,#7B8FA5)]">{label} is</span>
          <span className="font-medium text-[color:var(--detail-text,#364658)]">{value}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent className="text-wrap max-w-[260px]">Set by the benchmark’s {label} — only these rules can be attached. Change it on the form.</TooltipContent>
    </Tooltip>
  );
}

const nextGroupName = (gs: RuleGroup[]) => { // eslint-disable-line @typescript-eslint/no-unused-vars
  let n = gs.length + 1;
  while (gs.some((g) => g.name.trim().toLowerCase() === `rule group ${n}`)) n++;
  return `Rule Group ${n}`;
};

/* A benchmark as numbered groups — benchmarkGroups() in complianceData, shared with every
   technician page so the 1 · 1.1 · 1.3.1 numbering reads the same everywhere. */

/* ── Detail — full-screen drawer, read only (the ticket detail page's shape) ──────────────── */

function kpi(key: string, label: string, value: React.ReactNode, tip: string): HeaderKpiItem {
  return {
    key, tip, node: (
      <span className="inline-flex items-center gap-1.5">
        <span className="text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{label}</span>
        <span className="text-[12px] font-medium text-[color:var(--detail-text,#364658)]">{value}</span>
      </span>
    ),
  };
}

function BenchmarkDrawer({ benchmark, benchmarks, onClose, onEdit, onClone, onDelete }: {
  benchmark: Benchmark;
  benchmarks: Benchmark[];
  onClose: () => void;
  onEdit: () => void;
  onClone: () => void;
  onDelete: () => void;
}) {
  const groups = useMemo(() => benchmarkGroups(benchmark), [benchmark]);
  const usedBy = usePolicyCounts()(benchmark.id);
  // The first group starts open — the rest is one click away.
  // The first group starts open, all the way down — the rest is one click away.
  const firstOpen = () => new Set(groups[0] ? allGroupIds([groups[0]]) : []);
  const [open, setOpen] = useState<Set<string>>(firstOpen);
  useEffect(() => { setOpen(firstOpen()); }, [benchmark.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [ruleId, setRuleId] = useState<string | null>(null);
  const total = benchmarkRuleIds(benchmark).length;
  const isDefault = benchmark.origin === 'Default';
  const openRule = ruleId ? ruleById(ruleId) : undefined;
  const allOpen = groups.length > 0 && allGroupIds(groups).every((id) => open.has(id));
  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !ruleId) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ruleId, onClose]);

  return (
    <>
      {/* A right side drawer over the listing (Zeni, 17 Nov 2026) — it was a full-screen page with a tab bar.
          Same header, actions and rule groups; the backdrop or × closes it. */}
      <div className="fixed inset-0 z-[60] flex justify-end bg-black/30" onMouseDown={onClose}>
      <div className="flex h-full w-[1080px] max-w-[95vw] flex-col bg-[color:var(--page-background-color,#fff)] shadow-2xl" onMouseDown={(e) => e.stopPropagation()} data-drawer>

        {/* Header — ID pill + name, the KPI strip, actions right. */}
        <div className="flex flex-shrink-0 items-start justify-between border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] px-6 py-4">
          <div className="min-w-0 flex-1">
            <h1 className="flex min-w-0 items-center gap-2 text-[18px] font-semibold text-[color:var(--detail-text,#364658)]">
              <HeaderIdPill id={benchmark.id} />
              <span className="line-clamp-2 break-words">{benchmark.name}</span>
            </h1>
            {/* Its facts as chips under the title — tinted where the value means something. */}
            <HeaderKpiRow gap="mt-[3px]" wrap items={[
              ckpi('origin', 'Source', isDefault ? 'Predefine' : benchmark.origin, { chip: isDefault ? 'neutral' : 'green', icon: isDefault ? <Lock size={11} /> : undefined, tip: isDefault ? 'Predefine: ships with the product — read only' : 'Custom: built in this workspace' }),
              ckpi('type', 'OS Platform', platformOf(benchmark.osVersion).platform || '—'),
              ckpi('version', 'OS Version', platformOf(benchmark.osVersion).version || '—'),
              ckpi('rules', 'Rules', total, { color: 'var(--detail-accent,#3D8BD0)' }),
              /* Created By + Created Date merged into one fact (Zeni, 12 Nov 2026). */
              ckpi('created', 'Created', `${fmtDate(benchmarkCreated(benchmark).at)} by ${benchmarkCreated(benchmark).by}`, { tip: `Created ${fmtDate(benchmarkCreated(benchmark).at)} by ${benchmarkCreated(benchmark).by}` }),
              ckpi('updated', 'Updated', fmtDate(benchmark.updatedAt), { tip: `Updated ${fmtDate(benchmark.updatedAt)} by ${benchmarkUpdated(benchmark).by}` }),
            ]} />
          </div>
          <div className="-my-[2.5px] flex flex-shrink-0 items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex">
                  <button type="button" disabled={isDefault} onClick={onEdit} aria-label="Edit benchmark" className={boxedBtn}><Pencil size={16} /></button>
                </span>
              </TooltipTrigger>
              <TooltipContent className="text-wrap max-w-[260px]">{isDefault ? DEFAULT_READ_ONLY : 'Edit'}</TooltipContent>
            </Tooltip>
            {/* Edit · Clone · Download on the header (Zeni, 2 Nov 2026); Delete beside them (23 Nov 2026). */}
            <Tooltip>
              <TooltipTrigger asChild><button type="button" onClick={onClone} aria-label="Clone benchmark" className={boxedBtn}><Copy size={16} /></button></TooltipTrigger>
              <TooltipContent>Clone</TooltipContent>
            </Tooltip>
            <ExportButton title="Download" iconClass={boxedBtn} formats={['PDF', 'Excel', 'CSV']} onExport={(format) => {
              const nums = ruleNumbers(benchmark);
              const ids = benchmarkRuleIds(benchmark);
              const cr = benchmarkCreated(benchmark), up = benchmarkUpdated(benchmark);
              exportTable({
                format, name: fileSafe(benchmark.name), title: benchmark.name,
                head: [['Benchmark ID', benchmark.id], ['Platform', platformOf(benchmark.osVersion).platform], ['OS Version', platformOf(benchmark.osVersion).version], ['Source', benchmark.origin], ['Total Rules', String(ids.length)], ['Created', `${cr.by} · ${fmtDate(cr.at)}`], ['Updated', `${up.by} · ${fmtDate(up.at)}`]],
                columns: ['No.', 'Rule ID', 'Title', 'Severity', 'Profile'],
                rows: ids.map((id) => { const r = ruleById(id); return [nums.get(id) ?? '', ruleCode(id), r?.name ?? id, r?.severity ?? '', r?.profile ?? '']; }),
              });
              toast.success(`${benchmark.id} downloaded as ${format}`);
            }} />
            {/* Delete upfront, no ⋮ (Zeni, 23 Nov 2026) — one click. Disabled with its reason on hover when the
                benchmark is predefined or an audit uses it; the reason is on the wrapping span because a disabled
                button swallows pointer events. */}
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <span className="inline-flex">
                  <button type="button" disabled={!!deleteReason(benchmark, usedBy)} onClick={onDelete} aria-label="Delete benchmark"
                    className={`${boxedBtn} !text-[color:var(--detail-tag-danger-text,#DC2626)] hover:!border-[var(--compliance-benchmark-red-border-strong,var(--red-30,#FCA5A5))] hover:!bg-[color:var(--detail-tag-danger-bg,#FEF2F2)] disabled:pointer-events-none disabled:!text-[color:var(--detail-text-faint,#94A3B8)]`}><Trash2 size={16} /></button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-wrap max-w-[260px]">{deleteReason(benchmark, usedBy) || 'Delete'}</TooltipContent>
            </Tooltip>
            <button type="button" onClick={onClose} aria-label="Close" className="ml-1 flex size-8 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)]"><X size={18} /></button>
          </div>
        </div>

        {/* The rule groups, and nothing else. */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Rule Groups <span className="text-[12px] font-normal text-[color:var(--detail-text-muted,#7B8FA5)]">{groups.length} group{groups.length === 1 ? '' : 's'} · {total} rule{total === 1 ? '' : 's'}</span></span>
            {groups.length > 0 && (
              <button type="button" onClick={() => setOpen(allOpen ? new Set() : new Set(allGroupIds(groups)))} className="text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">
                {allOpen ? 'Collapse all' : 'Expand all'}
              </button>
            )}
          </div>
          {groups.length === 0 ? (
            <div className="rounded-lg border border-[color:var(--detail-border,#E5E7EB)] px-4 py-10 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">This benchmark has no rules.</div>
          ) : (
            <div className="space-y-3">
              {groups.map((g, i) => (
                <GroupNode key={g.id} g={g} number={String(i + 1)} depth={0} ops={{ open, onToggle: toggle, onOpenRule: setRuleId }} />
              ))}
            </div>
          )}
        </div>
      </div>
      </div>

      {openRule && (
        <RuleDetailPanel
          admin
          rule={openRule}
          usedIn={benchmarksUsingRule(benchmarks, openRule.id).map((b) => b.name)}
          onClose={() => setRuleId(null)}
        />
      )}
    </>
  );
}

/* ── Form — create / edit / clone, full page ─────────────────────────────────────────────── */

function BenchmarkForm({ editing, source, names, onCancel, onSave }: {
  editing?: Benchmark;
  source?: Benchmark;
  names: string[];
  onCancel: () => void;
  onSave: (b: Benchmark) => void;
}) {
  const base = editing ?? source;
  const [name, setName] = useState(editing ? editing.name : source ? `Copy of ${source.name}` : '');
  const [type, setType] = useState<ComplianceType | ''>(base?.type ?? '');
  const [version, setVersion] = useState(base?.osVersion ?? '');
  /* OS Platform replaces OS Type on the form (Zeni, 17 Nov 2026); the Type is read off the platform. */
  const [platform, setPlatform] = useState(base?.osVersion ? platformOf(base.osVersion).platform : '');
  const platformChoices = useMemo(() => [...new Set(OS_VERSIONS.filter((v) => v.type === 'Linux' || v.type === 'Windows' || v.label === base?.osVersion).map((v) => platformOf(v.label).platform))]
    .sort((a, b) => a.localeCompare(b)).map((p) => ({ value: p, label: p })), [base?.osVersion]);
  const versionChoices = OS_VERSIONS.filter((v) => platformOf(v.label).platform === platform && (v.type === 'Linux' || v.type === 'Windows' || v.label === base?.osVersion))
    .map((v) => ({ value: v.label, label: platformOf(v.label).version }))
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
  const [description, setDescription] = useState(base?.description ?? '');
  const [groups, setGroups] = useState<RuleGroup[]>(() =>
    editing ? editing.groups.map((g) => copyGroup(g))
      : source ? benchmarkGroups(source).map((g) => copyGroup(g, true))
        : [newGroup('')]);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(allGroupIds(groups)));
  /** V1 = the ⊕-menu tree; V2 = the explorer (select a group, + adds inside it). The logo's V1 | V2 pill. */
  // V2 (the explorer) is the only builder now (Zeni, 29 Oct 2026). V1 stays built; bringing it back
  // is `useComplianceRuleUi()` here plus the pill in Header.tsx.
  const builderUi: 'v1' | 'v2' = 'v2';
  /** Groups whose name field is open — a new group starts here, ✓ closes it. */
  const [naming, setNaming] = useState<Set<string>>(() => new Set(groups.filter((g) => !g.name.trim()).map((g) => g.id)));
  /** Where a new group would land while an ⊕ menu item is hovered. */
  const [preview, setPreview] = useState<{ at: string; mode: 'inside' | 'below' } | null>(null);
  /** A group with sub-groups waiting on a confirm before it goes. */
  const [confirmGroup, setConfirmGroup] = useState<RuleGroup | null>(null);
  /** Where Attach Rules is aimed: a group, or one of its sub-groups. */
  const [attachTo, setAttachTo] = useState<{ g: string } | null>(null);
  const [tried, setTried] = useState(false);
  const [ruleId, setRuleId] = useState<string | null>(null);

  const attached = groups.flatMap(groupRuleIds);
  const dupName = names.includes(name.trim().toLowerCase());
  const reason =
    !name.trim() ? 'The benchmark needs a name'
      : dupName ? 'A benchmark with this name already exists'
        : !type ? 'Choose an OS Platform'
          : !version ? 'Choose a Version'
            : allGroups(groups).some((g) => !g.name.trim()) ? 'Every rule group needs a name'
              : !attached.length ? 'A benchmark with no rules assesses nothing — attach at least one'
                : '';

  // A benchmark holds rules of ONE Type and ONE OS version; changing either clears what no longer fits.
  const clearRules = (what: string) => {
    if (attached.length) toast(`${attached.length} rule${attached.length > 1 ? 's were' : ' was'} removed — they were written for ${what}`);
    setGroups((gs) => withoutRules(gs, attached));
  };
  const changeType = (t: ComplianceType) => {
    if (t === type) return;
    clearRules(version || type);
    setType(t);
    setVersion('');
  };
  const changePlatform = (p: string) => {
    if (p === platform) return;
    clearRules(version || type);
    setPlatform(p);
    setType(OS_VERSIONS.find((v) => platformOf(v.label).platform === p)?.type ?? '');
    setVersion('');
  };
  const changeVersion = (v: string) => {
    if (v === version) return;
    clearRules(version);
    setVersion(v);
  };
  /* Profile is not chosen on the form: it is READ from the rules attached — Level 1, Level 2,
     or both — and saved with the benchmark. The Attach Rules sidebar filters by profile. */
  const profile: BenchmarkProfile = profileOf([...new Set(attached.map((id) => ruleById(id)?.profile).filter(Boolean))] as Profile[]);

  const save = () => {
    setTried(true);
    if (reason) return;
    onSave({
      id: editing?.id ?? nextId(),
      name: name.trim(),
      description: description.trim(),
      type: type as ComplianceType,
      osVersion: version,
      profile,
      origin: 'Custom',
      groups,
      usedBy: editing?.usedBy ?? 0,
      createdBy: editing?.createdBy ?? 'Zeni Chakalasiya',
      createdAt: editing ? (editing.createdAt ?? editing.updatedAt) : new Date().toISOString().slice(0, 16),
      updatedBy: 'Zeni Chakalasiya',
      updatedAt: new Date().toISOString().slice(0, 16),
    });
  };

  /* ── Attach Rules picker: this version's rules, with the listing filter bar ── */
  const attachGroup = attachTo ? allGroups(groups).find((g) => g.id === attachTo.g) : undefined;
  const target = attachGroup;
  const numbersOfGroups = groupNumbers(groups);
  const targetLabel = (gid: string) => {
    const g = allGroups(groups).find((x) => x.id === gid);
    return `${numbersOfGroups.get(gid) ?? ''} ${g?.name || 'Untitled group'}`.trim();
  };
  /* Every rule of the version, both levels — the Profile filter in the sidebar narrows them. */
  const pool = useMemo(() => RULES.filter((r) => r.type === type && osVersionOf(r) === version), [type, version]);
  const [pickRules, setPickRules] = useState<FilterRule[]>([]);
  useEffect(() => { setPickRules([]); }, [attachTo?.g]);
  const pickAttrs = useMemo(() => {
    const plain = (o: { label: string }[]) => o.map(({ label }) => ({ label }));
    return [
      selectAttr('severity', 'Severity', ShieldAlert, SEVERITIES.filter((s) => pool.some((r) => r.severity === s)).map((v) => ({ label: v, color: SEVERITY_PILL[v].bar }))),
      selectAttr('profile', 'Profile', BadgeCheck, plain(optionsOf(pool, (r) => r.profile, ['L1', 'L2']))),
    ];
  }, [pool]);
  const pickQuick = useMemo<QuickFilterDef[]>(() => [
    { field: 'severity', icon: ShieldAlert, tip: 'Filter by severity', title: 'Severity is', width: 196, row: 'dot', options: pickAttrs[0].options! },
    { field: 'profile', icon: BadgeCheck, tip: 'Filter by profile', title: 'Profile is', width: 160, row: 'plain', options: pickAttrs[1].options! },
  ], [pickAttrs]);
  const pickRows = useMemo(
    () => matchRules(pool, pickRules, (r, f) => String((r as any)[f] ?? '')),
    [pool, pickRules],
  );
  /** Where a rule already sits — a rule lives in ONE place in a benchmark. */
  const placeOf = (id: string): { g: string } | undefined => {
    const g = allGroups(groups).find((x) => x.ruleIds.includes(id));
    return g ? { g: g.id } : undefined;
  };
  const columns: PickerColumn<ComplianceRule>[] = [
    {
      header: 'Rule Name', cell: (r) => {
        const other = placeOf(r.id);
        const here = !!other && !!attachTo && other.g === attachTo.g;
        return (
          <span className="flex min-w-0 items-center gap-2">
            <span className="line-clamp-2 break-words text-[13px] font-medium" title={r.name}>{r.name}</span>
            {other && !here && <span className="max-w-[220px] flex-shrink-0 truncate rounded bg-[color:var(--compliance-benchmark-warning-tag-bg,var(--detail-tag-warning-bg,#FFFAEB))] px-1.5 py-0.5 text-[11px] text-[color:var(--detail-tag-warning-text,#B54708)]" title={`In ${targetLabel(other.g)}`}>In {targetLabel(other.g)}</span>}
          </span>
        );
      },
    },
    {
      /* Which benchmarks already use this rule (admin saves are written back into BENCHMARKS_SEED). */
      header: 'Benchmark', cell: (r) => {
        const used = benchmarksUsingRule(BENCHMARKS_SEED, r.id).map((b) => b.name);
        if (!used.length) return <span className="text-[13px] text-[color:var(--detail-text-faint,#94A3B8)]">—</span>;
        return (
          <span className="flex w-[200px] min-w-0 items-center gap-1.5">
            <span className="min-w-0 truncate text-[13px]" title={used[0]}>{used[0]}</span>
            {used.length > 1 && (
              <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                  <span className="flex-shrink-0 cursor-help rounded bg-[color:var(--detail-pill-bg,#F1F5F9)] px-1.5 py-0.5 text-[11px] text-[color:var(--detail-text-secondary,#64748B)]">+{used.length - 1}</span>
                </TooltipTrigger>
                <TooltipContent className="max-w-[320px] text-wrap">{used.slice(1).join(', ')}</TooltipContent>
              </Tooltip>
            )}
          </span>
        );
      },
    },
    { header: 'Assessment Type', cell: (r) => <span className="whitespace-nowrap text-[13px]">{r.assessment}</span> },
    { header: 'Profile', cell: (r) => <ProfileChip profile={r.profile} /> },
    { header: 'Severity', cell: (r) => <SeverityPill severity={r.severity} /> },
  ];

  /* The words that say WHAT to do are bold — the reader scans for them, not the sentence. */
  const attachReason = !type ? <>Choose the benchmark’s <b className="font-semibold">OS Platform</b> and <b className="font-semibold">OS Version</b> first — only rules for that OS version can be attached</>
    : !version ? <>Choose the benchmark’s <b className="font-semibold">OS Version</b> first — only that version’s rules can be attached</> : undefined;
  const title = editing ? 'Edit Benchmark' : source ? 'Clone Benchmark' : 'Create Benchmark';
  const openRule = ruleId ? ruleById(ruleId) : undefined;

  return (
    <div className="flex h-full min-h-0 flex-col bg-[color:var(--page-background-color,#fff)]">
      <div className="flex flex-shrink-0 items-center gap-2 border-b border-[color:var(--detail-border,#DFE5ED)] px-4 py-3">
        <button type="button" onClick={onCancel} title="Back" className="-ml-1.5 flex size-[30px] flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#EEF2F6)] hover:text-[color:var(--detail-text,#364658)]">
          <ArrowLeft size={16} />
        </button>
        <h1 className="truncate text-[16px] font-medium text-[color:var(--detail-text,#364658)]">{title}</h1>
        {/* The page's actions live with its title; a blocked Save always says why, beside it. */}
        <div className="ml-auto flex flex-shrink-0 items-center gap-2.5">
          {tried && reason && <span className="text-[12px] text-[color:var(--red-50,#F25C4E)]">{reason}</span>}
          <button type="button" onClick={onCancel} className="rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)] hover:text-[color:var(--detail-text,#364658)]">Cancel</button>
          <button type="button" onClick={save} className="rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] hover:[--on-fill:var(--primary-button-text,#fff)]">{editing ? 'Update Benchmark' : 'Create Benchmark'}</button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[840px] px-4 py-5">
          {/* Name across the full width, then Type · Version, then Description. Profile is read from the rules attached. */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-4">
            <div className="col-span-2">
              <FieldLabel required>Benchmark Name</FieldLabel>
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Benchmark Name" className={`${inputCls} ${tried && (!name.trim() || dupName) ? '!border-[var(--red-50,#F25C4E)]' : ''}`} />
              <ErrorText>{tried && (!name.trim() ? 'Enter a name' : dupName ? 'This name is taken' : '')}</ErrorText>
            </div>
            <div>
              <FieldLabel required>OS Platform</FieldLabel>
              <RuleSelect className="!rounded" searchable value={platform ? [platform] : []} options={platformChoices} onChange={(v) => v[0] && changePlatform(v[0])} invalid={tried && !platform} />
              <ErrorText>{tried && !platform ? 'Choose an OS Platform' : ''}</ErrorText>
            </div>
            <div>
              <FieldLabel required>OS Version</FieldLabel>
              <RuleSelect
                className="!rounded"
                value={version ? [version] : []}
                options={versionChoices}
                onChange={(v) => v[0] && changeVersion(v[0])}
                placeholder={platform ? 'Select' : 'Choose an OS Platform first'}
                disabled={!platform}
                invalid={tried && !!platform && !version}
              />
              <ErrorText>{tried && type && !version ? 'Choose a Version' : ''}</ErrorText>
            </div>
            <div className="col-span-2">
              <FieldLabel>Description</FieldLabel>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" rows={4} className={`${inputCls} !h-auto resize-y py-2 leading-[18px]`} />
            </div>

          </div>

          <div className="mt-8">
            <h2 className="text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Rule Groups <span className="ml-1 text-[12px] font-normal text-[color:var(--detail-text-muted,#7B8FA5)]">{groups.length} group{groups.length === 1 ? '' : 's'} · {attached.length} rule{attached.length === 1 ? '' : 's'}</span></h2>
          </div>

          {builderUi === 'v2' && (
            <div className="mt-3">
              <GroupExplorer
                groups={groups}
                setGroups={setGroups}
                rootName={name}
                naming={naming}
                setNaming={setNaming}
                expanded={expanded}
                setExpanded={setExpanded}
                showErrors={tried}
                attachReason={attachReason}
                onAttach={(id) => setAttachTo({ g: id })}
                onOpenRule={setRuleId}
                onDelete={(x) => { if (x.children?.length) setConfirmGroup(x); else setGroups((gs) => dropGroup(gs, x.id)); }}
                deleteReason={(id) => (groups.length === 1 && groups[0].id === id ? 'A benchmark needs at least one rule group' : undefined)}
              />
            </div>
          )}
          {builderUi === 'v1' && (
          <div className="mt-3 space-y-3">
            {groups.map((g, gi) => (
              <GroupNode
                key={g.id}
                g={g}
                number={String(gi + 1)}
                depth={0}
                siblingNext={String(gi + 2)}
                ops={{
                  editable: true,
                  showErrors: tried,
                  ruleScope: version,
                  attachReason,
                  open: expanded,
                  onToggle: (id) => setExpanded((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; }),
                  editingNames: naming,
                  onName: (id, v) => setGroups((gs) => mapGroup(gs, id, (x) => ({ ...x, name: v }))),
                  onSaveName: (id) => {
                    const x = allGroups(groups).find((y) => y.id === id);
                    if (!x?.name.trim()) { toast.error('Please enter name'); return; }
                    setNaming((s) => { const n = new Set(s); n.delete(id); return n; });
                  },
                  onEditName: (id) => setNaming((s) => new Set(s).add(id)),
                  onAddChild: (id) => {
                    const fresh = newGroup('');
                    setGroups((gs) => mapGroup(gs, id, (y) => ({ ...y, children: [...(y.children ?? []), fresh] })));
                    setExpanded((s) => new Set(s).add(id).add(fresh.id));
                    setNaming((s) => { const n = new Set(s); n.delete(id); n.add(fresh.id); return n; });
                  },
                  onAddBelow: (id) => {
                    const fresh = newGroup('');
                    setGroups((gs) => insertAfter(gs, id, fresh));
                    setExpanded((s) => new Set(s).add(fresh.id));
                    setNaming((s) => { const n = new Set(s); n.delete(id); n.add(fresh.id); return n; });
                  },
                  preview,
                  setPreview,
                  onNameKey: (id, e) => {
                    const x = allGroups(groups).find((y) => y.id === id);
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (!x?.name.trim()) { toast.error('Please enter name'); return; }
                      // Enter only saves the name — new groups come from the ⊕ menu, never on their own.
                      setNaming((s) => { const n = new Set(s); n.delete(id); return n; });
                    } else if (e.key === 'Tab') {
                      e.preventDefault();
                      const res = e.shiftKey ? outdentGroup(groups, id) : indentGroup(groups, id);
                      if (typeof res === 'string') { toast(res); return; }
                      if (Array.isArray(res)) setGroups(res);
                      else { setGroups(res.gs); setExpanded((s) => new Set(s).add(res.parentId)); }
                    } else if (e.key === 'Escape') {
                      if (x?.name.trim()) setNaming((s) => { const n = new Set(s); n.delete(id); return n; });
                    }
                  },
                  onAttach: (id) => setAttachTo({ g: id }),
                  onDelete: (x) => { if (x.children?.length) setConfirmGroup(x); else setGroups((gs) => dropGroup(gs, x.id)); },
                  deleteReason: (id) => (groups.length === 1 && groups[0].id === id ? 'A benchmark needs at least one rule group' : undefined),
                  onRemoveRule: (gid, rid) => setGroups((gs) => mapGroup(gs, gid, (x) => ({ ...x, ruleIds: x.ruleIds.filter((y) => y !== rid) }))),
                  onOpenRule: setRuleId,
                }}
              />
            ))}
            {/* A new group goes where groups are added — after the last one. */}
            <button
              type="button"
              onClick={() => { const g = newGroup(''); setGroups((gs) => [...gs, g]); setExpanded((s) => new Set(s).add(g.id)); setNaming((s) => new Set(s).add(g.id)); }}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[color:var(--default-button-border,#CBD5E1)] text-[13px] font-medium text-[color:var(--detail-accent,#3D8BD0)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)] hover:bg-[color:var(--dropdown-hover-background,#F5FAFF)]"
            ><Plus size={15} /> Add rule group</button>
          </div>
          )}
        </div>
      </div>

      <PickerDrawer<ComplianceRule>
        isOpen={!!target}
        title="Attach Rules"
        subtitle={attachTo ? `Rules for “${targetLabel(attachTo.g)}”` : ''}
        rows={pickRows}
        columns={columns}
        selected={target ? target.ruleIds : []}
        searchOf={(r) => [r.name, r.description, r.section[1], r.severity].join(' ')}
        filterBar={(
          <>
            {/* The pool is already narrowed to the benchmark's Type and Version — said here as two
                chips that cannot be removed, so the list never looks like the whole catalogue. */}
            <LockedChip label="OS Platform" value={platform} />
            <LockedChip label="OS Version" value={version} />
            <TicketFilterBar rules={pickRules} setRules={setPickRules} noun="rule" attrs={pickAttrs} quickFilters={pickQuick} showFilterBuilder={false} />
          </>
        )}
        onClose={() => setAttachTo(null)}
        onApply={(ids) => {
          // A rule lives in ONE place: picking it here moves it out of any other group. The group
          // then lays itself out — sub-sections from the catalogue, the rest flat.
          const at = attachTo!;
          setGroups((gs) => mapGroup(withoutRules(gs, ids), at.g, (x) => ({ ...x, ruleIds: ids })));
          setExpanded((s) => new Set(s).add(at.g));
          setAttachTo(null);
        }}
      />

      {openRule && <RuleDetailPanel admin rule={openRule} usedIn={[]} onClose={() => setRuleId(null)} />}

      {confirmGroup && (
        <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/30" onMouseDown={() => setConfirmGroup(null)}>
          <div className="w-[440px] rounded-lg bg-[color:var(--page-background-color,#fff)] p-5 shadow-xl" onMouseDown={(e) => e.stopPropagation()}>
            <h3 className="text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">Delete “{confirmGroup.name || 'Untitled group'}”?</h3>
            <p className="mt-1.5 text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">
              Its {allGroups(confirmGroup.children ?? []).length} sub-group{allGroups(confirmGroup.children ?? []).length === 1 ? '' : 's'} and {groupRuleIds(confirmGroup).length} attached rule{groupRuleIds(confirmGroup).length === 1 ? '' : 's'} go with it. The rules stay in the catalogue.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmGroup(null)} className="h-9 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-4 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]">Cancel</button>
              <button type="button" onClick={() => { const id = confirmGroup.id; setGroups((gs) => dropGroup(gs, id)); setConfirmGroup(null); }} className="h-9 rounded bg-[color:var(--red-60-fill,#DC2626)] px-4 text-[13px] font-medium text-[color:var(--on-fill,#fff)] hover:bg-[color:var(--red-70-fill,#B91C1C)]">Delete group</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
