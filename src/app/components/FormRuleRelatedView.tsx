import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowUpRight, Check, ChevronDown, ChevronRight, Copy, Filter, History, Info, Plus, Search, Split, Workflow, X } from 'lucide-react';
import type { FormField } from './formRuleData';
import type { ConflictKind, RuleConflict, SimilarRule } from './formRuleEngine';
import { conditionText } from './formRuleEngine';
import { SimilarRulesArt, eventLabel } from './FormRuleInsights';
import { RULE_CTA } from './FormRuleConflictReview';
import type { CondGroupView } from './FormRuleCommon';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

/* R · Related rules. Conflicts and similar rules are two DIFFERENT jobs: a conflict is something to
 * resolve (you go into that flow and fix it), a similar rule is guidance (you probably meant to
 * update that rule instead of creating this one). So they are two summary cards side by side, and
 * each number opens its own sidebar — never one list mixing the two. */

const KINDS: ConflictKind[] = ['Blocking', 'Opposite', 'Override'];
const KIND_FG: Record<ConflictKind, string> = { Blocking: 'var(--detail-tag-danger-text,#9F1239)', Opposite: 'var(--red-60,#DC2626)', Override: 'var(--form-rule-orange-text,var(--orange-70,#C2410C))' };

/** The two cards that sit at the top of the builder. */
export type IntroKind = 'conflicts' | 'similar';
/** Similar rules = the light yellow ramp (Zeni, 9 Dec 2026): Yellow/05 fill, Yellow/30 border, Yellow/90 words. */
const SIM_TEXT = 'var(--yellow-90,#665500)';

