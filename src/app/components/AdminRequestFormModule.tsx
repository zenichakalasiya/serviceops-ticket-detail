import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Check, Copy, ExternalLink, Filter, GripVertical, Images, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';
import { DEFAULT_FORM_FIELDS, EVENT_OPTIONS, SEED_RULES, holdsValue, uid } from './formRuleData';
import type { FormField, FormRule, RuleApplies, RuleEvent, RuleExecution } from './formRuleData';
import { ToggleSwitch } from './FormRuleControls';
import { FormRuleEditor } from './FormRuleEditor';
import { AdminFormBuilder } from './AdminFormBuilder';
import { FormStudio } from './FormStudio';
import { conflictCount } from './formRuleEngine';
import { AdminFormRuleMatrix } from './AdminFormRuleMatrix';
import { FormRuleIllustrations } from './FormRuleIllustrations';
import { useFormRuleRelease } from './formRuleRelease';
import { useFormStudioUi } from './formStudioUi';

/** The illustrations page lives at #/admin/request-form-rules/illustrations (Zeni, 19 Oct 2026). */
const ILLUS_HASH = '#/admin/request-form-rules/illustrations';
const onIllusHash = () => location.hash === ILLUS_HASH;

/* Request Form Management — Admin › Request Management. One page, two inline tabs: the FORM (what
 * is on it) and its RULES (how it behaves). Both nav rows — Request Form and Request Form Rule —
 * land here on their own tab, so the two can't become two pages about one form.
 *
 * Rules run TOP TO BOTTOM, so the listing's order is the execution order and the number in front
 * of each name is its position. Dragging a row reorders it; while the list is searched or filtered
 * the handle is disabled, because "move above the row you can see" would really mean "move above
 * a row you can't". */

export type RequestFormTab = 'builder' | 'rules';

const inputCls = 'h-9 w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] pl-9 pr-8 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]';
const iconBtn = 'flex size-8 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] hover:text-[color:var(--detail-text,#364658)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent';

const stamp = () => {
  const d = new Date();
  const date = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  return `${date} ${time}`;
};

interface Filters { applies: RuleApplies[]; event: RuleEvent[]; execution: RuleExecution[]; status: ('Enabled' | 'Disabled')[] }
const NO_FILTERS: Filters = { applies: [], event: [], execution: [], status: [] };

const FILTER_GROUPS: { key: keyof Filters; label: string; options: string[] }[] = [
  { key: 'applies', label: 'Applies to', options: ['Requesters', 'Technicians', 'All Users'] },
  { key: 'event', label: 'Event', options: EVENT_OPTIONS.map((e) => e.value) },
  { key: 'execution', label: 'Execution', options: ['On Create', 'On Edit', 'On Create and Edit'] },
  { key: 'status', label: 'Status', options: ['Enabled', 'Disabled'] },
];

