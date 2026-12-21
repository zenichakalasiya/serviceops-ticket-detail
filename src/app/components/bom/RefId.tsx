/* A REFERENCE ID: the ID of another record shown inside a row that has its own ID (an application's Endpoint and CI).
 * The row's own ID stays the filled pill; this one opens a different record, so it should not look the same.
 * The looks are up for review (tfTweaks `refid`). ⚠️ No store import: TicketTable draws this too. */
import { ArrowUpRight, ChevronRight } from 'lucide-react';

export const FILLED_ID = 'tf-idpill inline-block whitespace-nowrap rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-2 py-0.5 text-[12px] font-semibold text-[color:var(--id-pill-text,var(--detail-accent,#3D8BD0))]';

/** Agent up = green, down = yellow. */
export const AgentDot = ({ online }: { online: boolean }) => (
  <span title={online ? 'Agent online' : 'Agent offline'} className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: online ? 'var(--green-50,#22C55E)' : 'var(--yellow-60-fill,#EAB308)' }} />
);

export function RefId({ id, name, online, onOpen }: { id: string; /** the record behind the ID, e.g. its host name */ name?: string; /** set for an endpoint: its agent dot */ online?: boolean; onOpen?: () => void }) {
  const look: string = 'same'; // the looks under review (link, line, quiet, name) stay built; Zeni has not picked one yet
  const dot = online !== undefined && <AgentDot online={online} />;
  const tip = name && name !== id ? `Open ${id} · ${name}` : `Open ${id}`;
  if (!onOpen) return <span className="inline-flex items-center gap-2">{dot}<span className="text-[12px] text-[color:var(--detail-text,#364658)]">{id}</span></span>;
  const click = { type: 'button' as const, title: tip, onClick: (e: React.MouseEvent) => { e.stopPropagation(); onOpen(); } };
  const link = 'text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)]';

  if (look === 'same') return <span className="inline-flex items-center gap-2">{dot}<button {...click} className={`${FILLED_ID} hover:bg-[color:var(--neutral-lighter,#d0e8f9)]`}>{id}</button></span>;
  if (look === 'line') return (
    <span className="inline-flex items-center gap-2">{dot}
      <button {...click} className="inline-block whitespace-nowrap rounded border border-[color:var(--default-button-border,#DFE5ED)] px-[7px] py-px text-[12px] font-medium text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:border-[color:var(--border-color-hover,#CBD5E1)] hover:text-[color:var(--detail-text,#364658)]">{id}</button>
    </span>
  );
  if (look === 'quiet') return (
    <span className="inline-flex items-center gap-2">{dot}
      {/* FINAL (Zeni, 18 Dec 2026): the Vulnerability (New) count link (NumLink) — the ID with a dotted underline; on ROW hover
          a pill appears behind it with an arrow. Room for both is reserved, so nothing moves. */}
      <button {...click} className="-ml-1.5 inline-flex h-6 items-center gap-0.5 whitespace-nowrap rounded pl-1.5 pr-1 text-[12px] font-medium text-[color:var(--detail-accent,#3D8BD0)] transition-colors group-hover:bg-[color:var(--detail-pill-bg,#E8F4FD)] hover:bg-[color:var(--detail-pill-bg,#E8F4FD)]">
        <span className="underline decoration-dotted underline-offset-2">{id}</span>
        <ChevronRight size={14} className="opacity-0 transition-opacity duration-150 group-hover:opacity-100" />
      </button>
    </span>
  );
  if (look === 'name') return (
    <span className="inline-flex min-w-0 max-w-full items-start gap-2">
      {dot && <span className="mt-[5px] flex">{dot}</span>}
      <span className="min-w-0">
        <button {...click} className={`block ${link} hover:underline`}>{id}</button>
        {name && <span className="block truncate text-[12px] leading-4 text-[color:var(--detail-text-muted,#7B8FA5)]" title={name}>{name}</span>}
      </span>
    </span>
  );
  return <span className="inline-flex items-center gap-2">{dot}<button {...click} className={`whitespace-nowrap ${link} hover:underline`}>{id}</button></span>;
}

/** A count that matters, in the red tile of the Remediation page (0 is a quiet read-out). */
export const CountTile = ({ n, title }: { n: number; title?: string }) => (n > 0
  ? <span title={title} className="inline-flex min-w-[32px] items-center justify-center rounded-sm bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] px-1.5 py-0.5 text-[12px] font-medium tabular-nums text-[color:var(--detail-tag-danger-text,#B42318)]">{n.toLocaleString()}</span>
  : <span className="text-[12px] tabular-nums text-[color:var(--detail-text-faint,#94A3B8)]">0</span>);
