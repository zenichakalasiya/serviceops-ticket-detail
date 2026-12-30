import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, Search, X } from 'lucide-react';
import { PortalThumb, StartThumb } from './CreateSupportPortalModal';
import { TemplateArt } from './SupportPortalTemplateGallery';
import { VISIBLE_TEMPLATES, industriesOf, industryChip } from './supportPortalData';
import type { PortalTemplate } from './supportPortalData';
import { isSavedTemplate, uniqueTemplateName, useSavedTemplates } from './portalSavedTemplates';
import type { SavedPortalTemplate } from './portalSavedTemplates';

/* Templates in the editor, and the pieces the listing and the create drawer share with it
 * (9 Dec 2026, Zeni).
 *
 * `null` is the DEFAULT portal everywhere a template is passed around — it is the page that already
 * exists rather than a record in either list. */
export type TemplatePick = PortalTemplate | SavedPortalTemplate | null;

const field = 'h-9 w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] px-2.5 text-[13px] text-[color:var(--detail-text,#364658)] outline-none transition-colors placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)]';
const secondary = 'inline-flex h-8 items-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3.5 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]';
const primary = 'inline-flex h-8 items-center rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3.5 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#2d6ca0)] disabled:cursor-not-allowed disabled:bg-[color:var(--border-color-hover,#B6C2D5)]';

function Dialog({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer: ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);
  return createPortal(
    <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/40 p-6">
      <div className="w-[440px] max-w-full rounded-lg bg-[color:var(--page-background-color,#fff)] shadow-2xl">
        <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-4">
          <h2 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="flex size-8 flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)]"><X size={18} /></button>
        </div>
        <div className="px-5 pb-5">{children}</div>
        <div className="flex justify-end gap-2 border-t border-[color:var(--detail-border,#e5e7eb)] px-5 py-3">{footer}</div>
      </div>
    </div>,
    document.body,
  );
}

/** Save a portal's design as a template: one question, the template's name. */
export function SaveTemplateDialog({ portalName, onCancel, onSave }: {
  portalName: string; onCancel: () => void; onSave: (name: string) => void;
}) {
  const [name, setName] = useState(() => uniqueTemplateName(`${portalName} template`));
  const ready = !!name.trim();
  return (
    <Dialog
      title="Save as template"
      onClose={onCancel}
      footer={<>
        <button onClick={onCancel} className={secondary}>Cancel</button>
        <button onClick={() => ready && onSave(name.trim())} disabled={!ready} className={primary}>Save template</button>
      </>}
    >
      <p className="text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">
        Saves the design of “{portalName}” so a new portal can start from it. The portal’s name,
        address and sign-on are not part of the template.
      </p>
      <label className="mb-1 mt-4 block text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">Template name<span className="text-[color:var(--red-60,#EF4444)]"> *</span></label>
      <input
        autoFocus
        className={field}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && ready) onSave(name.trim()); }}
        placeholder="Template name"
      />
    </Dialog>
  );
}

/** Asked before a template replaces what is on the page. */
export function ApplyTemplateDialog({ name, onCancel, onApply }: { name: string; onCancel: () => void; onApply: () => void }) {
  return (
    <Dialog
      title={`Use “${name}”?`}
      onClose={onCancel}
      footer={<>
        <button onClick={onCancel} className={secondary}>Cancel</button>
        <button onClick={onApply} className={primary}>Use template</button>
      </>}
    >
      <p className="text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">
        This replaces everything on the page — the banner, every section and the theme — with the
        template’s design. The portal’s name, address and sign-on stay as they are. It cannot be undone.
      </p>
    </Dialog>
  );
}

/* ── the editor's Templates panel ─────────────────────────────────────────────
 *
 * Every template a portal can take — the saved ones first, then the product's — in the two layouts
 * Zeni asked to compare: V1 = two to a row, V2 = one to a row with its description. The pick is
 * remembered (localStorage `portalTemplatesPanelUi`). */

type PanelUi = 'v1' | 'v2';
const UI_KEY = 'portalTemplatesPanelUi';
/* ⚠️ V1 is FINAL (Zeni, 9 Dec 2026): two templates to a row. The switch is hidden and a stored pick is
   ignored; V2 stays built, and `null` here brings the switch back. */
const FINAL_UI: PanelUi | null = 'v1';
const readUi = (): PanelUi => {
  if (FINAL_UI) return FINAL_UI; try { return localStorage.getItem(UI_KEY) === 'v2' ? 'v2' : 'v1'; } catch { return 'v1'; } };

interface Entry { key: string; name: string; desc: string; tags: string[]; thumb: ReactNode; pick: TemplatePick; badge?: string }

