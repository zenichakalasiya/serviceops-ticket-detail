import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  BookmarkPlus, ChevronDown, Copy, ExternalLink, LayoutTemplate, MonitorSmartphone, Pencil, PenLine, Plus,
  Eye, Settings, SlidersHorizontal, Trash2, X,
} from 'lucide-react';
import { toast } from 'sonner';
import { portalSlug } from '../routes';
import { CreateSupportPortalModal, EditPortalDetailsModal, StartThumb } from './CreateSupportPortalModal';
import { SaveTemplateDialog } from './PortalTemplatesPanel';
import type { TemplatePick } from './PortalTemplatesPanel';
import { addSavedTemplate, isSavedTemplate } from './portalSavedTemplates';
import { AdminSupportPortalSettings } from './AdminSupportPortalSettings';
import type { PortalDetails } from './CreateSupportPortalModal';
import { Pagination } from './Pagination';
import { SupportPortalBuilder } from './SupportPortalBuilder';
import { SupportPortalTemplateGallery } from './SupportPortalTemplateGallery';
import {
  DEFAULT_PORTAL_PAGE, SECOND_PORTAL_PAGE, PORTAL_TEMPLATES, VISIBLE_TEMPLATES, formatPortalStamp, nextPageId, relPortalStamp, uniquePageName,
} from './supportPortalData';
import type { PortalPage, PortalTemplate } from './supportPortalData';

/* One portal, as a WIDE CARD with a picture of it (28 Sep 2026, from Zeni's reference).
 *
 * ⚠️ The PICTURE is the portal itself, not an icon for it. A name like "Support Portal - 2" says
 * nothing about what requesters will see, and a tenant's handful of portals are told apart by how
 * they LOOK. The default design shows `PortalThumb` — the real page, scaled, the same image the
 * create dialog's Default tile shows — a portal started from a TEMPLATE shows that template's own art,
 * and one built from SCRATCH shows a blank page. The same thumbnail on every card would be a picture
 * of a page most of them are not.
 *
 * ⚠️ ONE ROW per card, full width. It was a three-up grid of tall cards, which held a picture badly:
 * a thumbnail wide enough to read left no room beside it for the name and the details, which is the
 * reason the reference is laid out on its side.
 *
 * ⚠️ EVERY action is at the TOP RIGHT, beside the name, in one cluster — so it is the same distance
 * from the thing it acts on on every card, and the body below is left to say what the portal IS.
 * There is no big "Customise portal" button any more: the NAME and the PICTURE both open the editor,
 * and the Edit menu offers it too.
 *
 * ⚠️ EDIT IS ONE ICON WITH TWO MEANINGS behind a chevron — Edit details (what the portal IS: name,
 * company, address, sign-on) and Edit support portal (what is ON it). Both are editing, never in the
 * same moment, and no pair of glyphs separates them; the chevron says there is a choice without
 * spending a second slot on it.
 *
 * ⚠️ The switch is the STATUS (27 Sep 2026) — on = Published and live, off = Draft — so it sits after
 * a hairline at the end of the cluster: a state you read, fenced from the actions you take.
 * ⚠️ Disabled controls carry their REASON: the default portal cannot be deleted. */

/* The Edit menu: its own component because it owns a portalled, measured popover. */
function EditMenu({ onDetails, onCustomize }: { onDetails: () => void; onCustomize: () => void }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    /* ⚠️ PORTALLED and fixed, placed from the button's rect. The listing scrolls in its own pane, and
       an absolutely-positioned menu inside a scroll box is clipped at its edge — the trap the old
       row kebab fell into, which rendered as a 6px sliver. Re-measured on scroll and resize. */
    const place = () => {
      const r = btn.current?.getBoundingClientRect();
      if (r) setPos({ top: r.bottom + 6, right: window.innerWidth - r.right });
    };
    place();
    const away = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btn.current?.contains(t) || menu.current?.contains(t)) return;
      setOpen(false);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      document.removeEventListener('mousedown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const row = 'flex w-full items-start gap-2.5 rounded px-2.5 py-2 text-left transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]';
  return (
    <>
      <button
        ref={btn}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        title="Edit"
        className={`flex h-8 items-center gap-0.5 rounded border px-2 transition-colors ${
          open ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-pill-bg,#EAF3FB)] text-[color:var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-secondary,#64748B)] hover:border-[color:var(--border-color-hover,#C3CBD6)] hover:text-[color:var(--detail-accent,#3D8BD0)]'
        }`}
      >
        <Pencil size={14} />
        <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && pos && createPortal(
        <div
          ref={menu}
          role="menu"
          style={{ top: pos.top, right: pos.right }}
          className="fixed z-[10001] w-[272px] rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] p-1 shadow-[0_12px_16px_-4px_rgba(16,24,40,0.10),0_4px_6px_-2px_rgba(16,24,40,0.06)]"
        >
          <button role="menuitem" onClick={() => { setOpen(false); onDetails(); }} className={row}>
            <SlidersHorizontal size={14} className="mt-0.5 flex-shrink-0 text-[color:var(--detail-text-secondary,#64748B)]" />
            <span>
              <span className="block text-[13px] font-medium text-[color:var(--detail-text,#364658)]">Edit details</span>
              <span className="block text-[11.5px] text-[color:var(--detail-text-muted,#7B8FA5)]">Name, company, address and sign-on</span>
            </span>
          </button>
          <button role="menuitem" onClick={() => { setOpen(false); onCustomize(); }} className={row}>
            <PenLine size={14} className="mt-0.5 flex-shrink-0 text-[color:var(--detail-text-secondary,#64748B)]" />
            <span>
              <span className="block text-[13px] font-medium text-[color:var(--detail-text,#364658)]">Edit support portal</span>
              <span className="block text-[11.5px] text-[color:var(--detail-text-muted,#7B8FA5)]">Open it in the editor</span>
            </span>
          </button>
        </div>,
        document.body,
      )}
    </>
  );
}

