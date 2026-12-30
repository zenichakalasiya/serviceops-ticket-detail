/* Vulnerability (New) — the pieces every screen of the module shares: priority / severity marks,
 * the detail-page shell (the product's drawer: open-item tabs, header with ID pill + KPI strip,
 * underline tabs, a Properties panel of collapsible cards), the side-panel shell, and the tab
 * toolbar + table chrome the detail tabs draw their lists with.
 *
 * Nothing here is new design: the shell is the Compliance detail page's, the side panel is the
 * "View rule results" panel's, the toolbar is ComplianceTabFilter. */
import { useEffect, useRef, useState } from 'react';
import { PrioBars } from './PrioBars';
import { ColumnFilterSearch, useColumnFilter } from '../ColumnFilterSearch';
import type { ColumnCondition, ColumnField } from '../ColumnFilterSearch';
import { Paginated } from '../Paginated';
import { NoMatch } from '../ComplianceTabFilter';
import { createContext, useContext } from 'react';
import { ArrowLeft, Check, ChevronDown, Eye, FileText, LayoutGrid, List as ListIcon, Search, Wrench, X } from 'lucide-react';
import { OsBadge } from '../OsBadge';
import type { LucideIcon } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { DrawerTabStrip } from '../DrawerTabStrip';
import { MinimizedDrawerRail } from '../MinimizedDrawerRail';
import { HeaderIdPill } from '../HeaderIdPill';
import { HeaderKpiRow } from '../HeaderKpiRow';
import type { HeaderKpiItem } from '../HeaderKpiRow';
import { PRIO_COLOR, PRIO_NAME, PRIO_TONE, sevLabel } from './vmConst';
import { SeverityCell } from '../columnLooks';
import { ExportButton, exportTable } from '../ComplianceEndpointPanel';
import { OvRoot } from '../OverviewWidget';
import type { Prio } from './vmConst';

/* ── marks ─────────────────────────────────────────────────────────────────── */
export function PrioPill({ p, short }: { p: Prio; short?: boolean }) {
  const t = PRIO_TONE[p];
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-sm px-1.5 py-0.5 text-[12px] font-medium" style={{ backgroundColor: t.bg, color: t.text }} title={`${p} · ${PRIO_NAME[p]}`}>
      {p}
    </span>
  );
}
/* Priority = the V6 signal bars everywhere in the module (Zeni, 1 Dec 2026) — see PrioBars. */
export function PrioDot({ p }: { p: Prio }) {
  return <PrioBars p={p} title={`${p} · ${PRIO_NAME[p]}`} />;
}
export function SevDot({ s }: { s: string }) {
  const l = sevLabel(s);
  if (!l) return <span className="text-[13px] text-[color:var(--input-placeholder-color,#B6C0CC)]">—</span>;
  /* One severity look (SeverityCell), Zeni 22 Dec 2026 */
  return <span className="inline-flex"><SeverityCell label={l} /></span>;
}
/* The CVSS card's four tones: Critical red · High orange · Medium yellow · Low green. */
/* Critical red · High orange · Medium yellow · Low green (Zeni) — plain hex: a theme token for 'danger' turned High red too */
export const cvssColor = (n: number) => (n >= 9 ? 'var(--vm-p0,var(--red-60,#D92D20))' : n >= 7 ? 'var(--vm-p1,var(--orange-65,#EA580C))' : n >= 4 ? 'var(--vm-p2,var(--yellow-70,#CA8A04))' : n > 0 ? 'var(--vm-p3,var(--green-60,#16A34A))' : 'var(--detail-text-faint,#94A3B8)');
export function Cvss({ n }: { n: number }) {
  return <span className="text-[13px] font-semibold tabular-nums" style={{ color: cvssColor(n) }}>{n > 0 ? n.toFixed(1) : '—'}</span>;
}
/** A small tag beside an id ("KEV", "Zero-day"). */
export function Tag({ children, tone = 'red', title }: { children: React.ReactNode; tone?: 'red' | 'dark' | 'grey' | 'green' | 'amber'; title?: string }) {
  const cls = { red: 'bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] text-[color:var(--detail-tag-danger-text,#B42318)]', dark: 'bg-[color:var(--detail-tag-danger-bg,#FEE4E2)] text-[color:var(--detail-tag-danger-text,#912018)]', grey: 'bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text-secondary,#64748B)]', green: 'bg-[color:var(--detail-tag-success-bg,#ECFDF3)] text-[color:var(--detail-tag-success-text,#15803D)]', amber: 'bg-[color:var(--detail-tag-warning-bg,#FFFAEB)] text-[color:var(--detail-tag-warning-text,#B54708)]' }[tone];
  return <span title={title} className={`inline-flex flex-shrink-0 items-center rounded-sm px-1.5 py-0.5 text-[11px] font-medium ${cls}`}>{children}</span>;
}
/** The blue ID pill. With `onClick` it is a link to that record's own page. */
export function IdLink({ id, onClick, title }: { id: string; onClick?: () => void; title?: string }) {
  const cls = 'flex-shrink-0 whitespace-nowrap tf-idpill rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-1.5 py-0.5 text-[12px] font-semibold text-[color:var(--id-pill-text,var(--detail-accent,#3D8BD0))]';
  if (!onClick) return <span className={cls}>{id}</span>;
  return <button type="button" title={title ?? `Open ${id}`} onClick={(e) => { e.stopPropagation(); onClick(); }} className={`${cls} transition-colors hover:bg-[color:var(--neutral-lighter,#d0e8f9)] hover:underline`}>{id}</button>;
}
/** The row CTA — the same outlined button as Compliance's "View rule results". */
/** A row's view action as an outlined ICON only (Zeni, 27 Nov 2026); the words ride in the tooltip. */
export function RowIcon({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <button type="button" aria-label={label} onClick={(ev) => { ev.stopPropagation(); onClick(); }} className="inline-flex size-7 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)] hover:text-[color:var(--detail-accent,#3D8BD0)]"><Eye size={14} /></button>
      </TooltipTrigger>
      <TooltipContent side="left">{label}</TooltipContent>
    </Tooltip>
  );
}
export function RowCta({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); onClick(); }} className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-2.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)] hover:text-[color:var(--detail-accent,#3D8BD0)]">
      {children}
    </button>
  );
}
export const th = 'px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[color:var(--detail-text,#364658)] whitespace-nowrap';
export const td = 'px-4 py-3 text-[13px] text-[color:var(--detail-text,#364658)]';
export const tdMuted = 'px-4 py-3 text-[13px] text-[color:var(--detail-text-secondary,#64748B)]';
/* Versions, ranges and identifiers: Inter like everything else, with even-width digits. */
export const mono = 'tabular-nums';

