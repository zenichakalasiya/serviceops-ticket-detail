import type { ReactNode } from 'react';
import { OvCard, OvLink, OV_INNER } from './OverviewWidget';
import type { LucideIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LabelList, Cell } from 'recharts';

/* Shared Overview KPI card forms. The gauge rows on the patch-family Overviews mix these so
 * sibling cards don't all repeat the same donut: DONUT (part-to-whole with the total in the
 * middle) · BAR LIST (per-status proportional track bars + total headline) · COLUMNS (recharts
 * mini column chart, value-labelled). All share one CardShell so headers line up exactly. */

export interface KpiSegment { label: string; value: number; color: string }

function CardShell({ label, icon, color, onClick, children }: {
  label: string;
  icon: LucideIcon;
  color: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  /* Dashboard widget look (Zeni, 26 Dec 2026): filled header band, bare icon, View more on the right. */
  return (
    <OvCard title={label} icon={icon} color={color} className="h-full" right={onClick ? <OvLink onClick={onClick} /> : undefined}>
      <div data-tf-chart="" className="flex flex-1 flex-col">{children}</div>
    </OvCard>
  );
}

/** Horizontal bar list — a bold total headline, then one proportional track bar per status. */
/* Progress bars (Zeni, 20 Dec 2026): green / yellow / red bar segments read --bar-good / --bar-warn / --bar-bad (set only in Theme Final Dark, chosen in Review); elsewhere the colour is unchanged. */
export const barTone = (c: string) => /--lvl-[1-4]/.test(c) ? `var(--bar-l${/--lvl-([1-4])/.exec(c)![1]}, ${c})` : /--status-progress/.test(c) ? `var(--bar-info, ${c})` : /--green-/.test(c) ? `var(--bar-good, ${c})` : /--yellow-|--orange-/.test(c) ? `var(--bar-warn, ${c})` : /--red-/.test(c) ? `var(--bar-bad, ${c})` : /#94A3B8/i.test(c) ? `var(--bar-none, ${c})` : c;

export function BarListKpiCard({ label, icon, color, total, segments, onClick, totalLabel = 'Total' }: {
  label: string;
  icon: LucideIcon;
  color: string;
  total: number;
  segments: KpiSegment[];
  onClick?: () => void;
  totalLabel?: string;
}) {
  /* Every status keeps its row, a 0 included: with only the non-zero rows a card holding one
     value showed a single bar floating mid-card (Zeni, 27 Dec 2026). Rows start at the top. */
  const segs = segments;
  return (
    <CardShell label={label} icon={icon} color={color} onClick={onClick}>
      <div className="flex items-baseline gap-1.5">
        <span className="text-[22px] font-semibold leading-none tabular-nums text-[color:var(--detail-text,#364658)]">{total}</span>
        <span className="text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{totalLabel}</span>
      </div>
      {/* One grid for all rows, so every track starts and ends at the same x whatever the label length. */}
      <div className="mt-4 grid grid-cols-[auto_auto_minmax(0,1fr)_auto] content-start items-center gap-x-2 gap-y-3">
        {segs.map((s) => (
          <div key={s.label} className="contents">
            <span className="size-2 rounded-full flex-shrink-0" style={{ backgroundColor: barTone(s.color) }} />
            <span className="min-w-[68px] truncate text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{s.label}</span>
            <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[color:var(--detail-segment-active-bg,#F1F5F9)]">
              <div className="h-full rounded-full" style={{ width: `${(s.value / Math.max(total, 1)) * 100}%`, backgroundColor: barTone(s.color) }} />
            </div>
            <span className={`w-9 flex-shrink-0 text-right text-[13px] font-semibold tabular-nums ${s.value ? 'text-[color:var(--detail-text,#364658)]' : 'text-[color:var(--detail-text-faint,#94A3B8)]'}`}>{s.value}</span>
          </div>
        ))}
      </div>
    </CardShell>
  );
}

/** Mini column chart — one rounded column per status with the value labelled on top, a
 *  Y axis with counts + soft gridlines (Patch-Status-by-Category treatment), and a bold
 *  total headline. */
export function ColumnKpiCard({ label, icon, color, total, segments, onClick, height = 132, totalLabel = 'Total' }: {
  label: string;
  icon: LucideIcon;
  color: string;
  total?: number;
  segments: KpiSegment[];
  onClick?: () => void;
  height?: number;
  totalLabel?: string;
}) {
  const data = segments.map((s) => ({ name: s.label, value: s.value, color: s.color }));
  return (
    <CardShell label={label} icon={icon} color={color} onClick={onClick}>
      {total !== undefined && (
        <div className="flex items-baseline gap-1.5">
          <span className="text-[22px] font-semibold leading-none tabular-nums text-[color:var(--detail-text,#364658)]">{total}</span>
          <span className="text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{totalLabel}</span>
        </div>
      )}
      <div className="mt-1 flex-1" style={{ minHeight: height }}>
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={data} margin={{ top: 14, right: 4, bottom: 0, left: -26 }} barCategoryGap="30%">
            <CartesianGrid vertical={false} stroke="var(--tf-grid-line,var(--dual-indigo-20-90,#F0F2F5))" />
            <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <XAxis dataKey="name" interval={0} tick={{ fontSize: 10, fill: '#7B8FA5' }} axisLine={{ stroke: 'var(--tf-grid-line,#EEF1F4)' }} tickLine={false} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false}>
              <LabelList dataKey="value" position="top" style={{ fontSize: 11, fontWeight: 600, fill: 'var(--detail-text,#364658)' }} />
              {data.map((d) => (
                <Cell key={d.name} fill={barTone(d.color)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </CardShell>
  );
}

/** Count + preview list — for record types with NO category/status split (packages, registry
 *  configurations, plain endpoint targets): a big total on the left, the first few actual
 *  records on the right, "+N more" drilling into the tab. Fills the card with real data
 *  instead of an invented breakdown. */
export function CountPreviewKpiCard({ label, icon, color, total, unit, items, onClick, previewCount = 3 }: {
  label: string;
  icon: LucideIcon;
  color: string;
  total: number;
  /** Unit line under the number, e.g. "packages in this deployment". */
  unit: string;
  items: { title: string; sub?: string }[];
  onClick?: () => void;
  previewCount?: number;
}) {
  const preview = items.slice(0, previewCount);
  const rest = items.length - preview.length;
  return (
    <CardShell label={label} icon={icon} color={color} onClick={onClick}>
      <div className="flex flex-1 items-center gap-4">
        {/* Big total */}
        <div className={`flex w-[104px] flex-shrink-0 flex-col items-center justify-center self-stretch py-3 ${OV_INNER}`}>
          <span className="text-[34px] font-bold leading-none tabular-nums" style={{ color }}>{total}</span>
          <span className="mt-1.5 max-w-[92px] text-center text-[10.5px] leading-snug text-[color:var(--detail-text-muted,#7B8FA5)]">{unit}</span>
        </div>
        {/* The actual records */}
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
          {preview.map((it) => (
            <div key={it.title} className={`flex min-w-0 items-baseline gap-2 px-2.5 py-1.5 ${OV_INNER}`}>
              <span className="size-1.5 flex-shrink-0 self-center rounded-full" style={{ backgroundColor: color }} />
              <span className="truncate text-[12px] font-medium text-[color:var(--detail-text,#364658)]" title={it.title}>{it.title}</span>
              {it.sub && <span className="ml-auto flex-shrink-0 text-[11px] text-[color:var(--detail-text-faint,#94A3B8)]">{it.sub}</span>}
            </div>
          ))}
          {rest > 0 && (
            <button onClick={onClick} className="self-start px-2.5 py-0.5 text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">
              +{rest} more ›
            </button>
          )}
        </div>
      </div>
    </CardShell>
  );
}
