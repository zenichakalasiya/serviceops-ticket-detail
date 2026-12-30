/* Vulnerability (New) — the Priority cell, look V6 "Signal bars" (Zeni, 1 Dec 2026; options page
 * https://claude.ai/artifact/9NmrmigD1r31ekCXpeT1wP). Four bars show the rank at a glance: P0 lights all
 * four in red, P1 three, P2 two in orange, P3 one in grey, P4 none. The code follows the bars; P0's is red.
 * ⚠️ No imports from vmData: TicketTable draws this, and must not pull the scan data into the main bundle.
 * Plain hex on purpose — the theme's danger tokens resolve to one red for every tier. */
import { SLIM } from '../columnLooks';
import { useLook } from '../tfTweaks';

const LIT: Record<string, number> = { P0: 4, P1: 3, P2: 2, P3: 1, P4: 0 };
const COL: Record<string, string> = { P0: 'var(--red-70,#B42318)', P1: 'var(--red-50,#F04438)', P2: 'var(--orange-60,#F79009)', P3: 'var(--detail-text-faint,#98A2B3)', P4: 'var(--detail-text-faint,#98A2B3)' };
/* Theme Final (Zeni, 20 Dec 2026): one colour per priority, the bars AND the code — P0 critical, P1 red, P2 orange (high), P3 yellow (medium), P4 green (low). Shades set in theme-final.css (--vm-p0..p4). */
const TF: Record<string, string> = { P0: 'var(--vm-p0,#9F0712)', P1: 'var(--vm-p1,#E7000B)', P2: 'var(--vm-p2,#CA3500)', P3: 'var(--vm-p3,#A65F00)', P4: 'var(--vm-p4,#007A55)' };
const HEIGHTS = [4, 6, 8, 11]; /* 3px smaller (Zeni, 9 Dec 2026) */

export function PrioBars({ p, title }: { p: string; title?: string }) {
  const look = useLook('priority'); const small = look === 'slim' || look === 'flag'; /* Theme Final: the Vulnerability module always shows bars (Zeni, 18 Dec 2026, final); every other module shows the flag */
  if (!(p in LIT)) return <span className="text-[12px] text-[color:var(--detail-text-faint,#94A3B8)]">{p || '—'}</span>;
  const lit = LIT[p];
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap" title={title}>
      {<span className={`inline-flex items-end gap-[1.5px] ${small ? 'h-[9px]' : 'h-[11px]'}`} aria-hidden="true">
        {(small ? SLIM : HEIGHTS).map((h, i) => (
          <span key={i} className={`${small ? 'w-[2px]' : 'w-[3px]'} rounded-[1px]`} style={{ height: h, backgroundColor: i < lit ? (small ? TF[p] : COL[p]) : 'var(--detail-border,#E2E8F0)' }} />
        ))}
      </span>}
      <span className={`text-[12px] tabular-nums ${p === 'P0' ? 'font-semibold' : 'font-medium'}`} style={{ color: small ? TF[p] : (p === 'P0' ? COL.P0 : 'var(--detail-text,#364658)') }}>{p}</span>
    </span>
  );
}
