/* The dashboard's widget card for a FIXED page (not a board the user arranges): header band, title, info, body — none of
 * the board's authoring actions. The page wraps its grid in `.dash-root`. */
import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import './dashboard.css';
import './components/WidgetCard.css';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

export function PageWidget({ title, info, right, span, height, flush, onClick, hint, children }: {
  title: string; info?: string; right?: ReactNode; span: number; height?: number; flush?: boolean;
  /** Makes the whole card a click-through (the KPI cards). */
  onClick?: () => void; hint?: string; children: ReactNode;
}) {
  return (
    <div
      className={`dc-WidgetCard tile card ${onClick ? 'cursor-pointer transition-shadow hover:shadow-md' : ''}`}
      style={{ gridColumn: `span ${span}`, minHeight: height }}
      role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} title={hint} onClick={onClick}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
    >
      <div className="thead" style={{ cursor: 'default', minHeight: 34 }}>
        <div className="left min-w-0">
          <span className="title ellip">{title}</span>
          {info && (
            <Tooltip delayDuration={200}>
              <TooltipTrigger asChild><span className="inline-grid cursor-help place-items-center text-[color:var(--detail-text-faint,#9CA3AF)]"><Info size={13} /></span></TooltipTrigger>
              <TooltipContent className="max-w-[260px] text-wrap">{info}</TooltipContent>
            </Tooltip>
          )}
        </div>
        {right && <div className="ml-auto flex flex-shrink-0 items-center gap-2 pr-1">{right}</div>}
      </div>
      <div className="tbody" style={flush ? { padding: 0 } : undefined}>{children}</div>
    </div>
  );
}

/* `of` and `sub` are opt-in (BOM KPI decision, 23 Dec 2026): "721 of 1,631" over a muted helper line. */
export const PageKpi = ({ value, color, of, sub }: { value: ReactNode; color?: string; of?: ReactNode; sub?: ReactNode }) => (
  <div className="kpi" style={{ padding: '6px 12px 10px' }}>
    <div className="kpinum" style={{ color, fontSize: 32 }}>{value}{of != null && <span style={{ marginLeft: 6, fontSize: 14, fontWeight: 400, color: 'var(--detail-text-muted,#7B8FA5)' }}>of {of}</span>}</div>
    {sub && <div style={{ marginTop: 2, fontSize: 12, color: 'var(--detail-text-muted,#7B8FA5)' }}>{sub}</div>}
  </div>
);
