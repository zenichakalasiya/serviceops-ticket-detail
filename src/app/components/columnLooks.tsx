import { Building, Building2, Shield, ShieldAlert, User, Users } from 'lucide-react';
import { useLook } from './tfTweaks';

/* The final looks of the graded listing columns (Zeni, 11 Dec 2026 — picked in the "Column
 * playground" tab of the Listing Column Looks artifact):
 *   Status   → a dot on a tint of its own colour (one pill per status)
 *   Priority → four signal bars, filled by level, in the priority's colour
 *   Severity → a shield in the severity's colour; High / Critical carry the "!"
 *   Urgency  → the word alone, in its level's colour (no glyph — it matters less to the reader)
 *   Impact   → a grey scope glyph: one person → people → a building → the whole business
 * One file so every listing, its group headers and any future surface draw them the same way.
 * Colours are the module's own (each caller passes the colour its options already carry).
 * ⚠️ 14 Dec 2026: on THEME FINAL each column also has alternative looks, picked in the Tweaks panel
 * (useLook, tfTweaks.ts). On every other theme useLook returns the base look above, so nothing changes. */

const LEVEL: Record<string, number> = {
  low: 1, minor: 1,
  medium: 2, moderate: 2, normal: 2,
  high: 3, important: 3, major: 3,
  urgent: 4, critical: 4, highest: 4,
  // Change / Release priorities are written P1 (Urgent) to P4 (Low).
  p0: 4, p1: 4, p2: 3, p3: 2, p4: 1,
};
/* The status colours the listing grid uses, so a status reads the same on every surface (Zeni, 16 Dec 2026). */
const STATUS_TONE: Record<string, string> = {
  open: 'var(--status-open,var(--info-color,#3B82F6))', new: 'var(--status-open,var(--info-color,#3B82F6))',
  'in progress': 'var(--info-color,#3B82F6)', assigned: 'var(--info-color,#3B82F6)',
  pending: 'var(--orange-50,#F97316)', 'on hold': 'var(--orange-50,#F97316)', waiting: 'var(--orange-50,#F97316)',
  resolved: 'var(--green-50,#10B981)', completed: 'var(--green-50,#10B981)', approved: 'var(--green-50,#10B981)', published: 'var(--green-50,#10B981)', done: 'var(--green-50,#10B981)',
  /* Change / Release stage sub-statuses, by meaning: new = Open, finished well = green, failed = red. */
  requested: 'var(--status-open,var(--info-color,#3B82F6))', submitted: 'var(--status-open,var(--info-color,#3B82F6))',
  accepted: 'var(--green-50,#10B981)', passed: 'var(--green-50,#10B981)', delivered: 'var(--green-50,#10B981)', failed: 'var(--red-60,#EF4444)',
  closed: 'var(--pal-neutral-80,#6B7280)', cancelled: 'var(--red-60,#EF4444)', canceled: 'var(--red-60,#EF4444)', rejected: 'var(--red-60,#EF4444)',
};
export const statusTone = (label: string) => STATUS_TONE[String(label || '').trim().toLowerCase()] ?? 'var(--pal-neutral-80,#6B7280)';
/* The approved technician avatar (soft tile in Theme Final). */
export const TECH_AVATAR = { backgroundColor: 'var(--avatar-technician-bg,#3D8BD0)', color: 'var(--avatar-technician-text,var(--on-fill,#fff))' } as const;
export const levelOf = (v: string) => LEVEL[String(v || '').trim().toLowerCase()] ?? 0;

