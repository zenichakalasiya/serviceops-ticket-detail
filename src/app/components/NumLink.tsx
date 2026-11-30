import { ChevronRight } from 'lucide-react';

/**
 * THE clickable number (Zeni, 30 Nov 2026 — the Column Gallery's "Underline + pill and arrow on hover", u4).
 * Used by every listing/grid column whose count opens a side drawer or a detail tab.
 *   at rest   the number in the PRIMARY colour with a dotted underline (says "this opens something")
 *   hover     a pill appears behind it with an arrow inside — the PAGE background + a 1px border line, NOT a tint: a tint
 *             blended into the grey row hover on the Black theme (Zeni, 30 Nov 2026) — on ROW hover (the row carries
 *             `group`) and on the number itself. Room for the pill and arrow is always reserved, so nothing moves.
 * Zero is not a link (nothing to open): a muted dash, or the plain 0 when `zero` is set.
 */
export function NumLink({ n, onClick, title, zero }: { n: number; onClick: () => void; title?: string; /** show 0 instead of a dash */ zero?: boolean }) {
  if (!n) return <span className="text-[12px] tabular-nums text-[color:var(--input-placeholder-color,#B6C0CC)]">{zero ? '0' : '—'}</span>;
  return (
    <button type="button" title={title} onClick={(ev) => { ev.stopPropagation(); onClick(); }}
      className="-ml-1.5 inline-flex h-6 items-center gap-0.5 rounded pl-1.5 pr-1 text-[12px] font-medium tabular-nums text-[color:var(--detail-accent,#3D8BD0)] transition-colors group-hover:bg-[color:var(--page-background-color,#fff)] hover:bg-[color:var(--page-background-color,#fff)] group-hover:shadow-[inset_0_0_0_1px_var(--detail-border,#DFE5ED)] hover:shadow-[inset_0_0_0_1px_var(--detail-border,#DFE5ED)] [&:hover>svg]:opacity-100">
      <span className="underline decoration-dotted underline-offset-2">{n.toLocaleString()}</span>
      <ChevronRight size={14} className="opacity-0 transition-opacity duration-150 group-hover:opacity-100" />
    </button>
  );
}
