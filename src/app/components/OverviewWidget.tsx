/* Detail-page Overview cards in the DASHBOARD widget look (Zeni, 26 Dec 2026 — every module's Overview, after the
 * BOM application Overview). One card = the dashboard widget: a filled header band (bare icon + title, optional
 * right-side link) over its body. Each card carries its own `.dash-root` so a page can swap a single card without
 * wrapping its whole Overview.
 *
 * Cards INSIDE a widget use OV_INNER: outlined, 6px corners (Zeni, 27 Dec 2026). The header is filled, so a filled card under it would be a
 * third layer. Outlined in Dark too (Zeni, 26 Dec 2026). */
import { type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { PageWidget, PageKpi } from './dashboard/PageWidget';
import { useAppPalette, useAppTheme } from './appTheme';

/** Outlined inner card (rows, tiles, stat boxes inside a widget). Spread with your own padding/layout classes. */
export const OV_INNER = 'ov-inner rounded-[6px] border border-[color:var(--detail-border,#E5E7EB)]';

export function OvRoot({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const palette = useAppPalette(), theme = useAppTheme();
  return (
    <div data-ov="" className={`dash-root flex flex-col ${className}`} data-theme={palette !== 'blue' && theme === 'dark' ? 'dark' : 'light'} style={{ background: 'transparent', minHeight: 0, ...style }}>
      {children}
    </div>
  );
}

/** The "View more ›" link in a widget header. */
/* "View more" / "+N more" shows only while the card is hovered (Zeni, 27 Dec 2026): class ov-more, theme.css. */
export const OvLink = ({ label = 'View more', onClick }: { label?: string; onClick?: () => void }) => (
  <button type="button" onClick={(e) => { e.stopPropagation(); onClick?.(); }} className="ov-more flex flex-shrink-0 items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">
    {label}<ChevronRight size={14} />
  </button>
);

export function OvCard({ title, icon, color, right, info, onClick, hint, flush, className, span, children }: {
  title: string;
  /** A lucide icon component or a ready node; drawn bare (no tile) in the header. */
  icon?: ComponentType<{ size?: number; style?: CSSProperties }> | ReactNode;
  color?: string; right?: ReactNode; info?: string; onClick?: () => void; hint?: string; flush?: boolean;
  /** Extra classes on the root (grid placement, e.g. col-span-2). */ className?: string; span?: number; children: ReactNode;
}) {
  let iconNode: ReactNode = null;
  if (typeof icon === 'function' || (icon && typeof icon === 'object' && 'render' in (icon as object))) {
    const I = icon as ComponentType<{ size?: number; style?: CSSProperties }>;
    iconNode = <I size={15} style={{ color: color ?? 'var(--detail-text-secondary,#64748B)' }} />;
  } else iconNode = icon as ReactNode;
  return (
    <OvRoot className={className} style={span ? { gridColumn: `span ${span}` } : undefined}>
      <PageWidget title={title} icon={iconNode} right={right} info={info} onClick={onClick} hint={hint} softHover flush={flush}>
        {children}
      </PageWidget>
    </OvRoot>
  );
}

/* A number reads at 32px; a WORD value (vendor, type, status) at 20px on one line, so a long name never makes its row
   taller than the numbers beside it. */
const NUMERIC = /^[\s₹$€£+\-]*\d[\d,.]*\s*(%|[A-Za-z]{0,8})?$/;
export function kpiValue(v: ReactNode): ReactNode {
  if (typeof v !== 'string' || NUMERIC.test(v.trim())) return v;
  return <span title={v} style={{ display: 'block', maxWidth: '100%', fontSize: 20, lineHeight: '38px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</span>;
}

/** KPI card: header (icon + title), the number left-aligned, a muted line under it. Same on every module. */
export function OvKpi({ title, icon, color, value, valueColor, sub, onClick, hint, extra, className }: {
  title: string; icon?: ComponentType<{ size?: number; style?: CSSProperties }> | ReactNode; color?: string;
  value: ReactNode; valueColor?: string; sub?: ReactNode; onClick?: () => void; hint?: string;
  /** Anything kept from the old card under the number (pills, AI action). */ extra?: ReactNode; className?: string;
}) {
  return (
    <OvCard title={title} icon={icon} color={color} onClick={onClick} hint={hint} className={className}>
      <PageKpi left value={kpiValue(value)} color={valueColor} sub={sub} />
      {extra}
    </OvCard>
  );
}

/** The TINTED-ICON card — no header band; the icon sits on a tile of its own colour. Zeni's card list (27 Dec 2026) says
 *  which card is which; this is the second of the two card types. Older note:
 *  snapshots, System Overview, Financial snapshot, Contracts & Purchases, lifecycle cards, CVSS, References…
 *  (Zeni, 26 Dec 2026: bands only on data views — charts, breakdowns, list previews — and KPIs.)
 *  Takes the same props as OvCard, so a card can move between the two by renaming the tag. */
export function OvPlainCard({ title, sub, icon, color, right, info, onClick, hint, className = '', span, children }: {
  title: string; sub?: ReactNode; icon?: ComponentType<{ size?: number; style?: CSSProperties }> | ReactNode; color?: string;
  right?: ReactNode; info?: string; onClick?: () => void; hint?: string; flush?: boolean; className?: string; span?: number; children: ReactNode;
}) {
  let iconNode: ReactNode = null;
  if (typeof icon === 'function' || (icon && typeof icon === 'object' && 'render' in (icon as object))) {
    const I = icon as ComponentType<{ size?: number; style?: CSSProperties }>;
    /* The icon sits on a tile of its own colour: 10% in Light, 12% in Dark (Zeni, 27 Dec 2026 — "as it was before"). */
    iconNode = <span className="ov-tint-tile flex size-7 flex-shrink-0 items-center justify-center rounded" style={{ ['--ov-tint' as string]: color ?? 'var(--detail-text-secondary,#64748B)', color: color ?? 'var(--detail-text-secondary,#64748B)' }}><I size={15} /></span>;
  } else iconNode = icon as ReactNode;
  return (
    /* Inside a .dash-root so its border and ground are the widget card's own (--tile-border, --surface): plain and widget cards sit side by side and must not differ. */
    <OvRoot className={className} style={span ? { gridColumn: `span ${span}` } : undefined}>
    <div data-ov-plain="" title={hint} onClick={onClick}
      className={`flex flex-1 flex-col rounded-lg border border-[color:var(--tile-border,#E5E7EB)] bg-[color:var(--surface,#fff)] px-4 pb-4 pt-[14px] ${onClick ? 'cursor-pointer' : ''}`}>
      <div className="mb-3 flex min-w-0 items-center gap-2.5">
        {iconNode}
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold text-[color:var(--detail-text,#364658)]" title={info}>{title}</div>
          {sub && <div className="truncate text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{sub}</div>}
        </div>
        {right && <div className="ml-auto flex flex-shrink-0 items-center gap-2">{right}</div>}
      </div>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
    </OvRoot>
  );
}
