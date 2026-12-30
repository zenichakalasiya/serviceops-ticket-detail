import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Boxes, Check, ChevronDown, ChevronRight, ChevronsUpDown, ClipboardList, Download, GalleryHorizontal, Gauge, Heading, LayoutPanelLeft, PlayCircle,
  HelpCircle, Image as ImageIcon, Images, KeyRound, LayoutGrid, LayoutTemplate, LifeBuoy, Link2, List, Mail,
  Megaphone, Minus, MousePointerClick, MoveVertical, Network, PanelTop, Phone, Plus, Rows3, Search, Shapes, Share2,
  ShoppingCart, Smile, Square, Star, Table, Timer, Type, X, Zap,
} from 'lucide-react';
import {
  IconAssets, IconKnowledge, IconMyApproval, IconRequest,
} from './SidebarIcons';
import { PORTAL_ELEMENT_GROUPS, PORTAL_ELEMENTS } from './supportPortalData';
import { PortalElementPreview } from './PortalElementPreview';
import type { PortalElement, PortalElementGroup } from './supportPortalData';

/* Add → Elements.
 *
 * Swaps into the builder's design panel rather than opening a second drawer — one panel, one place
 * to look. Layout follows Duda's Elements list: a search, then caps group headers over single-line
 * rows of icon-badge + name. The rows reuse the icon-badge treatment the Admin Overview cards use,
 * so this reads as the same product.
 *
 * **Data comes first** on purpose. Those are the blocks a support portal is actually made of;
 * the generic toolkit below them is the long tail.
 *
 * ⚠️ EVERY row is addable, every time. The library used to grey out anything already on the page and
 * mark it with a tick, on the rule that "you cannot have two My Requests blocks". That rule was ours,
 * not the product's: two request lists filtered to different statuses is a reasonable page, and every
 * placed element already carries its own id and its own config, so a second one is a second widget
 * rather than a collision. What the rule DID reliably produce was a palette that went progressively
 * dead as a page got built, and — on any page whose blocks had been rearranged — rows claiming to be
 * placed that were not. The one element that genuinely cannot exist twice is the AD action card,
 * because it is a member of the Quick Actions row under a fixed id; `addElement` says so with a
 * toast at the moment you try, which is the honest place for a limit that has one instance. */

/* Icon registry — data holds strings so the catalogue stays plain. ServiceOps blocks deliberately
   use the product's own sidebar glyphs, so a portal component looks like the module it surfaces. */
const ICONS: Record<string, ReactNode> = {
  // Components
  banner: <PanelTop size={16} />,
  search: <Search size={16} />,
  services: <ShoppingCart size={16} />,
  requests: <IconRequest size={16} />,
  approvals: <IconMyApproval size={16} />,
  assets: <IconAssets size={16} />,
  cis: <Network size={16} />,
  incident: <IconRequest size={16} />,
  adself: <KeyRound size={16} />,
  announcements: <Megaphone size={16} />,
  knowledge: <IconKnowledge size={16} />,
  faq: <HelpCircle size={16} />,
  contact: <LifeBuoy size={16} />,
  feedback: <Star size={16} />,
  // Layout
  tabs: <PanelTop size={16} />,
  accordionAdv: <Rows3 size={16} />,
  divider: <Minus size={16} />,
  // Basic
  text: <Type size={16} />,
  button: <MousePointerClick size={16} />,
  spacer: <MoveVertical size={16} />,
  largeTitle: <Heading size={18} />,
  smallTitle: <Heading size={14} />,
  file: <Download size={16} />,
  list: <List size={16} />,
  countdown: <Timer size={16} />,
  table: <Table size={16} />,
  accordion: <ChevronsUpDown size={16} />,
  textImage: <LayoutTemplate size={16} />,
  card: <Square size={16} />,
  // Visual
  image: <ImageIcon size={16} />,
  video: <PlayCircle size={16} />,
  records: <ClipboardList size={16} />,
  customCard: <LayoutPanelLeft size={16} />,
  slider: <GalleryHorizontal size={16} />,
  gallery: <Images size={16} />,
  icon: <Smile size={16} />,
  shape: <Shapes size={16} />,
  // Business
  call: <Phone size={16} />,
  mail: <Mail size={16} />,
  form: <ClipboardList size={16} />,
  share: <Share2 size={16} />,
  nav: <Link2 size={16} />,
  // Custom
  actionCard: <LayoutGrid size={16} />,
  actionIcon: <Zap size={16} />,
  kpi: <Gauge size={16} />,
  searchCustom: <Search size={16} />,
  predefined: <Boxes size={16} />,
};