export function RelatedSummaryCards({ ready, conflicts, similar, onOpenConflicts, onOpenSimilar, onlyFound = false, stack = false, arrowAlways = false, compact = false, intro = null, onInfo, onCloseIntro, introSide = 'right', introAlign = 'bottom', attention = false }: {
  /** V3 (Zeni, 12 Oct 2026): a card slides in when it arrives, and while its info popup is open it wears a
   *  soft pulsing halo in its own colour, so the eye lands on the card first and the popup second. */
  attention?: boolean;
  /** Where a card's info popup opens: beside the card on this side, lined up with this edge. */
  introSide?: 'left' | 'right' | 'below';
  introAlign?: 'top' | 'bottom';
  /** Which card's info popup is open beside it (one at a time). */
  intro?: IntroKind | null;
  /** The ⓘ on a card asks for its popup. Without it the card shows no ⓘ. */
  onInfo?: (k: IntroKind) => void;
  onCloseIntro?: () => void;
  /** Show a card only once it has something to report; nothing at all before that. */
  onlyFound?: boolean;
  /** One card per row, for a narrow sidebar. */
  stack?: boolean;
  /** Show the corner arrow at rest, not only on hover (V3, Zeni 9 Oct 2026). */
  arrowAlways?: boolean;
  /** Collapsed: count + title only, the summary folds away and the card loses height (V3, while the
   *  Help guide below is hovered). Animated, so the guide slides up rather than jumping. */
  compact?: boolean;
  ready: boolean;
  conflicts: RuleConflict[];
  similar: SimilarRule[];
  onOpenConflicts: () => void;
  onOpenSimilar: () => void;
}) {
  const nRules = new Set(conflicts.map((x) => x.other.id)).size;
  if (onlyFound && (!ready || (conflicts.length === 0 && similar.length === 0))) return null;
  if (!ready) {
    return (
      <div className="rounded-md border border-dashed border-[color:var(--detail-border,#DFE5ED)] px-4 py-3 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">
        Conflicts and similar rules are checked once you choose when the rule runs.
      </div>
    );
  }
  /* Summary card: a soft tint carries the meaning (red / amber), no border. Count and title on one line,
     4px apart; a two-line summary 6px under them. The whole card is the button — on hover it lifts and an
     arrow appears top-right, so it reads as clickable without a link line. */
  /* The width lives on a wrapper so a card's info popup can sit beside it as a SIBLING — a popup with
     buttons cannot live inside the card, which is itself a button. */
  const wrap = (stack ? 'w-full' : 'min-w-[240px] flex-1') + ' relative' + (attention ? ' rc-enter' : '');
  const halo = (k: IntroKind) => (attention && intro === k ? ' rc-attn' : '');
  const card = (tint: string, hover: string, empty: boolean) =>
    'group relative flex w-full flex-col rounded-md border px-4 text-left transition-[background-color,box-shadow,padding] duration-300 ' + (compact ? 'py-2.5 ' : 'py-4 ') +
    (empty ? 'cursor-default border-[color:var(--detail-border,#E5EAF0)] bg-[color:var(--detail-surface,#F7F9FB)]' : tint + ' ' + hover + ' hover:shadow-[0_2px_10px_rgba(15,23,42,0.08)]');
  const head = (n: number, label: string, color: string, info?: React.ReactNode, arrow?: React.ReactNode) => (
    <span className="flex w-full min-w-0 items-center gap-1.5">
      <span className="flex min-w-0 items-center gap-1">
        <span className={'font-semibold leading-none tabular-nums transition-[font-size] duration-300 ' + (compact ? 'text-[18px]' : 'text-[24px]')} style={{ color }}>{n}</span>
        <span className="truncate whitespace-nowrap text-[14px] font-semibold" style={{ color }}>{label}</span>
      </span>
      {info}
      {arrow && <span className="ml-auto flex flex-shrink-0 items-center">{arrow}</span>}
    </span>
  );
  /* The ⓘ sits beside the title (a question about the title); the top-right corner belongs to the
     hover ↗ (where clicking the card takes you). The ⓘ is a span with a button role because the card
     around it is already a button. */
  const corner = (_k: IntroKind, color: string) => (
    <ArrowUpRight size={16} className={'transition-opacity duration-300 ' + (arrowAlways ? '' : 'opacity-0 group-hover:opacity-100')} style={{ color }} />
  );
  const info = (k: IntroKind, color: string) => onInfo && (
    <span role="button" tabIndex={0} aria-label="What is this?"
      onClick={(e) => { e.stopPropagation(); intro === k ? onCloseIntro?.() : onInfo(k); }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); intro === k ? onCloseIntro?.() : onInfo(k); } }}
      className="flex size-5 flex-shrink-0 items-center justify-center rounded opacity-80 transition-[opacity,background-color] hover:bg-[color:var(--page-background-color,#fff)]/70 hover:opacity-100" style={{ color }}>
      <Info size={14} />
    </span>
  );
  /* Folds with grid-template-rows (1fr → 0fr), the one way to animate a height you don't know. */
  const summary = (text: React.ReactNode, color: string) => (
    <span className={'grid transition-[grid-template-rows,opacity,margin] duration-300 ' + (compact ? 'mt-0 grid-rows-[0fr] opacity-0' : 'mt-4 grid-rows-[1fr] opacity-100')}>
      <span className="min-h-0 overflow-hidden"><span className="line-clamp-2 text-[12px] font-normal leading-[1.5]" style={{ color }}>{text}</span></span>
    </span>
  );
  const kinds = KINDS.map((k) => { const n = conflicts.filter((x) => x.kind === k).length; return n ? n + ' ' + k : null; }).filter(Boolean).join(' · ');
  return (
    <div className={stack ? 'flex flex-col gap-4' : 'flex flex-wrap gap-4'}>
      {/* V3: NO veil behind the popup (Zeni, 13 Oct 2026) — a dimmed, blurred page cut the user off from the
          rule they were building. The card's steady ring and the popup carry the attention on their own. */}
      {/* Similar rules first (it appears first, on the first condition); Conflicts below it. */}
      {!(onlyFound && similar.length === 0) && (
        <div className={wrap + (intro === 'similar' ? ' z-50' : '')}>
          <button type="button" onClick={onOpenSimilar} disabled={similar.length === 0}
            style={{ ['--rc' as string]: '242, 188, 28' }}
            className={card('border-[color:var(--yellow-30,#FFE48A)] bg-[color:var(--yellow-05,#FFFBF0)]', 'hover:bg-[color:var(--yellow-10,#FFF8DB)]', similar.length === 0) + halo('similar')}>
            {head(similar.length, similar.length === 1 ? 'Similar rule' : similar.length ? 'Similar rules' : 'No similar rules', similar.length ? SIM_TEXT : 'var(--dual-neutral-70-50,#98A2B3)', similar.length > 0 && info('similar', SIM_TEXT), similar.length > 0 && corner('similar', SIM_TEXT))}
            {summary(similar.length
              ? 'Already use this trigger and conditions. Consider updating one instead of creating a new rule.'
              : 'No other rule uses this trigger and these conditions.', similar.length ? SIM_TEXT : 'var(--pal-neutral-80,#64748B)')}
          </button>
          {intro === 'similar' && similar.length > 0 && onCloseIntro && <RuleCheckIntro key="s" kind="similar" side={introSide} align={introAlign} edge="left"onClose={onCloseIntro} />}
        </div>
      )}
      {!(onlyFound && conflicts.length === 0) && (
        <div className={wrap + (intro === 'conflicts' ? ' z-50' : '')}>
          <button type="button" onClick={onOpenConflicts} disabled={conflicts.length === 0}
            style={{ ['--rc' as string]: '220, 38, 38' }}
            className={card('border-[color:var(--red-60,#DC2626)] bg-[color:var(--detail-tag-danger-bg,#FEF4F4)]', 'hover:bg-[color:var(--detail-tag-danger-bg,#FDEBEB)]', conflicts.length === 0) + halo('conflicts')}>
            {head(conflicts.length, conflicts.length === 1 ? 'Conflict' : conflicts.length ? 'Conflicts' : 'No conflicts', conflicts.length ? 'var(--red-60,#DC2626)' : 'var(--dual-neutral-70-50,#98A2B3)', conflicts.length > 0 && info('conflicts', 'var(--red-60,#DC2626)'), conflicts.length > 0 && corner('conflicts', 'var(--red-60,#DC2626)'))}
            {summary(conflicts.length
              ? <>{kinds} with {nRules} rule{nRules === 1 ? '' : 's'}. Resolve them so the form ends up in one clear state.</>
              : 'No other rule leaves these fields in a different state.', conflicts.length ? 'var(--red-60,#DC2626)' : 'var(--pal-neutral-80,#64748B)')}
          </button>
          {intro === 'conflicts' && conflicts.length > 0 && onCloseIntro && <RuleCheckIntro key="c" kind="conflicts" side={introSide} align={introAlign} edge={!onlyFound || similar.length > 0 ? 'right' : 'left'}onClose={onCloseIntro} />}
        </div>
      )}
    </div>
  );
}

/** Nothing to report yet: says where conflicts and similar rules WILL appear, so the space reads as a
 *  check that is running rather than a blank corner. */
