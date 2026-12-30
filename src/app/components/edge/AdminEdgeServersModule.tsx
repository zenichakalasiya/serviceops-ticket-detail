/* Admin › Discovery And Agents › Edge Servers (Zeni, 30 Dec 2026) — PMG's edge-servers.html in our design system.
 * KPI cards (one per component the licence includes) → the listing → a server's own page. The licence hides a component
 * everywhere: its card, icons, columns, tab and actions (edgeStore › licensedComps). Icons here are Tabler's. */
import { useMemo, useState } from 'react';
import { Building2, Monitor, Puzzle, Server } from 'lucide-react';
import { toast } from 'sonner';
import { BulkMenuBar } from '../AssetRegisterPage';
import { TicketFilterBar } from '../TicketFilterBar';
import type { FilterRule, QuickFilterDef } from '../TicketFilterBar';
import { matchRules, optionsOf, selectAttr } from '../ComplianceShared';
import type { SortCol } from '../ComplianceShared';
import { exportTable } from '../ComplianceEndpointPanel';
import { Dash, body, iconBtn, linkBtn, muted } from '../bom/BomUi';
import { EdgeGrid } from './EdgeGrid';
import { ComponentDrawer, EdgeKpiCards, InfoDrawer } from './EdgeKpis';
import { EditDrawer, TestDrawer } from './EdgeDrawers';
import { EdgeServerDetail } from './EdgeServerDetail';
import { Bullets, COMP_ICON, CompIcons, EdgeConfirm, IdButton, NameButton, RoleTag, RowAction, TONE, Tip } from './EdgeUi';
import { IconAlertTriangle, IconArchive, IconArrowBackUp, IconCircleArrowUp, IconDownload, IconExternalLink, IconPencil, IconPlugConnected, IconRefresh, IconTrash, IconX } from './tablerIcons';
import { COMP_LABEL, LATEST, archiveBlocked, archiveServers, compsOf, deleteServers, licensedComps, restoreServers, statusOf, upgradeServers, useEdge, useLicence } from './edgeStore';
import type { CompKey, CompStatus, EdgeServer } from './edgeStore';

const cell = `block truncate text-[13px] ${body}`;
const plural = (n: number) => `${n} edge server${n === 1 ? '' : 's'}`;

export function AdminEdgeServersModule() {
  const { servers, archived } = useEdge();
  const comps = licensedComps(useLicence());
  const [open, setOpen] = useState<{ id: string; tab?: CompKey } | null>(null);
  const [list, setList] = useState<{ k: CompKey; s: CompStatus | 'All' } | null>(null);
  const [info, setInfo] = useState<CompKey | null>(null);
  const [edit, setEdit] = useState<string | null>(null);
  const [test, setTest] = useState<string | null>(null);
  const find = (id: string | null | undefined) => servers.find((n) => n.id === id);
  const server = find(open?.id), editing = find(edit), testing = find(test);
  return (
    <>
      {server ? <EdgeServerDetail key={server.id + (open?.tab ?? '')} server={server} comps={comps} initial={open?.tab} onBack={() => setOpen(null)} onEdit={() => setEdit(server.id)} onTest={() => setTest(server.id)} />
        : <Listing servers={servers} archived={archived} comps={comps} onServer={(n) => setOpen({ id: n.id })} onEdit={(n) => setEdit(n.id)} onTest={(n) => setTest(n.id)} onList={(k, s) => setList({ k, s })} onInfo={setInfo} />}
      {list && comps.includes(list.k) && <ComponentDrawer k={list.k} initial={list.s} servers={servers} onClose={() => setList(null)} onServer={(n) => { setOpen({ id: n.id, tab: list.k }); setList(null); }} />}
      {info && <InfoDrawer k={info} onClose={() => setInfo(null)} />}
      {editing && <EditDrawer key={`edit-${editing.id}`} server={editing} comps={comps} onClose={() => setEdit(null)} />}
      {testing?.caps.fileserver && <TestDrawer server={testing} onClose={() => setTest(null)} />}
    </>
  );
}

