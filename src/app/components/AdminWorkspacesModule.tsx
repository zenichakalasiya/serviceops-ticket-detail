import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { ExternalLink, Pencil, Plus, Rocket, Search, Settings, Trash2, X } from 'lucide-react';
import { AddWorkspaceDrawer } from './AddWorkspaceDrawer';
import { Pagination } from './Pagination';
import { avatarFill } from './appTheme';
import { StatusPill } from './columnLooks';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';
import { deleteBlocked, useWorkspaces, workspaceStore } from './workspaceStore';
import type { Workspace, WorkspaceStatus } from './workspaceStore';
import { TYPE_ICON } from './workspaceTemplates';

/* Admin › Organization › Workspaces — the listing (ESM). Same surface as every admin listing:
 * head → toolbar → full-bleed table → Pagination. Content from PMG's base UI + the ESM meeting:
 * no Inactive status, and the organization admin sees each workspace's admins and technician count. */

const STATUS_COLOR: Record<WorkspaceStatus, string> = { Live: 'var(--green-50,#22C55E)', Setup: 'var(--orange-50,#F58518)' };
const TABS = ['All', 'Setup', 'Live'] as const;

const initials = (n: string) => n.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
const nextScreen = (what: string) => toast(`${what} is the next screen to be designed`);

function RowIcon({ label, onClick, danger, blocked, children }: { label: string; onClick: () => void; danger?: boolean; blocked?: string | null; children: ReactNode }) {
  return (
    <Tooltip delayDuration={0}>
      {/* The span takes the hover: a disabled button swallows it, and the reason would never show. */}
      <TooltipTrigger asChild>
        <span className="inline-flex">
          <button
            type="button"
            aria-label={label}
            disabled={!!blocked}
            onClick={onClick}
            className={`flex size-7 items-center justify-center rounded text-[color:var(--detail-text-secondary,#6B7280)] transition-colors disabled:pointer-events-none disabled:opacity-40 ${danger ? 'hover:bg-[color:var(--detail-tag-danger-bg,#FEF2F2)] hover:text-[color:var(--red-60,#DC2626)]' : 'hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] hover:text-[color:var(--detail-accent,#3D8BD0)]'}`}
          >{children}</button>
        </span>
      </TooltipTrigger>
      <TooltipContent>{blocked ?? label}</TooltipContent>
    </Tooltip>
  );
}

function Admins({ names }: { names: string[] }) {
  return (
    <span className="inline-flex max-w-[220px] items-center gap-2 text-[13px] text-[color:var(--detail-text,#364658)]">
      <span className="flex size-5 flex-shrink-0 items-center justify-center rounded text-[9px] font-medium text-[color:var(--on-fill,#fff)]" style={avatarFill('#3D8BD0')}>{initials(names[0])}</span>
      <span className="truncate">{names[0]}</span>
      {names.length > 1 && (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            <span className="flex-shrink-0 cursor-default rounded bg-[color:var(--detail-segment-active-bg,#EEF2F6)] px-1.5 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">+{names.length - 1}</span>
          </TooltipTrigger>
          <TooltipContent>{names.slice(1).map((n) => <div key={n}>{n}</div>)}</TooltipContent>
        </Tooltip>
      )}
    </span>
  );
}

