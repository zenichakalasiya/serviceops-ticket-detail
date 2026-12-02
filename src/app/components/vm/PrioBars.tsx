/* Vulnerability (New) — the Priority cell, look V6 "Signal bars" (Zeni, 1 Dec 2026; options page
 * https://claude.ai/artifact/9NmrmigD1r31ekCXpeT1wP). Four bars show the rank at a glance: P0 lights all
 * four in red, P1 three, P2 two in orange, P3 one in grey, P4 none. The code follows the bars; P0's is red.
 * ⚠️ No imports from vmData: TicketTable draws this, and must not pull the scan data into the main bundle.
 * Plain hex on purpose — the theme's danger tokens resolve to one red for every tier. */
const LIT: Record<string, number> = { P0: 4, P1: 3, P2: 2, P3: 1, P4: 0 };
const COL: Record<string, string> = { P0: 'var(--red-70,#B42318)', P1: 'var(--red-50,#F04438)', P2: 'var(--orange-60,#F79009)', P3: 'var(--detail-text-faint,#98A2B3)', P4: 'var(--detail-text-faint,#98A2B3)' };
const HEIGHTS = [5, 8, 11, 14];

export function PrioBars({ p, title }: { p: string; title?: string }) {
  if (!(p in LIT)) return <span className="text-[12px] text-[color:var(--detail-text-faint,#94A3B8)]">{p || '—'}</span>;
  const lit = LIT[p];
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap" title={title}>
      <span className="inline-flex h-[14px] items-end gap-[2px]" aria-hidden="true">
        {HEIGHTS.map((h, i) => (
          <span key={i} className="w-[4px] rounded-[1px]" style={{ height: h, backgroundColor: i < lit ? COL[p] : 'var(--detail-border,#E2E8F0)' }} />
        ))}
      </span>
      <span className={`text-[12px] tabular-nums ${p === 'P0' ? 'font-semibold' : 'font-medium'}`} style={{ color: p === 'P0' ? COL.P0 : 'var(--detail-text,#364658)' }}>{p}</span>
    </span>
  );
}