function PortalCard({ p, url, href, isDefault, on, onToggle, onCustomize, onEditDetails, onPreview, onSettings, onCopy, onSaveTemplate, onDelete }: {
  p: PortalPage; url: string; href: string; isDefault: boolean; on: boolean;
  onToggle: () => void; onCustomize: () => void; onEditDetails: () => void; onPreview: () => void;
  onSettings: () => void; onCopy: () => void; onSaveTemplate: () => void; onDelete: () => void;
}) {
  const icon = 'flex size-8 items-center justify-center rounded border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:border-[color:var(--border-color-hover,#C3CBD6)] hover:text-[color:var(--detail-accent,#3D8BD0)] disabled:cursor-not-allowed disabled:text-[color:var(--input-placeholder-color,#D7DDE5)] disabled:hover:border-[color:var(--detail-border,#DFE5ED)]';
  const published = p.status === 'Published';
  /* How requesters sign in, in words — the provider's name, or the product's own login. */
  const signOn = !p.idp || p.idp.startsWith('None') ? 'ServiceOps login' : p.idp;
  return (
    <div className="flex gap-4 rounded-xl border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] p-3 transition-all hover:border-[color:var(--detail-border,#C9D6E3)] hover:shadow-[0_4px_12px_-4px_rgba(16,24,40,0.08)]">
      {/* The picture opens the editor, like the name: both are "this portal". */}
      <button
        onClick={onCustomize}
        title={`Edit ${p.name}`}
        className="relative h-[124px] w-[220px] flex-shrink-0 overflow-hidden rounded-lg border border-[color:var(--default-button-border,#E5E7EB)] bg-[color:var(--detail-surface,#F4F6FA)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)]"
      >
        <StartThumb start={p.start} source={p.source} />
      </button>

      <div className="flex min-w-0 flex-1 flex-col py-1">
        {/* ⚠️ ONE GROUP of three lines — name, address, details — with the SAME 4px between each (gap-1, 29 Sep 2026; it was 8)
            (Zeni's call, 28 Sep 2026). The actions used to set the title row's height: 32px buttons
            beside a 22px name pushed the address 10px further from the name than the details sat from
            the address, so the three read as a heading and a separate pair. The action cluster now
            hangs into the row's margin (-my-[5px]) and the row is as tall as its words. */}
        <div className="flex flex-col gap-1">
        {/* ── the title row: the name and its pills, and every action at the far right ── */}
        <div className="flex items-center gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              onClick={onCustomize}
              title={`Edit ${p.name}`}
              className="min-w-0 truncate text-left text-[15px] font-semibold text-[color:var(--page-text-color,#1F2937)] transition-colors hover:text-[color:var(--detail-accent,#3D8BD0)]"
            >{p.name}</button>
            <span className={`flex-shrink-0 rounded-sm px-1.5 py-0.5 text-[11px] font-semibold ${published ? 'bg-[color:var(--detail-tag-success-bg,#ECFDF3)] text-[color:var(--detail-tag-success-text,#22A06B)]' : 'bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text-secondary,#64748B)]'}`}>{p.status}</span>
            {isDefault && <span className="flex-shrink-0 rounded-sm bg-[color:var(--detail-pill-bg,#e8f4fd)] px-1.5 py-0.5 text-[11px] font-semibold text-[color:var(--detail-accent,#3D8BD0)]">Default</span>}
          </div>

          {/* data-card-actions: filled in Dark like the listing filter buttons (Zeni, 22 Dec 2026; theme gen.cjs). */}
          <div data-card-actions="" className="-my-[5px] flex flex-shrink-0 items-center gap-1.5">
            <EditMenu onDetails={onEditDetails} onCustomize={onCustomize} />
            <button onClick={onPreview} title="Preview" aria-label="Preview" className={icon}><Eye size={14} /></button>
            <button onClick={onSettings} title="Settings" aria-label="Settings" className={icon}><Settings size={14} /></button>
            <button onClick={onCopy} title="Copy" aria-label="Copy" className={icon}><Copy size={14} /></button>
            {/* Save this portal's design as a template (9 Dec 2026, Zeni) — it then shows under Saved
                templates in Create support portal and in the editor's Templates panel. */}
            <button onClick={onSaveTemplate} title="Save as template" aria-label="Save as template" className={icon}><BookmarkPlus size={14} /></button>
            {/* ⚠️ No "Set as default" (Zeni, 22 Oct 2026): the default portal never changes. */}
            <button
              onClick={onDelete}
              disabled={isDefault}
              title={isDefault ? 'The default portal cannot be deleted — requesters have to land somewhere' : 'Delete'}
              aria-label="Delete"
              className={`${icon} ${isDefault ? '' : 'hover:!border-[var(--red-20,#FECACA)] !text-[color:var(--detail-tag-danger-text,#DC2626)]'}`}
            ><Trash2 size={14} /></button>
            {/* ⚠️ The DEFAULT portal has no switch (Zeni, 26 Oct 2026): it cannot be unpublished from the
                listing — requesters always land on it. Every other portal keeps its switch. */}
            {/* ⚠️ The status switch is REMOVED from every card (Zeni, 9 Dec 2026). A portal is published or
                saved as a draft from the editor's Publish button. `false` → `!isDefault` brings it back. */}
            {false && <>
            <span className="mx-1 h-5 w-px bg-[color:var(--neutral-lighter,#E5E7EB)]" aria-hidden />
            <button
              role="switch"
              aria-checked={on}
              /* ⚠️ The switch IS the status (27 Sep 2026): on = Published and live, off = Draft. */
              title={on ? 'Live — switch off to unpublish (it moves to Draft)' : 'Not live — switch on to publish it'}
              onClick={onToggle}
              className={`relative inline-flex h-[18px] w-[34px] flex-shrink-0 items-center rounded-full transition-colors ${on ? 'bg-[color:var(--switch-on,var(--primary-button-bg,#3D8BD0))] [--on-fill:var(--primary-button-text,#fff)]' : 'bg-[color:var(--border-color-hover,#CBD5E1)]'}`}
            >
              <span className={`inline-block size-[14px] rounded-full bg-[color:var(--page-background-color,#fff)] transition-transform ${on ? 'translate-x-[18px]' : 'translate-x-[2px]'}`} />
            </button>
            </>}
          </div>
        </div>

        {/* ── the details, under the title: where it answers, whose it is, how people get in ── */}
        <a
          href={href}
          title={`Open ${p.name}`}
          className="inline-flex max-w-full items-center gap-1 self-start text-[12.5px] text-[color:var(--page-link-color,#3D8BD0)] hover:underline"
        >
          <span className="truncate">{url}</span>
          <ExternalLink size={11} className="flex-shrink-0" />
        </a>
        <p className="truncate text-[12.5px] text-[color:var(--detail-text-secondary,#64748B)]">
          {p.company ?? 'No company'}
          <span className="mx-1.5 text-[color:var(--input-placeholder-color,#CBD5E1)]">·</span>
          Signs in with {signOn}
        </p>
        </div>

        {/* ⚠️ At the FOOT, where the reference keeps its tag: the stamp is the least-asked question on
            the card, and pinning it to the bottom lets the details above it breathe. */}
        <p className="mt-auto pt-2 text-[11.5px] text-[color:var(--detail-text-faint,#9CA3AF)]" title={p.modifiedAt}>
          Last modified {relPortalStamp(p.modifiedAt)} by {p.modifiedBy}
        </p>
      </div>
    </div>
  );
}