export function RuleCheckEmpty({ compact = false }: { compact?: boolean } = {}) {
  /* Compact (V3, Help guide hovered): icon + title only — the line folds away and the card shortens. */
  return (
    <div className={'flex gap-3 rounded-md border border-[color:var(--detail-border,#E5EAF0)] bg-[color:var(--page-background-color,#fff)] px-4 transition-[padding] duration-300 ' + (compact ? 'items-center py-2.5' : 'items-start py-4')}>
      <svg viewBox="0 0 48 48" className={'flex-shrink-0 transition-[width,height] duration-300 ' + (compact ? 'size-8' : 'size-12')} aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#F4F6FA" />
        <path d="M24 11.5l10 3.6v7.6c0 6.6-4.2 11.6-10 13.8-5.8-2.2-10-7.2-10-13.8v-7.6z" fill="#FFFFFF" stroke="var(--dual-neutral-70-50,#98A2B3)" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M19.3 24.2l3.4 3.3 6.2-6.6" fill="none" stroke="var(--chart-blue,#3D8BD0)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="min-w-0">
        <div className="text-[13px] font-semibold text-[color:var(--page-text-color,#1D2A3E)]">All clear so far</div>
        <div className={'grid transition-[grid-template-rows,opacity,margin] duration-300 ' + (compact ? 'mt-0 grid-rows-[0fr] opacity-0' : 'mt-0.5 grid-rows-[1fr] opacity-100')}>
          <p className="min-h-0 overflow-hidden text-[12px] leading-[1.5] text-[color:var(--detail-text-secondary,#64748B)]">No conflicts or similar rules. If this rule clashes with another, or one already does the same job, it shows up here.</p>
        </div>
      </div>
    </div>
  );
}

/* One card's info popup. It opens on its own the FIRST time that card appears (each card once, ever),
   and again from the ⓘ on the card. Only one is open at a time — when the conflicts card turns up, its
   popup replaces the similar-rules one. */
export const RULE_CHECK_INTRO_KEY = 'formRuleCheckIntroSeen';
const INTRO: Record<IntroKind, { color: string; tint: string; title: string; text: string; todo: string }> = {
  conflicts: {
    color: 'var(--detail-tag-danger-text,#DC2626)', tint: 'var(--detail-tag-danger-bg,#FEF4F4)',
    title: 'This rule clashes with other rules',
    text: 'Another rule’s action works on the same field in the opposite way — for example, this rule hides Status while that one shows it.',
    todo: 'Open the card to see each clash and fix it, so the form behaves one clear way.',
  },
  similar: {
    color: 'var(--detail-tag-warning-text,#B45309)', tint: 'var(--form-rule-warning-tag-bg,var(--detail-tag-warning-bg,#FFF9E8))',
    title: 'Rules like this already exist',
    text: 'Other rules already run on this trigger with these conditions.',
    todo: 'Open the card to compare them — updating one is often better than adding another rule.',
  },
};
export function RuleCheckIntro({ kind, onClose, side = 'right', align = 'bottom', inset = false, edge = 'left', delay = 0 }: {
  kind: IntroKind; onClose: () => void; side?: 'left' | 'right' | 'below'; align?: 'top' | 'bottom';
  /** side 'below': which edge of the card the popup lines up with. */
  edge?: 'left' | 'right';
  /** Wait this long before sliding in, so the card's own arrival is seen first. */
  delay?: number;
  /** Placed by its host (the rail's tab, bottom right) instead of beside a card — no caret. */
  inset?: boolean;
}) {
  const [shown, setShown] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setShown(true), Math.max(delay, 16)); return () => window.clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const m = INTRO[kind];
  /* DARK popup (Zeni, 13 Oct 2026): the product's tooltip colour, so it stands out from the white panel
     with no veil behind it. The picture keeps its light ground as a rounded box INSIDE the dark card. */
  return (
    <div role="dialog" aria-label={m.title}
      className={'z-50 w-[320px] rounded-xl bg-[color:var(--tooltip-background-color,#364658)] shadow-[0_16px_40px_rgba(15,23,42,0.28)] transition-[opacity,transform] duration-300 ease-out ' + (shown ? '' : 'pointer-events-none ')
        + (inset ? (shown ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0')
          : side === 'below' ? 'absolute top-[calc(100%+12px)] ' + (edge === 'right' ? 'right-0 ' : 'left-0 ') + (shown ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0')
          : 'absolute ' + (align === 'top' ? 'top-0 ' : 'bottom-0 ')
            + (side === 'left' ? 'right-[calc(100%+12px)] ' + (shown ? 'translate-x-0 opacity-100' : 'translate-x-2 opacity-0')
              : 'left-[calc(100%+12px)] ' + (shown ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0')))}>
      {/* caret pointing back at its card */}
      {!inset && side === 'below' && <span className={'absolute -top-[6px] size-3 rotate-45 bg-[color:var(--tooltip-background-color,#364658)] ' + (edge === 'right' ? 'right-8' : 'left-8')} />}
      {!inset && side !== 'below' && <span className={'absolute size-3 rotate-45 bg-[color:var(--tooltip-background-color,#364658)] ' + (side === 'left' ? '-right-[6px] ' : '-left-[6px] ') + (align === 'top' ? 'top-[52px]' : 'bottom-[52px]')} />}
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 flex size-7 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:bg-[color:var(--page-background-color,#fff)]"><X size={15} /></button>
      <div className="p-2.5 pb-0"><div className="overflow-hidden rounded-lg bg-[color:var(--detail-surface,#F4F6FA)]">{kind === 'conflicts' ? <ConflictArt /> : <RuleCheckArt conflicts={false} similar />}</div></div>
      <div className="flex flex-col gap-3 p-4">
        <div>
          <div className="text-[15px] font-semibold text-[color:var(--on-fill,#fff)]">{m.title}</div>
          {/* Two plain points — what it is, then what to do — in the same secondary text; no tinted box. */}
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {[m.text, m.todo].map((t) => (
              <li key={t} className="flex gap-2 text-[12.5px] leading-[1.5] text-[color:var(--on-fill,#fff)]/80">
                <span className="mt-[7px] size-1 flex-shrink-0 rounded-full bg-[color:var(--page-background-color,#fff)]/50" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex justify-end">
          <button type="button" onClick={onClose} className="inline-flex h-8 items-center rounded bg-[color:var(--page-background-color,#fff)] px-3 text-[12px] font-semibold text-[color:var(--page-text-color,#1D2A3E)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#E8EDF3)]">Got it</button>
        </div>
      </div>
    </div>
  );
}

/** Line art for the intro: a rule card at the centre, checked against the cards that came back. */
/* How a conflict happens: two rules whose ACTION rows act on the SAME field in opposite ways —
   one hides Status, the other shows it — so both lines meet at that one field and clash there. */
export function ConflictArt() {
  const rule = (y: number, name: string, verb: string) => (
    <g>
      <rect x="14" y={y} width="150" height="42" rx="7" fill="#FFFFFF" stroke="var(--pal-neutral-30,#DCE3EC)" />
      <text x="24" y={y + 13} fontSize="7.5" fontWeight="600" fill="var(--neutral-60,#7B8FA5)">{name}</text>
      <text x="56" y={y + 13} fontSize="7" fill="var(--dual-neutral-70-50,#A3B1C2)">· Then</text>
      {/* the action row: action type + the field it acts on */}
      <rect x="22" y={y + 19} width="40" height="15" rx="3" fill="var(--red-05,#FEF2F2)" stroke="var(--form-rule-red-border-strong,var(--red-30,#F3B4B4))" />
      <text x="42" y={y + 29.5} fontSize="8" fontWeight="600" fill="var(--red-60,#DC2626)" textAnchor="middle">{verb}</text>
      <rect x="67" y={y + 19} width="88" height="15" rx="3" fill="#EBF5FF" stroke="var(--pal-indigo-30,#BCD7F0)" />
      <text x="75" y={y + 29.5} fontSize="8" fontWeight="500" fill="var(--cyan-70,#2C6CA8)">Status</text>
      <path d={`M141 ${y + 24.5}l3 3 3-3`} fill="none" stroke="var(--cyan-70,#2C6CA8)" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 300 112" className="block h-[112px] w-full" aria-hidden="true" fontFamily="inherit">
      <defs>
        <pattern id="cf-dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="var(--pal-neutral-30,#DCE3EC)" /></pattern>
      </defs>
      <rect width="300" height="112" fill="url(#cf-dots)" />
      {rule(10, 'Rule A', 'Hide')}
      {rule(60, 'Rule B', 'Show')}
      {/* both action rows point at the same field */}
      <path d="M155 36.5 C 182 36.5, 184 56, 206 56" fill="none" stroke="var(--form-rule-red-border-strong,var(--red-30,#F3B4B4))" strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M155 86.5 C 182 86.5, 184 56, 206 56" fill="none" stroke="var(--form-rule-red-border-strong,var(--red-30,#F3B4B4))" strokeWidth="1.5" strokeDasharray="3 3" />
      {/* the field they fight over */}
      <rect x="206" y="36" width="80" height="40" rx="7" fill="#FFFFFF" stroke="var(--red-60,#DC2626)" strokeWidth="1.2" />
      <text x="216" y="51" fontSize="7" fill="var(--neutral-60,#7B8FA5)">Field</text>
      <text x="216" y="65" fontSize="9.5" fontWeight="600" fill="#1D2A3E">Status</text>
      {/* clash mark */}
      <circle cx="284" cy="38" r="9" fill="var(--red-60,#DC2626)" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M284 33.5v5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="284" cy="41.6" r="1" fill="#FFFFFF" />
    </svg>
  );
}

export function RuleCheckArt({ conflicts, similar }: { conflicts: boolean; similar: boolean }) {
  const red = conflicts, amb = similar;
  return (
    <svg viewBox="0 0 320 112" className="block h-[112px] w-full" aria-hidden="true">
      <defs>
        <pattern id="rc-dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="var(--pal-neutral-30,#DCE3EC)" /></pattern>
      </defs>
      <rect width="320" height="112" fill="url(#rc-dots)" />
      {/* your rule */}
      <g>
        <rect x="40" y="30" width="96" height="56" rx="8" fill="#FFFFFF" stroke="var(--pal-indigo-30,#BCD7F0)" />
        <rect x="52" y="42" width="20" height="20" rx="5" fill="#EBF5FF" />
        <path d="M57 52.5l3 3 6-6" fill="none" stroke="var(--chart-blue,#3D8BD0)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="78" y="45" width="44" height="5" rx="2.5" fill="#CBD5E1" />
        <rect x="78" y="55" width="30" height="4" rx="2" fill="#E2E8F0" />
        <rect x="52" y="70" width="70" height="4" rx="2" fill="#E2E8F0" />
      </g>
      {/* connectors */}
      {red && <path d="M136 50 C 160 50, 162 34, 186 34" fill="none" stroke="var(--form-rule-red-border-strong,var(--red-30,#F3B4B4))" strokeWidth="1.5" strokeDasharray="3 3" />}
      {amb && <path d={red ? 'M136 66 C 160 66, 162 80, 186 80' : 'M136 58 C 160 58, 162 58, 186 58'} fill="none" stroke="var(--form-rule-yellow-border-strong,var(--yellow-30,#F2D48A))" strokeWidth="1.5" strokeDasharray="3 3" />}
      {/* conflict card */}
      {red && (
        <g>
          <rect x="186" y={amb ? 16 : 30} width="96" height={amb ? 36 : 56} rx="7" fill="var(--red-05,#FEF4F4)" stroke="var(--red-60,#DC2626)" />
          <path d={amb ? 'M203 26l6 11h-12z' : 'M203 47l7 13h-14z'} fill="none" stroke="var(--red-60,#DC2626)" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="218" y={amb ? 28 : 46} width="48" height="5" rx="2.5" fill="var(--form-rule-red-border-strong,var(--red-30,#F3B4B4))" />
          {!amb && <rect x="218" y="56" width="32" height="4" rx="2" fill="#F8D4D4" />}
        </g>
      )}
      {/* similar card */}
      {amb && (
        <g>
          <rect x="186" y={red ? 62 : 30} width="96" height={red ? 36 : 56} rx="7" fill="var(--form-rule-yellow-bg,var(--yellow-05,#FFF9E8))" stroke="var(--form-rule-orange-text-strong,var(--orange-80,#B45309))" />
          <rect x={196} y={red ? 71 : 45} width="12" height="14" rx="2.5" fill="none" stroke="var(--form-rule-orange-text-strong,var(--orange-80,#B45309))" strokeWidth="1.5" />
          <rect x={200} y={red ? 75 : 49} width="12" height="14" rx="2.5" fill="var(--form-rule-yellow-bg,var(--yellow-05,#FFF9E8))" stroke="var(--form-rule-orange-text-strong,var(--orange-80,#B45309))" strokeWidth="1.5" />
          <rect x="218" y={red ? 75 : 48} width="48" height="5" rx="2.5" fill="var(--form-rule-yellow-border-strong,var(--yellow-30,#F2D48A))" />
          {!red && <rect x="218" y="58" width="32" height="4" rx="2" fill="var(--form-rule-yellow-border,var(--yellow-20,#F8E6B8))" />}
        </g>
      )}
    </svg>
  );
}

/** Variant S: the two counts as chips in the page header, each opening its sidebar; only once found. */
export function RelatedSummaryChips({ ready, conflicts, similar, onOpenConflicts, onOpenSimilar }: {
  ready: boolean; conflicts: RuleConflict[]; similar: SimilarRule[]; onOpenConflicts: () => void; onOpenSimilar: () => void;
}) {
  if (!ready) return null;
  const nRules = new Set(conflicts.map((x) => x.other.id)).size;
  const chip = 'group relative inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium transition-colors';
  const tip = 'pointer-events-none absolute right-0 top-[calc(100%+6px)] z-50 hidden w-[230px] rounded-md bg-[color:var(--tooltip-background-color,#364658)] px-3 py-2 text-left text-[11px] font-normal leading-[1.5] text-[color:var(--on-fill,#fff)] shadow-lg group-hover:block';
  return (
    <>
      {conflicts.length > 0 && (
        <button type="button" onClick={onOpenConflicts} className={chip + ' border-[color:var(--form-rule-red-border,var(--red-20,#FECACA))] bg-[color:var(--detail-tag-danger-bg,#FEF6F6)] text-[color:var(--detail-tag-danger-text,#DC2626)] hover:border-[color:var(--red-50,#F87171)]'}>
          <span className="size-1.5 rounded-full bg-[color:var(--red-60-fill,#DC2626)]" />
          {conflicts.length} conflict{conflicts.length === 1 ? '' : 's'}
          <span className={tip}>
            <span className="block font-medium">Conflicts with {nRules} rule{nRules === 1 ? '' : 's'}</span>
            {KINDS.map((k) => { const n = conflicts.filter((x) => x.kind === k).length; return n ? <span key={k} className="block">{n} {k}</span> : null; })}
            <span className="mt-1 block text-[color:var(--on-fill,#fff)]/70">Click to resolve</span>
          </span>
        </button>
      )}
      {similar.length > 0 && (
        <button type="button" onClick={onOpenSimilar} className={chip + ' border-[color:var(--form-rule-yellow-border-strong,var(--yellow-30,#FDE68A))] bg-[color:var(--form-rule-warning-tag-bg,var(--detail-tag-warning-bg,#FFFBEB))] text-[color:var(--detail-tag-warning-text,#B45309)] hover:border-[color:var(--yellow-60,#F59E0B)]'}>
          <span className="size-1.5 rounded-full bg-[color:var(--yellow-60-fill,#F59E0B)]" />
          {similar.length} similar
          <span className={tip}>
            <span className="block font-medium">{similar.length} rule{similar.length === 1 ? '' : 's'} already run on this trigger</span>
            <span className="block">You may want to update one instead of creating a new rule.</span>
            <span className="mt-1 block text-[color:var(--on-fill,#fff)]/70">Click to review</span>
          </span>
        </button>
      )}
    </>
  );
}

/** The similar-rules sidebar body: which trigger each rule shares with yours, and how its actions compare. */
export type { CondGroupView };
/** How a similar rule's actions compare with yours, as a count you can read at a glance (Zeni, 9 Dec 2026).
 *  Some match → a green tag "2 of 3 match"; none match → a neutral tag "1 action" (a 0 sent the eye the wrong way). */
function MatchBadge({ matched, total }: { matched: number; total: number }) {
  /* Plain text, no tile (Zeni, 9 Dec 2026). */
  return (
    <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">
      {matched > 0 ? `${matched} of ${total} action${total === 1 ? '' : 's'} match` : 'None match yours'}
    </span>
  );
}

/** The rule's trigger & conditions, folded above its actions. They are the same as yours — that is what makes
 *  the rule similar — so the header says so and the detail is one click away.
 *  Trigger = the editor's three fields, label over value. Conditions = C1, FINAL (Zeni, 9 Dec 2026): each group
 *  on a thin orange rail, one condition per line, the join between groups as an orange pill. */
/* ── Actions, one line per action TYPE (Zeni, 9 Dec 2026) ──────────────────────────────────────────────
   A multi-field action ("Hide Priority, Status, Impact") is compared FIELD BY FIELD — each field is its own
   effect in the engine — so a rule that hides Status and Impact shares 2 of those 3. One line per type:
   the verb, then the fields as chips, MATCHED ones first in green with a tick, two upfront and the rest in a
   "+N" whose tooltip marks which of them match too; "2 of 4 match" on the right of the line. */
interface ActField { name: string; match: boolean }
interface ActLine { verb: string; fields: ActField[] }
const ACT_PATTERNS: [RegExp, string][] = [
  [/^Makes (.+) mandatory$/, 'Make mandatory'], [/^Makes (.+) optional$/, 'Make optional'],
  [/^Hides (.+)$/, 'Hide'], [/^Shows (.+)$/, 'Show'],
  [/^Makes (.+) read-only$/, 'Make read-only'], [/^Makes (.+) editable$/, 'Make editable'],
  [/^Sets (.+)$/, 'Set value'], [/^Clears (.+)$/, 'Clear value'],
];
function groupActions(all: { t: string; match: boolean }[]): ActLine[] {
  const out: ActLine[] = [];
  for (const { t, match } of all) {
    const hit = ACT_PATTERNS.find(([re]) => re.test(t));
    const verb = hit ? hit[1] : 'Other';
    const name = hit ? (hit[0].exec(t)![1]) : t;
    let line = out.find((l) => l.verb === verb);
    if (!line) out.push(line = { verb, fields: [] });
    if (!line.fields.some((f) => f.name === name)) line.fields.push({ name, match });
  }
  for (const l of out) l.fields.sort((a, b) => Number(b.match) - Number(a.match));
  return out.sort((a, b) => Number(b.fields.some((f) => f.match)) - Number(a.fields.some((f) => f.match)));
}
function ActChip({ f }: { f: ActField }) {
  return f.match
    ? <span className="inline-flex items-center gap-1 rounded bg-[color:var(--detail-tag-success-bg,#ECFDF3)] px-1.5 py-px text-[12px] font-medium text-[color:var(--detail-tag-success-text,#027A48)]"><Check size={11} strokeWidth={3} />{f.name}</span>
    : <span className="inline-flex items-center rounded bg-[color:var(--detail-pill-bg,#EEF2F6)] px-1.5 py-px text-[12px] text-[color:var(--detail-text,#364658)]">{f.name}</span>;
}
function ActionLine({ line }: { line: ActLine }) {
  const shown = line.fields.slice(0, 2);
  const rest = line.fields.slice(2);
  return (
    <li className="flex items-center gap-2 text-[13px] leading-5">
      <span className="w-[112px] flex-shrink-0 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{line.verb}</span>
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
        {shown.map((f) => <ActChip key={f.name} f={f} />)}
        {rest.length > 0 && (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <span tabIndex={0} className="cursor-default rounded px-1 text-[12px] font-medium text-[color:var(--detail-text-secondary,#5A6D84)] underline decoration-dotted underline-offset-2">+{rest.length}</span>
            </TooltipTrigger>
            <TooltipContent side="top" className="z-[10200] max-w-[260px] text-wrap">
              <div className="flex flex-col gap-0.5 text-[12px]">{rest.map((f) => <span key={f.name} className="flex items-center gap-1">{f.match ? <Check size={11} strokeWidth={3} /> : <span className="w-[11px]" />}{f.name}{f.match ? ' — matches yours' : ''}</span>)}</div>
            </TooltipContent>
          </Tooltip>
        )}
      </span>
    </li>
  );
}

/** A condition's words, with its "+N" as a hover target listing the values it stands for (Zeni, 9 Dec 2026). */
function CondText({ text, more }: { text: string; more?: string[] }) {
  const m = more?.length ? / \+(\d+)$/.exec(text) : null;
  if (!m || !more) return <>{text}</>;
  return (
    <>{text.slice(0, m.index)}{' '}
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          <span tabIndex={0} className="cursor-default rounded bg-[color:var(--detail-pill-bg,#EEF2F6)] px-1 text-[12px] font-medium text-[color:var(--detail-text-secondary,#5A6D84)] underline decoration-dotted underline-offset-2 hover:bg-[color:var(--detail-segment-active-bg,#E3E8F2)]">+{m[1]}</span>
        </TooltipTrigger>
        <TooltipContent side="top" className="z-[10200] max-w-[260px] text-wrap">
          <div className="flex flex-col gap-0.5 text-[12px]">{more.map((v) => <span key={v}>{v}</span>)}</div>
        </TooltipContent>
      </Tooltip>
    </>
  );
}

function TriggerPanel({ eventText, execution, applies, groups }: { eventText: string; execution: string; applies: string; groups: CondGroupView[] }) {
  /* Open by default (Zeni, 9 Dec 2026). */
  const [open, setOpen] = useState(true);
  const muted = 'text-[color:var(--detail-text-muted,#7B8FA5)]';
  const ink = 'text-[color:var(--detail-text,#364658)]';
  const heading = (icon: React.ReactNode, tone: string, badge: string, label: string) => (
    <div className="mb-2 flex items-center gap-2">
      <span className="flex size-[14px] flex-shrink-0 items-center justify-center" style={{ color: tone }} data-badge={badge}>{icon}</span>
      <span className="text-[12px] font-semibold text-[color:var(--page-text-color,#1D2A3E)]">{label}</span>
    </div>
  );
  const field = (label: string, value: string) => (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className={'text-[12px] ' + muted}>{label}</span>
      <span className={'truncate text-[13px] font-medium ' + ink}>{value || '—'}</span>
    </div>
  );
  const joinTxt = (j: 'And' | 'Or') => (j === 'Or' ? 'Or' : 'And');
  /* The rail runs down the CENTRE of the 20px Conditions icon (2px line at 9–11px) and the words start at 28px,
     on the title's edge (Zeni, 9 Dec 2026). */
  const rail = 'ml-[22px] border-l-2 border-[color:var(--orange-30,#FBC58F)] pl-3';
  const pillRow = 'my-2 flex pl-[22px]';

  const c1 = (
    <div className="flex flex-col">
      {groups.map((g, gi) => (
        <div key={gi}>
          {gi > 0 && (
            <div className={pillRow}>
<span className="rounded bg-[color:var(--detail-tag-warning-bg,#FFF3DB)] px-1.5 py-px text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-tag-warning-text,#9F6404)]">{joinTxt(g.join)}</span>
            </div>
          )}
          <div className={'flex flex-col gap-1.5 ' + rail}>
            {g.conds.map((x, ci) => (
              <div key={ci} className={'text-[13px] leading-5 ' + ink}>
                {ci > 0 && <span className={'mr-1.5 text-[12px] ' + muted}>{joinTxt(x.join).toLowerCase()}</span>}<CondText text={x.text} more={x.more} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
  return (
    <div className="rounded-xl bg-[color:var(--detail-surface,#F4F6FA)] p-3">
      <div className="flex items-center gap-2 px-0.5">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <span className="text-[13px] font-semibold text-[color:var(--page-text-color,#1D2A3E)]">Trigger &amp; conditions</span>
          <span className={'inline-flex items-center gap-1 text-[12px] ' + muted}><Check size={12} strokeWidth={2.5} /> Same as your rule</span>
        </button>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Fold' : 'Open'} className="flex-shrink-0">
          <ChevronDown size={15} className={'transition-transform ' + muted + (open ? ' rotate-180' : '')} />
        </button>
      </div>
      {open && (
        <div className="mt-2.5 flex flex-col gap-4 rounded-lg bg-[color:var(--page-background-color,#fff)] px-3.5 py-3">
          <div>
            {heading(<History size={13} />, 'var(--detail-accent,#3D8BD0)', 'var(--detail-pill-bg,#E2EDF5)', 'Trigger')}
            <div className="grid grid-cols-3 gap-4 pl-[22px]">
              {field('Rule Event', eventText)}
              {field('Rule Execution On', execution)}
              {field('Rule Applicable For', applies || 'All Users')}
            </div>
          </div>
          <div>
            {heading(<Filter size={13} />, 'var(--orange-50,#F58518)', 'var(--orange-05,rgba(245,133,24,0.1))', 'Conditions')}
            <div>
              {groups.length === 0 ? <span className={'pl-[22px] text-[13px] ' + muted}>Every matching event</span> : c1}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SimilarRulesView({ similar, fields, draft, conditionLines, conditionGroups, onOpenRule, myActions = [] }: {
  /** The conditions as their groups — how they really combine. Falls back to one group of lines. */
  conditionGroups?: CondGroupView[];
  /** This rule's actions, in words — shown in the common container. */
  myActions?: string[];
  similar: SimilarRule[];
  fields: FormField[];
  /** This rule's trigger, to compare against. */
  draft: { event: string; execution: string; applies: string };
  conditionLines: string[];
  onOpenRule: (id: string) => void;
}) {
  const [sel, setSel] = useState<string | null>(similar[0]?.rule.id ?? null);
  const [q, setQ] = useState('');
  /** The shared trigger container starts folded: its title says what it is, the detail is one click away. */
  const [commonOpen, setCommonOpen] = useState(false);
  /* Rules whose actions match yours come first: those are the ones worth updating (Zeni, 9 Dec 2026). */
  const shown = similar.filter((s) => !q.trim() || s.rule.name.toLowerCase().includes(q.trim().toLowerCase()))
    .map((s, i) => ({ s, i })).sort((a, b) => b.s.common.length - a.s.common.length || a.i - b.i).map((x) => x.s);
  useEffect(() => { if (!sel || !shown.some((s) => s.rule.id === sel)) setSel(shown[0]?.rule.id ?? null); }, [shown.map((s) => s.rule.id).join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  if (similar.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 py-12 text-center">
        <SimilarRulesArt />
        <div className="mt-3 text-[13px] font-medium text-[color:var(--detail-text,#364658)]">No similar rules</div>
        <p className="mt-1 max-w-[280px] text-[12px] leading-[1.55] text-[color:var(--detail-text-muted,#7B8FA5)]">No other rule uses this trigger and these conditions.</p>
      </div>
    );
  }
  const cur = similar.find((s) => s.rule.id === sel);
  void fields;

  /* Every similar rule shares this trigger and these conditions with yours (that is what makes it
     similar), so they are said ONCE, in a folded container, instead of repeated on every rule. */
  const row = (label: string, value: React.ReactNode) => (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{label}</span>
      <span className="text-[13px] font-medium text-[color:var(--detail-text,#364658)]">{value}</span>
    </div>
  );
  const groups: CondGroupView[] = conditionGroups ?? (conditionLines.length ? [{ join: 'And', conds: conditionLines.map((t) => ({ join: 'And' as const, text: t })) }] : []);
  /* The trigger & conditions now live INSIDE each rule, above its actions, folded (Zeni, 9 Dec 2026): read
     globally above the list they were cut off from the rule you were looking at. */
  const triggerPanel = (
    <TriggerPanel key={cur?.rule.id} eventText={eventLabel(draft.event)} execution={draft.execution} applies={draft.applies} groups={groups} />
  );
  void myActions;

  /* The detail takes the conflicts sidebar's shape (Zeni, 23 Oct 2026): a sticky name + link row,
     then ONE grey group panel (rounded-xl #F4F6FA, a sticky 14px title) holding white cards two-up —
     the same panel and card the conflict pairs use, so the two sidebars read as one.
     What the panel holds: the actions that MATCH yours, if there are any; otherwise the rule's own
     actions, for reference; otherwise no panel at all. Never both — "matches" is the answer when it
     exists, and the rest of the rule is one click away on Open rule. */
  /* ONE white box of points (Zeni, 23 Oct 2026 — two-up cards took too much room for real rule
     counts): every action of the selected rule, 13px, matching ones FIRST with a green check and
     a quiet "Matches yours" tag, the rest with a grey dot. */
  const all = cur ? [...cur.common.map((t) => ({ t, match: true })), ...cur.others.map((t) => ({ t, match: false }))] : [];
  const lines = groupActions(all.filter((x) => x.match));
  const unmatched = groupActions(all.filter((x) => !x.match));
  const nOther = all.filter((x) => !x.match).length;
  const panel = !cur || all.length === 0 ? null : (
    <div className="rounded-xl bg-[color:var(--detail-surface,#F4F6FA)] p-3">
      <div className="mb-2.5 flex items-center gap-2 px-0.5">
        <span className="text-[13px] font-semibold text-[color:var(--page-text-color,#1D2A3E)]">Actions</span>
        <MatchBadge matched={cur.common.length} total={all.length} />
      </div>
      <ul className="flex flex-col gap-2.5 rounded-lg bg-[color:var(--page-background-color,#fff)] px-3.5 py-3">
        {lines.map((l) => <ActionLine key={l.verb} line={l} />)}
        {lines.length === 0 && <li className="text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">It runs at the same moment as your rule but does something else. Add your actions here if both should happen together.</li>}
        {nOther > 0 && (
          <li className="flex">
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <span tabIndex={0} className="cursor-default text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)] underline decoration-dotted underline-offset-2">{nOther} action{nOther === 1 ? '' : 's'} not matching</span>
              </TooltipTrigger>
              <TooltipContent side="top" align="start" className="z-[10200] max-w-[320px] text-wrap">
                <div className="flex flex-col gap-1 text-[12px]">
                  {unmatched.map((l) => <span key={l.verb}><span className="opacity-70">{l.verb}:</span> {l.fields.map((f) => f.name).join(', ')}</span>)}
                </div>
              </TooltipContent>
            </Tooltip>
          </li>
        )}
      </ul>
    </div>
  );

  const detail = cur && (
    <div className="@container flex flex-col gap-1">
      <div className="sticky top-0 z-20 flex items-center gap-3 bg-[color:var(--page-background-color,#fff)] pb-2">
        <h3 className="min-w-0 flex-1 truncate text-[14px] font-semibold leading-5 text-[color:var(--page-text-color,#1D2A3E)]">{cur.rule.name}</h3>
        <button type="button" onClick={() => onOpenRule(cur.rule.id)} className={RULE_CTA}>
          Open rule <ArrowUpRight size={13} />
        </button>
      </div>
      <div className="flex flex-col gap-3">
        {triggerPanel}
        {panel}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mx-3 mb-5 flex flex-shrink-0 items-start gap-3 rounded-lg border border-[color:var(--form-rule-yellow-border,var(--yellow-20,#F7E3AE))] bg-[color:var(--form-rule-warning-tag-bg,var(--detail-tag-warning-bg,#FFFAEB))] px-4 py-3">
        <AlertTriangle size={16} className="mt-0.5 flex-shrink-0 text-[color:var(--detail-tag-warning-text,#B45309)]" />
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-[color:var(--detail-tag-warning-text,#93370D)]">{similar.length} similar rule{similar.length === 1 ? '' : 's'} found</div>
          <p className="mt-0.5 text-[12px] leading-[1.5] text-[color:var(--detail-tag-warning-text,#B54708)]">These rules already do what your rule does. Merging one keeps the same behaviour without running it twice.</p>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 gap-4 px-3 pb-3">
        <div className="flex w-[260px] flex-shrink-0 flex-col rounded-md bg-[color:var(--detail-surface,#F4F6FA)] p-2">
          <div className="relative mb-2 flex-shrink-0">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#98A2B3)]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search rules..."
              className="h-8 w-full rounded-md border border-[color:var(--field-border-color,#E2E8F0)] bg-[color:var(--page-background-color,#fff)] pl-8 pr-2.5 text-[12px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#98A2B3)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]" />
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
            {shown.length === 0 && <div className="px-3 py-6 text-center text-[12px] text-[color:var(--detail-text-faint,#98A2B3)]">Nothing matches “{q}”</div>}
            {shown.map((s) => (
              <button key={s.rule.id} type="button" onClick={() => setSel(s.rule.id)}
                className={'block w-full rounded-md px-3 py-2.5 text-left transition-colors ' + (sel === s.rule.id ? 'bg-[color:var(--page-background-color,#fff)] shadow-[0_1px_2px_rgba(15,23,42,0.06)]' : 'hover:bg-[color:var(--page-background-color,#fff)]/60')}>
                <span className="block truncate text-[13px] font-semibold text-[color:var(--page-text-color,#1D2A3E)]">{s.rule.name}</span>
                <span className="mt-1 flex items-center gap-1.5 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">
                  <span className={'size-1.5 flex-shrink-0 rounded-full ' + (s.common.length ? 'bg-[color:var(--green-50,#12B76A)]' : 'bg-[color:var(--neutral-light,#98A2B3)]')} />
                  {s.common.length ? `${s.common.length} action${s.common.length === 1 ? ' matches' : 's match'}` : 'Same trigger, different actions'}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto pr-1">{detail}</div>
      </div>
      {/* The advice stays put at the foot while the rules scroll. */}
      <div className="flex flex-shrink-0 items-start gap-2 border-t border-[color:var(--detail-border-soft,#EEF2F6)] bg-[color:var(--detail-pill-bg,#EFF6FD)] px-4 py-2.5 text-[12px] leading-[1.55] text-[color:var(--detail-accent,#1D3A5C)]">
        <Info size={14} className="mt-0.5 flex-shrink-0 text-[color:var(--detail-accent,#3D8BD0)]" />
        <span>Instead of creating another rule, you can <b className="font-semibold">add your actions to one of these</b> — one rule doing the whole job is easier to find and maintain than two that overlap.</span>
      </div>
    </div>
  );
}

/** Right sidebar shell shared by both. */
export function RelatedDrawer({ title, sub, onClose, children, hideHead = false }: { title: string; sub?: React.ReactNode; onClose: () => void; children: React.ReactNode; hideHead?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[10040] flex justify-end bg-[color:var(--tooltip-background-color,#0F172A)]/25" onMouseDown={onClose}>
      <aside className="flex h-full w-[min(960px,96vw)] flex-col bg-[color:var(--page-background-color,#fff)] shadow-[-12px_0_32px_rgba(15,23,42,0.16)]" onMouseDown={(e) => e.stopPropagation()}>
        {!hideHead && <div className="flex flex-shrink-0 items-start gap-3 px-3 pb-3 pt-4">
          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">{title}</h3>
            {sub && <p className="mt-0.5 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{sub}</p>}
          </div>
          <button type="button" onClick={onClose} title="Close" className="flex size-8 items-center justify-center rounded transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)]">
            <X size={16} className="text-[color:var(--detail-text-secondary,#64748B)]" />
          </button>
        </div>}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </aside>
    </div>
  );
}
