/* The dashboard's widget card for a FIXED page (not a board the user arranges): header band, title, info, body — none of
 * the board's authoring actions. The page wraps its grid in `.dash-root`. */
import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import './dashboard.css';
import './components/WidgetCard.css';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

export function PageWidget({ title, icon, info, right, span, height, flush, onClick, hint, softHover, plainHead, bodyPad, children }: {
  /** Optional glyph before the title, bare (no tile) — opt-in, BOM application Overview (Zeni, 26 Dec 2026). */
  title: string; icon?: ReactNode; info?: string; right?: ReactNode; /** omit = the parent grid places it */ span?: number; height?: number; flush?: boolean;
  /** Makes the whole card a click-through (the KPI cards). */
  onClick?: () => void; hint?: string; /** a lighter hover shadow (opt-in, BOM application Overview — Zeni, 26 Dec 2026) */ softHover?: boolean; /** header with no band colour (opt-in, BOM Overview V2 — Zeni, 26 Dec 2026) */ plainHead?: boolean; /** body padding override, with plainHead (BOM Overview V2) */ bodyPad?: string; children: ReactNode;
}) {
  return (
    <div
      className={`dc-WidgetCard tile card ${onClick ? `cursor-pointer transition-shadow ${softHover ? 'hover:shadow-[0_2px_4px_rgba(0,0,0,0.06)]' : 'hover:shadow-md'}` : ''}`}
      style={{ gridColumn: span ? `span ${span}` : undefined, minHeight: height }}
      role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} title={hint} onClick={onClick}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
    >
      <div className="thead" style={plainHead ? { cursor: 'default', minHeight: 36, background: 'transparent', borderBottom: 'none', padding: '12px' } : { cursor: 'default', minHeight: 36 }}>
        <div className="left min-w-0">
          {icon && <span className="inline-flex flex-shrink-0 items-center">{icon}</span>}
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
      <div className="tbody" style={flush ? { padding: 0 } : plainHead ? { padding: bodyPad ?? '0 12px 12px 12px' } : undefined}>{children}</div>
    </div>
  );
}

/* `of` and `sub` are opt-in (BOM KPI decision, 23 Dec 2026): "721 of 1,631" over a muted helper line. */
/* `left` (opt-in, BOM application Overview — Zeni, 26 Dec 2026): number and line LEFT-aligned, still centred top to
   bottom, with 2px more room between them. */
export const PageKpi = ({ value, color, of, sub, left, pad }: { value: ReactNode; color?: string; of?: ReactNode; sub?: ReactNode; left?: boolean; /** padding override (BOM Overview V2) */ pad?: string }) => (
  <div className="kpi" style={left ? { padding: pad ?? '6px 0 10px', alignItems: 'flex-start', textAlign: 'left' } : { padding: '6px 12px 10px' }}>
    <div className="kpinum" style={{ color, fontSize: 32 }}>{value}{of != null && <span style={{ marginLeft: 6, fontSize: 14, fontWeight: 400, color: 'var(--detail-text-muted,#7B8FA5)' }}>of {of}</span>}</div>
    {sub && <div style={{ marginTop: left ? 8 : 2, fontSize: 12, color: 'var(--detail-text-muted,#7B8FA5)' }}>{sub}</div>}
  </div>
);
