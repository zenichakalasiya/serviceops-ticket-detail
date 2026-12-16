import { ComplianceVersionMenu } from './ComplianceVersionMenu';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ExternalLink, GitBranch, ListChecks, Monitor, Search, ShieldAlert, X } from 'lucide-react';
import { Pagination } from './Pagination';
import { matchRules, MoreCell, optionsOf, RuleDetailPanel, selectAttr, useSortDragColumns } from './ComplianceShared';
import type { SortCol } from './ComplianceShared';
import { TicketFilterBar } from './TicketFilterBar';
import type { FilterRule, QuickFilterDef } from './TicketFilterBar';
import { BENCHMARKS_SEED, benchmarksUsingRule, RULES, SEVERITIES, SEVERITY_PILL, ruleBenchmarkNames, ruleCode, ruleOsNames } from './complianceData';
import type { Benchmark, ComplianceRule } from './complianceData';

/* Admin › Compliance › Rules — the predefined rule catalogue.
 *
 * READ ONLY by decision: rules ship with the product and are never created or edited here, so the
 * listing has no CTA, no Actions column and no lock (a lock on every row says nothing). A click
 * opens the rule's side panel. Same surface as every admin listing (User Surveys is the reference):
 * head → toolbar → full-bleed table → Pagination. The filter is the Patch Deployment tab's tabbed
 * Filter pill, so search answers "is there a rule for this" and the pill narrows by what a rule
 * is written for. */