export function PortalTemplatesPanel({ current, onApply }: {
  /** How the open portal was started, to mark the template it is on. */
  current: { start?: 'blank' | 'template'; source: string };
  onApply: (t: TemplatePick) => void;
}) {
  const saved = useSavedTemplates();
  const [ui, setUi] = useState<PanelUi>(readUi);
  const [q, setQ] = useState('');
  const [asking, setAsking] = useState<Entry | null>(null);
  const pickUi = (v: PanelUi) => { setUi(v); try { localStorage.setItem(UI_KEY, v); } catch { /* not stored */ } };

  const builtIn = VISIBLE_TEMPLATES();
  /* Which built-in entry the page is on: a visible template by name, else the default — and neither
     for a page started blank. */
  const onTemplate = current.start === 'template' ? builtIn.find((t) => t.name === current.source) : undefined;
  const currentKey = current.start === 'blank' ? '' : onTemplate ? onTemplate.id : 'default';

  const mine: Entry[] = saved.map((t) => ({
    key: t.id, name: t.name, desc: `Saved from ${t.fromPortal} by ${t.savedBy}`, tags: [],
    thumb: <StartThumb start={t.start} source={t.source} />, pick: t,
  }));
  const product: Entry[] = [
    { key: 'default', name: 'Support Portal', desc: 'The default portal: banner and search, action cards, services and the requester’s own work.', tags: [], thumb: <PortalThumb />, pick: null, badge: 'DEFAULT' },
    ...builtIn.map((t) => ({
      key: t.id, name: t.name, desc: t.desc, tags: industriesOf(t).map(industryChip),
      thumb: <TemplateArt layout={t.layout} accent={t.accent} />, pick: t as TemplatePick,
    })),
  ];
  const match = (e: Entry) => !q.trim() || e.name.toLowerCase().includes(q.trim().toLowerCase());
  const groups = [
    { title: 'Saved Templates', rows: mine.filter(match), empty: saved.length ? '' : 'No saved templates yet. Save a portal as a template from its card on the Support Portal page.' },
    { title: 'Motadata Templates', rows: product.filter(match), empty: '' },
  ];
  const none = groups.every((g) => !g.rows.length) && !!q.trim();

  const card = (e: Entry) => {
    const on = !isSavedTemplate(e.pick) && e.key === currentKey;
    return (
      <div
        key={e.key}
        className={`group/tpl flex flex-col overflow-hidden rounded-lg border bg-[color:var(--page-background-color,#fff)] transition-colors ${on ? 'border-[color:var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--detail-border,#E5E7EB)] hover:border-[color:var(--border-color-hover,#CBD5E1)]'}`}
      >
        <div className={`relative w-full flex-shrink-0 overflow-hidden bg-[linear-gradient(180deg,#F7F9FC_0%,#EEF2F7_100%)] ${ui === 'v1' ? 'h-[92px] p-1.5' : 'h-[168px] p-3'}`}>
          <div className="size-full overflow-hidden rounded-[3px]">{e.thumb}</div>
          {e.badge && ui === 'v2' && (
            <span className="absolute left-2 top-2 rounded bg-[color:var(--page-background-color,#fff)]/95 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-[color:var(--detail-accent,#3D8BD0)] shadow-[0_1px_2px_rgba(16,24,40,0.08)]">{e.badge}</span>
          )}
          {on && (
            <span title="This portal is on this template" className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-[color:var(--primary-button-bg,#3D8BD0)] text-[color:var(--primary-button-text,#fff)]"><Check size={12} /></span>
          )}
          <div data-tpl-hover="" className="absolute inset-0 flex items-center justify-center bg-[color:var(--tooltip-background-color,#0F172A)]/[0.12] opacity-0 transition-opacity duration-150 group-hover/tpl:opacity-100 group-focus-within/tpl:opacity-100">
            <button data-tpl-use="" onClick={() => setAsking(e)} className={`${primary} ${ui === 'v1' ? '!h-7 !px-2.5 !text-[12px]' : ''}`}>Use template</button>
          </div>
        </div>
        {ui === 'v1' ? (
          <p title={e.name} className="truncate border-t border-[color:var(--detail-border-soft,#F0F2F5)] px-2 py-1.5 text-[12px] font-medium text-[color:var(--detail-text,#364658)]">{e.name}</p>
        ) : (
          <div className="border-t border-[color:var(--detail-border-soft,#F0F2F5)] px-3 py-2.5">
            <p className="truncate text-[13px] font-semibold text-[color:var(--page-text-color,#1E293B)]">{e.name}</p>
            <p className="mt-0.5 line-clamp-2 text-[12px] leading-[1.5] text-[color:var(--detail-text-muted,#7B8FA5)]">{e.desc}</p>
            {e.tags.length > 0 && (
              <p className="mt-2 flex flex-wrap gap-1">
                {e.tags.map((t) => (
                  <span key={t} className="rounded-md bg-[color:var(--detail-segment-active-bg,#F1F5F9)] px-1.5 py-0.5 text-[11px] font-medium text-[color:var(--detail-text-secondary,#64748B)]">{t}</span>
                ))}
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-shrink-0 items-center gap-2 px-4 pb-3">
        <div className="relative min-w-0 flex-1">
          <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search templates" className={`${field} !h-8 !pl-8`} />
        </div>
        {/* The two layouts to compare — V1 two to a row, V2 one to a row. */}
        {!FINAL_UI && <span className="pill-track flex-shrink-0">
          <button aria-pressed={ui === 'v1'} onClick={() => pickUi('v1')} title="Two templates in a row">V1</button>
          <button aria-pressed={ui === 'v2'} onClick={() => pickUi('v2')} title="One template in a row">V2</button>
        </span>}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
        {none && <p className="pt-8 text-center text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">No template matches “{q.trim()}”.</p>}
        {!none && groups.map((g) => (g.rows.length || g.empty) ? (
          <section key={g.title} className="mb-8 last:mb-0">
            <h3 className="mb-2.5 flex items-center gap-1.5 text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">
              {g.title}
              <span className="font-normal text-[color:var(--detail-text-faint,#9CA3AF)]">{g.rows.length}</span>
            </h3>
            {g.rows.length
              ? <div className={ui === 'v1' ? 'grid grid-cols-2 gap-2.5' : 'grid grid-cols-1 gap-3'}>{g.rows.map(card)}</div>
              : <p className="rounded-lg border border-dashed border-[color:var(--detail-border,#D9E0EA)] px-3 py-3 text-[12px] leading-[1.5] text-[color:var(--detail-text-muted,#7B8FA5)]">{g.empty}</p>}
          </section>
        ) : null)}
      </div>

      {asking && (
        <ApplyTemplateDialog
          name={asking.name}
          onCancel={() => setAsking(null)}
          onApply={() => { const e = asking; setAsking(null); onApply(e.pick); }}
        />
      )}
    </div>
  );
}