/* ⚠️ Exported: the canvas's own element picker draws from this same registry. Two icon maps for one
   catalogue would disagree the first time either gained an element. */
export const elementIcon = (key: string) => ICONS[key] ?? <Square size={16} />;
const icon = elementIcon;

const searchText = (e: PortalElement) => `${e.name} ${e.group} ${e.keywords ?? ''}`.toLowerCase();

interface Props {
  /** Places the element on the page. Click and drag are the same add — one lands it where the
   *  builder decides, the other where you aimed.
   *
   *  `keepOpen` is what the row's "+" passes. Adding a widget SELECTS it, and selecting takes the
   *  panel over with that widget's settings — so building a page one widget at a time used to cost
   *  a trip back to Widgets after every single add. The "+" says "another one of these, I am still
   *  shopping", and the library stays where it is. Clicking the row itself still opens what it
   *  added, because one widget added deliberately is usually one widget you are about to edit. */
  onAdd: (elementId: string, keepOpen?: boolean) => void;
  /* Element ids of the PREDEFINED blocks the page is currently carrying.
   *
   * ⚠️ Passed IN, computed from live page state, never read from the catalogue. `onPage` says a
   * block ships with the portal; this says it is on THIS page right now, and the two stop agreeing
   * the moment somebody deletes one. A row that greys out has to stay in step with the page to be
   * truthful, and a static flag never quite does. */
  placed?: Set<string>;
}

/* ⚠️ The "add several at once" MODE that used to live here is gone, and the per-row "+" replaced
   it rather than joined it. The mode's whole value was staying in the library across several adds,
   and the "+" delivers that without asking anybody to enter a mode, tick numbered circles and then
   commit — one click, one widget, list still open. Two ways of doing one thing, one of them with
   its own state to enter and leave, is how a click lands somewhere nobody meant. */
