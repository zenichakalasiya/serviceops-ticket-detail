import { useState } from 'react';
import { AlertTriangle, ArrowRight, BookOpen, ChevronDown, CirclePlay, Copy, Filter, History, Lightbulb, ShieldAlert, Split, Undo2, Workflow, Zap } from 'lucide-react';
import { ConflictArt } from './FormRuleRelatedView';
import { ReverseActionArt, SimilarRuleArt, PlayIcon } from './FormRuleArt';

/**
 * V3's right panel — the module's HELP CARD (Zeni's Figma "Help guide Card UI Inspiration",
 * file ZfMxIUAltqGMXlpW0dVmkP node 1719-23285, 9 Oct 2026): light-grey section cards that fold. The copy is
 * Zeni's FINAL text (two sections: How Form Rules Work · Conflicts and Similar Rules); only the FIRST
 * section starts open.
 *
 * ⚠️ Deliberately LIGHTER than the doc guide: the full, searchable guide is the GLOBAL Help guide
 * popup (header ⓘ, `openGlobalHelp`).
 */

/** Opens the global Help guide popup on this module. */
export const openGlobalHelp = () => window.dispatchEvent(new CustomEvent('open-global-help'));

/** Four looks of the same accordion, compared from the tabs beside Cancel / Save Rule (Zeni, 12 Oct 2026):
 *  grouped = each group is ONE bordered card with dividers · lines = no card, hairline rows ·
 *  cards = every topic is its own card · soft = grey filled tiles, no borders.
 *  (Steps, Nested and Tabbed were tried the same day and dropped.) */
export type HelpLook = 'grouped' | 'lines' | 'cards' | 'soft';
export const HELP_LOOKS: { id: HelpLook; label: string }[] = [
  { id: 'grouped', label: 'Grouped' },
  { id: 'lines', label: 'Lines' },
  { id: 'cards', label: 'Cards' },
  { id: 'soft', label: 'Soft' },
];

type Topic = {
  id: string;
  icon: React.ReactNode;
  title: string;
  text: string;
  example?: string;
  /** A small still picture of the example, drawn above its sentence (Zeni, 12 Oct 2026). */
  art?: React.ReactNode;
  points?: [string, string][];
  closing?: string;
};
type TopicGroup = { title: string; icon: React.ReactNode; intro: string; topics: Topic[] };

/* Final copy (Zeni, 12 Oct 2026 — do not rewrite). Only its presentation changes. */
const GROUPS: TopicGroup[] = [
  {
    title: 'How Form Rules Work', icon: <BookOpen size={13} />,
    intro: 'Form Rules let you control how a form behaves based on specified conditions. When the conditions are met, the configured actions determine what happens on the form.',
    topics: [
      { id: 'when', icon: <History size={13} />, title: 'When to Run & Execution',
        text: 'Choose when the rule is triggered, such as while the form is being filled or when it is submitted. Select whether it applies during record creation, editing, or both, and choose who the rule applies to, such as requesters, technicians, or everyone.' },
      { id: 'conditions', icon: <Filter size={13} />, title: 'Conditions',
        text: 'Define the criteria that determine when the rule should run. Add multiple conditions or condition groups when your rule needs to check more than one criterion.' },
      { id: 'actions', icon: <Zap size={13} />, title: 'Actions',
        text: "Define what the rule should do when its conditions are met. Add one or more actions to control the form's behavior according to your requirement." },
      { id: 'reverse', icon: <Undo2 size={13} />, title: 'Reverse Action',
        text: "If reverse actions are enabled for a configured action, check how the form should behave when the rule's conditions are no longer met.",
        art: <ReverseArt />,
        example: 'Suppose you want to show specific fields only for the HR department. Create a rule that shows the HR-related fields when the department is HR and enable the reverse action. Now, if the user changes the department to any other department, those HR-specific fields will be hidden automatically.' },
    ],
  },
  {
    title: 'Rule Conflicts & Similar Rules', icon: <ShieldAlert size={13} />,
    intro: 'Existing rules may be flagged when their configurations conflict with or closely match the rule you are creating. Review the detected rules before saving.',
    topics: [
      { id: 'conflict', icon: <AlertTriangle size={13} />, title: 'Conflict',
        text: 'A conflict occurs when two rules can apply under overlapping conditions but produce incompatible results, such as showing and hiding an element or enabling and disabling it.',
        art: <div className="overflow-hidden rounded-md border border-[color:var(--detail-border,#E5E9F0)] bg-[color:var(--page-background-color,#fff)]"><ConflictArt /></div>,
        example: 'One rule shows a status field while another hides it under the same conditions.' },
      { id: 'similar', icon: <Copy size={13} />, title: 'Similar Rule',
        text: 'An existing rule already uses the same event and conditions. Consider adding the required actions to that rule instead of creating a separate one.',
        art: <SimilarArt />,
        example: 'An existing rule runs when Priority is High. If you need another action under the same conditions, consider adding it to that rule.' },
      { id: 'resolve', icon: <Lightbulb size={13} />, title: 'How to Resolve Conflicts',
        text: 'Select a detected rule to review its configuration. Check these settings to identify the cause:',
        points: [
          ['Rule Event & Execution', 'Check when each rule runs, whether it applies on create or edit, and which users it applies to.'],
          ['Reverse Action', 'Verify whether reverse actions are enabled and whether they contribute to the unexpected behavior.'],
          ['Conditions & Actions', 'Check whether the conditions overlap and whether the configured actions produce conflicting results.'],
        ],
        closing: 'Adjust the conditions or actions, or update the existing rule where appropriate. Review the changes before saving.' },
    ],
  },
];

