/* Vulnerabilities V2 › the CVEs column (Zeni, 1 Dec 2026): the first CVE ID, then "+N" — hovering the count opens a
 * dark tooltip card listing every CVE ID. Ten show at first; "View more" lists the rest in a scrolling box, "View less"
 * folds it back. Exploited (KEV) IDs come first and carry a red dot. Clicking an ID opens that CVE.
 * ⚠️ No vmData import — TicketTable draws this cell. The ids arrive on the row as a space-separated string. */
import { useState } from 'react';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../ui/hover-card';

const SHOW = 10;

export function CveIdsCell({ ids, kev, onOpen }: { ids: string[]; kev: Set<string>; onOpen: (id: string) => void }) {
  const [more, setMore] = useState(false);
  if (!ids.length) return <span className="text-[12px] text-[color:var(--input-placeholder-color,#B6C0CC)]">—</span>;
  const first = ids[0], rest = ids.length - 1;
  const shown = more ? ids : ids.slice(0, SHOW);
  const idBtn = (id: string, onDark?: boolean) => (
    <button key={id} type="button" onClick={(e) => { e.stopPropagation(); onOpen(id); }} title="Open this CVE"
      className={onDark
        ? 'inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-left text-[12px] tabular-nums text-white/90 hover:bg-white/10 hover:text-white'
        : 'tf-idpill inline-flex items-center rounded bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 py-0.5 text-[12px] font-semibold tabular-nums text-[color:var(--id-pill-text,var(--detail-accent,#3D8BD0))] hover:underline'}>
      {onDark && <span className={`size-1.5 flex-shrink-0 rounded-full ${kev.has(id) ? 'bg-[color:var(--red-40,#F97066)]' : 'bg-white/30'}`} />}{id}
    </button>
  );
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      {idBtn(first)}
      {rest > 0 && (
        <HoverCard openDelay={80} closeDelay={150} onOpenChange={(o) => { if (!o) setMore(false); }}>
          <HoverCardTrigger asChild>
            <button type="button" onClick={(e) => e.stopPropagation()}
              className="inline-flex h-[22px] items-center rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)] px-2 text-[11.5px] font-semibold tabular-nums text-[color:var(--detail-text-secondary,#64748B)] hover:bg-[color:var(--detail-pill-bg,#E8F4FD)] hover:text-[color:var(--detail-accent,#3D8BD0)]">
              +{rest.toLocaleString()}
            </button>
          </HoverCardTrigger>
          <HoverCardContent side="bottom" align="start" onClick={(e) => e.stopPropagation()}
            className="z-[10200] w-[300px] border-0 bg-[color:var(--tooltip-background-color,#364658)] p-0 text-white shadow-xl">
            {/* the View more / less toggle sits in the HEADER, so it stays under the pointer when the list grows or shrinks */}
            <div className="flex items-baseline justify-between gap-2 px-3 pt-2.5 text-[12px]">
              <span className="font-semibold">CVE IDs</span>
              {ids.length > SHOW && (
                <button type="button" onClick={(e) => { e.stopPropagation(); setMore((m) => !m); }} className="text-[12px] font-medium text-[color:var(--blue-40,#84CAFF)] hover:underline">
                  {more ? 'View less' : `View more (${(ids.length - SHOW).toLocaleString()})`}
                </button>
              )}
            </div>
            <div className="px-3 pb-1.5 text-[11.5px] tabular-nums text-white/60">{ids.length.toLocaleString()} in all{kev.size ? ` · ${kev.size} exploited` : ''}</div>
            <div className={`grid grid-cols-2 gap-x-1 px-1.5 ${more ? 'max-h-[260px] overflow-y-auto' : ''}`}>{shown.map((id) => idBtn(id, true))}</div>
            <div className="h-2" />
          </HoverCardContent>
        </HoverCard>
      )}
    </span>
  );
}