/** A header KPI chip (label + value), the Compliance header's own shape. */
export function kpi(key: string, label: string, value: React.ReactNode, tip?: string, color?: string): HeaderKpiItem {
  const text = typeof value === 'string' || typeof value === 'number' ? String(value) : '';
  return {
    key, tip: tip ?? `${label}: ${text}`,
    node: (
      <span className="inline-flex items-center gap-1.5" title={tip}>
        <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{label}</span>
        <span className="inline-flex items-center gap-1 text-[13px] font-medium" style={{ color: color ?? 'var(--detail-text,#364658)' }}>{value}</span>
      </span>
    ),
  };
}

/* ── detail page shell ─────────────────────────────────────────────────────── */
export interface StackProps {
  activeAssetId: string;
  stackTabs?: { id: string; subject?: string }[];
  onCloseTab?: (id: string) => void;
  onTabChange?: (id: string) => void;
  onClose: () => void;
  stackWidth?: number;
  onStackWidthChange?: (w: number) => void;
  stackMinimized?: boolean;
  onStackMinimizedChange?: (m: boolean) => void;
  stackActiveTab?: string;
  onStackActiveTabChange?: (t: string) => void;
}
export interface ShellTab { id: string; label: string; count?: number }

/** The active content tab, remembered per open record by the drawer host. */
/** "Open this record on that tab": a listing sets it just before it opens the record (Impacted Endpoints → Affected Assets). */
const PENDING_TAB = new Map<string, string>();
export const openOnTab = (id: string, tab: string) => PENDING_TAB.set(id, tab);
export function useShellTab<T extends string>(stack: StackProps, tabs: ShellTab[], initial: T): [T, (t: T) => void] {
  const [local, setLocal] = useState<T>(initial);
  useEffect(() => {
    const id = stack.activeAssetId ?? '', want = PENDING_TAB.get(id);
    if (want) { PENDING_TAB.delete(id); setLocal(want as T); stack.onStackActiveTabChange?.(want); }
  }, [stack.activeAssetId]);
  const wanted = stack.stackActiveTab && tabs.some((t) => t.id === stack.stackActiveTab) ? (stack.stackActiveTab as T) : local;
  const tab = tabs.some((t) => t.id === wanted) ? wanted : (tabs[0]?.id as T);
  return [tab, (t: T) => { setLocal(t); stack.onStackActiveTabChange?.(t); }];
}

export function VmDetailShell({
  stack, idLabel, title, kpis, actions, tabs, tab, onTab, children, panelTitle, panelExtra, tabsRight, panel, overlay,
}: {
  stack: StackProps;
  idLabel: string;
  title: string;
  kpis: HeaderKpiItem[];
  actions?: React.ReactNode;
  tabs: ShellTab[];
  tab: string;
  onTab: (id: string) => void;
  children: React.ReactNode;
  panelTitle: string;
  /** Something beside the panel's title, at its right (a layout switch). */
  panelExtra?: React.ReactNode;
  /** Sits at the right end of the tab row (e.g. a version switch for the open tab). */
  tabsRight?: React.ReactNode;
  panel: React.ReactNode;
  /** Side panels opened from this page — rendered outside the drawer so they sit over it. */
  overlay?: React.ReactNode;
}) {
  const { activeAssetId, stackTabs, onCloseTab, onTabChange, onClose, stackWidth, onStackWidthChange, stackMinimized, onStackMinimizedChange } = stack;
  const [widthLocal, setWidthLocal] = useState(stackWidth ?? 99999);
  const full = (stackWidth ?? widthLocal) > 1080;
  const toggleFull = () => { const w = full ? 1080 : 99999; setWidthLocal(w); onStackWidthChange?.(w); };
  const items = stackTabs ?? [{ id: activeAssetId, subject: title }];
  if (stackMinimized) {
    return <MinimizedDrawerRail items={items} activeId={activeAssetId} onSelect={(id) => { onTabChange?.(id); onStackMinimizedChange?.(false); }} onRestore={() => onStackMinimizedChange?.(false)} />;
  }
  return (
    <>
      <div className={`fixed right-0 top-0 z-50 flex h-screen flex-col bg-[color:var(--page-background-color,#fff)] shadow-2xl ${full ? '' : 'border-l border-[color:var(--detail-border,#e5e7eb)]'}`} style={{ width: full ? '100vw' : 1080 }} data-drawer>
        <div className="flex items-center border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--detail-surface,#f9fafb)]">
          <DrawerTabStrip items={items} activeId={activeAssetId} onSelect={(id) => onTabChange?.(id)} onClose={(id) => onCloseTab?.(id)} />
          <button onClick={() => onStackMinimizedChange?.(true)} className="border-l border-[color:var(--default-button-border,#e5e7eb)] p-2 hover:bg-[color:var(--neutral-lighter,#e5e7eb)]" title="Minimize">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14" stroke="var(--detail-text,#364658)" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
          <button onClick={toggleFull} className="p-2 hover:bg-[color:var(--neutral-lighter,#e5e7eb)]" title={full ? 'Switch to small view' : 'Switch to full view'}>
            {full ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="4" y="8" width="12" height="12" rx="1.5" stroke="var(--detail-text,#364658)" strokeWidth="2" /><path d="M8 8V6.5A1.5 1.5 0 0 1 9.5 5H18A1.5 1.5 0 0 1 19.5 6.5V15A1.5 1.5 0 0 1 18 16.5H16" stroke="var(--detail-text,#364658)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="5" y="5" width="14" height="14" rx="1.5" stroke="var(--detail-text,#364658)" strokeWidth="2" /></svg>
            )}
          </button>
          <button onClick={onClose} className="p-2 hover:bg-[color:var(--neutral-lighter,#e5e7eb)]" title="Close"><X size={18} className="text-[color:var(--detail-text,#364658)]" /></button>
        </div>

        <div className="flex flex-shrink-0 items-start justify-between gap-4 border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] px-6 py-4">
          <div className="min-w-0 flex-1">
            <h1 className="flex min-w-0 items-center gap-2 text-[18px] font-semibold text-[color:var(--detail-text,#364658)]">
              <HeaderIdPill id={idLabel} />
              <span className="truncate" title={title}>{title}</span>
            </h1>
            <HeaderKpiRow items={kpis} gap="mt-[3px]" />
          </div>
          {actions && <div className="-my-[2.5px] flex flex-shrink-0 items-center gap-2">{actions}</div>}
        </div>

        <div className="flex min-h-0 flex-1">
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex flex-shrink-0 gap-2.5 overflow-x-clip border-b border-[color:var(--detail-border,#e5e7eb)] px-6">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTab(t.id)}
                  className={`-mb-px whitespace-nowrap border-b-2 px-2 py-3 text-[14px] font-medium transition-colors ${tab === t.id ? 'border-[color:var(--tab-active-color,#3D8BD0)] text-[color:var(--tab-active-color,#3D8BD0)]' : 'border-transparent text-[color:var(--tab-inactive-color,#6b7280)] hover:border-[color:var(--default-button-border,#CBD5E1)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]'}`}
                >
                  {t.label}
                  {t.count !== undefined && <span className="ml-1.5 rounded-full bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 text-[11px] font-semibold text-[color:var(--detail-accent,#3D8BD0)]">{t.count.toLocaleString()}</span>}
                </button>
              ))}
              {tabsRight && <div className="ml-auto flex items-center">{tabsRight}</div>}
            </div>
            <div className="@container min-h-0 flex-1 overflow-y-auto">{children}</div>
          </div>
          <aside className="flex w-[380px] flex-shrink-0 flex-col border-l border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
            <PanelBody title={panelTitle} extra={panelExtra}>{panel}</PanelBody>
          </aside>
        </div>
      </div>
      {overlay}
    </>
  );
}

