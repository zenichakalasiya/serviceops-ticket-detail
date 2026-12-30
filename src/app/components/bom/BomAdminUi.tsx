/* Admin › BOM Management — what Scheduler, Retention and Audit share: the listing page itself (the standard admin
 * listing), and the "Applications" part of a form with its picker drawer. */
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Download, ExternalLink, Plus, RefreshCw, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { Pagination } from '../Pagination';
import { TicketFilterBar } from '../TicketFilterBar';
import type { FilterRule, QuickFilterDef } from '../TicketFilterBar';
import { matchRules, useSortDragColumns } from '../ComplianceShared';
import type { SortCol } from '../ComplianceShared';
import { ColumnFilterSearch, useColumnFilter } from '../ColumnFilterSearch';
import type { ColumnField } from '../ColumnFilterSearch';
import { exportTable } from '../ComplianceEndpointPanel';
import { ErrorText } from '../FormRuleControls';
import { endpointCode, plural, sourceLabel } from './bomStore';
import type { BomApp } from './bomStore';
import { body, btnPrimary, btnSecondary, Dash, EndpointPill, iconBtn, idPill, linkBtn, muted, SideDrawer, SourceTag } from './BomUi';

export function AdminList<T extends { id: string }>({ title, sub, docs = true, rows, cols, search, attrs, quick, valueOf, minW, noun, add, download, empty, left, onRow }: {
  title: string; sub: string; docs?: boolean; rows: T[]; cols: SortCol<T>[]; search: (r: T) => (string | undefined)[]; minW: number; /** "schedule" */ noun: string;
  attrs: Parameters<typeof TicketFilterBar>[0]['attrs']; quick: QuickFilterDef[]; valueOf: (r: T, field: string) => string;
  add?: { label: string; onClick: () => void }; download: { name: string; columns: string[]; row: (r: T) => (string | number)[] }; empty?: ReactNode; /** beside the filters */ left?: ReactNode; onRow?: (r: T) => void;
}) {
  const [q, setQ] = useState('');
  const [rules, setRules] = useState<FilterRule[]>([]);
  const [page, setPage] = useState(1);
  const [per, setPer] = useState(25);
  const s = q.trim().toLowerCase();
  const shown = matchRules(rows, rules, valueOf).filter((r) => !s || search(r).some((x) => x?.toLowerCase().includes(s)));
  const grid = useSortDragColumns(cols);
  const last = Math.max(1, Math.ceil(shown.length / per)), p = Math.min(page, last);
  return (
    <div className="px-4 py-6">
      <div className="mb-4">
        <h1 className={`text-[16px] font-semibold ${body}`}>{title}</h1>
        <p className={`mt-1 text-[13px] leading-[1.6] ${muted}`}>{sub}{' '}{docs && <button type="button" onClick={() => toast.success('Opening the docs')} className="inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">View Docs <ExternalLink size={12} /></button>}</p>
      </div>
      <div data-grid-toolbar="" className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative w-[280px]">
          <Search size={15} className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`} />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search" className={`h-9 w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] pl-9 pr-8 text-[13px] placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none ${body}`} />
          {q && <button type="button" aria-label="Clear search" onClick={() => setQ('')} className={`absolute right-2.5 top-1/2 -translate-y-1/2 ${muted}`}><X size={15} /></button>}
        </div>
        <TicketFilterBar quickFirst rules={rules} setRules={(r) => { setRules(r); setPage(1); }} noun={noun} attrs={attrs} quickFilters={quick} />
        {left}
        <div className="ml-auto flex items-center gap-2">
          <button type="button" aria-label="Download" title="Download" className={`${iconBtn} !size-9`} onClick={() => exportTable({ format: 'CSV', name: download.name, title, head: [], columns: download.columns, rows: shown.map((r) => download.row(r).map(String)) })}><Download size={16} /></button>
          <button type="button" aria-label="Refresh" title="Refresh" className={`${iconBtn} !size-9`} onClick={() => toast.success(`${title} refreshed`)}><RefreshCw size={16} /></button>
          {add && <button type="button" onClick={add.onClick} className={`${btnPrimary} h-9`}><Plus size={15} />{add.label}</button>}
        </div>
      </div>
      <div className="-mx-4 overflow-x-auto">
        <table className="w-full table-fixed leading-5" style={{ minWidth: minW }}>
          <colgroup>{grid.shown.map((c) => <col key={c.key} className={c.width} />)}</colgroup>
          <thead data-grid-head="" className="border-b border-[color:var(--detail-border,#e5e7eb)]"><tr>{grid.shown.map((c) => grid.header(c))}</tr></thead>
          <tbody className="divide-y divide-[color:var(--detail-border-soft,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
            {grid.apply(shown).slice((p - 1) * per, p * per).map((r) => <tr key={r.id} onClick={onRow && (() => onRow(r))} className={`group h-[50px] transition-colors hover:bg-[color:var(--grid-row-hover,#FBFCFD)] ${onRow ? 'cursor-pointer' : ''}`}>{grid.shown.map((c) => <td key={c.key} className={c.key === 'actions' ? 'px-4 py-3 [&>*]:-my-[3.25px]' : 'px-4 py-3'}>{c.cell(r)}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
      {shown.length === 0 && (rows.length === 0 && empty ? empty : <p className={`py-14 text-center text-[13px] ${muted}`}>No {noun} matches these filters. <button type="button" onClick={() => { setQ(''); setRules([]); }} className={linkBtn}>Clear filters</button></p>)}
      <Pagination currentPage={p} totalPages={last} itemsPerPage={per} totalItems={shown.length} onPageChange={setPage} onItemsPerPageChange={(k) => { setPer(k); setPage(1); }} />
    </div>
  );
}

/* ── the applications on a schedule or a rule ─────────────────────────────── */
/** `owner` = the schedule / rule an application is on now; choosing it here moves it. */
interface OwnerCol { label: string; of: (a: BomApp) => string | undefined }
const appCols = (kind: 'scan' | 'any', owner: OwnerCol) => [
  { label: 'ID', w: 'w-[96px]', cell: (a: BomApp) => <span className={idPill}>{a.id}</span>, get: (a: BomApp) => a.id },
  { label: 'Application', w: '', cell: (a: BomApp) => <span className="block truncate" title={a.name}>{a.name}</span>, get: (a: BomApp) => a.name },
  ...(kind === 'any' ? [{ label: 'BOM Source', w: 'w-[110px]', cell: (a: BomApp) => <SourceTag source={a.source} />, get: (a: BomApp) => sourceLabel(a.source) }] : []),
  { label: 'Endpoint', w: 'w-[100px]', cell: (a: BomApp) => (a.agent ? <EndpointPill agent={a.agent} /> : <Dash />), get: (a: BomApp) => (a.agent ? endpointCode(a.agent) : '') },
  ...(kind === 'scan' ? [{ label: 'Scan Path', w: 'w-[150px]', cell: (a: BomApp) => <span className="block truncate" title={a.scanPath ?? ''}>{a.scanPath ?? '—'}</span>, get: (a: BomApp) => a.scanPath ?? '' }] : []),
  { label: owner.label, w: 'w-[170px]', cell: (a: BomApp) => { const o = owner.of(a); return o ? <span className="block truncate" title={o}>{o}</span> : <Dash />; }, get: (a: BomApp) => owner.of(a) ?? '' },
];
const th = `whitespace-nowrap px-3 py-2 text-left text-[12px] font-semibold tracking-wider ${body}`, td = `px-3 py-2.5 text-[13px] ${body}`;

export function AppsField({ kind, owner, pool, value, onChange, required, hint, error, locked }: {
  kind: 'scan' | 'any'; owner: OwnerCol; pool: BomApp[]; value: string[]; onChange: (ids: string[]) => void; required?: boolean; hint?: string; error?: string; /** always on it, cannot be taken off */ locked?: string[];
}) {
  const [open, setOpen] = useState(false);
  const cols = useMemo(() => appCols(kind, owner), [kind, owner]);
  const chosen = value.map((id) => pool.find((a) => a.id === id)).filter((a): a is BomApp => !!a);
  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h4 className={`text-[14px] font-semibold ${body}`}>Applications{required && <sup className="ml-px text-[color:var(--red-50,#F25C4E)]">*</sup>}{chosen.length > 0 && <span className={`ml-1.5 text-[13px] font-normal ${muted}`}>{chosen.length}</span>}</h4>
        <button type="button" onClick={() => setOpen(true)} className={`${btnSecondary} h-8`}><Plus size={14} />Select applications</button>
      </div>
      {hint && <p className={`mt-1 text-[12px] ${muted}`}>{hint}</p>}
      {chosen.length > 0 && (
        <div className="mt-3 overflow-hidden rounded-lg border border-[color:var(--detail-border,#DFE5ED)]">
          <table className="w-full table-fixed">
            <colgroup>{cols.map((c) => <col key={c.label} className={c.w} />)}<col className="w-[44px]" /></colgroup>
            <thead className="border-b border-[color:var(--detail-border,#e5e7eb)]"><tr>{cols.map((c) => <th key={c.label} className={th}>{c.label}</th>)}<th /></tr></thead>
            <tbody className="divide-y divide-[color:var(--detail-border-soft,#EEF2F6)]">
              {chosen.map((a) => <tr key={a.id}>{cols.map((c) => <td key={c.label} className={td}>{c.cell(a)}</td>)}<td className="pr-2 text-right">{!locked?.includes(a.id) && <button type="button" aria-label={`Remove ${a.name}`} title="Remove" onClick={() => onChange(value.filter((x) => x !== a.id))} className={`inline-flex size-6 items-center justify-center rounded hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] ${muted}`}><X size={14} /></button>}</td></tr>)}
            </tbody>
          </table>
        </div>
      )}
      <ErrorText>{error}</ErrorText>
      {open && <AppPicker kind={kind} owner={owner} pool={pool} value={value} locked={locked} onClose={() => setOpen(false)} onPick={(ids) => { onChange(ids); setOpen(false); }} />}
    </section>
  );
}