export function AdminComplianceRulesModule({ benchmarks = BENCHMARKS_SEED }: { benchmarks?: Benchmark[] }) {
  const [search, setSearch] = useState('');
  const [rules, setRulesRaw] = useState<FilterRule[]>([]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [openId, setOpenId] = useState<string | null>(null);
  // Every filter change returns to page 1 — filtering to four rows from page 3 reads as "no results".
  const setRules = (next: FilterRule[]) => { setRulesRaw(next); setPage(1); };

  /* PMG, 16 Dec 2026: columns are Rule ID · Title · Severity · Assessment · OS Version · OS Name · Benchmark. Profile
     and OS Platform left with their columns, and so did their Filters entries
     and the Profile / OS Platform quick filters. Quick filters = Severity · OS Name. A rule's OS
     names come from the benchmarks it is in, so one rule can carry several. */
  const osNames = useMemo(() => new Map(RULES.map((r) => [r.id, ruleOsNames(r.id, benchmarks)])), [benchmarks]);
  const bmNames = useMemo(() => new Map(RULES.map((r) => [r.id, ruleBenchmarkNames(r.id, benchmarks)])), [benchmarks]);
  const attrs = useMemo(() => [
    selectAttr('severity', 'Severity', ShieldAlert, SEVERITIES.map((v) => ({ label: v, color: SEVERITY_PILL[v].bar }))),
    selectAttr('osName', 'OS Name', Monitor, optionsOf(RULES, (r) => osNames.get(r.id) ?? []).map(({ label }) => ({ label }))),
    selectAttr('assessment', 'Assessment', ListChecks, optionsOf(RULES, (r) => r.assessment, ['Automated', 'Manual']).map(({ label }) => ({ label }))),
    selectAttr('version', 'OS Version', GitBranch, optionsOf(RULES, (r) => r.version).map(({ label }) => ({ label }))),
  ], [osNames]);
  const quick = useMemo<QuickFilterDef[]>(() => [
    { field: 'severity', icon: ShieldAlert, tip: 'Filter by severity', title: 'Severity is', width: 196, row: 'dot', options: attrs[0].options! },
    { field: 'osName', icon: Monitor, tip: 'Filter by OS name', title: 'OS Name is', width: 260, row: 'plain', options: attrs[1].options! },
  ], [attrs]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const byField = (r: ComplianceRule, f: string): string | string[] =>
      f === 'osName' ? osNames.get(r.id) ?? [] : String((r as any)[f] ?? '');
    return matchRules(RULES, rules, byField).filter((r) =>
      !q || [ruleCode(r.id), r.name, r.description, ...r.conditions.map((c) => c.pattern)].some((x) => x.toLowerCase().includes(q)));
  }, [search, rules, osNames]);

  /* Column sort + drag (PMG, 16 Dec 2026), as on the technician listing. */
  const cols = useMemo<SortCol<ComplianceRule>[]>(() => [
    { key: 'id', label: 'Rule ID', width: 'w-[110px]', sortValue: (r) => ruleCode(r.id), cell: (r) => <span className="inline-block whitespace-nowrap rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-2 py-0.5 text-[12px] font-semibold text-[color:var(--detail-accent,#3D8BD0)]">{ruleCode(r.id)}</span> },
    { key: 'title', label: 'Title', sortValue: (r) => r.name, cell: (r) => <span className="line-clamp-2 break-words text-[13px] text-[color:var(--detail-text,#364658)]" title={r.name}>{r.name}</span> },
    /* Severity kept (Zeni, 16 Dec 2026: remove only what was asked) — the technician listing's dot and word. */
    { key: 'severity', label: 'Severity', width: 'w-[120px]', sortValue: (r) => SEVERITIES.indexOf(r.severity), cell: (r) => <span className="flex items-center gap-2 whitespace-nowrap text-[12px] text-[color:var(--detail-text-secondary,#4A5568)]"><span className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: ({ Critical: 'var(--red-60,#DC2626)', High: 'var(--red-60,#EF4444)', Medium: 'var(--yellow-60,#F59E0B)', Low: 'var(--green-50,#22C55E)', Info: 'var(--blue-40,#3D8BD0)' } as Record<string, string>)[r.severity] ?? '#94A3B8' }} />{r.severity}</span> },
    /* Assessment and OS Version kept (Zeni, 16 Dec 2026). */
    { key: 'assessment', label: 'Assessment', width: 'w-[130px]', sortValue: (r) => r.assessment, cell: (r) => <span className="whitespace-nowrap text-[13px] text-[color:var(--detail-text,#364658)]">{r.assessment}</span> },
    { key: 'version', label: 'OS Version', width: 'w-[120px]', sortValue: (r) => r.version, cell: (r) => <span className="whitespace-nowrap text-[13px] text-[color:var(--detail-text,#364658)]">{r.version}</span> },
    { key: 'os', label: 'OS Name', width: 'w-[240px]', sortValue: (r) => (osNames.get(r.id) ?? []).join(', '), cell: (r) => <MoreCell items={osNames.get(r.id) ?? []} max={208} /> },
    { key: 'bm', label: 'Benchmark', width: 'w-[320px]', sortValue: (r) => (bmNames.get(r.id) ?? []).join(', '), cell: (r) => <MoreCell items={bmNames.get(r.id) ?? []} max={288} /> },
  ], [osNames, bmNames]);
  const grid = useSortDragColumns(cols);
  const sorted = grid.apply(rows);
  const totalPages = Math.max(1, Math.ceil(rows.length / perPage));
  const pageRows = sorted.slice((page - 1) * perPage, page * perPage);
  const open: ComplianceRule | undefined = openId ? RULES.find((r) => r.id === openId) : undefined;

  return (
    <div className="px-4 py-6">
      <div className="mb-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Rules</h1>
          <ComplianceVersionMenu />
        </div>
        <p className="mt-1 text-[13px] leading-[1.6] text-[color:var(--detail-text-muted,#7B8FA5)]">
          The predefined checks benchmarks are built from — what to read, what it must equal, and how to fix it.{' '}
          <button type="button" onClick={() => toast.success('Opening the docs')} className="inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">
            View Docs <ExternalLink size={12} />
          </button>
        </p>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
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
        <TicketFilterBar rules={rules} setRules={setRules} noun="rule" attrs={attrs} quickFilters={quick} />
      </div>

      <div className="-mx-4 overflow-x-auto">
        <table className="w-full min-w-[1180px] table-fixed leading-5">
          <colgroup>{grid.shown.map((c) => <col key={c.key} className={c.width} />)}</colgroup>
          <thead className="border-b border-[color:var(--detail-border,#e5e7eb)]">
            <tr>{grid.shown.map((c) => grid.header(c))}</tr>
          </thead>
          <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
            {pageRows.length === 0 ? (
              <tr><td colSpan={grid.shown.length} className="px-4 py-12 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No rule matches these filters.</td></tr>
            ) : pageRows.map((r) => (
              <tr key={r.id} onClick={() => setOpenId(r.id)} className="cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
                {grid.shown.map((c) => <td key={c.key} className="px-4 py-3">{c.cell(r)}</td>)}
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

      {open && (
        <RuleDetailPanel
          admin
          rule={open}
          usedIn={benchmarksUsingRule(benchmarks, open.id).map((b) => b.name)}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}