/* ── Example pictures: mini rule cards drawn like the builder's own rows, static (Zeni, 12 Oct 2026).
      They sit above the example sentence and never replace it. Function declarations, so GROUPS above
      can use them. ── */
const ART_NOTE = 'mt-1.5 text-[10.5px] leading-[1.4] text-[color:var(--detail-text-secondary,#64748B)]';

/** Similar Rule: an existing rule and yours share the SAME If line; only the Then differs.
    The drawing is SVG (FormRuleArt), shared with the illustrations page; the caption stays text. */
function SimilarArt() {
  return (
    <div aria-hidden="true">
      <SimilarRuleArt />
      <div className={ART_NOTE + ' flex items-center gap-1'}>
        <span className="size-1.5 flex-shrink-0 rounded-full bg-[color:var(--yellow-70-fill,#D9A441)]" /> Same trigger and conditions
        <ArrowRight size={11} className="mx-0.5 flex-shrink-0 text-[color:var(--detail-text-faint,#94A3B8)]" /> add your action to the existing rule
      </div>
    </div>
  );
}

/** Reverse Action: the same form in two states — conditions met, then no longer met. The captions sit
    under each form, at the widths the SVG draws them (204 of 440 each). */
function ReverseArt() {
  return (
    <div aria-hidden="true">
      <ReverseActionArt />
      <div className="flex justify-between">
        <div className={ART_NOTE + ' w-[46.4%]'}>Conditions met: HR fields shown</div>
        <div className={ART_NOTE + ' w-[46.4%]'}>No longer met: hidden again</div>
      </div>
    </div>
  );
}