/** A collapsible card of the Properties panel: label over value rows. Empty values are left out. */
/* ── The properties panel — the TICKET page's (Zeni, 27 Nov 2026): the title, a "Search fields…" box under
   it, then the cards, 12px apart. A card is a light-bordered box: an icon + a 13px title over its content,
   no rule under the header; fields read label-left / value-right with a fixed gap between rows.
   The search filters the fields of every card (a card with no match hides). */
const PanelQuery = createContext('');
function PanelBody({ title, extra, children }: { title: string; extra?: React.ReactNode; children: React.ReactNode }) {
  const [q, setQ] = useState('');
  return (
    <div data-props-panel="" className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
      <div className="sticky top-0 z-[5] bg-[color:var(--page-background-color,#fff)] pb-3 pt-3">
        <div className="mb-1.5 flex items-center justify-between gap-3"><h2 className="text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">{title}</h2>{extra}</div>
        <div className="flex items-center gap-2 rounded border border-[color:var(--detail-border,#DFE5ED)] px-2 py-1.5 focus-within:border-[color:var(--focus-color,#3D8BD0)]">
          <Search size={16} className="flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)]" />
          <input type="text" value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Search fields..." className="min-w-0 flex-1 bg-transparent text-[13px] text-[color:var(--detail-text,#364658)] outline-none placeholder:text-[color:var(--detail-text-muted,#7B8FA5)]" />
          {q && <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="text-[color:var(--detail-text-muted,#7B8FA5)] hover:text-[color:var(--detail-text,#364658)]"><X size={14} /></button>}
        </div>
      </div>
      <PanelQuery.Provider value={q.trim().toLowerCase()}><div className="space-y-3">{children}</div></PanelQuery.Provider>
    </div>
  );
}
const textOf = (v: React.ReactNode): string => (typeof v === 'string' || typeof v === 'number' ? String(v) : Array.isArray(v) ? v.map(textOf).join(' ') : v && typeof v === 'object' && 'props' in (v as any) ? textOf((v as any).props.children) : '');
export function PropCard({ title, rows, children, icon = true, defaultOpen = true, accent, titleIcon }: { title: string; rows?: [string, React.ReactNode][]; children?: React.ReactNode; icon?: boolean; /** false = starts collapsed. */ defaultOpen?: boolean; /** Highlight this card (the one to act on): its icon sits in a light-blue tile — the card itself stays plain. */ accent?: boolean; /** Replaces the default icon. */ titleIcon?: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const q = useContext(PanelQuery);
  const all = (rows ?? []).filter(([, v]) => v !== '' && v !== null && v !== undefined);
  const titleHit = !!q && title.toLowerCase().includes(q);
  const shown = q && !titleHit ? all.filter(([l, v]) => l.toLowerCase().includes(q) || textOf(v).toLowerCase().includes(q)) : all;
  if (!all.length && !children) return null;
  if (q && !titleHit && !shown.length) return null;
  const isOpen = open || !!q;
  return (
    <div data-prop-accent={accent ? '' : undefined} className={`rounded-lg border ${accent ? 'border-[color:var(--detail-accent-border,#BFDBF5)] bg-[color-mix(in_srgb,var(--blue-05,#F3F8FE)_50%,var(--page-background-color,#fff))]' : 'border-[color:var(--detail-border,#DFE5ED)]'}`}>
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between rounded-lg p-4 text-left transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]/50">
        <span className="flex items-center gap-2 text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">{/* the icon is plain on every card, the highlighted one too (Zeni, 1 Dec 2026) */}{titleIcon ?? (icon && <FileText size={16} className="text-[color:var(--detail-text,#364658)]" />)}{title}</span>
        <ChevronDown size={16} className={`text-[color:var(--detail-text-muted,#7B8FA5)] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="px-4 pb-4">
          {shown.length > 0 && (
            <dl className="space-y-4">
              {shown.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[130px_1fr] items-start gap-3">
                  <dt className="pt-px text-[13px] text-[color:var(--detail-text-secondary,#64748B)]">{label}</dt>
                  <dd className="min-w-0 break-words text-[13px] leading-[1.5] text-[color:var(--detail-text,#364658)]">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {(!q || titleHit) && children}
        </div>
      )}
    </div>
  );
}


/** A titled card in a tab's body. */
export function Card({ title, sub, count, right, children, flush, titleExtra, fill, widget }: { title: string; sub?: string; /** Shown right beside the title. */ count?: number; right?: React.ReactNode; children: React.ReactNode; flush?: boolean; /** A tag beside the title. */ titleExtra?: React.ReactNode; /** Stretch to the row's height (two cards side by side). */ fill?: boolean; /** Draw as the dashboard widget (OvCard look: filled header band, plain body, widget outline) — CVE Overview cards (Zeni, 27 Dec 2026). */ widget?: boolean }) {
  const countPill = count !== undefined && <span className="rounded-full bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 text-[11px] font-semibold leading-[18px] text-[color:var(--detail-accent,#3D8BD0)]">{count.toLocaleString()}</span>;
  if (widget) return (
    <OvRoot className={fill ? 'h-full' : ''}>
      <div className="dc-WidgetCard tile card">
        <div className="thead" style={{ cursor: 'default', minHeight: 36 }}>
          <div className="left min-w-0"><span className="title ellip">{title}</span>{countPill}{titleExtra}{sub && <span className="text-[12px] font-normal text-[color:var(--detail-text-muted,#7B8FA5)]">{sub}</span>}</div>
          {right && <div className="ml-auto flex flex-shrink-0 items-center gap-2 pr-1 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{right}</div>}
        </div>
        <div className="tbody" style={flush ? { padding: 0 } : undefined}>{children}</div>
      </div>
    </OvRoot>
  );
  return (
    <section className={`overflow-hidden rounded-lg border border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] ${fill ? 'flex h-full flex-col' : ''}`}>
      <div className="flex items-center justify-between gap-3 border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-3">
        <h3 className="flex items-center gap-2 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">{title}{count !== undefined && <span className="rounded-full bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 text-[11px] font-semibold leading-[18px] text-[color:var(--detail-accent,#3D8BD0)]">{count.toLocaleString()}</span>}{titleExtra}{sub && <span className="text-[12px] font-normal text-[color:var(--detail-text-muted,#7B8FA5)]">{sub}</span>}</h3>
        {right && <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{right}</span>}
      </div>
      <div className={`${flush ? '' : 'p-4'} ${fill ? 'min-h-0 flex-1' : ''}`}>{children}</div>
    </section>
  );
}

/* ── side panel shell — the "View rule results" panel's frame ──────────────── */
export function VmSidePanel({ title, sub, kpis, onClose, onBack, width = 920, children }: {
  title: React.ReactNode; sub?: React.ReactNode;
  /** The detail page's own strip (label · value chips) under the title — what matters, at a glance. */
  kpis?: HeaderKpiItem[];
  onClose: () => void; onBack?: () => void; width?: number; children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[10000] flex justify-end bg-black/50" onClick={onClose}>
      <div className="flex h-full max-w-[95vw] flex-col bg-[color:var(--page-background-color,#fff)] shadow-xl" style={{ width }} onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-[color:var(--detail-border,#DFE5ED)] px-5 py-3">
          <div className="flex min-w-0 flex-1 items-start gap-2">
            {onBack && <button type="button" onClick={onBack} aria-label="Back" title="Back" className="-mt-1 flex size-8 flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] hover:text-[color:var(--detail-text,#364658)]"><ArrowLeft size={18} /></button>}
            <div className="min-w-0 flex-1">
              <h3 className="flex min-w-0 items-center gap-2 text-[16px] font-semibold leading-6 text-[color:var(--detail-text,#364658)]">{title}</h3>
              {sub && <div className="mt-0.5 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{sub}</div>}
              {kpis && <HeaderKpiRow items={kpis} gap="mt-1.5" wrap />}
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mt-1 flex size-8 flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] hover:text-[color:var(--detail-text,#364658)]"><X size={18} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

/** Label / value rows of a side panel — the Hardware tab's metadata grid, two per row. */
export function FactGrid({ rows }: { rows: [string, React.ReactNode][] }) {
  const shown = rows.filter(([, v]) => v !== '' && v !== null && v !== undefined);
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-lg bg-[color:var(--detail-surface,#F9FAFB)] p-4">
      {shown.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{k}</dt>
          <dd className="mt-0.5 break-words text-[13px] font-medium leading-[1.5] text-[color:var(--detail-text,#364658)]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-10 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">{children}</p>;
}
export const extLink = 'text-[color:var(--page-link-color,#3D8BD0)] hover:underline';

/* ── A detail tab's own filter controls (Zeni, 25 Nov 2026) ───────────────────
   Sub-tab chips for the few values people switch between all the time, and an icon quick filter
   (the listing's own shape) for a longer list. They replace the "All" filter pill. */
export type ChipOpt = { value: string; label: string; n: number; dot?: string };
/** One row of single-select chips. '' is "All" and is always first. */
export function SubTabChips({ label, value, onChange, options }: { label?: string; value: string; onChange: (v: string) => void; options: ChipOpt[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {label && <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{label}</span>}
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button key={o.value || 'all'} type="button" aria-pressed={on} onClick={() => onChange(o.value)}
            data-switch="" className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded px-2.5 text-[13px] font-medium transition-colors ${on ? 'border border-[color:var(--switch-active-border,var(--detail-accent,#3D8BD0))] bg-[color:var(--switch-active-bg,var(--detail-pill-bg,#EBF5FF))] text-[color:var(--switch-active-text,var(--detail-accent,#3D8BD0))]' : 'border border-[color:var(--switch-border,var(--default-button-border,#DFE5ED))] bg-[color:var(--switch-bg,var(--page-background-color,#fff))] text-[color:var(--switch-text,var(--default-button-text,#364658))] hover:bg-[color:var(--switch-hover-bg,var(--dropdown-hover-background,#F5F7FA))] hover:border-[color:var(--switch-hover-border,var(--detail-accent,#3D8BD0))]'}`}>
            {o.dot && <span className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: o.dot }} />}
            <span className="leading-none">{o.label}</span><span className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[11px] font-semibold tabular-nums ${on ? 'bg-[color:var(--switch-count-on-bg,var(--primary-button-bg,#3D8BD0))] text-[color:var(--switch-count-on-text,var(--primary-button-text,#fff))]' : 'bg-[color:var(--switch-count-bg,var(--detail-segment-active-bg,#EEF2F6))] text-[color:var(--switch-count-text,var(--detail-text-secondary,#64748B))]'}`}>{o.n.toLocaleString()}</span>
          </button>
        );
      })}
    </div>
  );
}
/** The listing's quick filter: an icon button that opens a list; a pick becomes a removable chip. */
export function IconQuickFilter({ icon: Icon, label, options, value, onChange, align = 'right' }: { icon: LucideIcon; label: string; options: { value: string; n?: number; dot?: string }[]; value: string[]; onChange: (v: string[]) => void; /** Which edge of the button the list hangs from. */ align?: 'left' | 'right' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (ev: MouseEvent) => { if (!ref.current?.contains(ev.target as Node)) setOpen(false); };
    const key = (ev: KeyboardEvent) => { if (ev.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', down); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  }, [open]);
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  const active = value.length > 0;
  return (
    <div ref={ref} className="relative flex-shrink-0">
      {active ? (
        <span className="inline-flex h-8 max-w-[280px] items-center gap-1.5 rounded border border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-pill-bg,#EBF5FF)] pl-2.5 pr-1 text-[13px] text-[color:var(--detail-accent,#3D8BD0)]">
          <button type="button" onClick={() => setOpen((o) => !o)} className="flex min-w-0 items-center gap-1.5 text-[13px]" title={value.join(', ')}>
            <Icon size={14} className="flex-shrink-0" /><span className="flex-shrink-0 text-[color:var(--detail-text-secondary,#64748B)]">{label}:</span>
            <span className="truncate font-medium">{value[0]}{value.length > 1 ? ` +${value.length - 1}` : ''}</span>
          </button>
          <button type="button" aria-label={`Clear ${label}`} onClick={() => { onChange([]); setOpen(false); }} className="flex size-5 flex-shrink-0 items-center justify-center rounded hover:bg-[color:var(--neutral-lighter,#D6E9FB)]"><X size={13} /></button>
        </span>
      ) : (
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            <button type="button" aria-label={label} onClick={() => setOpen((o) => !o)}
              className={`inline-flex size-8 items-center justify-center rounded border bg-[color:var(--page-background-color,#fff)] transition-colors ${open ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--default-button-border,#DFE5ED)] text-[color:var(--detail-text-secondary,#64748B)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-text,#364658)]'}`}>
              <Icon size={15} />
            </button>
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      )}
      {open && (
        <div className={`absolute ${align === 'left' ? 'left-0' : 'right-0'} top-full z-50 mt-1 w-[240px] rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] py-1.5 shadow-xl`}>
          <div className="px-3 pb-1 pt-0.5 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">{label}</div>
          <div className="max-h-[260px] overflow-y-auto">
            {options.map((o) => {
              const on = value.includes(o.value);
              return (
                <button key={o.value} type="button" onClick={() => toggle(o.value)} className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] transition-colors ${on ? 'bg-[color:var(--detail-surface,#F8FAFC)] font-medium text-[color:var(--detail-text,#364658)]' : 'text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]'}`}>
                  {o.dot && <span className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: o.dot }} />}
                  <span className="min-w-0 flex-1 truncate">{o.value}</span>
                  {o.n !== undefined && <span className="text-[12px] tabular-nums text-[color:var(--detail-text-muted,#7B8FA5)]">{o.n}</span>}
                  <Check size={14} className={on ? 'text-[color:var(--detail-accent,#3D8BD0)]' : 'invisible'} />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
/** The detail-tab search box on its own (no filter pill beside it). */
export function TabSearch({ value, onChange, placeholder, compact }: { value: string; onChange: (v: string) => void; placeholder: string; /** The listing's small search: 260px, magnifier on the left. */ compact?: boolean }) {
  if (compact) {
    return (
      <div className="relative w-[260px] flex-shrink-0">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)]" size={15} />
        <input type="text" value={value} onChange={(ev) => onChange(ev.target.value)} placeholder={placeholder} title={placeholder}
          className="h-8 w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] pl-9 pr-8 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]" />
        {value && <button type="button" aria-label="Clear search" onClick={() => onChange('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)] hover:text-[color:var(--detail-text,#364658)]"><X size={15} /></button>}
      </div>
    );
  }
  return (
    <div className="relative min-w-[200px] flex-1">
      <input type="text" value={value} onChange={(ev) => onChange(ev.target.value)} placeholder={placeholder}
        className="h-8 w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] pl-3 pr-10 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]" />
      {value
        ? <button type="button" aria-label="Clear search" onClick={() => onChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)] hover:text-[color:var(--detail-text,#364658)]"><X size={16} /></button>
        : <Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)]" size={16} />}
    </div>
  );
}

/* ── Card | List, and the endpoint card (the product's Endpoint tab: PatchComputersTab) ── */
export type ListView = 'card' | 'list';
export function ViewToggle({ value, onChange }: { value: ListView; onChange: (v: ListView) => void }) {
  return (
    <div className="flex flex-shrink-0 overflow-hidden rounded border border-[color:var(--detail-border,#DFE5ED)]">
      {([{ key: 'card' as const, icon: <LayoutGrid size={15} />, tip: 'Card view' }, { key: 'list' as const, icon: <ListIcon size={15} />, tip: 'List view' }]).map((v, i) => (
        <Tooltip key={v.key}>
          <TooltipTrigger asChild>
            <button type="button" aria-label={v.tip} aria-pressed={value === v.key} onClick={() => onChange(v.key)}
              className={`flex h-8 w-9 items-center justify-center transition-colors ${i > 0 ? 'border-l border-[color:var(--default-button-border,#DFE5ED)]' : ''} ${value === v.key ? 'bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]' : 'bg-[color:var(--page-background-color,#fff)] text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)]'}`}>{v.icon}</button>
          </TooltipTrigger>
          <TooltipContent>{v.tip}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
/** One endpoint as a card: OS badge · ID pill · host name (a link), a label / value grid, and an
 *  optional action at the foot. Wrap the cards in `endpointCardGrid`. */
export const endpointCardGrid = 'grid grid-cols-1 gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3';
export function EndpointCard({ id, name, osName, onOpen, fields, action, top, nameExtra, wide }: {
  id: string; name: string; osName: string; onOpen: () => void; fields: [string, React.ReactNode][]; action?: React.ReactNode; top?: React.ReactNode; /** Labels whose field takes the card's full width (e.g. a row of tags). */ wide?: string[]; /** Sits right beside the host name (e.g. the priority). */ nameExtra?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col rounded-xl border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] p-4 transition-all hover:border-[color:var(--detail-accent,#3D8BD0)] hover:shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex flex-shrink-0 [&>span]:!text-[color:var(--primary-button-bg,#0f172a)]"><OsBadge osName={osName} dotColor="var(--yellow-60,#EAB308)" size="lg" /></span>
        <div className="min-w-0 flex-1">
          <span className="tf-idpill inline-block whitespace-nowrap rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-1.5 py-0.5 text-[11px] font-semibold text-[color:var(--id-pill-text,var(--detail-accent,#3D8BD0))]">{id}</span>
          <div className="mt-1 flex min-w-0 items-center gap-2">
            <button type="button" onClick={onOpen} title="Open endpoint details" className="min-w-0 truncate text-left text-[13px] font-semibold text-[color:var(--detail-text,#364658)] hover:underline">{name}</button>
            {nameExtra && <span className="flex-shrink-0">{nameExtra}</span>}
          </div>
        </div>
        {top && <div className="flex-shrink-0">{top}</div>}
      </div>
      <div data-rec-grid="" className="mt-3 grid flex-1 grid-cols-2 content-start gap-x-3 gap-y-2 border-t border-[color:var(--detail-border-soft,#F0F2F5)] pt-3">
        {fields.map(([k, v]) => (
          <div key={k} className={`min-w-0 ${wide?.includes(k) ? 'col-span-2' : ''}`}><div className="text-[11px] text-[color:var(--detail-text-faint,#9CA3AF)]">{k}</div><div className={`text-[12px] text-[color:var(--detail-text,#364658)] ${wide?.includes(k) ? 'mt-0.5' : 'truncate'}`}>{v}</div></div>
        ))}
      </div>
      {action && <div className="mt-3 flex justify-end border-t border-[color:var(--detail-border-soft,#F0F2F5)] pt-3">{action}</div>}
    </div>
  );
}

/** The view pills over a detail tab ("Endpoints 6 · Software 15"): the chosen one is outlined in
 *  blue with a filled count; the rest are white with a grey count. One is always chosen. */
export function ViewPills<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; /** Leave out for a pill with no count. */ n?: number }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button key={o.value} type="button" aria-pressed={on} onClick={() => onChange(o.value)}
            data-switch="" className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded px-2.5 text-[13px] font-medium transition-colors ${on ? 'border border-[color:var(--switch-active-border,var(--detail-accent,#3D8BD0))] bg-[color:var(--switch-active-bg,var(--detail-pill-bg,#EBF5FF))] text-[color:var(--switch-active-text,var(--detail-accent,#3D8BD0))]' : 'border border-[color:var(--switch-border,var(--default-button-border,#DFE5ED))] bg-[color:var(--switch-bg,var(--page-background-color,#fff))] text-[color:var(--switch-text,var(--default-button-text,#364658))] hover:bg-[color:var(--switch-hover-bg,var(--dropdown-hover-background,#F5F7FA))] hover:border-[color:var(--switch-hover-border,var(--detail-accent,#3D8BD0))]'}`}>
            <span className="leading-none">{o.label}</span>
            <span className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[11px] font-semibold tabular-nums ${on ? 'bg-[color:var(--switch-count-on-bg,var(--primary-button-bg,#3D8BD0))] text-[color:var(--switch-count-on-text,var(--primary-button-text,#fff))]' : 'bg-[color:var(--switch-count-bg,var(--detail-segment-active-bg,#EEF2F6))] text-[color:var(--switch-count-text,var(--detail-text-secondary,#64748B))]'} ${o.n === undefined ? '!hidden' : ''}`}>{(o.n ?? 0).toLocaleString()}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ── A detail tab's grid exports from one icon — the Audit Trail's Download popup (format, optional
   password) — placed at the right of the tab's toolbar (Zeni, 27 Nov 2026). `rows` is read when the
   file is built, so it exports what the tab is showing: search and filters applied, every page. */
export function GridExport({ name, title, columns, rows, meta = [] }: { name: string; title: string; columns: string[]; rows: () => (string | number | undefined | null)[][]; meta?: string[][] }) {
  return (
    <ExportButton title="Export this list" formats={['PDF', 'CSV']}
      iconClass="flex size-8 items-center justify-center rounded border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-text,#364658)]"
      onExport={(format) => exportTable({ format, name: name.replace(/[^\w.-]+/g, '-'), title, head: meta, columns, rows: rows().map((r) => r.map((v) => (v === undefined || v === null || v === '' ? '—' : String(v)))) })} />
  );
}

/** The drawn empty state of a patch list: a patch box with nothing in it, a title and one line. */
export function PatchEmpty({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <svg width="168" height="112" viewBox="0 0 168 112" fill="none" aria-hidden="true">
        <ellipse cx="84" cy="100" rx="64" ry="6" fill="var(--detail-border-soft,#F1F5F9)" />
        <rect x="44" y="26" width="80" height="60" rx="7" fill="#fff" stroke="var(--border-color-hover,#CBD5E1)" strokeWidth="1.5" strokeDasharray="5 4" />
        <path d="M44 42h80" stroke="var(--detail-border-soft,#E2E8F0)" strokeWidth="1.5" />
        <circle cx="54" cy="34" r="2" fill="var(--border-color-hover,#CBD5E1)" /><rect x="60" y="32.5" width="26" height="3" rx="1.5" fill="var(--detail-border-soft,#E2E8F0)" />
        <rect x="56" y="54" width="38" height="4" rx="2" fill="var(--detail-border-soft,#EEF2F6)" /><rect x="56" y="64" width="26" height="4" rx="2" fill="var(--detail-border-soft,#F1F5F9)" />
        <circle cx="122" cy="80" r="15" fill="#fff" stroke="var(--detail-text-faint,#94A3B8)" strokeWidth="1.5" />
        <path d="M112 90l20-20" stroke="var(--detail-text-faint,#94A3B8)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <div className="mt-4 text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">{title}</div>
      <p className="mt-1 max-w-[460px] text-[13px] leading-[1.5] text-[color:var(--detail-text-muted,#7B8FA5)]">{text}</p>
    </div>
  );
}

/** The Patch module's bulk bar (PatchComputersTab: a Take Action menu, the selected-count chip and Unselect all),
 *  with Deploy Patch as its action — appears once a row is ticked (Zeni, 30 Nov 2026). */
export function DeployBulkBar({ count, onDeploy, onClear, label = 'Deploy Patch' }: { count: number; onDeploy: () => void; onClear: () => void; /** the Take Action item (default Deploy Patch) */ label?: string }) {
  const [open, setOpen] = useState(false);
  if (!count) return null;
  return (
    <div className="animate-slide-up relative z-30 mb-3 flex flex-wrap items-center gap-3 rounded-md border border-[color:var(--detail-border,#E3E8EF)] bg-[color:var(--page-background-color,#fff)] px-3.5 py-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.06)]">
      <div className="relative">
        <button type="button" onClick={() => setOpen((v) => !v)} className={`inline-flex h-8 items-center gap-1.5 rounded border bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors ${open ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-surface,#F8FAFC)]' : 'border-[color:var(--default-button-border,#DFE5ED)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]'}`}>
          Take Action <ChevronDown size={14} className={`text-[color:var(--detail-text-muted,#7B8FA5)] transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <div className="app-menu absolute left-0 top-full z-50 mt-1 w-[220px] rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-lg">
              <button type="button" onClick={() => { setOpen(false); onDeploy(); }} className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]">
                <span className="flex-shrink-0 text-[color:var(--detail-text-secondary,#6B7280)]"><Wrench size={15} /></span><span className="flex-1">{label}</span>
              </button>
            </div>
          </>
        )}
      </div>
      <div className="flex items-center gap-2 text-[13px]">
        <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-md bg-[color:var(--detail-pill-bg,#EAF2FB)] px-1.5 text-[12px] font-semibold tabular-nums text-[color:var(--detail-accent,#3D8BD0)]">{count}</span>
        <span className="text-[color:var(--detail-text-secondary,#64748B)]">{count === 1 ? 'record' : 'records'} selected</span>
        <span className="h-4 w-px bg-[color:var(--neutral-lighter,#E3E8EF)]" />
        <button type="button" onClick={onClear} className="text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">Unselect all</button>
      </div>
    </div>
  );
}

/** Steps, kept simple (Zeni, 30 Nov 2026): a small grey number beside each line, no card, no connecting line. */
export function StepList({ steps }: { steps: React.ReactNode[] }) {
  return (
    <ol className="space-y-3">
      {steps.map((s, i) => (
        <li key={i} className="flex gap-3 text-[13px] leading-[1.55] text-[color:var(--detail-text,#364658)]">
          <span className="mt-px flex size-5 flex-shrink-0 items-center justify-center rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)] text-[11px] font-semibold tabular-nums text-[color:var(--detail-text-secondary,#64748B)]">{i + 1}</span>
          <span className="min-w-0">{s}</span>
        </li>
      ))}
    </ol>
  );
}

/* ── The ONE list every Vulnerability (New) side drawer uses (Zeni, 30 Nov 2026) ──
   · Patch Availability pills on top (All · Deploy Patch · Manual Patch · Manual Workaround · No fix yet — only the
     kinds present), so deployable and manual rows are split in one drawer
   · the product's search + column filter (ColumnFilterSearch, the BOM / Compliance drawers' control)
   · a checkbox ONLY on rows that can be deployed, and the Patch module's bulk bar (Take Action ▾ Deploy Patch).
     There is no per-row Deploy Patch button anywhere. */
export const AVAIL_KINDS = ['Deploy Patch', 'Manual Patch', 'Manual Workaround', 'No fix yet'];
export type PickCol<T> = { label: string; w?: string; cell: (r: T) => React.ReactNode };
export function VmPickGrid<T>({ rows, rowKey, cols, fields, avail, canDeploy, onDeploy, onRow, initial, placeholder = 'Search, or filter by a column', perPage = 20, minW = 760, what = 'rows', bulkLabel }: {
  /** the Take Action item for ticked rows (default Deploy Patch) */ bulkLabel?: string;
  rows: T[]; rowKey: (r: T) => string; cols: PickCol<T>[]; fields: ColumnField<T>[];
  /** The row's Patch Availability — turns on the split pills. */ avail?: (r: T) => string;
  /** Rows that can be ticked for a bulk Deploy Patch. Leave out for a list with no selection. */ canDeploy?: (r: T) => boolean;
  onDeploy?: (picked: T[]) => void; onRow?: (r: T) => void;
  /** Column conditions to open with (e.g. Patch is <name>) — shown as removable chips in the search. */ initial?: ColumnCondition[];
  placeholder?: string; perPage?: number; minW?: number; what?: string;
}) {
  const kinds = avail ? AVAIL_KINDS.filter((k) => rows.some((r) => avail(r) === k)) : [];
  const [kind, setKind] = useState('all');
  const base = avail && kind !== 'all' ? rows.filter((r) => avail(r) === kind) : rows;
  const cf = useColumnFilter(base, fields);
  useEffect(() => { if (initial?.length) cf.setConditions(initial); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const [sel, setSel] = useState<string[]>([]);
  const selectable = !!canDeploy;
  const ok = (r: T) => !!canDeploy && canDeploy(r);
  const shownOk = cf.filtered.filter(ok).map(rowKey);
  const allOn = shownOk.length > 0 && shownOk.every((k) => sel.includes(k)), someOn = shownOk.some((k) => sel.includes(k));
  const box = 'size-4 cursor-pointer rounded border-[color:var(--detail-border,#CBD5E1)] accent-[color:var(--detail-accent,#3D8BD0)] disabled:cursor-not-allowed disabled:opacity-40';
  const thc = 'px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[color:var(--detail-text,#364658)] whitespace-nowrap';
  return (
    <div className="pb-5">
      <div className="space-y-3 px-5 pb-3 pt-4">
        {/* shown even with ONE kind, so every drawer offers the same filter (Zeni, 1 Dec 2026) */}{kinds.length > 0 && <ViewPills value={kind} onChange={(v) => { setKind(v); setSel([]); }} options={[{ value: 'all', label: 'All', n: rows.length }, ...kinds.map((k) => ({ value: k, label: k, n: rows.filter((r) => avail!(r) === k).length }))]} />}
        <ColumnFilterSearch rows={base} fields={fields} query={cf.query} onQuery={cf.setQuery} conditions={cf.conditions} onConditions={cf.setConditions} placeholder={placeholder} />
        {selectable && <DeployBulkBar label={bulkLabel} count={sel.length} onClear={() => setSel([])} onDeploy={() => { onDeploy?.(rows.filter((r) => sel.includes(rowKey(r)))); setSel([]); }} />}
      </div>
      <Paginated rows={cf.filtered} perPage={perPage}>
        {(page) => (
          <div className="overflow-x-auto px-1"><table className="w-full table-fixed" style={{ minWidth: minW }}>
            <colgroup>{selectable && <col className="w-[44px]" />}{cols.map((c, i) => <col key={i} className={c.w} />)}</colgroup>
            <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">
              {selectable && <th className="px-4 py-2.5 text-left"><input type="checkbox" aria-label="Select every row that can be deployed" className={box} disabled={!shownOk.length} checked={allOn}
                ref={(el) => { if (el) el.indeterminate = someOn && !allOn; }} onChange={() => setSel((s) => (allOn ? s.filter((k) => !shownOk.includes(k)) : [...new Set([...s, ...shownOk])]))} /></th>}
              {cols.map((c, i) => <th key={i} className={thc}>{c.label}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
              {page.map((r) => { const k = rowKey(r), can = ok(r); return (
                <tr key={k} onClick={onRow ? () => onRow(r) : undefined} className={`transition-colors ${sel.includes(k) ? 'bg-[color:var(--detail-surface,#F5FAFF)]' : 'hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]'} ${onRow ? 'cursor-pointer' : ''}`}>
                  {selectable && <td className="px-4 py-3" onClick={(ev) => ev.stopPropagation()}><input type="checkbox" aria-label={`Select ${k}`} className={box} disabled={!can}
                    title={can ? undefined : 'Only a row with a deployable patch can be selected (this one needs a manual patch, a workaround, or has no fix)'}
                    checked={sel.includes(k)} onChange={() => setSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))} /></td>}
                  {cols.map((c, i) => <td key={i} className="min-w-0 px-4 py-3 text-[13px] text-[color:var(--detail-text,#364658)]">{c.cell(r)}</td>)}
                </tr>
              ); })}
            </tbody>
          </table></div>
        )}
      </Paginated>
      {cf.filtered.length === 0 && <NoMatch what={what} onClear={() => { cf.reset(); setKind('all'); }} />}
    </div>
  );
}

/** A titled section that opens and closes, the arrow on the RIGHT of its header (Zeni, 1 Dec 2026) — the module's
 *  one accordion look. `grey` = the metadata tile (grey fill, no border); otherwise a bordered white card. */
export function FoldBox({ title, children, grey, defaultOpen = true, count, flush }: { title: string; children: React.ReactNode; grey?: boolean; defaultOpen?: boolean; /** a small count beside the title */ count?: number; /** body with no padding (a table that runs edge to edge) */ flush?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={grey ? 'rounded-lg bg-[color:var(--detail-surface,#F9FAFB)]' : 'rounded-lg border border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]'}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">
        <span className="flex flex-1 items-center gap-1.5">{title}{count != null && <span className="rounded bg-[color:var(--detail-pill-bg,#ECF1F9)] px-1.5 text-[11px] font-medium tabular-nums text-[color:var(--detail-text-secondary,#64748B)]">{count}</span>}</span>
        <ChevronDown size={16} className={`flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className={grey ? '-mt-2 [&>dl]:pt-2' : `border-t border-[color:var(--detail-border,#e5e7eb)] ${flush ? '' : 'p-4'}`}>{children}</div>}
    </div>
  );
}
