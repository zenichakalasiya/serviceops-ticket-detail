/* A REFERENCE ID: the ID of another record shown inside a row that has its own ID (an application's Endpoint and CI).
 * The row's own ID stays the filled pill; this one opens a different record, so it should not look the same.
 * The look is FINAL: a dashed outline pill (Zeni, 21 Dec 2026). ⚠️ No store import: TicketTable draws this too. */
import { ChevronRight } from 'lucide-react';
import { useTweaks } from '../tfTweaks';

export const FILLED_ID = 'tf-idpill inline-block whitespace-nowrap rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-2 py-0.5 text-[12px] font-semibold text-[color:var(--id-pill-text,var(--detail-accent,#3D8BD0))]';

/** The dashed pill on its own, with no arrow: dashed at rest, solid on hover (of the pill, or of a `group` row). */
export const REF_PILL = 'inline-flex h-[22px] items-center gap-0.5 whitespace-nowrap rounded border border-dashed border-[color:var(--border-color-hover,#CBD5E1)] px-2 text-[12px] font-medium text-[color:var(--detail-text,#364658)] transition-colors group-hover:border-solid group-hover:border-[color:var(--detail-text-muted,#7B8FA5)] hover:border-solid hover:border-[color:var(--detail-text-muted,#7B8FA5)]';

/** Agent up = green, down = yellow. */
export const AgentDot = ({ online }: { online: boolean }) => (
  <span title={online ? 'Agent online' : 'Agent offline'} className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: online ? 'var(--green-50,#22C55E)' : 'var(--yellow-60-fill,#EAB308)' }} />
);

export function RefId({ id, name, online, onOpen }: { id: string; /** the record behind the ID, e.g. its host name */ name?: string; /** set for an endpoint: its agent dot */ online?: boolean; onOpen?: () => void }) {
  /* The earlier looks are options again beside the dashed pill, to compare (Zeni, 22 Dec 2026) — Tweaks panel `refid`. */
  /* The dashed pill is FINAL everywhere (Zeni, 26 Dec 2026): the review looks below stay built, unreached. */
  const look: string = 'dashed'; void useTweaks;
  const dot = online !== undefined && <AgentDot online={online} />;
  const tip = name && name !== id ? `Open ${id} · ${name}` : `Open ${id}`;
  if (!onOpen) return <span className="inline-flex items-center gap-2">{dot}<span className="text-[12px] text-[color:var(--detail-text,#364658)]">{id}</span></span>;
  const click = { type: 'button' as const, title: tip, onClick: (e: React.MouseEvent) => { e.stopPropagation(); onOpen(); } };
  const link = 'text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)]';
  if (look === 'same') return <span className="inline-flex items-center gap-2">{dot}<button {...click} className={`${FILLED_ID} hover:bg-[color:var(--neutral-lighter,#d0e8f9)]`}>{id}</button></span>;
  if (look === 'link') return <span className="inline-flex items-center gap-2">{dot}<button {...click} className={`whitespace-nowrap ${link} hover:underline`}>{id}</button></span>;
  if (look === 'line') return (
    <span className="inline-flex items-center gap-2">{dot}
      <button {...click} className="inline-block whitespace-nowrap rounded border border-[color:var(--default-button-border,#DFE5ED)] px-[7px] py-px text-[12px] font-medium text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:border-[color:var(--border-color-hover,#CBD5E1)] hover:text-[color:var(--detail-text,#364658)]">{id}</button>
    </span>
  );
  if (look === 'quiet') return (
    <span className="inline-flex items-center gap-2">{dot}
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
  /* FINAL (Zeni, 21 Dec 2026): a DASHED outline pill, the same 22px height as the row's own filled ID pill. On hover —
     of the row or the pill — the line goes solid and a › appears at once (no fade). At rest the pill is just
     the ID with even padding; the arrow and its room come only on hover (Zeni, 21 Dec 2026). */
  return (
    <span className="inline-flex items-center gap-2">{dot}
      <button type="button" title={tip} onClick={(e) => { e.stopPropagation(); onOpen(); }}
        className="inline-flex h-[22px] items-center gap-0.5 whitespace-nowrap rounded border border-dashed border-[color:var(--border-color-hover,#CBD5E1)] px-2 text-[12px] font-medium text-[color:var(--detail-text,#364658)] group-hover:pr-1 hover:pr-1 group-hover:border-solid group-hover:border-[color:var(--detail-text-muted,#7B8FA5)] hover:border-solid hover:border-[color:var(--detail-text-muted,#7B8FA5)] [&:hover>svg]:block">
        {id}<ChevronRight size={13} className="hidden group-hover:block" />
      </button>
    </span>
  );
}

/** A count that matters, in the red tile of the Remediation page (0 is a quiet read-out). */
export const CountTile = ({ n, title }: { n: number; title?: string }) => (n > 0
  ? <span title={title} className="inline-flex min-w-[32px] items-center justify-center rounded-sm bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] px-1.5 py-0.5 text-[12px] font-medium tabular-nums text-[color:var(--detail-tag-danger-text,#B42318)]">{n.toLocaleString()}</span>
  : <span className="text-[12px] tabular-nums text-[color:var(--detail-text-faint,#94A3B8)]">0</span>);
