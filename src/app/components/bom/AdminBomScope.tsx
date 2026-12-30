/* Admin › BOM Management › BOM Scope — the applications that get a BOM. Everything on the technician's BOM pages starts
 * from this list: adding an application here queues its first scan (or takes its files), removing it deletes its BOMs. */
import { useMemo, useState } from 'react';
import { ChevronDown, Database, Download, ExternalLink, Factory, Layers, Link2, Monitor, Pencil, Plus, RefreshCw, Search, Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { Pagination } from '../Pagination';
import { TicketFilterBar } from '../TicketFilterBar';
import type { FilterRule, QuickFilterDef } from '../TicketFilterBar';
import { matchRules, optionsOf, selectAttr, useSortDragColumns } from '../ComplianceShared';
import type { SortCol } from '../ComplianceShared';
import { exportTable } from '../ComplianceEndpointPanel';
import { endpointCode, listApplications, removeApplication, sourceLabel, useBom } from './bomStore';
import type { BomApp, BomSource } from './bomStore';
import { BomApplicationForm } from './BomApplicationForm';
import { ActionIcon, body, btnPrimary, btnSecondary, CiPill, ConfirmBox, Dash, EndpointPill, iconBtn, idPill, linkBtn, muted, SourceTag, useBomLinks, sub } from './BomUi';

const cell = `text-[13px] ${body}`;
const time = (s?: string) => (s ? Date.parse(s) || 0 : 0);
const valueOf = (a: BomApp, f: string): string => ({
  source: sourceLabel(a.source), maker: a.publisher, linked: a.linkedCi ? 'Linked to a CMDB CI' : 'Not linked to the CMDB',
}[f] ?? '');

export function AdminBomScope() {
  const tick = useBom();
  const links = useBomLinks();
  const apps = useMemo(() => [...listApplications()], [tick]);
  const [search, setSearch] = useState('');
  const [rules, setRulesRaw] = useState<FilterRule[]>([]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [menu, setMenu] = useState(false);
  const [form, setForm] = useState<{ mode: BomSource; editing?: BomApp } | null>(null);
  const [removing, setRemoving] = useState<BomApp | null>(null);
  /* Row checkboxes (Zeni, 21 Dec 2026): pick several applications, then Download or Remove them together. */
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [removingMany, setRemovingMany] = useState(false);
  const setRules = (r: FilterRule[]) => { setRulesRaw(r); setPage(1); };

  const attrs = useMemo(() => [
    selectAttr('source', 'BOM Source', Layers, [{ label: 'Endpoint' }, { label: 'Ingest' }]),
    selectAttr('linked', 'CMDB Link', Link2, [{ label: 'Linked to a CMDB CI' }, { label: 'Not linked to the CMDB' }]),
    selectAttr('maker', 'Manufacturer', Factory, optionsOf(apps, (a) => a.publisher).map(({ label }) => ({ label }))),
  ], [apps]);
  const quick = useMemo<QuickFilterDef[]>(() => [
    { field: 'source', icon: Layers, tip: 'Filter by BOM source', title: 'BOM Source is', width: 200, row: 'plain', options: attrs[0].options! },
    { field: 'linked', icon: Database, tip: 'Filter by CMDB link', title: 'CMDB Link is', width: 240, row: 'plain', options: attrs[1].options! },
  ], [attrs]);
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return matchRules(apps, rules, valueOf).filter((a) => !q || [a.id, a.name, a.publisher, a.scanPath, a.agent?.hostName, a.agent && endpointCode(a.agent), a.linkedCi?.id, a.linkedCi?.name].some((x) => x?.toLowerCase().includes(q)));
  }, [apps, rules, search]);

  const cols: SortCol<BomApp>[] = [
    { key: 'id', label: 'ID', width: 'w-[100px]', sortValue: (a) => a.id, cell: (a) => <button type="button" onClick={() => links.openApp(a)} className={`${idPill} hover:bg-[color:var(--neutral-lighter,#d0e8f9)]`}>{a.id}</button> },
    { key: 'name', label: 'Application', width: 'w-[230px]', sortValue: (a) => a.name, cell: (a) => <span className={`line-clamp-2 break-words ${cell}`} title={a.name}>{a.name}</span> },
    { key: 'source', label: 'BOM Source', width: 'w-[130px]', sortValue: (a) => sourceLabel(a.source), cell: (a) => <SourceTag source={a.source} /> },
    { key: 'path', label: 'Scan Path', width: 'w-[240px]', sortValue: (a) => a.scanPath ?? '', cell: (a) => (a.scanPath ? <span className={`block truncate ${cell}`} title={a.scanPath}>{a.scanPath}</span> : <Dash />) },
    { key: 'ep', label: 'Endpoint', width: 'w-[140px]', sortValue: (a) => (a.agent ? endpointCode(a.agent) : ''), cell: (a) => (a.agent ? <EndpointPill agent={a.agent} onOpen={() => links.openEndpoint(a.agent!)} /> : <Dash />) },
    { key: 'ci', label: 'CI', width: 'w-[130px]', sortValue: (a) => a.linkedCi?.id ?? '', cell: (a) => (a.linkedCi ? <CiPill ci={a.linkedCi} onOpen={() => links.openCi(a.linkedCi!)} /> : <Dash />) },
    { key: 'maker', label: 'Manufacturer', width: 'w-[170px]', sortValue: (a) => a.publisher, cell: (a) => <span className={`block truncate ${cell}`} title={a.publisher}>{a.publisher}</span> },
    { key: 'created', label: 'Created Date', width: 'w-[190px]', sortValue: (a) => time(a.createdAt ?? a.addedOn), cell: (a) => <span className={`block whitespace-nowrap ${cell}`}>{a.createdAt ?? a.addedOn}<span className={`block text-[12px] ${sub}`}>{a.addedBy}</span></span> },
    { key: 'updated', label: 'Last Updated Date', width: 'w-[190px]', sortValue: (a) => time(a.updatedAt ?? a.createdAt), cell: (a) => <span className={`whitespace-nowrap ${cell}`}>{a.updatedAt ?? a.createdAt ?? a.addedOn}</span> },
    { key: 'actions', label: 'Actions', width: 'w-[110px]', fixed: true, cell: (a) => (
      <span className="-ml-2 flex items-center">
        <ActionIcon label="Edit" onClick={() => setForm({ mode: a.source, editing: a })}><Pencil size={15} /></ActionIcon>
        <ActionIcon label="Remove" danger onClick={() => setRemoving(a)}><Trash2 size={15} /></ActionIcon>
      </span>) },
  ];
  const grid = useSortDragColumns(cols);
  const pageRows = grid.apply(rows).slice((page - 1) * perPage, page * perPage);
  const pickedRows = apps.filter((a) => picked.has(a.id));
  const allOnPage = pageRows.length > 0 && pageRows.every((a) => picked.has(a.id));
  const someOnPage = pageRows.some((a) => picked.has(a.id));
  const togglePage = () => setPicked((s0) => { const n = new Set(s0); pageRows.forEach((a) => (allOnPage ? n.delete(a.id) : n.add(a.id))); return n; });
  const toggle = (id: string) => setPicked((s0) => { const n = new Set(s0); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const box = 'size-3.5 cursor-pointer rounded border-[color:var(--field-border-color,#d1d5db)] accent-[color:var(--detail-accent,#3D8BD0)]';
  const add = (mode: BomSource) => { setMenu(false); setForm({ mode }); };
  const download = (only?: BomApp[]) => exportTable({
    format: 'CSV', name: 'bom-scope', title: 'BOM Scope', head: [],
    columns: ['ID', 'Application', 'Version', 'BOM Source', 'Scan Path', 'Endpoint', 'CI', 'Manufacturer', 'Created Date', 'Created By', 'Last Updated Date'],
    rows: (only ?? rows).map((a) => [a.id, a.name, a.version, sourceLabel(a.source), a.scanPath ?? '—', a.agent ? `${endpointCode(a.agent)} · ${a.agent.hostName}` : '—', a.linkedCi?.id ?? '—', a.publisher, a.createdAt ?? a.addedOn, a.addedBy, a.updatedAt ?? '—']),
  });

  return (
    <div className="px-4 py-6">
      <div className="mb-4">
        <h1 className={`text-[16px] font-semibold ${body}`}>BOM Scope</h1>
        <p className={`mt-1 text-[13px] leading-[1.6] ${muted}`}>Applications that get a BOM.{' '}
          <button type="button" onClick={() => toast.success('Opening the docs')} className="inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">View Docs <ExternalLink size={12} /></button>
        </p>
      </div>

      <div data-grid-toolbar="" className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative w-[280px]">
          <Search size={15} className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`} />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search" className={`h-9 w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] pl-9 pr-8 text-[13px] placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none ${body}`} />
          {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className={`absolute right-2.5 top-1/2 -translate-y-1/2 ${muted}`}><X size={15} /></button>}
        </div>
        <TicketFilterBar quickFirst rules={rules} setRules={setRules} noun="application" attrs={attrs} quickFilters={quick} />
        <div className="ml-auto flex items-center gap-2">
          <button type="button" aria-label="Download" title="Download" className={`${iconBtn} !size-9`} onClick={() => download()}><Download size={16} /></button>
          <button type="button" aria-label="Refresh" title="Refresh" className={`${iconBtn} !size-9`} onClick={() => toast.success('BOM scope refreshed')}><RefreshCw size={16} /></button>
          <div className="relative flex-shrink-0">
            <button type="button" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((v) => !v)} className={`${btnPrimary} h-9`}><Plus size={15} />Add Application<ChevronDown size={14} /></button>
            {menu && (<>
              <div className="fixed inset-0 z-40" onClick={() => setMenu(false)} />
              <div role="menu" className="app-menu absolute right-0 top-full z-50 mt-1 w-[320px] rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-lg">
                {([['Agent', Monitor, 'Endpoint', 'Scan one folder on the selected endpoint.'], ['Ingest', Upload, 'Ingest', 'Upload a BOM (SBOM, CBOM or AI BOM) from a vendor or a build.']] as const).map(([mode, Icon, label, text]) => (
                  <button key={mode} type="button" role="menuitem" onClick={() => add(mode)} className="flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]">
                    <Icon size={16} className={`mt-0.5 flex-shrink-0 ${muted}`} />
                    <span><span className={`block text-[13px] font-medium ${body}`}>{label}</span><span className={`mt-0.5 block text-[12px] leading-[1.5] ${muted}`}>{text}</span></span>
                  </button>
                ))}
              </div>
            </>)}
          </div>
        </div>
      </div>

      {picked.size > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-3 rounded-md border border-[color:var(--detail-border,#E3E8EF)] bg-[color:var(--page-background-color,#fff)] px-3.5 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.06)]">
          <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-md bg-[color:var(--detail-pill-bg,#EAF2FB)] px-1.5 text-[12px] font-semibold tabular-nums text-[color:var(--detail-accent,#3D8BD0)]">{picked.size}</span>
          <span className={`text-[13px] ${muted}`}>{picked.size === 1 ? 'application' : 'applications'} selected</span>
          <span className="h-4 w-px bg-[color:var(--neutral-lighter,#E3E8EF)]" />
          <button type="button" onClick={() => setPicked(new Set())} className={linkBtn}>Unselect all</button>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={() => download(pickedRows)} className={`${btnSecondary} h-8`}><Download size={14} />Download</button>
            <button type="button" onClick={() => setRemovingMany(true)} className={`${btnSecondary} h-8 text-[color:var(--detail-tag-danger-text,#B42318)]`}><Trash2 size={14} />Remove from scope</button>
          </div>
        </div>
      )}
      <div className="-mx-4 overflow-x-auto">
        <table className="w-full min-w-[1620px] table-fixed leading-5">
          <colgroup><col className="w-[44px]" />{grid.shown.map((c) => <col key={c.key} className={c.width} />)}</colgroup>
          <thead data-grid-head="" className="border-b border-[color:var(--detail-border,#e5e7eb)]"><tr>
            <th className="pl-4 pr-0 text-left"><input type="checkbox" aria-label="Select all applications on this page" className={box} checked={allOnPage} ref={(el) => { if (el) el.indeterminate = someOnPage && !allOnPage; }} onChange={togglePage} /></th>
            {grid.shown.map((c) => grid.header(c))}
          </tr></thead>
          <tbody className="divide-y divide-[color:var(--detail-border-soft,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
            {pageRows.map((a) => <tr key={a.id} data-row-on={picked.has(a.id) ? '' : undefined} className={`group h-[50px] transition-colors hover:bg-[color:var(--grid-row-hover,#FBFCFD)] ${picked.has(a.id) ? 'bg-[color:var(--grid-row-selected,#F5F9FF)]' : ''}`}>
              <td className="pl-4 pr-0"><input type="checkbox" aria-label={`Select ${a.name}`} className={box} checked={picked.has(a.id)} onChange={() => toggle(a.id)} /></td>
              {grid.shown.map((c) => <td key={c.key} className={c.key === 'actions' ? 'px-4 py-3 [&>*]:-my-[3.25px]' : 'px-4 py-3'}>{c.cell(a)}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && (apps.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <Layers size={28} className={muted} />
          <p className={`mt-3 text-[14px] font-semibold ${body}`}>No application is in BOM scope.</p>
          <p className={`mb-4 mt-1 text-[13px] ${muted}`}>Nothing is scanned or ingested yet.</p>
          <button type="button" onClick={() => add('Agent')} className={`${btnSecondary} h-9`}><Plus size={15} />Add Application</button>
        </div>
      ) : <p className={`py-14 text-center text-[13px] ${muted}`}>No application matches these filters. <button type="button" onClick={() => { setSearch(''); setRules([]); }} className={linkBtn}>Clear filters</button></p>)}

      <Pagination currentPage={page} totalPages={Math.max(1, Math.ceil(rows.length / perPage))} itemsPerPage={perPage} totalItems={rows.length} onPageChange={setPage} onItemsPerPageChange={(n) => { setPerPage(n); setPage(1); }} />

      {form && <BomApplicationForm key={form.editing?.id ?? form.mode} {...form} onClose={() => setForm(null)} />}
      {removingMany && <ConfirmBox title={`Remove ${pickedRows.length} application${pickedRows.length === 1 ? '' : 's'} from BOM scope?`} text="All of their BOM data (SBOM, CBOM and AI BOM, every version) will be permanently deleted from the server." action="Remove" onCancel={() => setRemovingMany(false)}
        onConfirm={() => { pickedRows.forEach((a) => removeApplication(a.id)); toast.success(`${pickedRows.length} application${pickedRows.length === 1 ? '' : 's'} removed`); setPicked(new Set()); setRemovingMany(false); }} />}
      {removing && <ConfirmBox title={`Remove ${removing.name} from BOM scope?`} text="All of its BOM data (SBOM, CBOM and AI BOM, every version) will be permanently deleted from the server." action="Remove" onCancel={() => setRemoving(null)}
        onConfirm={() => { removeApplication(removing.id); toast.success(`${removing.name} removed`); setRemoving(null); }} />}
    </div>
  );
}
