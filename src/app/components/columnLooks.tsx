import { Building, Building2, Shield, ShieldAlert, User, Users } from 'lucide-react';

/* The final looks of the graded listing columns (Zeni, 11 Dec 2026 — picked in the "Column
 * playground" tab of the Listing Column Looks artifact):
 *   Status   → a dot on a tint of its own colour (one pill per status)
 *   Priority → four signal bars, filled by level, in the priority's colour
 *   Severity → a shield in the severity's colour; High / Critical carry the "!"
 *   Urgency  → the word alone, in its level's colour (no glyph — it matters less to the reader)
 *   Impact   → a grey scope glyph: one person → people → a building → the whole business
 * One file so every listing, its group headers and any future surface draw them the same way.
 * Colours are the module's own (each caller passes the colour its options already carry). */

const LEVEL: Record<string, number> = {
  low: 1, minor: 1,
  medium: 2, moderate: 2, normal: 2,
  high: 3, important: 3, major: 3,
  urgent: 4, critical: 4, highest: 4,
};
export const levelOf = (v: string) => LEVEL[String(v || '').trim().toLowerCase()] ?? 0;

const TEXT = 'truncate text-[12px] text-[color:var(--detail-text-secondary,#4A5568)]';

/** Status — a 6px dot on the lightest tone of the same colour. */
/* `colorText` (BOM, Zeni 21 Dec 2026): the word in its dot's colour — the Theme Final readable shade when there is one. */
const STATUS_FAM = (c: string) => (/green/.test(c) ? 'green' : /red/.test(c) ? 'red' : /info-color|blue/.test(c) ? 'blue' : /orange/.test(c) ? 'orange' : null);
export function StatusPill({ label, color, colorText }: { label: string; color: string; colorText?: boolean }) {
  const f = colorText ? STATUS_FAM(color) : null;
  const own = `color-mix(in srgb, ${color} 68%, var(--detail-text,#364658))`;
  return (
    <span
      className="inline-flex h-[22px] min-w-0 max-w-full items-center gap-1.5 rounded px-2 text-[12px] font-medium text-[color:var(--detail-text,#364658)]"
      style={{ backgroundColor: `color-mix(in srgb, ${color} 12%, var(--page-background-color,#fff))`, ...(colorText ? { color: f ? `var(--tf-ink-${f}, ${own})` : own } : {}) }}
    >
      <span className="size-1.5 flex-shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <span className="truncate">{label}</span>
    </span>
  );
}

/** Priority — four bars; Low fills one, Urgent all four. */
export function PriorityBars({ label, color }: { label: string; color: string }) {
  const n = levelOf(label);
  return (
    <span className="flex min-w-0 items-center gap-2">
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" className="flex-shrink-0">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={1 + i * 3.7} y={12 - (i + 1) * 2.6} width="2.6" height={(i + 1) * 2.6 + 1} rx=".7"
            style={{ fill: i < n ? color : 'var(--neutral-light,#D0D5DD)' }} />
        ))}
      </svg>
      <span className={TEXT}>{label}</span>
    </span>
  );
}

/** Severity — a shield; the two serious levels carry an exclamation mark. */
export function SeverityShield({ label, color }: { label: string; color: string }) {
  const Icon = levelOf(label) >= 3 ? ShieldAlert : Shield;
  /* The Vulnerability (New) colours (--vm-p*): icon and word in ONE colour (Zeni, 21 Dec 2026 — BOM uses them too). */
  if (color.startsWith('var(--vm-p')) return <span className="flex min-w-0 items-center gap-1.5" style={{ color }}><Icon size={14} strokeWidth={2} className="flex-shrink-0" /><span className="truncate text-[12px] font-medium">{label}</span></span>;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Icon size={14} strokeWidth={2} className="flex-shrink-0" style={{ color }} />
      <span className={TEXT}>{label}</span>
    </span>
  );
}

const URGENCY_INK = [
  'var(--detail-text-secondary,#4A5568)',
  'var(--detail-tag-success-text,#15803D)',
  'var(--detail-tag-warning-text,#A16207)',
  'var(--orange-70,#C2410C)',
  'var(--red-70,#B91C1C)',
];
/** Urgency — the word in its level's colour, no glyph. */
export function UrgencyWord({ label }: { label: string }) {
  return <span className="truncate text-[12px] font-medium" style={{ color: URGENCY_INK[levelOf(label)] }}>{label}</span>;
}

/** Impact — how far it reaches, in grey: a person, people, a building, the business. */
export function ImpactScope({ label }: { label: string }) {
  const v = String(label || '').toLowerCase();
  const Icon = /business|organi[sz]ation|enterprise/.test(v) ? Building2
    : /department/.test(v) ? Building
    : /users/.test(v) ? Users
    : User;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Icon size={14} strokeWidth={2} className="flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)]" />
      <span className={TEXT}>{label}</span>
    </span>
  );
}