const TEXT = 'truncate text-[12px] text-[color:var(--detail-text-secondary,#4A5568)]';
/* A pill tile. Theme Final's accent options give every colour one tile (500 at 12% or 20%) in --tf-tile-<colour>; without one it is the colour mixed with the page. */
/* `--lvl-1…4` = the ONE colour of each level (Low · Medium · High · Critical / Urgent), the same as the Priority flags (Zeni, 20 Dec 2026). */
const LVL_FAM = ['', 'green', 'yellow', 'orange', 'red'];
const tileFam = (c: string) => /--lvl-/.test(c) ? LVL_FAM[+(/--lvl-(\d)/.exec(c)?.[1] ?? 0)] : /--status-open/.test(c) ? 'open' : /--status-progress/.test(c) ? 'blue' : /--status-(pending|hold)/.test(c) ? 'orange' : /--status-done/.test(c) ? 'green' : /--(info-color|chart-blue)/.test(c) ? 'blue' : /--(neutral|pal-neutral|detail-text)|#(6b7280|94a3b8|9ca3af|4b5563|374151|a3b2c2|64748b)/i.test(c) ? 'grey' : c.match(/--(?:dual-)?(red|orange|yellow|green|blue|purple|indigo|teal|cyan|magenta|lime)-/)?.[1];
const tint = (c: string, pct?: number) => { const own = `color-mix(in srgb, ${c} ${pct ?? 12}%, var(--page-background-color,#fff))`; const f = pct == null && tileFam(c); return f ? `var(--tf-tile-${f}, ${own})` : own; };
/* One solid colour for an icon and its word. Severity variables map to their colour family's readable shade. */
const SEV: Record<string, string> = { critical: 'red', high: 'orange', medium: 'yellow', low: 'green' };
const solid = (c: string) => { const v = c.match(/--sev-(\w+)/)?.[1]; return v ? `var(--tf-ink-${SEV[v]}, ${c})` : ink(c); };
/* A colour made readable as text: pulled toward the theme's text colour (darker in Light, lighter in Dark). */
const ink = (c: string) => { const own = `color-mix(in srgb, ${c} 68%, var(--detail-text,#364658))`; const f = tileFam(c); return f ? `var(--tf-ink-${f}, ${own})` : own; };
const PILL = 'inline-flex h-[22px] min-w-0 max-w-full items-center gap-1.5 rounded px-2 text-[12px] font-medium';
/* Theme Final: the dot takes its family's ink (the same colour as the pill's text); other themes keep the data colour. */
const Dot = ({ c }: { c: string }) => { const f = tileFam(c); return <span className="size-1.5 flex-shrink-0 rounded-full" style={{ backgroundColor: f ? `var(--tf-dot-${f}, var(--tf-ink-${f}, ${c}))` : c }} />; };

/** The shared plain looks: a dot, a word, a soft pill, an outline. */
function Plain({ look, label, color }: { look: string; label: string; color: string }) {
  if (look === 'pill') return <span className={PILL} style={{ backgroundColor: tint(color), color: ink(color) }}><span className="truncate">{label}</span></span>;
  if (look === 'outline') return <span className={PILL} style={{ boxShadow: `inset 0 0 0 1px ${tint(color, 45)}`, color: ink(color) }}><span className="truncate">{label}</span></span>;
  if (look === 'color-word') return <span className="truncate text-[12px] font-medium" style={{ color: ink(color) }}>{label}</span>;
  if (look === 'word') return <span className={TEXT}>{label}</span>;
  return <span className="flex min-w-0 items-center gap-2"><span className="tf-dot size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: color }} /><span className={TEXT}>{label}</span></span>;
}

/** Status — a 6px dot on the lightest tone of the same colour. */
export function StatusPill({ label, color }: { label: string; color: string }) {
  const look = useLook('status');
  if (look === 'dot') return <span className="inline-flex min-w-0 max-w-full items-center gap-1.5 text-[12px] font-medium text-[color:var(--detail-text,#364658)]"><Dot c={color} /><span className="truncate">{label}</span></span>;
  if (look === 'outline') return <span className={PILL} style={{ boxShadow: `inset 0 0 0 1px ${tint(color, 45)}`, color: ink(color) }}><Dot c={color} /><span className="truncate">{label}</span></span>;
  if (look === 'word') return <span className="truncate text-[12px] font-medium" style={{ color: ink(color) }}>{label}</span>;
  return (
    <span data-tf-pill="" className={`${PILL} text-[color:var(--detail-text,#364658)]`} style={{ backgroundColor: tint(color), ...(look === 'tint-color' ? { color: ink(color) } : {}) }}>
      <Dot c={color} />
      <span className="truncate">{label}</span>
    </span>
  );
}

const Bars = ({ n, color }: { n: number; color: string }) => (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" className="flex-shrink-0">
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={1 + i * 3.7} y={12 - (i + 1) * 2.6} width="2.6" height={(i + 1) * 2.6 + 1} rx=".7"
        style={{ fill: i < n ? color : 'var(--neutral-light,#D0D5DD)' }} />
    ))}
  </svg>
);
/* Theme Final's bar heights, smaller on Zeni's request (15 Dec 2026); PrioBars uses the same. */
export const SLIM = [3, 5, 7, 9];
/* The Vulnerability (New) priority bars: thinner, shorter, unlit bars in the border colour. */
const SlimBars = ({ n, color }: { n: number; color: string }) => (
  <span className="inline-flex h-[9px] flex-shrink-0 items-end gap-[1.5px]" aria-hidden="true">
    {SLIM.map((h, i) => <span key={i} className="w-[2px] rounded-[1px]" style={{ height: h, backgroundColor: i < n ? color : 'var(--detail-border,#E2E8F0)' }} />)}
  </span>
);

