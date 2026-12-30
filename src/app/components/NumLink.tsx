import { ChevronRight } from 'lucide-react';

/**
 * THE clickable number (Zeni, 30 Nov 2026 — the Column Gallery's "Underline + pill and arrow on hover", u4).
 * Used by every listing/grid column whose count opens a side drawer or a detail tab.
 *   at rest   the number in the PRIMARY colour with a dotted underline (says "this opens something")
 *   hover     a pill appears behind it with an arrow inside — the SAME tint the ID pill uses (`--detail-pill-bg`), no
 *             border (Zeni, 30 Nov 2026: the white + border pill was too loud) — on ROW hover (the row carries `group`)
 *             and on the number itself. Room for the pill and arrow is always reserved, so nothing moves.
 * Zero is not a link (nothing to open): a muted dash, or the plain 0 when `zero` is set.
 */
/* tone 'danger' (Zeni, 1 Dec 2026 — Vulnerabilities › Exploited CVEs): the same link in the red of an exploited count —
   red number, dotted underline at rest; on hover a light red pill and the arrow. */
export function NumLink({ n, onClick, title, zero, tone }: { n: number; onClick: () => void; title?: string; /** show 0 instead of a dash */ zero?: boolean; tone?: 'danger' }) {
  const look = tone === 'danger'
    ? 'text-[color:var(--detail-tag-danger-text,#B42318)] group-hover:bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] hover:bg-[color:var(--detail-tag-danger-bg,#FEF3F2)]'
    : 'text-[color:var(--detail-accent,#3D8BD0)] group-hover:bg-[color:var(--detail-pill-bg,#E8F4FD)] hover:bg-[color:var(--detail-pill-bg,#E8F4FD)]';
  if (!n) return <span className="text-[12px] tabular-nums text-[color:var(--input-placeholder-color,#B6C0CC)]">{zero ? '0' : '—'}</span>;
  return (
    <button type="button" title={title} data-num-pill={tone || "accent"} onClick={(ev) => { ev.stopPropagation(); onClick(); }}
      className={`-ml-1.5 inline-flex h-6 items-center gap-0.5 rounded pl-1.5 pr-1 text-[12px] font-medium tabular-nums transition-colors ${look} [&:hover>svg]:opacity-100`}>
      <span className="underline decoration-dotted underline-offset-2">{n.toLocaleString()}</span>
      <ChevronRight size={14} className="opacity-0 transition-opacity duration-150 group-hover:opacity-100" />
    </button>
  );
}
