/* Edge Servers — the one grid its listing, drawers and detail tabs use: the admin listing's table (sort, drag a column),
 * optional row checkboxes, and paging that hides itself when one page is enough. */
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Pagination } from '../Pagination';
import { useSortDragColumns } from '../ComplianceShared';
import type { SortCol } from '../ComplianceShared';

interface Props<T> {
  rows: T[]; cols: SortCol<T>[]; rowKey: (r: T) => string; minW: number; empty: ReactNode; perPage?: number;
  /** Row checkboxes: the picked keys, and what to do when they change. */
  picked?: Set<string>; onPick?: (s: Set<string>) => void;
  /** Goes back to page 1 when this changes (search, filters, tab). */
  resetKey?: string;
}
/* Column order is remembered by the sort hook, so a different SET of columns (licence, archived list) starts a new grid. */
export function EdgeGrid<T>(p: Props<T>) { return <Grid key={p.cols.map((c) => c.key).join()} {...p} />; }

const box = 'size-3.5 cursor-pointer align-middle rounded border-[color:var(--field-border-color,#d1d5db)] accent-[color:var(--detail-accent,#3D8BD0)]';
function Grid<T>({ rows, cols, rowKey, minW, empty, perPage = 25, picked, onPick, resetKey }: Props<T>) {
  const grid = useSortDragColumns(cols);
  const [page, setPage] = useState(1);
  const [per, setPer] = useState(perPage);
  useEffect(() => { setPage(1); }, [resetKey]);
  const last = Math.max(1, Math.ceil(rows.length / per)), at = Math.min(page, last);
  const shown = grid.apply(rows).slice((at - 1) * per, at * per);
  const all = shown.length > 0 && shown.every((r) => picked?.has(rowKey(r))), some = shown.some((r) => picked?.has(rowKey(r)));
  const put = (keys: string[], on: boolean) => { const s = new Set(picked); keys.forEach((k) => (on ? s.add(k) : s.delete(k))); onPick?.(s); };
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed leading-5" style={{ minWidth: minW }}>
          <colgroup>{picked && <col className="w-[44px]" />}{grid.shown.map((c) => <col key={c.key} className={c.width} />)}</colgroup>
          <thead data-grid-head="" className="border-b border-[color:var(--detail-border,#e5e7eb)]"><tr>
            {picked && <th className="pl-4 text-left"><input type="checkbox" aria-label="Select all on this page" className={box} disabled={!shown.length} checked={all} ref={(el) => { if (el) el.indeterminate = some && !all; }} onChange={() => put(shown.map(rowKey), !all)} /></th>}
            {grid.shown.map((c) => grid.header(c))}
          </tr></thead>
          <tbody className="divide-y divide-[color:var(--detail-border-soft,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
            {shown.map((r) => { const k = rowKey(r), on = !!picked?.has(k); return (
              <tr key={k} data-row-on={on ? '' : undefined} className={`group h-[50px] transition-colors hover:bg-[color:var(--grid-row-hover,#FBFCFD)] ${on ? 'bg-[color:var(--grid-row-selected,#F5F9FF)]' : ''}`}>
                {picked && <td className="pl-4"><input type="checkbox" aria-label={`Select ${k}`} className={box} checked={on} onChange={() => put([k], !on)} /></td>}
                {grid.shown.map((c) => <td key={c.key} className={c.key === 'actions' ? 'px-4 [&>*]:-my-[3.25px]' : 'px-4 py-3'}>{c.cell(r)}</td>)}
              </tr>); })}
          </tbody>
        </table>
      </div>
      {!rows.length && empty}
      <Pagination currentPage={at} totalPages={last} itemsPerPage={per} totalItems={rows.length} onPageChange={setPage} onItemsPerPageChange={(n) => { setPer(n); setPage(1); }} />
    </>
  );
}