/* Flag colours: here colour is the only signal, so every level has its own (Urgent and High share one red in the option lists). */
const FLAG = ['var(--neutral-light,#94A3B8)', 'var(--flag-low,var(--green-50,#22C55E))', 'var(--flag-medium,var(--yellow-60,#EAB308))', 'var(--flag-high,var(--orange-50,#F97316))', 'var(--flag-urgent,var(--red-60,#DC2626))'];
/** Priority as a filled flag in the level's colour. */
export const levelColor = (n: number) => FLAG[n] ?? FLAG[0];
export function PriorityFlag({ level }: { level: number }) {
  const c = FLAG[level] ?? FLAG[0];
  /* Drawn from Zeni's reference: a solid wavy flag on a short pole, with a dip in its right edge. */
  return (
    <svg width="9.5" height="11" viewBox="0 0 13 15.2" aria-hidden="true" data-flag={level} className="flex-shrink-0" style={{ color: c }}>
      <path fill="currentColor" d="M.1 1C0 .4.5 0 1.1.1c1.9.4 3.3 1 5.4 1 2 0 3.600-.3 5.200-.4.6 0 .9.5.7 1-.6 1.300-1.200 2.200-1.200 3.200 0 1.100.8 2 1.500 3.200.3.6.1 1.100-.5 1.400-1.500.8-3.200 1.300-5.200 1.300-1.900 0-3.300-.4-4.700-.8l-.3 4.500c0 .4-.4.700-.8.700H.9c-.5 0-.8-.4-.8-.9L.8 7.500C.8 5 .5 3.200.1 1Z" />
    </svg>
  );
}

/** The priority icon alone (no word), in the look picked in Tweaks: flag or slim bars. */
export function PriorityIcon({ label }: { label: string }) {
  const look = useLook('priority'); const n = levelOf(label);
  return look === 'flag' ? <PriorityFlag level={n} /> : <SlimBars n={n} color={levelColor(n)} />;
}
/* A data colour made readable as text (the family's ink on Theme Final). */
export const inkOf = (c: string) => ink(c);

/* An Audit Trail value in the accent colour of what it says (Zeni, 16 Dec 2026): a status in its status colour, a level (priority,
 * urgency, impact, severity) in its level colour; anything else stays in the text colour. */
export function valueInk(field: string | undefined, value: string): string {
  const f = String(field || '').toLowerCase(); const v = String(value || '');
  if (/status|state|stage/.test(f) || STATUS_TONE[v.trim().toLowerCase()]) return STATUS_TONE[v.trim().toLowerCase()] ? ink(statusTone(v)) : 'var(--detail-text,#364658)';
  if (/priority|urgency|impact|severity|risk/.test(f) && levelOf(v)) return ink(levelColor(levelOf(v)));
  return 'var(--detail-text,#364658)';
}

/** Priority — four bars; Low fills one, Urgent all four. */
export function PriorityBars({ label, color }: { label: string; color: string }) {
  const look = useLook('priority'); const n = levelOf(label);
  if (look === 'pill' || look === 'dot') return <Plain look={look} label={label} color={color} />;
  if (look === 'flag') return <span className="flex min-w-0 items-center gap-1.5"><PriorityFlag level={n} /><span className={TEXT}>{label}</span></span>;
  if (look === 'slim') return <span className="flex min-w-0 items-center gap-1.5"><SlimBars n={n} color={levelColor(n)} /><span className={TEXT}>{label}</span></span>;
  if (look === 'bars-tint') return <span className={PILL} style={{ backgroundColor: tint(color), color: ink(color) }}><SlimBars n={n} color={color} /><span className="truncate">{label}</span></span>;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Bars n={n} color={color} />
      <span className={TEXT} style={look === 'bars-color' ? { color: ink(color), fontWeight: 500 } : undefined}>{label}</span>
    </span>
  );
}

/* ⚠️ THE RULE (Zeni, 22 Dec 2026): severity AND criticality are drawn ONE way everywhere — admin and technician,
   listings, detail pages, panels — the shield + the word, both in the level's colour (SeverityCell). The colour is
   the level colour --lvl-1…4 (Low · Medium · High · Critical), the same as the Priority flags. Never a dot, never a pill. */
export const SEVERITY_LEVEL_COLOR: Record<string, string> = {
  critical: 'var(--lvl-4,var(--red-60,#DC2626))', urgent: 'var(--lvl-4,var(--red-60,#DC2626))',
  high: 'var(--lvl-3,var(--orange-65,#F97316))', important: 'var(--lvl-3,var(--orange-65,#F97316))',
  medium: 'var(--lvl-2,var(--yellow-60,#F59E0B))', moderate: 'var(--lvl-2,var(--yellow-60,#F59E0B))',
  low: 'var(--lvl-1,var(--green-50,#22C55E))',
  info: 'var(--info-color,var(--blue-40,#3D8BD0))', informational: 'var(--info-color,var(--blue-40,#3D8BD0))',
};
export const severityColor = (label: string) => SEVERITY_LEVEL_COLOR[String(label || '').trim().toLowerCase()] ?? 'var(--neutral-light,#94A3B8)';
/** Severity / criticality, the one way: shield + word in the level's colour. */
export function SeverityCell({ label }: { label: string }) {
  if (!label) return <span className="text-[12px] text-[color:var(--input-placeholder-color,#B6C0CC)]">—</span>;
  return <SeverityShield label={label} color={severityColor(label)} />;
}