export function SupportPortalAddPanel({ onAdd, placed }: Props) {
  const [query, setQuery] = useState('');
  /* ⚠️ The anchor is a MEASURED rect, not the element: the list scrolls under a fixed popover, so
     the card has to be placed against where the row is NOW, not where React last thought it was.
     Hover state lives on the PANEL, not the row — only one preview may be open at a time, and no
     single row owns that fact. */
  const [peek, setPeek] = useState<{ id: string; rect: DOMRect } | null>(null);
  /* Groups whose "N on this page" fold is open. ⚠️ PROGRESSIVE DISCLOSURE (Zeni, 1 Oct 2026): a
     predefined widget already on the page cannot be added again, so it stops taking a full row in the
     list — it folds into one count on the RIGHT of its group's title, and the rows you CAN add sit
     together without scrolling past a wall of ticked ones. Folded from the first one placed, never
     after some threshold, so the list behaves the same way on every page. */
  /** A press that STARTS on the "+" zone must never become a drag — it is a click on the button. */
  const pressOnAdd = useRef(false);
  const [openAdded, setOpenAdded] = useState<Set<string>>(new Set());
  const toggleAdded = (g: string) => setOpenAdded((cur) => { const n = new Set(cur); if (n.has(g)) n.delete(g); else n.add(g); return n; });

  const q = query.trim().toLowerCase();

  // ── group navigation ──────────────────────────────────────────────────────
  const scrollerRef = useRef<HTMLDivElement>(null);
  const groupRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const stripRef = useRef<HTMLDivElement>(null);
  const [activeGroup, setActiveGroup] = useState<PortalElementGroup>('Data');
  /** Ignore the scroll-spy briefly after a tab click, so the smooth scroll isn't fought mid-flight. */
  const lockUntil = useRef(0);

  /** Elements per group, after search. Groups with no hits are dropped entirely. */
  const groups = useMemo(() => {
    /* ⚠️ Filtered before the search, so a hidden element cannot be reached by typing its name
       either — a palette that hides a row but still matches it on search is worse than both. */
    const shown = PORTAL_ELEMENTS.filter((e) => !e.hidden);
    const hits = q ? shown.filter((e) => searchText(e).includes(q)) : shown;
    return PORTAL_ELEMENT_GROUPS
      .map((g) => ({ group: g as PortalElementGroup, items: hits.filter((e) => e.group === g) }))
      .filter((g) => g.items.length > 0);
  }, [q]);

  const total = groups.reduce((n, g) => n + g.items.length, 0);

  /** A search can remove the group the tabs are pointing at. */
  useEffect(() => {
    if (groups.length && !groups.some((g) => g.group === activeGroup)) setActiveGroup(groups[0].group);
  }, [groups, activeGroup]);

  const goToGroup = (g: PortalElementGroup) => {
    const wrap = groupRefs.current[g];
    const sc = scrollerRef.current;
    if (!wrap || !sc) return;
    // Measured, not offsetTop: the wrapper's offsetParent isn't the scroller.
    const delta = wrap.getBoundingClientRect().top - sc.getBoundingClientRect().top;
    sc.scrollTo({ top: sc.scrollTop + delta - 4, behavior: 'smooth' });
    setActiveGroup(g);
    lockUntil.current = Date.now() + 700;
  };

  /** Scroll-spy — the tab follows manual scrolling, so the strip never lies about where you are. */
  const onScroll = () => {
    if (Date.now() < lockUntil.current) return;
    const sc = scrollerRef.current;
    if (!sc) return;
    // The last group can never reach the top — there is nothing below it to scroll. Once the list
    // bottoms out, that group IS what you are looking at, so say so rather than snapping back.
    if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2 && groups.length) {
      setActiveGroup(groups[groups.length - 1].group);
      return;
    }
    const top = sc.getBoundingClientRect().top;
    let current = groups[0]?.group;
    groups.forEach(({ group }) => {
      const el = groupRefs.current[group];
      // 44px ≈ the sticky header's own height, so a group counts as "reached" as it pins.
      if (el && el.getBoundingClientRect().top - top <= 44) current = group;
    });
    if (current && current !== activeGroup) setActiveGroup(current);
  };

  // Keep the active tab in view as the spy moves it.
  useEffect(() => {
    stripRef.current?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
  }, [activeGroup]);

  // ── drag-to-scroll the tab strip ──────────────────────────────────────────
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (!drag.current || !stripRef.current) return;
      const dx = e.clientX - drag.current.x;
      if (Math.abs(dx) > 3) drag.current.moved = true;
      stripRef.current.scrollLeft = drag.current.left - dx;
    };
    const up = () => {
      if (!drag.current) return;
      // Cleared on the next tick so the tab's click handler can still see `moved`.
      const d = drag.current;
      setTimeout(() => { if (drag.current === d) drag.current = null; }, 0);
      document.body.style.cursor = '';
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
  }, []);

  const startStripDrag = (e: React.MouseEvent) => {
    if (!stripRef.current) return;
    drag.current = { x: e.clientX, left: stripRef.current.scrollLeft, moved: false };
    document.body.style.cursor = 'grabbing';
  };

  return (
    <div className="flex h-full flex-col">
      {/* Search — the project's standard compact field. */}
      <div className="flex-shrink-0 px-4 pb-3 pt-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)]" size={15} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for elements"
            className="h-8 w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] pl-9 pr-8 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)] transition-colors hover:text-[color:var(--detail-text,#364658)]"
            ><X size={14} /></button>
          )}
        </div>
      </div>

      {/* Group tabs — jump to a group without scrolling for it. Drag the strip sideways to reach
          the ones past the edge; the panel starts at 340px so they will not all fit. */}
      {groups.length > 1 && (
        <div
          ref={stripRef}
          onMouseDown={startStripDrag}
          /* scrollbar-hide (theme.css), not the arbitrary utilities — the global
             `.overflow-x-auto` auto-hide rules are declared later and win on source order,
             so `[scrollbar-width:none]` here was silently doing nothing. */
          /* ⚠️ The product's INLINE tab treatment, the one every detail page uses: an underline on
             the active tab sitting on the strip's own rule, `gap-2.5`, and the same hover. They were
             pills — a second tab language in a product that already has one, and pills read as
             filters (a set you pick from) where these are places you go. So the strip keeps its
             bottom rule and loses its `pb-3`: the tab's own `border-b-2` has to touch that rule or
             the underline floats above the line it belongs to. */
          className="scrollbar-hide flex flex-shrink-0 cursor-grab select-none items-center gap-2.5 overflow-x-auto border-b border-[color:var(--detail-border,#e5e7eb)] px-4 active:cursor-grabbing"
        >
          {groups.map(({ group }) => {
            const on = group === activeGroup;
            return (
              <button
                key={group}
                data-active={on}
                onClick={() => {
                  // A drag that ends on a tab must not also select it.
                  if (drag.current?.moved) return;
                  goToGroup(group);
                }}
                /* 13px, not the detail page's 14 — every other line in this panel is 11–13, and a
                   14px tab row would be the largest type on the surface it is a navigation for.
                   Everything else about the recipe is identical. */
                className={`flex-shrink-0 whitespace-nowrap border-b-2 px-2 py-3 text-[13px] font-medium transition-colors ${
                  on ? 'border-[color:var(--detail-accent,#3D8BD0)] text-[color:var(--detail-accent,#3D8BD0)]'
                    : 'border-transparent text-[color:var(--detail-text-secondary,#6b7280)] hover:border-[color:var(--default-button-border,#CBD5E1)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-text,#364658)]'
                }`}
              >{group}</button>
            );
          })}
        </div>
      )}

      <div ref={scrollerRef} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
        {total === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-[color:var(--detail-surface,#F5F7FA)]">
              <Search className="size-5 text-[color:var(--detail-text-faint,#9CA3AF)]" />
            </span>
            <p className="text-[14px] font-medium text-[color:var(--default-button-text,#364658)]">No elements found</p>
            <p className="mt-1 max-w-[260px] text-[13px] leading-[1.5] text-[color:var(--detail-text-muted,#7B8FA5)]">
              Nothing matches “{query}”. Try “approvals”, “image” or “button”.
            </p>
          </div>
        ) : groups.map(({ group, items }) => (
          /* ⚠️ Each group MUST be its own block, not `contents`. With `contents` the wrapper leaves
             layout, every sticky header inherits the scroller as its containing block, and they all
             pin at top 0 forever — which also makes every header report the same position, breaking
             both scroll-to-group and the spy. Scoped per group, a header un-pins as its own group
             scrolls out and the next one takes over, which is the behaviour we wanted anyway. */
          <div key={group} ref={(el) => { groupRefs.current[group] = el; }}>
            <h3 className={`sticky top-0 z-10 flex items-center justify-between bg-[color:var(--page-background-color,#fff)] ${!q && !openAdded.has(group) && items.every((e) => placed?.has(e.id)) ? 'pb-1' : 'pb-2'} pt-3 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--detail-text-muted,#7B8FA5)]`}>
              <span>{group}</span>
              {/* The fold. A search opens it on its own — you typed to find something, so a match
                  must never be hidden behind a click. */}
              {(() => {
                const n = items.filter((e) => placed?.has(e.id)).length;
                if (!n || q) return null;
                const open = openAdded.has(group);
                return (
                  <button
                    type="button"
                    onClick={() => toggleAdded(group)}
                    aria-expanded={open}
                    title={open ? 'Hide the widgets already on this page' : 'Show the widgets already on this page'}
                    className="flex items-center gap-1 rounded px-1 py-0.5 text-[11px] font-medium normal-case tracking-normal text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-text,#364658)]"
                  >
                    {n} on this page
                    {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                  </button>
                );
              })()}
            </h3>
            {!q && !openAdded.has(group) && items.every((e) => placed?.has(e.id)) && (
              /* One quiet line under the title (Zeni, 1 Oct 2026) — a row-sized dashed box was too heavy for
                 "nothing to add here". */
              <p className="mb-2 text-[12px] leading-[18px] text-[color:var(--detail-text-faint,#9AA6B6)]">All added to the page</p>
            )}
            <div className="space-y-2">
              {/* Addable rows first, then — only while the fold is open, or while searching — the ones
                  already on the page, so opening it never moves a row you were about to reach for. */}
              {[...items.filter((e) => !placed?.has(e.id)), ...items.filter((e) => placed?.has(e.id))]
                .filter((e) => q || !placed?.has(e.id) || openAdded.has(group))
                .map((e) => {
                /* ⚠️ The BUILDER decides what counts as predefined and what is currently on the
                   page; this only reads the answer. Testing `e.node` here as well was a second,
                   narrower copy of that rule — and the narrower one won, which is why Announcements
                   never went grey however many were on the page. One rule, one place. */
                const added = !!placed?.has(e.id);
                return (
                  /* ⚠️ A DIV with a button's role, not a <button>. The row carries its own "+", and
                     a button inside a button is invalid markup that browsers silently repair by
                     pulling the inner one out — so the row has to stop being one. Enter and Space
                     are wired below to keep it a control for anyone not using a mouse. */
                  <div
                    key={e.id}
                    role="button"
                    tabIndex={added ? -1 : 0}
                    onKeyDown={(ev) => {
                      if (added || (ev.key !== 'Enter' && ev.key !== ' ')) return;
                      ev.preventDefault();
                      onAdd(e.id);
                    }}
                    draggable={!added}
                    /* ⚠️ `aria-disabled`, NOT `disabled`. A disabled button swallows every mouse
                       event in Chromium, so the thirteen predefined rows could never open their
                       preview card — and the row you are not allowed to add is exactly the one you
                       most want explained. The click is guarded below instead, the tooltip still
                       carries the reason, and assistive tech is told the same thing. */
                    aria-disabled={added || undefined}
                    /* ⚠️ INLINE, not `cursor-grab`: theme.css gives every [role="button"] a pointer, unlayered, which
                       beats the utility class — the row read as "click me" when its body only drags. */
                    style={{ cursor: added ? "not-allowed" : "default" }}
                    onDragStart={(ev) => {
                      if (pressOnAdd.current) { ev.preventDefault(); return; }
                      /* Only the icon + name (the open-hand area) picks a widget up. A press on the
                         row's empty space, where the cursor is the normal arrow, must not drag. */
                      const from = document.elementFromPoint(ev.clientX, ev.clientY);
                      if (ev.clientX && !from?.closest('[data-grab]')) { ev.preventDefault(); return; }
                      // The canvas reads this to know what was dropped.
                      ev.dataTransfer.setData('text/portal-element', e.id);
                      ev.dataTransfer.effectAllowed = 'copy';
                      // A card floating beside the cursor while you aim a drop is in the way.
                      setPeek(null);
                    }}
                    /* ⚠️ The row BODY drags and does nothing on a click (Zeni, 1 Oct 2026): a drag
                       that misses by a pixel used to land as a click and drop the widget at the foot
                       of the page. The hand cursor says "pick me up"; the "+" is the one click-to-add,
                       with a pointer cursor of its own. Enter/Space still add, for the keyboard. */
                    onMouseEnter={(ev) => setPeek({ id: e.id, rect: ev.currentTarget.getBoundingClientRect() })}
                    onMouseLeave={() => setPeek((c) => (c?.id === e.id ? null : c))}
                    /* The reason is on the control, not in a toast after the click — you can read it
                       before you reach for it. */
                    title={added
                      ? `“${e.name}” is already on this page. Remove it from the page to add it again.`
                      : `Drag “${e.name}” onto the page, or press + to add it`}
                    data-el-added={added ? "" : undefined}
                    className={`group/el flex w-full items-center gap-3 rounded border px-3 py-2.5 text-left transition-all ${
                      added
                        ? 'cursor-not-allowed border-[color:var(--detail-border-soft,#EDF0F4)] bg-[color:var(--detail-surface,#FAFBFC)]'
                        : 'cursor-grab border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] hover:border-[color:var(--detail-accent,#3D8BD0)] hover:shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_8px_rgba(16,24,40,0.06)] active:cursor-grabbing'
                    }`}
                  >
                    {/* ⚠️ THE GRAB AREA (Zeni, 5 Oct 2026): the open hand shows over the icon and the
                        name only — the box hugs the name (no flex-1) and reaches 2px past it
                        (`-m-[2px] p-[2px]`). The rest of the row is the normal arrow, and the "+" the
                        click cursor, so the cursor says which of the two you are about to do. */}
                    <span
                      data-grab
                      style={{ cursor: added ? 'not-allowed' : 'grab' }}
                      className="-m-[2px] flex min-w-0 items-center gap-3 p-[2px]"
                    >
                    {/* Icon and label share one colour in every state — they are one thing. */}
                    <span className={`flex size-8 flex-shrink-0 items-center justify-center rounded transition-colors ${
                      added ? 'bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--input-placeholder-color,#B6BFCC)]' : 'bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text,#364658)] group-hover/el:bg-[color:var(--detail-pill-bg,#EBF5FF)] group-hover/el:text-[color:var(--detail-accent,#3D8BD0)]'
                    }`}>
                      {icon(e.icon)}
                    </span>
                    <span className={`min-w-0 truncate text-[13px] font-medium transition-colors ${
                      added ? 'text-[color:var(--detail-text-faint,#9AA6B6)]' : 'text-[color:var(--detail-text,#364658)] group-hover/el:text-[color:var(--detail-accent,#3D8BD0)]'
                    }`}>{e.name}</span>
                    </span>
                    <span className="flex-1" />
                    {/* ⚠️ A TICK on the right, not the word "Added". The row is already greyed and
                        already carries the reason on hover; a second label would be a third way of
                        saying one thing, in the narrowest column of the panel. */}
                    {added && (
                      <span data-added-tick="" className="flex size-4 flex-shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-[color:var(--on-fill,#fff)]" aria-label="Already on this page">
                        <Check size={11} strokeWidth={3} />
                      </span>
                    )}
                    {/* ⚠️ Hidden until the row is hovered, and it shares its slot with the tick —
                        the two answer the same question ("can I add this?") and a row never needs
                        both. It appears on keyboard focus too, or it would be a control only a
                        mouse can reach. */}
                    {!added && (
                      <button
                        type="button"
                        /* ⚠️ The row is a control as well, so the "+" has to stop the click from
                           reaching it — otherwise one press adds the widget twice. */
                        onClick={(ev) => { ev.stopPropagation(); onAdd(e.id, true); }}
                        onMouseDown={() => { pressOnAdd.current = true; }}
                        onMouseUp={() => { pressOnAdd.current = false; }}
                        onMouseLeave={() => { pressOnAdd.current = false; }}
                        title="Add to page"
                        aria-label={`Add ${e.name}`}
                        /* ⚠️ A 5px ZONE round the "+" (Zeni, 5 Oct 2026): the button is the 24px square
                           plus 5px of transparent padding on every side, pulled back with a matching
                           negative margin so the row's layout does not move. Inside it the row's open
                           hand turns into the NORMAL arrow — inline, since theme.css gives every button
                           a pointer — so you can see you have left the drag area before you reach the
                           "+", and a press anywhere in the zone adds, never drags. */
                        style={{ cursor: 'default' }}
                        className="group/add -m-[5px] flex flex-shrink-0 items-center justify-center p-[5px] opacity-0 transition-opacity focus-visible:opacity-100 group-hover/el:opacity-100"
                      >
                        {/* ⚠️ On the design system's light grey (`#F1F5F9`) — the same fill the row's
                            own icon badge carries. Bare on white it read as a stray glyph. */}
                        <span style={{ cursor: 'pointer' }} className="flex size-6 items-center justify-center rounded bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text-secondary,#64748B)] transition-colors group-hover/add:bg-[color:var(--detail-pill-bg,#EBF5FF)] group-hover/add:text-[color:var(--detail-accent,#3D8BD0)]"><Plus size={15} /></span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {/* The glyph is handed DOWN rather than imported back up — this file already imports the
          preview, so reaching into its registry from there would be a cycle. One registry, one
          direction. */}
      {peek && (
        <PortalElementPreview
          elementId={peek.id}
          name={PORTAL_ELEMENTS.find((e) => e.id === peek.id)?.name ?? ''}
          icon={icon(PORTAL_ELEMENTS.find((e) => e.id === peek.id)?.icon ?? '')}
          anchor={peek.rect}
        />
      )}
    </div>
  );
}