function TopicRow({ topic, open, onToggle, look }: { topic: Topic; open: boolean; onToggle: () => void; look: HelpLook }) {
  const flat = look === 'lines';
  const pad = flat ? 'px-0' : 'px-3';
  const shell = look === 'cards' ? 'rounded-lg border bg-[color:var(--page-background-color,#fff)] transition-colors ' + (open ? 'border-[color:var(--detail-border,#CBD5E1)]' : 'border-[color:var(--detail-border,#E5E9F0)] hover:border-[color:var(--detail-border,#CBD5E1)]')
    : look === 'soft' ? 'rounded-lg transition-colors ' + (open ? 'bg-[color:var(--detail-surface,#F4F6FA)]' : 'bg-[color:var(--detail-surface,#F7F9FC)] hover:bg-[color:var(--detail-segment-active-bg,#F1F4F9)]') : '';
  /* Soft: a BARE icon, no white tile behind it, sitting close to its title (Zeni, 13 Oct 2026). */
  const soft = look === 'soft';
  const badge = 'rounded text-[color:var(--detail-text-secondary,#64748B)] ' + (soft ? 'size-4' : look === 'lines' ? 'size-6' : 'size-6 bg-[color:var(--detail-segment-active-bg,#F1F5F9)]');
  return (
    <div className={shell}>
      <button type="button" onClick={onToggle} aria-expanded={open}
        className={'group flex w-full items-center py-2.5 text-left ' + (soft ? 'gap-2 ' : 'gap-2.5 ') + pad}>
        {/* grey for every topic (Zeni): the guide stays quiet beside the coloured builder */}
        <span className={'flex flex-shrink-0 items-center justify-center ' + badge}>{topic.icon}</span>
        <span className={'min-w-0 flex-1 text-[13px] text-[color:var(--page-text-color,#1D2A3E)] ' + (open ? 'font-semibold' : 'font-medium')}>{topic.title}</span>
        <ChevronDown size={15} className={'flex-shrink-0 text-[color:var(--detail-text-faint,#94A3B8)] transition-transform duration-200 group-hover:text-[color:var(--detail-text-secondary,#475569)] ' + (open ? 'rotate-180' : '')} />
      </button>
      <div className="grid transition-[grid-template-rows] duration-200 ease-out" style={{ gridTemplateRows: open ? '1fr' : '0fr' }}>
        <div className="min-h-0 overflow-hidden">
          {/* the text hangs under the title, clear of the icon */}
          <div className={'pb-3.5 text-[12.5px] leading-[1.6] text-[color:var(--detail-text-secondary,#475569)] ' + (flat ? 'pl-[34px]' : soft ? 'pl-[36px] pr-3' : 'pl-[46px] pr-3')}>
            <p>{topic.text}</p>
            {topic.points && (
              <ul className="mt-2 flex flex-col gap-1.5">
                {topic.points.map(([label, text]) => (
                  <li key={label} className="flex gap-2">
                    <span className="mt-[8px] size-1 flex-shrink-0 rounded-full bg-[color:var(--neutral-light,#94A3B8)]" />
                    <span className="min-w-0 flex-1"><b className="font-semibold text-[color:var(--page-text-color,#1D2A3E)]">{label}:</b> {text}</span>
                  </li>
                ))}
              </ul>
            )}
            {topic.closing && <p className="mt-2">{topic.closing}</p>}
            {topic.example && (
              <div className={'mt-2.5 rounded-md px-3 py-2 ' + (look === 'soft' ? 'bg-[color:var(--page-background-color,#fff)]' : 'bg-[color:var(--detail-surface,#F7F9FC)]')}>
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[color:var(--detail-text-faint,#94A3B8)]">Example</div>
                {topic.art && <div className="mb-2 mt-1.5">{topic.art}</div>}
                <p className="mt-0.5 text-[color:var(--detail-text-secondary,#475569)]">{topic.example}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The Help guide: two groups of small accordions. EVERY topic is open on arrival and each folds on its
 *  own (Zeni, 12 Oct 2026 — it was one-at-a-time with only the first open earlier the same day). */
export function FormRuleHelpSections({ onWatch, look = 'grouped', watchOnTop = true }: { onWatch: () => void; look?: HelpLook; watchOnTop?: boolean }) {
  const [shut, setShut] = useState<string[]>([]);
  const list = look === 'grouped' ? 'divide-y divide-[color:var(--detail-border-soft,#EEF2F6)] rounded-lg border border-[color:var(--detail-border,#E5E9F0)] bg-[color:var(--page-background-color,#fff)]'
    : look === 'lines' ? 'divide-y divide-[color:var(--detail-border-soft,#EEF2F6)] border-y border-[color:var(--detail-border-soft,#EEF2F6)]'
    : look === 'soft' ? 'flex flex-col gap-1.5' : 'flex flex-col gap-2';
  return (
    <>
    {/* The video is the FIRST thing in the guide, as a card (Zeni, 26 Oct 2026) — it was a link at the foot. */}
    {watchOnTop && <div className="mb-4 flex items-center gap-3 rounded-lg border border-[color:var(--detail-border,#D6E6F5)] bg-[color:var(--detail-surface,#F3F8FD)] p-3">
      <span className="flex size-9 flex-shrink-0 items-center justify-center rounded-full bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-accent,#3D8BD0)] shadow-sm"><PlayIcon size={18} /></span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold text-[color:var(--page-text-color,#1D2A3E)]">New to form rules?</div>
        <div className="truncate text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">See how a rule is built in 1 min.</div>
      </div>
      <button type="button" onClick={onWatch}
        className="inline-flex h-8 flex-shrink-0 items-center gap-1.5 rounded border border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--page-background-color,#fff)] px-3 text-[12px] font-medium text-[color:var(--detail-accent,#3D8BD0)] transition-colors hover:bg-[color:var(--detail-pill-bg,#EBF5FF)]">
        <PlayIcon size={14} /> Watch video
      </button>
    </div>}
    {/* The two sections must read as two (Zeni, 13 Oct 2026): a 15px heading led by a DARK icon tile (the
        topics keep grey ones, so this is one level up), a hairline and more room before the second, and
        the heading PINS to the top of the guide while its section scrolls. */}
    <div className="flex flex-col gap-5">
      {GROUPS.map((g, i) => (
        <section key={g.title} className={i ? 'border-t border-[color:var(--detail-border,#E5E9F0)] pt-3' : ''}>
          <div className="sticky top-0 z-10 -mx-4 flex items-center gap-2 bg-[color:var(--page-background-color,#fff)] px-4 py-2">
            <span className="flex size-6 flex-shrink-0 items-center justify-center rounded bg-[color:var(--tooltip-background-color,#1D2A3E)] text-[color:var(--on-fill,#fff)]">{g.icon}</span>
            <h3 className="min-w-0 flex-1 text-[15px] font-semibold text-[color:var(--page-text-color,#1D2A3E)]">{g.title}</h3>
          </div>
          <p className="text-[12.5px] leading-[1.55] text-[color:var(--detail-text-secondary,#64748B)]">{g.intro}</p>
          <div className={'mt-3 ' + list}>
            {g.topics.map((t) => (
              <TopicRow key={t.id} topic={t} look={look} open={!shut.includes(t.id)} onToggle={() => setShut((x) => (x.includes(t.id) ? x.filter((i) => i !== t.id) : [...x, t.id]))} />
            ))}
          </div>
        </section>
      ))}
    </div>

    {/* V1 keeps the link at the foot. */}
    {!watchOnTop && (
      <div className="mt-5 flex items-center gap-4 text-[12.5px]">
        <button type="button" onClick={onWatch} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">
          <CirclePlay size={13} /> Watch the 1-min video
        </button>
      </div>
    )}
    </>
  );
}

export function FormRuleHelpCard({ ruleCheck, onWatch, look = 'grouped', watchOnTop = true }: {
  /** V2 puts the Watch video card first; V1 keeps the link at the foot. */
  watchOnTop?: boolean;
  /** The Rule check block — the conflicts / similar summary cards, or the "All clear so far" card
   *  while nothing is found. It sits UPFRONT, above the Help guide, and does not scroll away. */
  ruleCheck: (compact: boolean) => React.ReactNode;
  onWatch: () => void;
  look?: HelpLook;
}) {
  /* SCROLLING the Help guide folds the Rule check to count + title, so the guide slides up into the room
     (Zeni, 9 Oct 2026 — on scroll, not on hover). Scrolled back to the top, it unfolds. The wheel counts
     too, so a guide short enough not to scroll still folds the cards when someone scrolls over it. */
  const [compact, setCompact] = useState(false);
  /* Nothing found → no block at all and the guide starts at the top (Zeni, 26 Oct 2026: no "All clear" card). */
  const check = ruleCheck(compact);

  return (
    <div className="flex h-full min-h-0 flex-col border-l border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)]">
      {/* Rule check first (Zeni, 9 Oct 2026): what the editor found about THIS rule outranks how-to help. */}
      {check && (
        <div className="flex-shrink-0 border-b border-[color:var(--detail-border-soft,#EEF2F6)] p-4">
          {check}
        </div>
      )}
      <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-shrink-0 px-4 pb-3 pt-3.5">
        {/* The reference's title: a dark accent bar before the words. */}
        <div className="flex items-center gap-2">
          <span className="h-[18px] w-[3px] flex-shrink-0 rounded-full bg-[color:var(--tooltip-background-color,#1D2A3E)]" />
          <h2 className="min-w-0 flex-1 text-[16px] font-medium text-[color:var(--page-text-color,#1D2A3E)]">Form Rules Guide</h2>
        </div>
        <p className="mt-0.5 pl-[11px] text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">Learn how to configure rules and identify potential conflicts.</p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5"
        onScroll={(e) => setCompact(e.currentTarget.scrollTop > 4)}
        onWheel={(e) => { if (e.deltaY > 0) setCompact(true); else if (e.deltaY < 0 && e.currentTarget.scrollTop <= 0) setCompact(false); }}>
        <FormRuleHelpSections onWatch={onWatch} look={look} watchOnTop={watchOnTop} />
      </div>
      </div>
    </div>
  );
}