/** Severity — a shield; the two serious levels carry an exclamation mark. */
export function SeverityShield({ label, color }: { label: string; color: string }) {
  const look = useLook('severity');
  const Icon = levelOf(label) >= 3 ? ShieldAlert : Shield;
  /* Vulnerability (New) passes its priority colours (--vm-p*) — use them exactly, icon and word one colour (Zeni, 20 Dec 2026). */
  if (color.startsWith('var(--vm-p')) return <span className="flex min-w-0 items-center gap-1.5" style={{ color }}><Icon size={14} strokeWidth={2} className="flex-shrink-0" /><span className="truncate text-[12px] font-medium">{label}</span></span>;
  if (look === 'pill' || look === 'dot') return <Plain look={look} label={label} color={color} />;
  if (look === 'bars') return <span className="flex min-w-0 items-center gap-1.5"><SlimBars n={levelOf(label)} color={color} /><span className={TEXT}>{label}</span></span>;
  /* --sev-ink-N: a severity-only colour per level, so High and Medium can be told apart in Dark without moving the
     status pills or priority flags that share the level colours (review `sevdark`, Zeni 22 Dec 2026). Unset = as before. */
  const lvl = /--lvl-(\d)/.exec(color)?.[1];
  if (look === 'shield-color') return <span className="flex min-w-0 items-center gap-1.5" style={{ color: lvl ? `var(--sev-ink-${lvl}, ${solid(color)})` : solid(color) }}><Icon size={14} strokeWidth={2} className="flex-shrink-0" /><span className="truncate text-[12px] font-medium">{label}</span></span>;
  if (look === 'shield-tint') return <span className={PILL} style={{ backgroundColor: tint(color), color: ink(color) }}><Icon size={13} strokeWidth={2} className="flex-shrink-0" style={{ color }} /><span className="truncate">{label}</span></span>;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Icon size={14} strokeWidth={2} className="flex-shrink-0" style={{ color }} />
      <span className={TEXT} style={look === 'shield-color' ? { color: ink(color), fontWeight: 500 } : undefined}>{label}</span>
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
  const look = useLook('minor');
  if (look === 'dot') return <Plain look="dot" label={label} color={levelColor(levelOf(label))} />;
  if (look !== 'default' && look !== 'color-word') return <Plain look={look} label={label} color={URGENCY_INK[levelOf(label)]} />;
  return <span className="truncate text-[12px] font-medium" style={{ color: URGENCY_INK[levelOf(label)] }}>{label}</span>;
}

/* Impact has no level words (On Users, On Department…), so its place in the scale is read from how far it reaches. */
const impactLevel = (v: string) => (/business|organi[sz]ation|enterprise|multiple/.test(v) ? 4 : /department/.test(v) ? 3 : /users?\b/.test(v) ? 2 : /low|minimal|minor/.test(v) ? 1 : 0);
/** Impact — how far it reaches, in grey: a person, people, a building, the business. */
export function ImpactScope({ label }: { label: string }) {
  const look = useLook('minor');
  const v = String(label || '').toLowerCase();
  if (look === 'dot') return <Plain look="dot" label={label} color={levelColor(impactLevel(v))} />;
  if (look !== 'default') return <Plain look={look} label={label} color={URGENCY_INK[impactLevel(v)]} />;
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

/** Change / release risk — a dot and the word; less weight than priority. */
export function RiskLook({ label, color }: { label: string; color: string }) {
  return <Plain look={useLook('risk')} label={label} color={color} />;
}

/* Change / Release TYPE colours — one list for the listing grid AND the detail header (Zeni, 17 Dec 2026). */
export const CHANGE_TYPE_OPTIONS: { label: string; color: string }[] = [
  { label: 'Normal', color: 'var(--detail-accent,#3D8BD0)' },
  { label: 'Standard', color: 'var(--green-50,#22c55e)' },
  { label: 'Emergency', color: 'var(--red-60,#ef4444)' },
];
export const RELEASE_TYPE_OPTIONS: { label: string; color: string }[] = [
  { label: 'Minor', color: '#94A3B8' },
  { label: 'Major', color: 'var(--orange-50,#fb923c)' },
  { label: 'Standard', color: 'var(--type-standard,var(--red-60,#ef4444))' },
  { label: 'Significant', color: 'var(--lime-50,#84CC16)' },
];
export const typeColor = (label: string | undefined, release: boolean) => ((release ? RELEASE_TYPE_OPTIONS : CHANGE_TYPE_OPTIONS).find((o) => o.label === label)?.color ?? 'var(--neutral-light,#94A3B8)');