function Confirm({ kind, w, onClose }: { kind: 'live' | 'delete'; w: Workspace; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const live = kind === 'live';
  const confirm = () => {
    if (live) { workspaceStore.goLive(w.id); toast.success(`${w.name} is now live`); }
    else { workspaceStore.remove(w.id); toast.success(`${w.name} deleted`); }
    onClose();
  };
  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="ws-confirm" onClick={(e) => e.stopPropagation()} className="w-[440px] max-w-full rounded-lg bg-[color:var(--page-background-color,#fff)] p-5 shadow-xl">
        <h2 id="ws-confirm" className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">{live ? `Make “${w.name}” live?` : `Delete “${w.name}”?`}</h2>
        <p className="mt-2 text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">
          {live
            ? 'Employees can start raising requests here right away. Once live, it can’t go back to Setup.'
            : 'The workspace and its settings are removed. Its technicians keep their accounts and their other workspaces.'}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" autoFocus onClick={onClose} className="inline-flex h-8 items-center rounded border border-[color:var(--default-button-border,#d1d5db)] bg-[color:var(--page-background-color,#fff)] px-3.5 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]">Cancel</button>
          <button type="button" onClick={confirm} className={`inline-flex h-8 items-center rounded px-3.5 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors ${live ? 'bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] hover:bg-[color:var(--primary-button-hover-bg,#3478B5)]' : 'bg-[color:var(--red-60-fill,#DC2626)] hover:opacity-90'}`}>{live ? 'Go Live' : 'Delete'}</button>
        </div>
      </div>
    </div>
  );
}

export function AdminWorkspacesModule() {
  const all = useWorkspaces();
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [adding, setAdding] = useState(false);
  const [ask, setAsk] = useState<{ kind: 'live' | 'delete'; w: Workspace } | null>(null);

  const found = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...all]
      .sort((a, b) => Number(!!b.isDefault) - Number(!!a.isDefault) || a.name.localeCompare(b.name))
      .filter((w) => !q || [w.name, w.type, w.description, ...w.admins].some((x) => x.toLowerCase().includes(q)));
  }, [all, search]);
  const rows = found.filter((w) => tab === 'All' || w.status === tab);
  const totalPages = Math.max(1, Math.ceil(rows.length / perPage));
  const at = Math.min(page, totalPages);
  const pageRows = rows.slice((at - 1) * perPage, at * perPage);

  return (
    <div className="px-4 py-6">
      <div className="mb-4">
        <h1 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Workspaces</h1>
        <p className="mt-1 text-[13px] leading-[1.6] text-[color:var(--detail-text-muted,#7B8FA5)]">
          Give each department its own team, forms, SLAs and service catalog.{' '}
          <button type="button" onClick={() => toast.success('Opening the docs')} className="inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">
            View Docs <ExternalLink size={12} />
          </button>
        </p>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div className="relative w-[280px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)]" size={15} />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search"
            aria-label="Search workspaces"
            className="h-9 w-full rounded border border-[color:var(--field-border-color,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] pl-9 pr-8 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]"
          />
          {search && <button type="button" aria-label="Clear search" onClick={() => { setSearch(''); setPage(1); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)] hover:text-[color:var(--detail-text,#364658)]"><X size={15} /></button>}
        </div>
        <div className="pill-track" role="group" aria-label="Status">
          {TABS.map((t) => (
            <button key={t} type="button" aria-pressed={tab === t} onClick={() => { setTab(t); setPage(1); }}>
              {t} {found.filter((w) => t === 'All' || w.status === t).length}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] px-4 text-[13px] font-medium text-[color:var(--primary-button-text,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3478B5)]"
        ><Plus size={15} /> Add Workspace</button>
      </div>

      <div className="-mx-4 overflow-x-auto">
        <table className="w-full min-w-[1040px] leading-5">
          <thead data-grid-head="" className="border-b border-[color:var(--detail-border,#e5e7eb)]">
            <tr>
              {['Name', 'Type', 'Status', 'Workspace Admin', 'Technicians', 'Description', 'Action'].map((h) => (
                <th key={h} className="whitespace-nowrap px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[color:var(--detail-text,#364658)]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[color:var(--detail-border-soft,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
            {pageRows.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-12 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">
                {search ? 'No workspaces match your search.' : `No workspaces in ${tab}.`}
              </td></tr>
            ) : pageRows.map((w) => {
              const Icon = TYPE_ICON[w.type];
              return (
                <tr key={w.id} className="transition-colors hover:bg-[color:var(--grid-row-hover,#f9fafb)]">
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="inline-flex items-center gap-2.5">
                      <span className="flex size-7 flex-shrink-0 items-center justify-center rounded bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text-secondary,#64748B)]"><Icon size={15} /></span>
                      <button type="button" onClick={() => nextScreen('The workspace page')} className="max-w-[220px] truncate text-left text-[13px] font-medium text-[color:var(--detail-text,#364658)] hover:text-[color:var(--detail-accent,#3D8BD0)]">{w.name}</button>
                      {w.isDefault && <span className="rounded-sm bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 py-0.5 text-[11px] font-medium leading-4 text-[color:var(--detail-accent,#3D8BD0)]">Default</span>}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[13px] text-[color:var(--detail-text,#364658)]">{w.type}</td>
                  <td className="whitespace-nowrap px-4 py-3"><StatusPill label={w.status} color={STATUS_COLOR[w.status]} /></td>
                  <td className="whitespace-nowrap px-4 py-3"><Admins names={w.admins} /></td>
                  <td className="whitespace-nowrap px-4 py-3 text-[13px] tabular-nums text-[color:var(--detail-text,#364658)]">{w.technicians}</td>
                  <td className="px-4 py-3"><span title={w.description} className="block max-w-[320px] truncate text-[13px] text-[color:var(--detail-text-secondary,#64748B)]">{w.description || '—'}</span></td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="-ml-1.5 inline-flex items-center gap-0.5">
                      <RowIcon label="Edit" onClick={() => nextScreen('Edit Workspace')}><Pencil size={15} /></RowIcon>
                      <RowIcon label="Workspace settings" onClick={() => nextScreen('Workspace settings')}><Settings size={15} /></RowIcon>
                      <RowIcon label="Go Live" blocked={w.status === 'Live' ? 'Already live' : null} onClick={() => setAsk({ kind: 'live', w })}><Rocket size={15} /></RowIcon>
                      <RowIcon label="Delete" danger blocked={deleteBlocked(w)} onClick={() => setAsk({ kind: 'delete', w })}><Trash2 size={15} /></RowIcon>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={at} totalPages={totalPages} itemsPerPage={perPage} totalItems={rows.length} onPageChange={setPage} onItemsPerPageChange={(v) => { setPerPage(v); setPage(1); }} />
      {adding && <AddWorkspaceDrawer onClose={() => setAdding(false)} />}
      {ask && <Confirm kind={ask.kind} w={ask.w} onClose={() => setAsk(null)} />}
    </div>
  );
}