function AppPicker({ kind, owner, pool, value, locked = [], onClose, onPick }: { kind: 'scan' | 'any'; owner: OwnerCol; pool: BomApp[]; value: string[]; locked?: string[]; onClose: () => void; onPick: (ids: string[]) => void }) {
  const [sel, setSel] = useState(() => new Set(value));
  const cols = useMemo(() => appCols(kind, owner), [kind, owner]);
  const fields = useMemo<ColumnField<BomApp>[]>(() => cols.map((c) => ({ label: c.label, get: c.get })), [cols]);
  const f = useColumnFilter(pool, fields);
  const free = f.filtered.filter((a) => !locked.includes(a.id));
  const all = free.length > 0 && free.every((a) => sel.has(a.id));
  const put = (ids: string[], on: boolean) => setSel((s) => { const k = new Set(s); ids.forEach((i) => (on ? k.add(i) : k.delete(i))); return k; });
  return (
    <SideDrawer title="Select Applications" width={980} z={10010} flush onClose={onClose} footer={<>
      <span className={`mr-auto text-[12px] ${muted}`}>{sel.size} of {pool.length} selected</span>
      <button type="button" onClick={onClose} className={`${btnSecondary} h-9 px-4`}>Cancel</button>
      <button type="button" onClick={() => onPick(pool.filter((a) => sel.has(a.id)).map((a) => a.id))} className={`${btnPrimary} h-9 px-4`}>Select {sel.size} application{plural(sel.size)}</button>
    </>}>
      <div className="px-5 pb-3 pt-4"><ColumnFilterSearch rows={pool} fields={fields} query={f.query} onQuery={f.setQuery} conditions={f.conditions} onConditions={f.setConditions} placeholder="Search, or filter by a column" /></div>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full table-fixed [&_tr>:first-child]:!pl-5 [&_tr>:last-child]:!pr-5">
          <colgroup><col className="w-[44px]" />{cols.map((c) => <col key={c.label} className={c.w} />)}</colgroup>
          <thead className="sticky top-0 z-[1] border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]"><tr><th className="pl-3 text-left"><input type="checkbox" aria-label="Select all" checked={all} disabled={!free.length} onChange={(e) => put(free.map((a) => a.id), e.target.checked)} className="align-middle" /></th>{cols.map((c) => <th key={c.label} className={th}>{c.label}</th>)}</tr></thead>
          <tbody className="divide-y divide-[color:var(--detail-border-soft,#EEF2F6)]">
            {f.filtered.map((a) => { const lock = locked.includes(a.id); return (
              <tr key={a.id} title={lock ? 'Already on this policy' : undefined} onClick={() => !lock && put([a.id], !sel.has(a.id))} className={lock ? 'opacity-60' : 'cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]'}>
                <td className="pl-3"><input type="checkbox" aria-label={a.name} checked={sel.has(a.id)} disabled={lock} onClick={(e) => e.stopPropagation()} onChange={(e) => put([a.id], e.target.checked)} className="align-middle" /></td>
                {cols.map((c) => <td key={c.label} className={td}>{c.cell(a)}</td>)}
              </tr>); })}
          </tbody>
        </table>
        {!f.filtered.length && <p className={`py-12 text-center text-[13px] ${muted}`}>{pool.length ? 'No application matches your search.' : 'No endpoint application is in BOM scope yet.'}</p>}
      </div>
    </SideDrawer>
  );
}