function FilterPopover({ anchor, filters, onChange, onClose }: {
  anchor: HTMLElement; filters: Filters; onChange: (f: Filters) => void; onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const r = anchor.getBoundingClientRect();
  useEffect(() => {
    const down = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node) && !anchor.contains(e.target as Node)) onClose(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  }, [anchor, onClose]);
  const toggle = (k: keyof Filters, v: string) => {
    const cur = filters[k] as string[];
    onChange({ ...filters, [k]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] });
  };
  return createPortal(
    <div ref={ref} style={{ left: r.left, top: r.bottom + 6 }} data-popup="" className="fixed z-[10060] w-[320px] rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] shadow-lg">
      <div className="max-h-[400px] space-y-4 overflow-y-auto p-4">
        {FILTER_GROUPS.map((g) => (
          <div key={g.key}>
            <div className="mb-2 text-[12px] font-medium text-[color:var(--detail-text-muted,#7B8FA5)]">{g.label}</div>
            <div className="flex flex-wrap gap-1.5">
              {g.options.map((o) => {
                const on = (filters[g.key] as string[]).includes(o);
                const label = g.key === 'event' ? EVENT_OPTIONS.find((e) => e.value === o)!.value : o;
                return (
                  <button key={o} type="button" onClick={() => toggle(g.key, o)}
                    className={`h-7 rounded border px-2.5 text-[12px] transition-colors ${on ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-pill-bg,#EBF5FF)] font-medium text-[color:var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--default-button-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]'}`}>
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-[color:var(--detail-border,#E5E7EB)] px-4 py-2.5">
        <button type="button" onClick={() => onChange(NO_FILTERS)} className="text-[13px] font-medium text-[color:var(--detail-text-secondary,#64748B)] hover:text-[color:var(--detail-text,#364658)]">Clear all</button>
        <button type="button" onClick={onClose} className="h-8 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3 text-[13px] font-medium text-[color:var(--on-fill,#fff)] hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] hover:[--on-fill:var(--primary-button-text,#fff)]">Done</button>
      </div>
    </div>,
    document.body,
  );
}

/** The V2 listing's All / Enabled / Disabled menu (dev build, Zeni 10 Dec 2026). */
function StatusMenu({ anchor, value, onPick, onClose }: { anchor: HTMLElement; value: string; onPick: (v: 'All' | 'Enabled' | 'Disabled') => void; onClose: () => void }) {
  const r = anchor.getBoundingClientRect();
  useEffect(() => {
    const down = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('[data-status-menu]') && !anchor.contains(e.target as Node)) onClose(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', down); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  }, [anchor, onClose]);
  return createPortal(
    <div data-status-menu style={{ position: 'fixed', top: r.bottom + 4, left: r.left }} className="z-[10060] w-[160px] rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-lg">
      {(['All', 'Enabled', 'Disabled'] as const).map((o) => (
        <button key={o} type="button" onClick={() => onPick(o)} className="flex h-8 w-full items-center justify-between px-3 text-left text-[13px] text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">
          {o}{value === o && <Check size={14} className="text-[color:var(--detail-accent,#3D8BD0)]" />}
        </button>
      ))}
    </div>,
    document.body,
  );
}

export function AdminRequestFormModule({ tab, onTab, onEditor, openRuleId }: {
  /** Open this rule's editor on arrival, on the Build step — a deep link from another tab. */
  openRuleId?: string;
  tab: RequestFormTab;
  onTab: (t: RequestFormTab) => void;
  /** The editor takes the whole pane, so the admin sidebar stands down while it is open. */
  onEditor?: (open: boolean) => void;
}) {
  /* The request form opens as the product ships it (Zeni, 10 Dec 2026, matched to the dev build): every
     field full width, one per row, and NO opening sections; REQUEST_SECTIONS is no longer injected. Sections
     an admin adds still hold no value, so the rule editor and the matrix only ever see fields.filter(holdsValue). */
  const [fields, setFields] = useState<FormField[]>(() => DEFAULT_FORM_FIELDS);
  const [rules, setRules] = useState<FormRule[]>(SEED_RULES);
  const builderUi = useFormStudioUi();
  /** Builder V2 puts its Build / Preview / Save draft / Publish here, beside the page heading. */
  const [toolbarSlot, setToolbarSlot] = useState<HTMLDivElement | null>(null);
  const [statusSlot, setStatusSlot] = useState<HTMLSpanElement | null>(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const filterBtn = useRef<HTMLButtonElement>(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  /** 'new' = creating; a rule id = editing that rule; null = the listing. */
  const [editing, setEditing] = useState<string | null>(() => (openRuleId && SEED_RULES.some((r) => r.id === openRuleId) ? openRuleId : null));
  /** A rule reached by a deep link opens on step 2 (the rule builder); everything else on step 1. */
  const [startStep, setStartStep] = useState(() => (openRuleId ? 1 : 0));
  /* Once that editor closes, the address goes back to the listing so a refresh does not reopen it. */
  /** Set when the editor was opened from a Form Builder field — that field arrives as a condition. */
  const [prefill, setPrefill] = useState<string | undefined>();
  const closeEditor = () => {
    setEditing(null);
    setPrefill(undefined);
    setStartStep(0);
    if (/#\/admin\/request-form-rules\/./.test(location.hash)) history.replaceState(null, '', '#/admin/request-form-rules');
  };
  /* The illustrations page. Opened from the editor it sits OVER the editor (kept mounted, so the draft
     survives) with its own address; back returns to the editor. The address is the one source, so the
     browser's back button closes it too. */
  const [illus, setIllus] = useState(onIllusHash);
  const pushedIllus = useRef(false);
  useEffect(() => {
    const sync = () => { setIllus(onIllusHash()); if (!onIllusHash()) pushedIllus.current = false; };
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => { window.removeEventListener('hashchange', sync); window.removeEventListener('popstate', sync); };
  }, []);
  const openIllus = () => { history.pushState(null, '', ILLUS_HASH); pushedIllus.current = true; setIllus(true); };
  const closeIllus = () => {
    if (pushedIllus.current) { history.back(); return; }
    history.replaceState(null, '', '#/admin/request-form-rules');
    setIllus(false);
  };
  const illusPage = illus ? <FormRuleIllustrations onBack={closeIllus} /> : null;
  const [pendingDelete, setPendingDelete] = useState<FormRule | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  /** J · the field matrix is a view of the rules, not its own nav destination, so it is local state. Its tab was REMOVED (5 Oct 2026, Zeni); the view stays built — add ['matrix', 'Field Matrix'] back to the tab list to restore it. */
  const [matrix, setMatrix] = useState(false);
  const view: RequestFormTab | 'matrix' = matrix ? 'matrix' : tab;
  const [overId, setOverId] = useState<string | null>(null);

  useEffect(() => { onEditor?.(editing !== null); }, [editing, onEditor]);
  useEffect(() => () => onEditor?.(false), [onEditor]);

  /* V2 (Zeni, 26 Oct 2026): the backend cannot measure conflicts on load, so the listing shows no conflict
     tags until "Check conflicts" is pressed — that SHORTLISTS the rules with conflicts and tags them. V1
     keeps the live tags on every row. */
  const release = useFormRuleRelease();
  const [conflictCheck, setConflictCheck] = useState<'idle' | 'loading' | 'done'>('idle');
  useEffect(() => { setConflictCheck('idle'); if (release === 'v2') { setFilters(NO_FILTERS); setFilterOpen(false); } }, [release]);
  const runConflictCheck = () => {
    setConflictCheck('loading');
    window.setTimeout(() => {
      const n = rules.filter((r) => conflictCount(r, rules, fields) > 0).length;
      if (!n) { setConflictCheck('idle'); toast.success('No conflicts found between your rules'); return; }
      setConflictCheck('done'); setPage(1);
    }, 700);
  };
  /* Check conflicts TAGS the rules in place, in the full list (Zeni, 10 Dec 2026, from the dev build); it no
     longer shortlists them. The chip keeps the count and its X takes the tags away again. */
  const checked = release === 'v2' && conflictCheck === 'done';
  const shortlist = false;
  const showTags = release === 'v1' || checked;
  /** Rows ticked in the checkbox column (the dev build has one). No bulk action is drawn yet. */
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [statusOpen, setStatusOpen] = useState(false);
  const statusBtn = useRef<HTMLButtonElement>(null);

  const filterCount = Object.values(filters).reduce((n, v) => n + v.length, 0);
  const q = search.trim().toLowerCase();
  const rows = rules.filter((r) =>
    (!q || [r.name, r.applies, r.event, r.execution, ...r.tags].some((s) => s.toLowerCase().includes(q)))
    && (!filters.applies.length || filters.applies.includes(r.applies))
    && (!filters.event.length || filters.event.includes(r.event))
    && (!filters.execution.length || filters.execution.includes(r.execution))
    && (!filters.status.length || filters.status.includes(r.enabled ? 'Enabled' : 'Disabled'))
    && (!shortlist || conflictCount(r, rules, fields) > 0));
  const narrowed = !!q || filterCount > 0 || shortlist;
  const nWithConflicts = checked ? rules.filter((r) => conflictCount(r, rules, fields) > 0).length : 0;
  const totalPages = Math.ceil(rows.length / perPage) || 1;
  /* No pagination on the Form Rules listing (Zeni, 2 Dec 2026): order IS run order, so every rule shows. */
  const pageRows = rows;

  const reorder = (id: string, beforeId: string) => {
    if (id === beforeId) return;
    setRules((rs) => {
      const from = rs.findIndex((r) => r.id === id);
      const to = rs.findIndex((r) => r.id === beforeId);
      const next = [...rs];
      const [m] = next.splice(from, 1);
      next.splice(to, 0, m);
      return next;
    });
    toast.success('Execution order updated');
  };

  const duplicate = (r: FormRule) => {
    const copy: FormRule = { ...r, id: uid('rule'), name: `Copy of ${r.name}`, createdAt: stamp(), enabled: false, conflicts: 0 };
    setRules((rs) => { const i = rs.findIndex((x) => x.id === r.id); return [...rs.slice(0, i + 1), copy, ...rs.slice(i + 1)]; });
    toast.success('Rule duplicated — it starts disabled so it cannot fight the original');
  };

  if (editing !== null) {
    const current = editing === 'new' ? undefined : rules.find((r) => r.id === editing);
    return (
      <>
      {illusPage}
      <div style={{ display: illus ? 'none' : 'contents' }}>
      <FormRuleEditor
        key={editing + (prefill ?? '')}
        prefillFieldId={prefill}
        onOpenIllustrations={openIllus}
        rule={current}
        rules={rules}
        onOpenRule={(id) => setEditing(id)}
        fields={fields.filter(holdsValue)}
        startStep={startStep}
        onCancel={closeEditor}
        onSave={(data) => {
          if (current) {
            setRules((rs) => rs.map((r) => (r.id === current.id ? { ...r, ...data } : r)));
            toast.success(`“${data.name}” updated`);
          } else {
            setRules((rs) => [...rs, { ...data, id: uid('rule'), createdAt: stamp(), enabled: true, conflicts: 0 }]);
            toast.success(`“${data.name}” created — it runs last, drag it up to run it earlier`);
          }
          closeEditor();
        }}
      />
      </div>
      </>
    );
  }

  if (illusPage) return illusPage;

  return (
    <div className="px-4 py-6">
      <div className="mb-1 flex items-start gap-4">
        <div className="min-w-0 flex-1">
        <h1 className="flex items-center gap-2 text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Request Form Management<span ref={setStatusSlot} className="inline-flex font-normal" /></h1>
        <p className="mt-1 text-[13px] leading-[1.6] text-[color:var(--detail-text-muted,#7B8FA5)]">
          Build the request form and the rule-based flows that route and act on requests.{' '}
          <button type="button" onClick={() => toast.success('Opening the setup guide')} className="inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--detail-accent,#3D8BD0)] hover:underline">
            View setup guide <ExternalLink size={12} />
          </button>
        </p>
        </div>
        {/* Vectors & icons gallery, for the dev handoff (Zeni, 2 Dec 2026) — the same page the rule editor opens. */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" onClick={openIllus} aria-label="Vectors and icons"
              className="flex size-8 flex-shrink-0 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)] hover:text-[color:var(--detail-text,#364658)]">
              <Images size={15} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Vectors &amp; icons — SVG, PNG, copy SVG / path</TooltipContent>
        </Tooltip>
        <div ref={setToolbarSlot} className="flex-shrink-0" />
      </div>

      {/* The product's inline tab strip — the one every detail page uses. */}
      <div className="mb-4 flex gap-2.5 border-b border-[color:var(--detail-border,#E5E7EB)]">
        {([['builder', 'Form Builder'], ['rules', 'Form Rules']] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => { setMatrix(false); onTab(id); }}
            className={`flex items-center gap-1.5 whitespace-nowrap border-b-2 px-2 py-3 text-[14px] font-medium transition-colors ${view === id ? 'border-[color:var(--tab-active-color,#3D8BD0)] text-[color:var(--tab-active-color,#3D8BD0)]' : 'border-transparent text-[color:var(--tab-inactive-color,#6b7280)] hover:border-[color:var(--default-button-border,#CBD5E1)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-text,#364658)]'}`}
          >
            {label}
            {<span className={`rounded-sm px-1.5 text-[11px] font-semibold ${view === id ? 'bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]' : 'bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text-secondary,#64748B)]'}`}>
              {id === 'builder' ? fields.filter(holdsValue).length : rules.length}
            </span>}
          </button>
        ))}
      </div>

      {view === 'matrix' ? (
        <AdminFormRuleMatrix rules={rules} fields={fields.filter(holdsValue)} onEditRule={(id) => setEditing(id)} />
      ) : tab === 'builder' ? (
        /* Builder V1 = the old product builder (AdminFormBuilder); V2–V4 are Form Studio. */
        /* The Request form ALWAYS uses the old builder (Zeni, 2 Dec 2026): Show Rules on every field, the
           field actions on its top right. Other admin forms keep V2 | V4. To bring Form Studio back here,
           put `builderUi === 'v1'` back in place of `true`, and 'request-form' back in Header's pill test. */
        true ? (
          <AdminFormBuilder fields={fields} onFields={setFields} rules={rules}
            onCreateRule={(id) => { setPrefill(id); setEditing('new'); }}
            onReuseRule={(ruleId, id) => { setPrefill(id); setStartStep(1); setEditing(ruleId); }} />
        ) :
        <div className="-mx-4 -mb-6 -mt-4 h-[calc(100vh-56px-124px)] min-h-[520px]">
          <FormStudio title="Request Form" noun="request" fields={fields} onFields={setFields} toolbarSlot={toolbarSlot} statusSlot={statusSlot}
            rulesUsing={(id) => rules.filter((r) => r.groups.some((g) => g.conditions.some((c) => c.fieldId === id)) || r.actions.some((a) => a.fieldIds.includes(id))).length} />
        </div>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <div className="relative w-[280px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)]" size={15} />
              <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Select field to search..." className={inputCls} />
              {search && (
                <button type="button" onClick={() => { setSearch(''); setPage(1); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)] hover:text-[color:var(--detail-text,#364658)]"><X size={15} /></button>
              )}
            </div>
            {/* V2: an All / Enabled / Disabled filter, as the dev build has it (Zeni, 10 Dec 2026). */}
            {release === 'v2' && <button ref={statusBtn} type="button" onClick={() => setStatusOpen((o) => !o)}
              className={`inline-flex h-9 items-center gap-1.5 rounded border px-3 text-[13px] transition-colors ${filters.status.length ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-pill-bg,#EBF5FF)] font-medium text-[color:var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--default-button-border,#d1d5db)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]'}`}>
              {filters.status[0] ?? 'All'} <Filter size={13} />
            </button>}
            {statusOpen && statusBtn.current && (
              <StatusMenu anchor={statusBtn.current} value={filters.status[0] ?? 'All'} onClose={() => setStatusOpen(false)}
                onPick={(v) => { setFilters({ ...NO_FILTERS, status: v === 'All' ? [] : [v] }); setStatusOpen(false); }} />
            )}
            {release === 'v1' && <button
              ref={filterBtn}
              type="button"
              onClick={() => setFilterOpen((o) => !o)}
              className={`inline-flex h-9 items-center gap-1.5 rounded border px-3 text-[13px] transition-colors ${filterCount ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-pill-bg,#EBF5FF)] font-medium text-[color:var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--default-button-border,#d1d5db)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]'}`}
            >
              {filterCount ? `${filterCount} filter${filterCount > 1 ? 's' : ''}` : 'All'} <Filter size={13} />
            </button>}
            {release === 'v1' && filterCount > 0 && (
              <button type="button" onClick={() => setFilters(NO_FILTERS)} className="text-[13px] font-medium text-[color:var(--detail-text-secondary,#64748B)] hover:text-[color:var(--detail-text,#364658)]">Clear</button>
            )}
            {/* V2: the conflicts control sits on the RIGHT, beside Create (Zeni, 27 Oct 2026). */}
            {release === 'v2' && <div className="ml-auto">{checked ? (
              <span className="inline-flex h-9 items-center gap-2 rounded border border-[color:var(--request-form-red-border,var(--red-20,#FECACA))] bg-[color:var(--detail-tag-danger-bg,#FEF2F2)] pl-3 pr-1.5 text-[13px] font-medium text-[color:var(--detail-tag-danger-text,#DC2626)]">
                <AlertTriangle size={14} /> {nWithConflicts} rule{nWithConflicts === 1 ? '' : 's'} with conflicts
                <button type="button" onClick={() => { setConflictCheck('idle'); setPage(1); }} title="Hide the conflict tags" aria-label="Hide the conflict tags"
                  className="flex size-6 items-center justify-center rounded text-[color:var(--detail-tag-danger-text,#DC2626)] transition-colors hover:bg-[color:var(--detail-tag-danger-bg,#FEE2E2)]"><X size={14} /></button>
              </span>
            ) : (
              /* Noticeable but calm (Zeni, 26 Oct 2026 — the filled badge + pulsing dot read as critical): a white
                 button with a soft red border, a bare red warning icon and red text; a faint red tint on hover. */
              <button type="button" onClick={runConflictCheck} disabled={conflictCheck === 'loading'}
                className="inline-flex h-9 items-center gap-1.5 rounded border border-[color:var(--request-form-red-border,var(--red-20,#F5C2C2))] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] font-medium transition-colors hover:border-[color:var(--request-form-red-border-strong,var(--red-30,#EFA3A3))] hover:bg-[color:var(--detail-tag-danger-bg,#FEF6F6)] disabled:cursor-wait disabled:opacity-80">
                {conflictCheck === 'loading' ? <Loader2 size={14} className="animate-spin text-[color:var(--detail-tag-danger-text,#DC2626)]" /> : <AlertTriangle size={14} className="text-[color:var(--detail-tag-danger-text,#DC2626)]" />}
                <span className="text-[color:var(--detail-tag-danger-text,#B42318)]">{conflictCheck === 'loading' ? 'Checking conflicts…' : 'Check conflicts'}</span>
              </button>
            )}</div>}
            <button type="button" onClick={() => setEditing('new')} className={(release === 'v1' ? 'ml-auto ' : '') + "inline-flex h-9 items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-4 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] hover:[--on-fill:var(--primary-button-text,#fff)]"}>
              <Plus size={15} /> Create Rule
            </button>
          </div>

          {/* -mx-4 cancels the page gutter, so every rule runs end to end across the pane; the
              cells carry their own 16px instead. */}
          <div className="-mx-4 overflow-x-auto">
            <table className="w-full min-w-[1040px] leading-5">
              <thead className="border-b border-[color:var(--detail-border,#e5e7eb)]">
                <tr>
                  <th className="w-10 py-2.5 pl-4 pr-0"><input type="checkbox" aria-label="Select all rules" className="size-[14px] align-middle"
                    checked={pageRows.length > 0 && pageRows.every((r) => picked.has(r.id))}
                    onChange={(e) => setPicked(e.target.checked ? new Set(pageRows.map((r) => r.id)) : new Set())} /></th>
                  {['Name', 'Rule Execution On', 'Rule Applicable For', 'Rule Event', 'Created Date', 'Enabled', 'Actions'].map((h) => (
                    <th key={h} className="whitespace-nowrap px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[color:var(--detail-text,#364658)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
                {pageRows.length === 0 ? (
                  <tr><td colSpan={9} className="px-4 py-12 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">
                    {rules.length === 0 ? 'No form rules yet — create one to start shaping the request form.' : shortlist ? 'No rules with conflicts match your search or filters.' : 'No rules match your search or filters.'}
                  </td></tr>
                ) : pageRows.map((r) => {
                  const order = rules.findIndex((x) => x.id === r.id) + 1;
                  // Measured, not stored: the same engine the editor runs live.
                  const nConflicts = conflictCount(r, rules, fields);
                  return (
                    <tr
                      key={r.id}
                      draggable={!narrowed && dragId === r.id}
                      onDragStart={(e) => { e.dataTransfer.setData('text/plain', r.id); e.dataTransfer.effectAllowed = 'move'; }}
                      onDragOver={(e) => { if (dragId) { e.preventDefault(); setOverId(r.id); } }}
                      onDrop={(e) => { e.preventDefault(); if (dragId) reorder(dragId, r.id); setDragId(null); setOverId(null); }}
                      onDragEnd={() => { setDragId(null); setOverId(null); }}
                      className={`group transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)] ${dragId === r.id ? 'opacity-40' : ''} ${overId === r.id && dragId !== r.id ? 'shadow-[inset_0_2px_0_var(--detail-accent,#3D8BD0)]' : ''}`}
                    >
                      <td className="py-4 pl-4 pr-0 align-top"><input type="checkbox" aria-label={`Select ${r.name}`} className="mt-[5px] size-[14px]"
                        checked={picked.has(r.id)} onChange={(e) => setPicked((p) => { const n = new Set(p); if (e.target.checked) n.add(r.id); else n.delete(r.id); return n; })} /></td>
                      <td className="relative w-[340px] px-4 py-4">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="absolute left-0 top-1/2 flex -translate-y-1/2">
                              <button
                                type="button"
                                disabled={narrowed}
                                onMouseDown={() => !narrowed && setDragId(r.id)}
                                onMouseUp={() => setDragId(null)}
                                className={`${iconBtn} !h-7 !w-4 cursor-grab text-[color:var(--detail-text-faint,#98A2B3)] opacity-0 group-hover:opacity-100 focus:opacity-100 active:cursor-grabbing`}
                              ><GripVertical size={14} /></button>
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>{narrowed ? (shortlist ? 'Show all rules to change the execution order' : 'Clear the search and filters to change the execution order') : 'Drag to change the execution order'}</TooltipContent>
                        </Tooltip>
                        {/* The name WRAPS (dev build, Zeni 10 Dec 2026) on a roomier line so two lines breathe, and the conflict
                            tag follows the last word rather than holding a slot of its own. */}
                        <div className="text-[13px] leading-6">
                          <span role="button" tabIndex={0} onClick={() => setEditing(r.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setEditing(r.id); } }} className="cursor-pointer text-left text-[13px] leading-6 font-medium text-[color:var(--detail-text,#364658)] hover:text-[color:var(--detail-accent,#3D8BD0)]">
                            <span className="mr-1 tabular-nums text-[color:var(--detail-text-muted,#7B8FA5)]">{order}.</span>{r.name}
                          </span>
                          {showTags && nConflicts > 0 && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="ml-2 inline-block cursor-help whitespace-nowrap rounded-sm bg-[color:var(--detail-tag-danger-bg,#FEF2F2)] px-1.5 py-px text-[11px] leading-4 font-medium text-[color:var(--detail-tag-danger-text,#DC2626)]">{nConflicts} conflict{nConflicts > 1 ? 's' : ''}</span>
                              </TooltipTrigger>
                              <TooltipContent>Acts on the same fields as other rules in a different way</TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[13px] text-[color:var(--detail-text,#364658)]">{r.execution}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-[13px] text-[color:var(--detail-text,#364658)]">{r.applies}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-[13px] text-[color:var(--detail-text,#364658)]">{r.event}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-[13px] text-[color:var(--detail-text,#364658)]">{r.createdAt.replace(/^[A-Z][a-z]{2}, /, '')}</td>
                      <td className="px-4 py-4">
                        <ToggleSwitch
                          on={r.enabled}
                          title={r.enabled ? 'Enabled — switch off to stop this rule running' : 'Disabled — switch on to run this rule'}
                          onChange={(enabled) => {
                            setRules((rs) => rs.map((x) => (x.id === r.id ? { ...x, enabled } : x)));
                            toast.success(`“${r.name}” ${enabled ? 'enabled' : 'disabled'}`);
                          }}
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-[10px]">
                        <div className="flex items-center gap-0.5">
                          <button type="button" onClick={() => duplicate(r)} title="Duplicate" className={iconBtn}><Copy size={15} /></button>
                          <button type="button" onClick={() => setEditing(r.id)} title="Edit" className={iconBtn}><Pencil size={15} /></button>
                          <button type="button" onClick={() => setPendingDelete(r)} title="Delete" className={`${iconBtn} hover:!bg-[color:var(--detail-tag-danger-bg,#FEF2F2)] hover:!text-[color:var(--detail-tag-danger-text,#DC2626)]`}><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filterOpen && filterBtn.current && (
            <FilterPopover anchor={filterBtn.current} filters={filters} onChange={(f) => { setFilters(f); setPage(1); }} onClose={() => setFilterOpen(false)} />
          )}
        </>
      )}

      {pendingDelete && (
        <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/30" onMouseDown={() => setPendingDelete(null)}>
          <div className="w-[420px] rounded-lg bg-[color:var(--page-background-color,#fff)] p-5 shadow-xl" onMouseDown={(e) => e.stopPropagation()}>
            <h3 className="text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">Delete “{pendingDelete.name}”?</h3>
            <p className="mt-1.5 text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">The form stops applying this rule straight away. To pause it instead, switch it off.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setPendingDelete(null)} className="h-9 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-4 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]">Cancel</button>
              <button
                type="button"
                onClick={() => { setRules((rs) => rs.filter((x) => x.id !== pendingDelete.id)); toast.success(`“${pendingDelete.name}” deleted`); setPendingDelete(null); }}
                className="h-9 rounded bg-[color:var(--red-60-fill,#DC2626)] px-4 text-[13px] font-medium text-[color:var(--on-fill,#fff)] hover:bg-[color:var(--red-70-fill,#B91C1C)]"
              >Delete rule</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