/* Support Portal — Admin › Support Channels.
 *
 * The listing owns the pages; the builder edits one of them. A page is created the moment a route
 * out of "New page" is chosen — as a Draft — so leaving the builder never loses work and the
 * builder's saved-state indicator is telling the truth. Publish is the only thing that flips a
 * draft live. */

const CURRENT_USER = 'Aarti Shah';

const inputCls = 'h-9 w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] pl-9 pr-8 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]';

const accentFor = (page: PortalPage) => PORTAL_TEMPLATES.find((t) => t.name === page.source)?.accent;

/* ── New page dropdown ───────────────────────────────────────────────────── */

function NewPageMenu({ onScratch, onTemplate, size = 'default' }: {
  onScratch: () => void;
  onTemplate: () => void;
  size?: 'default' | 'large';
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);

  const options = [
    {
      key: 'scratch',
      title: 'Create Support Portal',
      desc: 'Start with a blank page and build it block by block.',
      Icon: PenLine,
      run: onScratch,
    },
    {
      key: 'template',
      title: 'Use Template',
      desc: 'Start from a ready-made layout and change what you need.',
      Icon: LayoutTemplate,
      run: onTemplate,
    },
  ];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#2d6ca0)] hover:[--on-fill:var(--primary-button-text,#fff)] ${
          size === 'large' ? 'h-10 px-4 text-[14px]' : 'h-9 px-3.5 text-[13px]'
        }`}
      >
        <Plus size={size === 'large' ? 17 : 15} />
        New page
        <ChevronDown size={size === 'large' ? 16 : 14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        /* Centred under a centred CTA, right-aligned under a toolbar one. */
        <div className={`absolute z-50 mt-1.5 w-[320px] overflow-hidden rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-[0_4px_6px_-2px_rgba(16,24,40,0.03),0_12px_16px_-4px_rgba(16,24,40,0.08)] ${
          size === 'large' ? 'left-1/2 -translate-x-1/2' : 'right-0'
        }`}>
          {options.map((o) => (
            <button
              key={o.key}
              onClick={() => { setOpen(false); o.run(); }}
              className="group flex w-full items-start gap-3 px-3 py-2.5 text-left transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]"
            >
              <span className="mt-px flex size-8 flex-shrink-0 items-center justify-center rounded bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors group-hover:bg-[color:var(--detail-pill-bg,#EBF5FF)] group-hover:text-[color:var(--detail-accent,#3D8BD0)]">
                <o.Icon size={16} />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-medium text-[color:var(--detail-text,#364658)]">{o.title}</span>
                <span className="mt-0.5 block text-[12px] leading-[1.5] text-[color:var(--detail-text-muted,#7B8FA5)]">{o.desc}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Delete confirm ──────────────────────────────────────────────────────── */

function ConfirmDelete({ page, onCancel, onConfirm }: { page: PortalPage; onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-6">
      <div className="w-[440px] max-w-full rounded-lg bg-[color:var(--page-background-color,#fff)] shadow-2xl">
        <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-4">
          <h2 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Delete “{page.name}”?</h2>
          <button onClick={onCancel} className="flex size-8 flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)]"><X size={18} /></button>
        </div>
        <p className="px-5 pb-5 text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">
          {page.status === 'Published'
            ? 'This page is live. Requesters who open it will get a not-found page until you publish another one in its place.'
            : 'This draft has never been published, so nothing changes for requesters.'}
        </p>
        <div className="flex justify-end gap-2 border-t border-[color:var(--detail-border,#e5e7eb)] px-5 py-3">
          <button onClick={onCancel} className="inline-flex h-8 items-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3.5 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">Cancel</button>
          <button onClick={onConfirm} className="inline-flex h-8 items-center rounded bg-[color:var(--red-60-fill,#DC2626)] px-3.5 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--red-70-fill,#B91C1C)]">Delete page</button>
        </div>
      </div>
    </div>
  );
}

/* ── Module ──────────────────────────────────────────────────────────────── */

type Scope = 'All' | 'Published' | 'Draft';

/* Support Portal — one destination, two things you can do there.
 *
 * ⚠️ TABS, not two nav rows. Customization decides what the portal LOOKS like; Settings decides what
 * a requester may DO on it. They are the same subject, so splitting them across the sidebar would
 * make an admin remember which of two identically-named rows holds the switch they want. */
export function AdminSupportPortalModule({ onBuilder, openPortal, onOpenPortalChange }: {
  onBuilder?: (open: boolean) => void;
  /** A portal named in the URL — opened on arrival, so a shared link lands ON that portal. */
  openPortal?: string;
  /** Reports which portal is open, so the address bar names it. */
  onOpenPortalChange?: (slug: string | undefined) => void;
}) {
  /* ⚠️ Starts with ONE page, not empty. Every tenant already has a support portal — the requester
     is landing somewhere today — so an empty state here would claim the portal does not exist and
     invite the admin to "create" the thing they are actually editing. The default page is a System
     page: it can be customised and duplicated, and the delete action refuses it (see `canDelete`),
     because a portal with no landing page is not a state the product can be in. */
  /* ⚠️ "Support Portal - 2" is WITHHELD from the listing, not deleted: `SECOND_PORTAL_PAGE` still
     exists, so putting it back is adding it to this list again. */
  const [pages, setPages] = useState<PortalPage[]>([DEFAULT_PORTAL_PAGE]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [gallery, setGallery] = useState(false);
  const [creating, setCreating] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  /* Set when the row menu asked for settings rather than the canvas — the builder opens on that
     panel instead of the widget library. Cleared as soon as it has been handed over, so returning
     to the same portal later opens where a portal normally opens. */
  const [openSettings, setOpenSettings] = useState(false);
  /* ── Designs (9 Dec 2026) ──
     The editor reports its snapshot after every change; the latest one per portal is kept here. It
     is what "Save as template" saves, and what the portal reopens on. A ref, not state: it changes
     on every edit and nothing on the listing draws it. */
  const designs = useRef<Record<string, string>>({});
  /* Bumped to REMOUNT the editor when a template is applied from its Templates panel — every layout
     decision in there is taken once at mount. */
  const [designRev, setDesignRev] = useState(0);
  const [reopenOn, setReopenOn] = useState<'templates' | null>(null);
  /* Which portal is being saved as a template. */
  const [templateFrom, setTemplateFrom] = useState<string | null>(null);
  /* Which portals are switched on. Absent means ON — a portal you have never touched is live. */

  /* Which portal requesters land on. FIXED (Zeni, 22 Oct 2026): the default portal never changes,
     and any number of portals can be published at once — publishing one touches no other. */
  const defaultId = DEFAULT_PORTAL_PAGE.id;
  /* On = live. There is no separate enabled flag — see the note on the card's switch. */
  const isOn = (p: PortalPage) => p.status === 'Published';
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const editing = pages.find((p) => p.id === editingId) ?? null;

  // The admin shell collapses its sidebar while the canvas is open.
  useEffect(() => { onBuilder?.(!!editing); }, [editing, onBuilder]);

  /* ⚠️ Matched on the SLUG first and the id second. The slug is what a shared link carries because
     it is readable, but a portal that has since been renamed would strand every link built from its
     old name — so the id keeps working as a fallback that can never change. */
  const findPortal = useCallback(
    (key: string) => pages.find((p) => portalSlug(p.name, p.id) === key || p.id.toLowerCase() === key.toLowerCase()),
    [pages],
  );

  /* The URL opens a portal — but only when the URL CHANGES.
     ⚠️ The obvious guard, "open it unless it is already open", is what made the back arrow dead:
     closing sets `editingId` to null, this effect then sees a URL still naming the portal and an
     editingId that no longer matches, and re-opens it on the very next render. Consuming each slug
     once means the URL drives state on ARRIVAL, and state drives the URL from then on — one
     direction each, which is the only arrangement where the two cannot fight. */
  const consumed = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (openPortal === consumed.current) return;
    consumed.current = openPortal;
    if (!openPortal) { setEditingId(null); return; }
    const hit = findPortal(openPortal);
    if (hit) setEditingId(hit.id);
  }, [openPortal, findPortal]);

  /* …and the open portal names the URL. One direction each, so they cannot fight. */
  useEffect(() => {
    const open = pages.find((p) => p.id === editingId);
    onOpenPortalChange?.(open ? portalSlug(open.name, open.id) : undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId, pages]);

  const create = (name: string, source: string, extra: Partial<PortalPage> = {}) => {
    const now = formatPortalStamp(new Date());
    const created: PortalPage = {
      id: nextPageId(pages),
      name: uniquePageName(pages, name),
      type: 'Custom',
      status: 'Draft',
      source,
      audience: 'All requesters',
      modifiedAt: now,
      modifiedBy: CURRENT_USER,
      ...extra,
    };
    setPages((prev) => [created, ...prev]);
    return created;
  };

  /* Step 1 → the portal exists. It is NOT opened yet: step 2 is still on screen asking what goes
     on it, and swapping the canvas in underneath that question would answer it for them. */
  const [draftId, setDraftId] = useState<string | null>(null);
  /* ⚠️ The FIRST save creates the draft; every later one EDITS it. Step 1 stays reachable from step
     2 — the details are editable until you leave — and this used to call `create` every time, so
     going back to fix a typo and pressing Save left TWO portals in the listing: one carrying the
     typo and one carrying the correction, with nothing on screen saying a second had appeared.
     The button relabels to "Save changes" once the draft exists, so it never reads as one thing and
     does another. */
  const saveDetails = (dt: PortalDetails) => {
    if (draftId) {
      setPages((prev) => prev.map((p) => (p.id === draftId
        ? { ...p, name: dt.name, company: dt.company, url: dt.url, idp: dt.idp, ssoOnly: dt.ssoOnly }
        : p)));
      toast.success('Details updated');
      return;
    }
    const created = create(dt.name, 'Blank layout', {
      company: dt.company, url: dt.url, idp: dt.idp, ssoOnly: dt.ssoOnly,
    });
    setDraftId(created.id);
    toast.success(`${created.name} created — choose how to start it`);
  };

  /** Step 2 → what the new portal starts with, then open it. */
  const startWith = (start: 'blank' | 'template' | undefined, source: string, extra: Partial<PortalPage> = {}) => {
    if (!draftId) return;
    delete designs.current[draftId];
    setPages((prev) => prev.map((p) => (p.id === draftId ? { ...p, layout: undefined, design: undefined, start, source, ...extra } : p)));
    setCreating(false);
    setEditingId(draftId);
    setDraftId(null);
  };

  const patch = (id: string, changes: Partial<PortalPage>) =>
    setPages((prev) => prev.map((p) => (p.id === id
      ? { ...p, ...changes, modifiedAt: formatPortalStamp(new Date()), modifiedBy: CURRENT_USER }
      : p)));

  /* ⚠️ The DEFAULT template is `null`, and it is the only one that produces a non-blank page today:
     it IS the standard portal, which is what the builder renders when `start` is not 'blank'. The
     seven designed templates still record their own name in `source`, so the listing can say where
     a page came from even while they share one starting layout. */
  const startBlank = () => startWith('blank', 'Blank layout');
  /* A SAVED template opens the page the way its portal was started, then restores its design. */
  const startOf = (t: TemplatePick): { start: 'blank' | 'template' | undefined; source: string; extra: Partial<PortalPage> } =>
    isSavedTemplate(t)
      ? { start: t.start, source: t.source, extra: { layout: t.layout, design: t.design } }
      : { start: 'template', source: t ? t.name : 'Default portal', extra: {} };
  const useTemplate = (t: TemplatePick) => { const x = startOf(t); startWith(x.start, x.source, x.extra); };

  /* ── Template PREVIEW ──
     ⚠️ The preview IS the builder, opened in its full-page preview. "Use template" then only flips that
     same instance out of preview — no remount, no second render of a different page — so the page you
     looked at is exactly the page you start editing. Back unmounts it and the popup comes back on
     step 2 with the category you had, because the draft portal still exists. */
  const [previewing, setPreviewing] = useState(false);
  /* The gallery’s industry filter, held here so Back from a template preview lands on the same one. */
  const [templateIndustry, setTemplateIndustry] = useState<string[]>([]);
  const previewTemplate = (t: TemplatePick) => {
    if (!draftId) return;
    const x = startOf(t);
    delete designs.current[draftId];
    setPages((prev) => prev.map((p) => (p.id === draftId ? { ...p, layout: undefined, design: undefined, start: x.start, source: x.source, ...x.extra } : p)));
    setPreviewing(true);
    setEditingId(draftId);
  };
  const backToTemplates = () => { setEditingId(null); setPreviewing(false); };
  const useFromPreview = () => { setPreviewing(false); setCreating(false); setDraftId(null); };

  const duplicate = (src: PortalPage) => {
    const now = formatPortalStamp(new Date());
    const copy: PortalPage = {
      ...src,
      id: nextPageId(pages),
      /* ⚠️ Seeded as close to the original as the uniqueness rule allows — the admin asked for the
         same details, and the popup that opens next is where a different name is chosen. */
      name: uniquePageName(pages, src.name),
      // A copy is never live until it is published on its own merit.
      status: 'Draft',
      modifiedAt: now,
      modifiedBy: CURRENT_USER,
    };
    if (designs.current[src.id]) designs.current[copy.id] = designs.current[src.id];
    setPages((prev) => [copy, ...prev]);
    return copy;
  };

  /* Which portal's details are being asked for. `null` while nothing is open. */
  const [detailsId, setDetailsId] = useState<string | null>(null);
  /** Which portal's settings drawer is open. */
  const [settingsId, setSettingsId] = useState<string | null>(null);
  /* ⚠️ SEPARATE from `settingsId`, not a sentinel value in it. A row's settings are about one
     portal and name it in the subtitle; these are about the support-portal channel as a whole. A
     magic id would make every reader of `settingsId` have to know which strings are not ids. */

  /* Copy → the whole portal, then immediately ask for the details that cannot be shared.
   *
   * ⚠️ The copy inherits EVERYTHING, address included, and two portals cannot answer on one URL.
   * Rather than minting a quiet conflict and waiting for somebody to trip over it, the copy opens
   * its own details straight away — the one moment the admin already knows a change is needed. */
  const copyPortal = (src: PortalPage) => {
    const copy = duplicate(src);
    setDetailsId(copy.id);
    toast.success(`“${src.name}” copied — give the copy its own name and address`);
  };

  /* Save as template — asked from a portal's card AND from the editor's Publish menu, so the dialog
     is built once and drawn in both places. */
  const templateTarget = templateFrom ? pages.find((p) => p.id === templateFrom) : undefined;
  const templateDialog = templateTarget ? (
    <SaveTemplateDialog
      portalName={templateTarget.name}
      onCancel={() => setTemplateFrom(null)}
      onSave={(name) => {
        const saved = addSavedTemplate({
          name,
          savedBy: CURRENT_USER,
          savedAt: formatPortalStamp(new Date()),
          fromPortal: templateTarget.name,
          start: templateTarget.start,
          source: templateTarget.source,
          layout: templateTarget.layout,
          design: designs.current[templateTarget.id] ?? templateTarget.design,
        });
        setTemplateFrom(null);
        toast.success(`“${saved.name}” saved. Find it under Saved Templates when you create a portal.`);
      }}
    />
  ) : null;

  // ── builder ───────────────────────────────────────────────────────────────
  if (editing) {
    /* ⚠️ KEYED BY PAGE ID, so opening a different portal REMOUNTS the builder.
       Every layout decision in there is a `useState` initialiser — the seed, the band order, the
       row order, the hero config — because, as its own note says, "a seed is a fact about how this
       session STARTED". React reuses a component in the same tree position when only its props
       change, so switching portals swapped the page prop while every one of those initialisers
       kept the PREVIOUS portal’s answer: opening Spotlight and then going back to the default
       painted the default portal in Spotlight’s layout. The key is what makes "started" mean
       "started on THIS portal".
       ⚠️ A JS comment ABOVE the return, not a JSX one inside it: `return (` takes ONE expression,
       and a JSX comment placed before the element is a second one.
       ⚠️ And it cannot describe that JSX comment by writing one — the closing marker inside a block
       comment ENDS the block there, and everything after it becomes code. */
    return (
      <>
      <SupportPortalBuilder
          key={`${editing.id}:${designRev}`}
          design={designs.current[editing.id] ?? editing.design}
          onDesign={(snap) => { designs.current[editing.id] = snap; }}
          onSaveTemplate={() => setTemplateFrom(editing.id)}
          onApplyTemplate={(t) => {
            /* The template replaces the whole design: the page record takes the template's start,
               the kept snapshot is dropped, and the editor remounts on it — back on Templates. */
            const x = startOf(t);
            delete designs.current[editing.id];
            patch(editing.id, { layout: undefined, design: undefined, start: x.start, source: x.source, ...x.extra, dirty: true });
            setReopenOn('templates');
            setDesignRev((n) => n + 1);
            toast.success(`“${t ? t.name : 'Support Portal'}” applied to ${editing.name}`);
          }}
          templatePreview={previewing ? { name: editing.source ?? '', onBack: backToTemplates, onUse: useFromPreview } : undefined}
          openOn={openSettings ? 'settings' : reopenOn ?? undefined}
          onOpenConsumed={() => { setOpenSettings(false); setReopenOn(null); }}
        page={editing}
        accent={accentFor(editing)}
        onRename={(name) => patch(editing.id, { name: uniquePageName(pages.filter((p) => p.id !== editing.id), name) })}
        onPublish={() => {
          /* No confirmation (Zeni, 22 Oct 2026): publishing goes live straight away and leaves every
             other portal as it is — several portals can be published at once. */
          /* ⚠️ `dirty` is cleared here. It is the listing's "Unpublished changes" chip, and a page
             that has just gone live has none by definition — leaving it set would have the row
             warning about work that is already published. */
          patch(editing.id, { status: 'Published', dirty: false });
          setEditingId(null);
          toast.success(`“${editing.name}” is live on the support portal`);
        }}
        /* ── Save as draft ────────────────────────────────────────────────────────────────────
           ⚠️ A portal is Published OR Draft, never both (Zeni's call, 27 Sep 2026). Save as draft on a
           published portal therefore takes it OFF the air and makes it a Draft — the card shows one
           status and it is the true one. The toast says so, because it changes what requesters see.
           It does not leave the builder: saving a draft is a pause in a piece of work, not its end. */
        onSaveDraft={() => {
          /* ⚠️ The DEFAULT portal always stays live (Zeni, 26 Oct 2026): its work is saved, its status
             is not touched — requesters always land on it. */
          if (editing.id === defaultId) {
            patch(editing.id, { dirty: false });
            toast.success(`“${editing.name}” saved — it is the default portal, so it stays live`);
            return;
          }
          const wasLive = editing.status === 'Published';
          patch(editing.id, { status: 'Draft', dirty: false });
          toast.success(wasLive
            ? `“${editing.name}” saved as a draft — it is no longer live until you publish it again`
            : `“${editing.name}” saved as a draft`);
        }}
        onExit={() => setEditingId(null)}
      />
      {templateDialog}
      </>
    );
  }


  /* ⚠️ A portal is a PATH on the tenant's domain, not a domain of its own. The first pass built
     'support.<slug>.com', which reads like every portal owns a hostname somebody would have to
     register. The default page is the site root; everything else hangs off it. */
  const portalUrl = (p: PortalPage) => {
    /* ⚠️ The ADDRESS the admin typed wins. Deriving it from the name is only a suggestion for a
       portal nobody has addressed yet — once Edit details has been saved, a listing that keeps
       showing a name-derived path is telling them the field they filled in did nothing. */
    if (p.url) return p.url;
    if (p.id === defaultId) return 'support.acme.com';
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return 'support.acme.com/' + (slug || p.id.toLowerCase());
  };

  const overlays = (
    <>
      {creating && (
        <CreateSupportPortalModal
          /* ⚠️ Nothing to reset here. The gallery's filter is the MODAL's own state and the modal
             unmounts on close, so the three `setTemplateCategory('All')` calls that used to sit on
             these three paths were left pointing at a state this module no longer holds — a
             ReferenceError that esbuild cannot see and that fired the moment anyone closed the
             dialog or started a page from scratch. */
          onClose={() => { setCreating(false); setDraftId(null); }}
          onSaveDetails={saveDetails}
          onScratch={startBlank}
          onTemplate={useTemplate}
          onPreview={previewTemplate}
          initialStep={draftId ? 2 : 1}
          industry={templateIndustry}
          onIndustry={setTemplateIndustry}
        />
      )}
      {gallery && (
        <SupportPortalTemplateGallery
          onClose={() => setGallery(false)}
          onUse={useTemplate}
          onStartBlank={startBlank}
        />
      )}
      {/* ── the settings drawer ──
          ⚠️ A SIDE DRAWER, not a route and not a modal. These settings belong to the portal in the
          row you pressed, so leaving the listing to read them would lose the one piece of context
          that says which portal they are about — and a centred modal over a table reads as "confirm
          something", which nine accordions of permissions are not.
          ⚠️ `compact`, the variant `AdminSupportPortalSettings` already had for the builder's 340px
          rail. Only the CHROME differs — the settings themselves are the same rows in the same
          order, because they are the same settings. */}
      {settingsId && (() => {
        /* One caller now. It was shared with a Global Setting gear beside the page's CTA, which is
           why the title and subtitle used to be conditional; with the gear gone this drawer is
           always about one portal, and saying so unconditionally is the honest shape. */
        const target = pages.find((s) => s.id === settingsId);
        if (!target) return null;
        const close = () => setSettingsId(null);
        return createPortal(
          <div className="fixed inset-0 z-[10000] flex justify-end bg-[color:var(--tooltip-background-color,#0F172A)]/40" onMouseDown={close}>
            <div
              className="flex h-full w-[560px] max-w-[92vw] flex-col bg-[color:var(--page-background-color,#fff)] shadow-[0_0_40px_rgba(16,24,40,0.18)]"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="flex flex-shrink-0 items-start gap-3 border-b border-[color:var(--detail-border,#E5E7EB)] px-5 py-3.5">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">Settings</h2>
                  {/* ⚠️ The portal's NAME under the title. A drawer opened from one row among
                      several has to say which row, or every portal's settings look identical. */}
                  <p className="mt-0.5 truncate text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{target.name}</p>
                </div>
                <button
                  onClick={close}
                  className="flex size-8 items-center justify-center rounded transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)]"
                ><X size={16} /></button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <AdminSupportPortalSettings compact />
              </div>
            </div>
          </div>,
          document.body,
        );
      })()}

      {detailsId && (() => {
        const target = pages.find((p) => p.id === detailsId);
        if (!target) return null;
        return (
          <EditPortalDetailsModal
            title="Edit details"
            subtitle={target.name}
            initial={{
              name: target.name,
              company: target.company ?? '',
              url: target.url ?? portalUrl(target),
              idp: target.idp ?? 'None — use ServiceOps login',
              ssoOnly: target.ssoOnly ?? false,
            }}
            onClose={() => setDetailsId(null)}
            onSave={(d) => {
              patch(target.id, {
                name: uniquePageName(pages.filter((p) => p.id !== target.id), d.name),
                company: d.company, url: d.url, idp: d.idp, ssoOnly: d.ssoOnly,
              });
              setDetailsId(null);
              toast.success(`“${d.name}” details saved`);
            }}
          />
        );
      })()}
      {templateDialog}
      {confirmId && (() => {
        const target = pages.find((p) => p.id === confirmId);
        if (!target) return null;
        return (
          <ConfirmDelete
            page={target}
            onCancel={() => setConfirmId(null)}
            onConfirm={() => {
              setPages((prev) => prev.filter((p) => p.id !== target.id));
              setConfirmId(null);
              toast.success(`“${target.name}” deleted`);
            }}
          />
        );
      })()}
    </>
  );

  const head = (
    <div className="mb-4 flex items-start gap-4">
      <div className="min-w-0 flex-1">
      {/* ⚠️ "Support Portal", not "Support Portal Customization". The name is a leftover from when
          this page had two tabs and Customization was one of them; the tab strip went when the page
          became ONE destination showing the portals you have, so the head was still naming a mode
          the page no longer has. It also disagreed with every other name for this screen — the
          sidebar row, the Overview card and the route all say Support Portal. */}
      <h1 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Support Portal</h1>
      <p className="mt-1 text-[13px] leading-[1.6] text-[color:var(--detail-text-muted,#7B8FA5)]">
        Customize the layout and experience of your Support Portal.{' '}
        <button
          onClick={() => toast.success('Opening the Support Portal documentation')}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline"
        >View Docs <ExternalLink size={12} /></button>
      </p>
      </div>
      {/* ⚠️ Aligned to the TITLE's line, not centred against the two-line block. Centred it floated
          between the heading and the sentence under it, belonging to neither. */}
      {/* ⚠️ The Global Setting gear was REMOVED from beside this CTA. Every setting it opened is
          the same list the Settings TAB on this page already holds, and a portal's own settings are
          on its row — so the gear was a third door onto one of two rooms, unlabelled, sitting
          against the page's primary action where an unlabelled glyph reads as a modifier of the
          button beside it rather than a place of its own. */}
      <div className="flex flex-shrink-0 items-center pt-0.5">
        <button
          onClick={() => setCreating(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3.5 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#2d6ca0)] hover:[--on-fill:var(--primary-button-text,#fff)]"
        ><Plus size={15} /> Create support portal</button>
      </div>
    </div>
  );

  /* ⚠️ No tab strip. Support Portal is ONE destination showing ONE thing — the portals you have —
     and a portal's own settings live inside it, on the builder's rail beside Theme and Branding.
     The two used to sit as sibling tabs, which put a list of portals and one portal's behaviour on
     the same nav row at two different scopes. */
  const shell = (body: ReactNode) => (
    <>
      <div className="px-4 pt-6">{head}</div>
      {body}
    </>
  );

  // ── empty state ── no page has been built yet, so there is nothing to search or filter.
  if (pages.length === 0) {
    return (
      <>
        {shell(
        <div className="px-4 py-6">
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[color:var(--detail-border,#D9E0EA)] bg-[color:var(--detail-surface,#FCFDFE)] px-6 py-20 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]">
              <MonitorSmartphone size={30} strokeWidth={1.6} />
            </span>
            <h2 className="mt-4 text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">No portal pages yet</h2>
            <p className="mt-1.5 max-w-[440px] text-[13px] leading-[1.6] text-[color:var(--detail-text-muted,#7B8FA5)]">
              Requesters currently see the default ServiceOps portal. Build a page to change what
              they land on — start blank, or pick a template and edit it.
            </p>
            <div className="mt-5">
              <button
                onClick={() => setCreating(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3.5 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#2d6ca0)] hover:[--on-fill:var(--primary-button-text,#fff)]"
              ><Plus size={15} /> Create support portal</button>
            </div>
            <button
              onClick={() => setGallery(true)}
              className="mt-3 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline"
            >Browse {VISIBLE_TEMPLATES().length} templates</button>
          </div>
        </div>)}
        {overlays}
      </>
    );
  }

  // ── listing ── one wide card per portal, its picture on the left; a tenant keeps a handful.
  /* The default comes first — it is the one requesters land on, so it is the one read first. */
  const rows = [...pages].sort((a, b) => Number(b.id === defaultId) - Number(a.id === defaultId));

  return (
    <>
      {shell(
      <div className="px-4 pb-6 pt-5">
        <div className="flex flex-col gap-3">
          {rows.map((p) => (
            <PortalCard
              key={p.id}
              p={p}
              url={portalUrl(p)}
              href={`#/admin/support-portal/${portalSlug(p.name, p.id)}`}
              isDefault={p.id === defaultId}
              on={isOn(p)}
              onToggle={() => {
                /* On: publish it, no question asked. Off: unpublish to Draft. */
                if (!isOn(p)) {
                  patch(p.id, { status: 'Published', dirty: false });
                  toast.success(`“${p.name}” is live on the support portal`);
                  return;
                }
                patch(p.id, { status: 'Draft', dirty: false });
                toast.success(`“${p.name}” unpublished — it is a Draft and no longer live`);
              }}
              onCustomize={() => setEditingId(p.id)}
              onEditDetails={() => setDetailsId(p.id)}
              onPreview={() => toast.success(`Opening ${p.name} in preview`)}
              onSettings={() => setSettingsId(p.id)}
              onCopy={() => copyPortal(p)}
              onSaveTemplate={() => setTemplateFrom(p.id)}
              onDelete={() => setConfirmId(p.id)}
            />
          ))}
        </div>
      </div>)}
      {overlays}
    </>
  );
}