function Listing({ servers, archived, comps, onServer, onEdit, onTest, onList, onInfo }: {
  servers: EdgeServer[]; archived: EdgeServer[]; comps: CompKey[]; onServer: (n: EdgeServer) => void; onEdit: (n: EdgeServer) => void; onTest: (n: EdgeServer) => void; onList: (k: CompKey, s: CompStatus | 'All') => void; onInfo: (k: CompKey) => void;
}) {
  const [view, setView] = useState<'all' | 'archived'>('all');
  const [q, setQ] = useState('');
  const [rules, setRules] = useState<FilterRule[]>([]);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [ask, setAsk] = useState<{ do: 'archive' | 'delete'; ids: string[] } | null>(null);
  const isArch = view === 'archived', all = isArch ? archived : servers, fs = comps.includes('fileserver');
  const office = (n: EdgeServer) => n.caps.fileserver?.office ?? (n.caps.fileserver ? 'Not linked' : '');
  const role = (n: EdgeServer) => (n.caps.fileserver ? (n.caps.fileserver.main ? 'Main' : 'Relay') : '');
  const valueOf = (n: EdgeServer, field: string): string | string[] => field === 'comp' ? compsOf(n, comps).map((k) => COMP_LABEL[k]) : field === 'status' ? compsOf(n, comps).map((k) => statusOf(n.caps[k]!)) : field === 'role' ? role(n) : field === 'office' ? office(n) : n.os;
  const attrs = useMemo(() => [
    ...(comps.length ? [selectAttr('comp', 'Component', Puzzle, comps.map((k) => ({ label: COMP_LABEL[k] }))), selectAttr('status', 'Component Status', Puzzle, (['Active', 'Processing', 'Inactive'] as const).map((label) => ({ label, color: TONE[label] })))] : []),
    selectAttr('os', 'OS', Monitor, optionsOf(servers, (n) => n.os).map(({ label }) => ({ label }))),
    ...(fs ? [selectAttr('role', 'File Server', Server, [{ label: 'Main' }, { label: 'Relay' }]), selectAttr('office', 'Office', Building2, optionsOf(servers, office).map(({ label }) => ({ label })))] : []),
  ], [servers, comps, fs]);
  const quick = useMemo<QuickFilterDef[]>(() => attrs.filter((a) => (comps.length ? a.key === 'comp' || a.key === 'os' : a.key === 'os')).map((a) => ({ field: a.key, icon: a.icon as QuickFilterDef['icon'], tip: `Filter by ${a.key === 'os' ? 'OS' : 'component'}`, title: `${a.label} is`, width: 230, row: 'plain' as const, options: a.options! })), [attrs, comps]);
  const s = q.trim().toLowerCase();
  const live = rules.filter((r) => attrs.some((a) => a.key === r.field));
  const rows = matchRules(all, live, valueOf).filter((n) => !s || [n.aid, n.name, n.ip, n.os, n.credential, ...(fs ? [role(n), office(n)] : []), ...compsOf(n, comps).map((k) => COMP_LABEL[k])].some((x) => x.toLowerCase().includes(s)));
  const ids = [...picked].filter((id) => all.some((n) => n.id === id));
  const clear = () => setPicked(new Set());
  const restore = (list: string[]) => { const c = restoreServers(list); clear(); toast.success(`${plural(list.length)} restored${c ? ` · ${c} office link${c === 1 ? '' : 's'} cleared` : ''}`); };
  const archive = (list: string[]) => { if (list.every((id) => { const n = servers.find((x) => x.id === id); return !n || archiveBlocked(n); })) toast.error("The selected edge servers can't be archived"); else setAsk({ do: 'archive', ids: list }); };

  const cols: SortCol<EdgeServer>[] = [
    { key: 'id', label: 'ID', width: 'w-[104px]', sortValue: (n) => n.aid, cell: (n) => (isArch ? <span className={cell}>{n.aid}</span> : <IdButton id={n.aid} onClick={() => onServer(n)} />) },
    { key: 'name', label: 'Name', sortValue: (n) => n.name, cell: (n) => (isArch ? <span className={`${cell} font-medium`}>{n.name}</span> : <span className="flex min-w-0"><NameButton name={n.name} onClick={() => onServer(n)} /></span>) },
    ...(comps.length ? [{ key: 'comps', label: 'Components', width: 'w-[140px]', cell: (n: EdgeServer) => (compsOf(n, comps).length ? <span className="-my-1 block"><CompIcons n={n} comps={compsOf(n, comps)} archived={isArch} /></span> : <Dash />) }] : []),
    { key: 'ip', label: 'IP Address', width: 'w-[124px]', sortValue: (n) => n.ip, cell: (n) => <span className={`${cell} tabular-nums`}>{n.ip}</span> },
    { key: 'os', label: 'OS', width: 'w-[176px]', sortValue: (n) => n.os, cell: (n) => <span className={cell} title={n.os}>{n.os}</span> },
    ...(isArch ? [
      { key: 'on', label: 'Archived On', width: 'w-[190px]', sortValue: (n: EdgeServer) => Date.parse(n.archivedAt ?? '') || 0, cell: (n: EdgeServer) => <span className={cell}>{n.archivedAt}</span> },
      { key: 'by', label: 'Archived By', width: 'w-[140px]', sortValue: (n: EdgeServer) => n.archivedBy ?? '', cell: (n: EdgeServer) => <span className={cell}>{n.archivedBy}</span> },
    ] : fs ? [
      { key: 'role', label: 'File Server', width: 'w-[120px]', sortValue: role, cell: (n: EdgeServer) => (n.caps.fileserver ? <RoleTag main={n.caps.fileserver.main} /> : <Dash />) },
      { key: 'office', label: 'Office', width: 'w-[164px]', sortValue: office, cell: (n: EdgeServer) => { const f = n.caps.fileserver; if (!f) return <Dash />; if (f.office) return <span className={cell}>{f.office}</span>;
        return f.active ? <Tip text="This file server serves no agents until it is linked to a remote office. Link it from Edit."><span className="inline-flex items-center gap-1.5 text-[13px] text-[color:var(--detail-tag-warning-text,#B54708)]"><IconAlertTriangle size={15} />Not linked</span></Tip> : <span className={`text-[13px] ${muted}`}>Not linked</span>; } },
    ] : []),
    { key: 'actions', label: 'Actions', width: 'w-[128px]', fixed: true, cell: (n) => <span className="-ml-2 flex items-center">
      {isArch ? <>
        <RowAction label="Restore" onClick={() => restore([n.id])}><IconArrowBackUp size={16} /></RowAction>
        <RowAction label="Delete" danger onClick={() => setAsk({ do: 'delete', ids: [n.id] })}><IconTrash size={16} /></RowAction>
      </> : <>
        <RowAction label="Edit" onClick={() => onEdit(n)}><IconPencil size={16} /></RowAction>
        {fs && <RowAction label="Test Connection" reason={n.caps.fileserver ? undefined : 'Test Connection needs a File Server on this machine'} onClick={() => onTest(n)}><IconPlugConnected size={16} /></RowAction>}
        <RowAction label="Archive" reason={archiveBlocked(n) && (fs ? archiveBlocked(n) : "This server can't be archived")} onClick={() => archive([n.id])}><IconArchive size={16} /></RowAction>
      </>}
    </span> },
  ];
  const download = () => exportTable({ format: 'CSV', name: 'edge_servers', title: 'Edge Servers', head: [], columns: ['ID', 'Name', ...(comps.length ? ['Components'] : []), 'IP Address', 'OS', ...(fs ? ['File Server', 'Office'] : [])],
    rows: rows.map((n) => [n.aid, n.name, ...(comps.length ? [compsOf(n, comps).map((k) => COMP_LABEL[k]).join(' / ') || '—'] : []), n.ip, n.os, ...(fs ? [role(n) || '—', office(n) || '—'] : [])]) });

  const targets = ask ? all.filter((n) => ask.ids.includes(n.id)) : [];
  const go = ask?.do === 'archive' ? targets.filter((n) => !archiveBlocked(n)) : targets, skipped = targets.filter((n) => !go.includes(n)), one = go.length === 1 ? go[0] : null;
  const effects = one ? [
    fs && one.caps.fileserver?.active && one.caps.fileserver.office && `Agents in ${one.caps.fileserver.office} will get patches from the Main file server.`,
    comps.includes('poller') && one.caps.poller?.active && 'The Poller stops and its Discovery seat is released.',
    comps.includes('connector') && one.caps.connector?.active && 'Integrations that use its Integration Connector stop syncing.',
  ].filter(Boolean) as string[] : [];
  const who = one ? <><b className={`font-semibold ${body}`}>{one.name}</b> ({one.aid})</> : plural(go.length);

  return (
    <div className="px-4 py-6">
      <div className="mb-4">
        <h1 className={`text-[16px] font-semibold ${body}`}>Edge Servers</h1>
        <p className={`mt-1 text-[13px] leading-[1.6] ${muted}`}>{comps.length ? 'Manage edge servers and their components, with health and connection status at a glance.' : 'Manage the edge servers connected to ServiceOps.'}{' '}
          <button type="button" onClick={() => toast.success('Opening the docs')} className="inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">View Docs <IconExternalLink size={13} /></button></p>
      </div>
      {comps.length > 0 && <EdgeKpiCards servers={servers} comps={comps} onOpen={onList} onInfo={onInfo} />}
      <div data-grid-toolbar="" className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative w-[280px]">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search edge servers" className={`h-9 w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] pl-3 pr-8 text-[13px] placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none ${body}`} />
          {q && <button type="button" aria-label="Clear search" onClick={() => setQ('')} className={`absolute right-2.5 top-1/2 -translate-y-1/2 ${muted}`}><IconX size={15} /></button>}
        </div>
        <TicketFilterBar quickFirst rules={live} setRules={setRules} noun="edge server" attrs={attrs} quickFilters={quick} />
        <div className="ml-auto flex items-center gap-2">
          <div className="pill-track" role="group" aria-label="Show"><button type="button" aria-pressed={!isArch} onClick={() => { setView('all'); clear(); }}>All</button><button type="button" aria-pressed={isArch} onClick={() => { setView('archived'); clear(); }}>Archived{archived.length ? ` (${archived.length})` : ''}</button></div>
          <Tip text="Download"><button type="button" aria-label="Download" className={`${iconBtn} !size-9`} onClick={download}><IconDownload size={17} /></button></Tip>
          <Tip text="Refresh"><button type="button" aria-label="Refresh" className={`${iconBtn} !size-9`} onClick={() => toast.success('Edge Servers refreshed')}><IconRefresh size={17} /></button></Tip>
        </div>
      </div>
      {ids.length > 0 && <BulkMenuBar className="mb-3" count={ids.length} onRun={(a) => a.onClick(ids)} onClear={clear} actions={isArch
        ? [{ label: 'Restore', icon: <IconArrowBackUp size={16} />, onClick: restore }, { label: 'Delete', danger: true, icon: <IconTrash size={16} />, onClick: (x) => setAsk({ do: 'delete', ids: x }) }]
        : [{ label: 'Upgrade build', icon: <IconCircleArrowUp size={16} />, onClick: (x) => { const c = upgradeServers(x, comps); clear(); toast.success(c ? `Upgraded ${plural(c)} to ${LATEST}` : `All selected are already on ${LATEST}`); } }, { label: 'Archive', icon: <IconArchive size={16} />, onClick: archive }]} />}
      <div className="-mx-4">
        <EdgeGrid rows={rows} cols={cols} rowKey={(n) => n.id} minW={fs || isArch ? 1140 : 860} picked={picked} onPick={setPicked} resetKey={`${view}${q}${JSON.stringify(rules)}`}
          empty={<p className={`py-14 text-center text-[13px] ${muted}`}>{!all.length ? 'No archived edge servers.' : <>No edge server matches these filters. <button type="button" onClick={() => { setQ(''); setRules([]); }} className={linkBtn}>Clear filters</button></>}</p>} />
        {!isArch && comps.length > 0 && <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 px-6 py-2.5 text-[12px] ${muted}`}>{comps.map((k) => { const Icon = COMP_ICON[k]; return <span key={k} className="inline-flex items-center gap-1.5"><Icon size={14} />{COMP_LABEL[k]}</span>; })}<span className="h-3 w-px bg-[color:var(--detail-border,#E5E7EB)]" />{(['Active', 'Processing', 'Inactive'] as const).map((x) => <span key={x} className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full" style={{ backgroundColor: TONE[x] }} />{x}</span>)}</div>}
      </div>

      {ask?.do === 'archive' && <EdgeConfirm title={one ? 'Archive edge server?' : `Archive ${plural(go.length)}?`} action="Archive" onCancel={() => setAsk(null)} onConfirm={() => { archiveServers(ask.ids); setAsk(null); clear(); toast.success(one ? `${one.name} archived` : `${plural(go.length)} archived`); }}>
        <p>{who} {one ? 'moves' : 'move'} to the Archived list and {one ? 'is' : 'are'} no longer managed. Nothing is uninstalled from the machine{one ? '' : 's'}.</p>
        {effects.length > 0 && <Bullets items={effects} />}
        <p>You can restore {one ? 'it' : 'them'} later from the Archived list, or delete {one ? 'it' : 'them'} there to uninstall everything.</p>
        {skipped.length > 0 && <p>{skipped.map((n) => n.name).join(', ')} {skipped.length === 1 ? 'is' : 'are'} skipped, because {skipped.length === 1 ? 'it' : 'they'} can't be archived.</p>}
      </EdgeConfirm>}
      {ask?.do === 'delete' && <EdgeConfirm danger title={one ? 'Delete edge server?' : `Delete ${plural(go.length)}?`} action="Delete and uninstall" onCancel={() => setAsk(null)} onConfirm={() => { deleteServers(ask.ids); setAsk(null); clear(); toast.success(`${plural(go.length)} deleted · uninstall sent to the machine${one ? '' : 's'}`); }}>
        <p>{who} will be deleted permanently, and everything ServiceOps installed on {one ? 'this machine' : 'these machines'} will be uninstalled, with logs and settings.</p>
        {one && compsOf(one, comps).length > 0 && <Bullets items={compsOf(one, comps).map((k) => `${COMP_LABEL[k]} (${one.caps[k]!.cid})${k === 'fileserver' ? `, and its patch store ${one.caps.fileserver!.store}` : ''}`)} />}
        <p>If a machine is offline, the uninstall runs as soon as it reconnects. This can't be undone.</p>
      </EdgeConfirm>}
    </div>
  );
}
