/* Edge Servers — one server's page. Its tabs are the components installed on it (within the licence) plus Audit Trail.
 * Every component tab reads the same way: warnings → a details row that folds → KPI cards (File Server only, as in PMG's
 * page) → the list. A component still on an old build shows the upgrade state instead of all that. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { AuditTrailsTabContent } from '../AuditTrailsTabContent';
import { NoMatch, TabListToolbar, anyFilter, matchesFilter, matchesSearch, optionsFrom } from '../ComplianceTabFilter';
import type { FilterGroup, FilterValue } from '../ComplianceTabFilter';
import type { SortCol } from '../ComplianceShared';
import { BulkMenuBar } from '../AssetRegisterPage';
import { HeaderIdPill } from '../HeaderIdPill';
import { alertKpiItems } from '../HeaderAlertPills';
import { ViewPills } from '../vm/VmShared';
import { Dash, body, btnPrimary, idPill, linkBtn, muted } from '../bom/BomUi';
import { InlineTab } from './EdgeKpis';
import { EdgeGrid } from './EdgeGrid';
import { FILE_ACTIONS, FileDrawer, Progress, downloadLog, filePct, fileSpeed } from './EdgeDrawers';
import { COMP_ICON, DeploymentIds, EdgeConfirm, Pill, RoleTag, RowAction, TONE, Tip } from './EdgeUi';
import { IconAlertTriangle, IconArrowLeft, IconChevronDown, IconCircleArrowUp, IconEye, IconLoader2, IconLock, IconPencil, IconPlayerPlay, IconPlayerStop, IconPlugConnected, IconPower, IconRefresh, IconX } from './tablerIcons';
import type { TablerIcon } from './tablerIcons';
import { COMP_LABEL, LATEST, canDo, compsOf, fileRemark, fileStatus, fmtMB, isOld, lastSyncOf, mainServer, patchSource, retries, runFiles, startFileServer, statusOf, upgradeComp, useEdge, versionOf } from './edgeStore';
import type { CompKey, EdgeServer, FileAction, Job } from './edgeStore';

export type DetailTab = CompKey | 'audit';
const cell = `block truncate text-[13px] ${body}`;
/* The header reads like the ticket detail pages (Zeni, 30 Dec 2026): 11px label + 12px value on one line, "+N" when it
 * does not fit; 32px icon buttons in the secondary text colour; a text button's arrow sits in its own cell. */
const fact = (key: string, label: string, value: string) => ({ key, tip: `${label}: ${value}`, node: <span className="inline-flex items-center gap-1.5"><span className={`text-[11px] ${muted}`}>{label}</span><span className={`text-[12px] font-medium ${body}`}>{value}</span></span> });
const headIcon = 'inline-flex size-8 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-secondary,#6b7280)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]';
const now = () => new Date().toLocaleTimeString('en-GB');

export function EdgeServerDetail({ server: n, comps: allowed, initial, onBack, onEdit, onTest }: { server: EdgeServer; comps: CompKey[]; initial?: CompKey; onBack: () => void; onEdit: () => void; onTest: () => void }) {
  const comps = compsOf(n, allowed);
  const [picked, setTab] = useState<DetailTab>(initial ?? comps[0] ?? 'audit');
  const tab: DetailTab = picked === 'audit' || comps.includes(picked) ? picked : comps[0] ?? 'audit';
  const [logs, setLogs] = useState(false);
  const [at, setAt] = useState(now);
  const old = comps.some((k) => isOld(n, k));
  const chips = [
    /* The components lead the subtitle: icon, name and status as a tinted pill, no boxes (Zeni, 30 Dec 2026). */
    ...comps.map((k) => { const Icon = COMP_ICON[k], word = isOld(n, k) ? 'Needs upgrade' : statusOf(n.caps[k]!); return { key: k, tip: `${COMP_LABEL[k]}: ${word}`, node: (
      <button type="button" onClick={() => setTab(k)} title={`Open the ${COMP_LABEL[k]} tab`} className="group/c inline-flex items-center gap-1.5"><Icon size={15} className="text-[color:var(--detail-text-secondary,#64748B)]" /><span className={`text-[12px] font-medium decoration-dotted underline-offset-4 group-hover/c:underline ${body}`}>{COMP_LABEL[k]}</span><Pill label={word} /></button>) }; }),
    fact('ip', 'IP Address', n.ip), fact('url', 'URL', n.url), fact('os', 'OS', n.os), fact('arch', 'Architecture', n.arch), fact('cred', 'Credential Profile', n.credential),
    fact('version', 'Version', versionOf(n, allowed)), fact('sync', 'Last Sync', lastSyncOf(n, allowed)),
    ...(old ? alertKpiItems([{ key: 'upgrade', label: 'Upgrade Pending', tone: 'warning', icon: 'breach', tip: `Upgrade: pending, ${LATEST} is available` }]) : []),
  ];
  const audit = n.audit.filter((a) => a.cid === n.aid || !(['fileserver', 'poller', 'connector'] as CompKey[]).some((k) => n.caps[k]?.cid === a.cid && !allowed.includes(k)));
  return (
    <div className="flex min-h-full flex-col">
      <div className="border-b border-[color:var(--detail-border,#e5e7eb)] px-4 pb-3 pt-4">
        <div className="flex items-start gap-2">
          <button type="button" onClick={onBack} aria-label="Back to Edge Servers" title="Back to Edge Servers" className="-ml-1 flex size-8 flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] hover:text-[color:var(--detail-text,#364658)]"><IconArrowLeft size={18} /></button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3">
              <h1 className={`flex min-w-0 flex-1 items-center gap-2 text-[18px] font-semibold ${body}`}><HeaderIdPill id={n.aid} /><span className="truncate">{n.name}</span></h1>
              <div className="flex flex-shrink-0 items-center gap-2">
                <Tip text="Refresh" side="bottom"><button type="button" aria-label="Refresh" onClick={() => { setAt(now()); toast.success('Edge server refreshed'); }} className={headIcon}><IconRefresh size={16} strokeWidth={2} /></button></Tip>
                {comps.includes('fileserver') && <Tip text="Test Connection" side="bottom"><button type="button" aria-label="Test Connection" onClick={onTest} className={headIcon}><IconPlugConnected size={16} strokeWidth={2} /></button></Tip>}
                <Tip text="Edit" side="bottom"><button type="button" aria-label="Edit" onClick={onEdit} className={headIcon}><IconPencil size={16} strokeWidth={2} /></button></Tip>
                {comps.length > 0 && <div className="relative">
                  <button type="button" aria-haspopup="menu" aria-expanded={logs} onClick={() => setLogs((v) => !v)} className="inline-flex h-8 items-stretch whitespace-nowrap rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[12px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">
                    <span className="flex items-center px-4">Download Log</span><span className="flex items-center border-l border-[color:var(--default-button-border,#DFE5ED)] px-1.5 text-[color:var(--detail-text-secondary,#6b7280)]"><IconChevronDown size={14} strokeWidth={2} className={`transition-transform ${logs ? 'rotate-180' : ''}`} /></span>
                  </button>
                  {logs && <><div className="fixed inset-0 z-40" onClick={() => setLogs(false)} /><div role="menu" className="app-menu absolute right-0 top-full z-50 mt-1 w-[210px] rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-lg">
                    {comps.map((k) => { const Icon = COMP_ICON[k]; return <button key={k} type="button" role="menuitem" onClick={() => { setLogs(false); downloadLog(n, k); }} className={`flex w-full items-center gap-2.5 px-4 py-2 text-left text-[13px] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)] ${body}`}><Icon size={16} className={muted} />{COMP_LABEL[k]}</button>; })}
                  </div></>}
                </div>}
              </div>
            </div>
            {/* Dividers hang left of each item and the row clips them, so a wrapped line never starts or ends on one. */}
            <div className="mt-1 overflow-hidden"><div className="-ml-[21px] flex flex-wrap items-center gap-y-1.5 whitespace-nowrap">
              {chips.map((c) => <span key={c.key} className="relative inline-flex items-center pl-[21px] before:absolute before:left-[10px] before:top-1/2 before:h-3 before:w-px before:-translate-y-1/2 before:bg-[color:var(--neutral-lighter,#E5E7EB)] before:content-['']">{c.node}</span>)}
            </div></div>
          </div>
        </div>
      </div>
      <div role="tablist" className="flex items-center gap-2.5 border-b border-[color:var(--detail-border,#e5e7eb)] px-4">
        {comps.map((k) => <InlineTab key={k} on={tab === k} onClick={() => setTab(k)}>{COMP_LABEL[k]}{isOld(n, k) && <Tip text="Needs an upgrade"><IconLock size={14} /></Tip>}</InlineTab>)}
        <InlineTab on={tab === 'audit'} onClick={() => setTab('audit')}>Audit Trail</InlineTab>
      </div>
      {tab === 'audit' ? (
        <AuditTrailsTabContent entries={audit.map((a, i) => ({ id: `${i}`, timestamp: a.time, user: a.user, userInitials: a.user.split('.').map((s) => s[0]).join('').toUpperCase(), userColor: 'var(--avatar-technician-bg,#3D8BD0)', action: a.event, details: `${a.text}${a.cid !== n.aid ? ` (${a.cid})` : ''} · IP ${n.ip}`, changes: [] }))} />
      ) : isOld(n, tab) ? <NeedsUpgrade key={tab} n={n} k={tab} /> : tab === 'fileserver' ? <FileServerTab key={n.id} n={n} at={at} onEdit={onEdit} onTest={onTest} /> : tab === 'poller' ? <PollerTab n={n} /> : <ConnectorTab n={n} />}
    </div>
  );
}

/* ── shared by the tabs ───────────────────────────────────────────────────── */
/** The component's facts in one tight row that folds away. */
function DetailsRow({ facts, extra, note }: { facts: [string, ReactNode][]; extra?: ReactNode; note?: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="rounded-lg bg-[color:var(--detail-surface,#F9FAFB)]">
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-2 px-4 py-2.5 text-left">
        <span className={`text-[13px] font-semibold ${body}`}>Details</span>{extra}
        <span className={`ml-auto text-[12px] tabular-nums ${muted}`}>{note}</span>
        <IconChevronDown size={16} className={`flex-shrink-0 transition-transform ${muted} ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <dl className="flex flex-wrap items-center gap-x-8 gap-y-1.5 px-4 pb-3">{facts.map(([l, v]) => <div key={l} className="flex items-baseline gap-2 text-[13px]"><dt className={`text-[12px] ${muted}`}>{l}</dt><dd className={`font-medium ${body}`}>{v}</dd></div>)}</dl>}
    </section>
  );
}
function Banner({ tone, icon: Icon, title, children }: { tone: 'info' | 'warning'; icon: TablerIcon; title: string; children: ReactNode }) {
  const c = tone === 'info' ? ['var(--blue-05,#EBF5FF)', 'var(--info-color,#3D8BD0)'] : ['var(--detail-tag-warning-bg,#FEF7E6)', 'var(--detail-tag-warning-text,#B54708)'];
  return <div className="flex items-start gap-3 rounded-lg px-4 py-3" style={{ backgroundColor: c[0] }}><Icon size={18} className="mt-px flex-shrink-0" style={{ color: c[1] }} /><div className="text-[13px] leading-[1.55]"><div className={`font-semibold ${body}`}>{title}</div><div className="text-[color:var(--detail-text-secondary,#64748B)]">{children}</div></div></div>;
}
/** The File Server is off: a clean outlined box, red (the Inactive colour) only on its icon, with the way back on as a button. */
function OffBox({ button, onClick, children }: { button: string; onClick: () => void; children: ReactNode }) {
  return (
    <div role="status" className="flex items-center gap-3 rounded-lg border border-[color:var(--widget-border-color,#E5E7EB)] px-4 py-3">
      <span className="flex size-8 flex-shrink-0 items-center justify-center rounded" style={{ backgroundColor: 'var(--detail-tag-danger-bg,#FEF2F2)', color: 'var(--detail-tag-danger-text,#B42318)' }}><IconPower size={17} strokeWidth={2} /></span>
      <div className="min-w-0 flex-1 text-[13px] leading-[1.55]"><div className={`font-semibold ${body}`}>File Server is off</div><div className="text-[color:var(--detail-text-secondary,#64748B)]">{children}</div></div>
      <button type="button" onClick={onClick} className={`${btnPrimary} h-8 flex-shrink-0 px-3`}>{button}</button>
    </div>
  );
}
const Quiet = ({ children }: { children: ReactNode }) => <p className={`py-14 text-center text-[13px] ${muted}`}>{children}</p>;

/** Shown in place of a tab whose component is on an older build (ES-1006, ES-1007). */
function NeedsUpgrade({ n, k }: { n: EdgeServer; k: CompKey }) {
  const [busy, setBusy] = useState(false);
  const c = n.caps[k]!, L = COMP_LABEL[k], Icon = COMP_ICON[k];
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <span className="relative mb-4 flex size-16 items-center justify-center rounded-lg bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text-muted,#7B8FA5)]"><Icon size={30} strokeWidth={1.5} />
        <span className="absolute -bottom-2 -right-2 flex size-7 items-center justify-center rounded border-2 border-[color:var(--page-background-color,#fff)]" style={{ backgroundColor: 'var(--detail-tag-warning-bg,#FEF7E6)', color: 'var(--detail-tag-warning-text,#B54708)' }}><IconLock size={14} strokeWidth={2} /></span></span>
      <h3 className={`text-[15px] font-semibold ${body}`}>{L} needs an upgrade</h3>
      <p className="mt-1 max-w-[640px] text-balance text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">This {L} is on version {c.version}. Upgrade it to {LATEST} to use it here.</p>
      {c.upg === 'offline' ? <p className="mt-1 max-w-[640px] text-balance text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">It was offline during the upgrade. It will upgrade on its own once it is back online.</p>
        : <button type="button" disabled={busy} onClick={() => { setBusy(true); window.setTimeout(() => { upgradeComp(n.id, k); toast.success(`${L} upgraded to ${LATEST}`); }, 1800); }} className={`${btnPrimary} mt-4 h-9 px-4`}>{busy ? <><IconLoader2 size={16} className="animate-spin" />Upgrading…</> : <><IconCircleArrowUp size={16} />Upgrade to {LATEST}</>}</button>}
    </div>
  );
}

/* ── File Server ──────────────────────────────────────────────────────────── */
function Kpi({ label, value, unit, sub, color, tip, onClick, bar, words, tag }: { label: string; /** the value is words, not a number: one size smaller */ words?: boolean; /** a status, at the right of the title */ tag?: ReactNode; value: ReactNode; unit?: string; sub?: ReactNode; color?: string; tip?: string; onClick?: () => void; bar?: ReactNode }) {
  const Box = onClick ? 'button' : 'div';
  return (
    <Box {...(onClick ? { type: 'button' as const, onClick } : {})} data-kpi="" title={tip} className={`flex min-w-0 flex-col items-stretch justify-start gap-0 rounded-lg border border-[color:var(--widget-border-color,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] px-4 py-3 text-left transition-all ${onClick ? 'cursor-pointer hover:border-[color:var(--border-color-hover,#C9D4E0)] hover:shadow-sm' : ''}`}>
      <div className="flex items-center justify-between gap-2"><span className="truncate text-[12px] font-medium leading-[18px] text-[color:var(--detail-text-secondary,#64748B)]">{label}</span>{tag && <span className="-my-0.5 flex flex-shrink-0">{tag}</span>}</div>
      <div className="mt-1.5 flex items-baseline gap-1.5 whitespace-nowrap"><span className={`truncate font-semibold leading-7 tabular-nums ${words ? 'text-[16px]' : 'text-[20px]'} text-[color:var(--page-text-color,#1E293B)]`} style={color ? { color } : undefined}>{value}</span>{unit && <span className={`text-[12px] ${muted}`}>{unit}</span>}</div>
      <div className="mt-auto pt-1">{bar ?? <div className={`truncate text-[12px] ${muted}`}>{sub}</div>}</div>
    </Box>
  );
}
const files = (n: number) => `file${n === 1 ? '' : 's'}`;

function FileServerTab({ n, at, onEdit, onTest }: { n: EdgeServer; at: string; onEdit: () => void; onTest: () => void }) {
  const { servers } = useEdge();
  const f = n.caps.fileserver!, main = mainServer(servers);
  const [view, setView] = useState<'active' | 'done'>('active');
  const [q, setQ] = useState('');
  const [flt, setFlt] = useState<FilterValue>({});
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [cancel, setCancel] = useState<string[] | null>(null);
  const go = (v: 'active' | 'done', status?: string) => { setView(v); setQ(''); setFlt(status ? { status: [status] } : {}); setPicked(new Set()); };

  const count = (s: string) => f.jobs.filter((j) => fileStatus(j) === s).length;
  const failed = f.done.filter((j) => j.result === 'fail' && j.day).length;
  const pct = Math.round((f.used / f.cap) * 100), full = pct >= 95, low = pct >= 85 && !full, live = f.active && f.reach;
  const src = patchSource(f), mainOk = !!main?.caps.fileserver?.active && main.caps.fileserver.reach;
  const state = !f.active ? 'Inactive' : !f.reach ? 'Unreachable' : !f.office ? 'Not linked' : full ? 'Storage full' : f.jobs.some((j) => j.state === 'transferring' || j.state === 'verifying') ? 'Downloading' : 'Idle';
  const blocked = !f.reach ? 'Server unreachable. Actions are unavailable.' : undefined;

  const list = view === 'active' ? f.jobs : f.done;
  const get = (j: Job): Record<string, string> => ({ status: fileStatus(j), source: j.src === 'internet' ? 'Internet' : 'Main file server' });
  const rows = list.filter((j) => matchesFilter(flt, (g) => get(j)[g]) && matchesSearch(q, [j.patch, j.name, ...j.deps]));
  const sources = optionsFrom(list.map((j) => get(j).source));
  const groups: FilterGroup[] = [{ key: 'status', label: 'Status', options: (view === 'active' ? ['Downloading', 'In Progress', 'On Hold'] : ['Success', 'Failed']).map((v) => ({ value: v, dot: TONE[v] })) }, ...(sources.length > 1 ? [{ key: 'source', label: 'Source', options: sources }] : [])];
  const act = (ids: string[], a: FileAction) => {
    if (a === 'cancel') { const can = ids.filter((id) => { const j = list.find((x) => x.id === id); return j && canDo(j, a); }); if (can.length) setCancel(can); else toast.error('Only downloads that are on hold or not started can be cancelled. Stop them first.'); return; }
    const c = runFiles(n.id, ids, a); setPicked(new Set());
    c ? toast.success(`${FILE_ACTIONS[a].past} · ${c} ${files(c)}`) : toast.error(`None of the selected files can be ${a === 'stop' ? 'stopped' : a === 'resume' ? 'resumed' : 'retried'}.`);
  };
  const cols: SortCol<Job>[] = [
    { key: 'patch', label: 'Patch ID', width: 'w-[110px]', sortValue: (j) => j.patch, cell: (j) => <button type="button" onClick={() => setOpenId(j.id)} className={`${idPill} transition-colors hover:bg-[color:var(--neutral-lighter,#d0e8f9)]`}>{j.patch}</button> },
    { key: 'name', label: 'Patch Name', sortValue: (j) => j.name, cell: (j) => <span className={cell} title={j.name}>{j.name}</span> },
    { key: 'dep', label: 'Deployment ID', width: 'w-[160px]', sortValue: (j) => j.deps[0], cell: (j) => <DeploymentIds ids={j.deps} onOpen={() => setOpenId(j.id)} /> },
    { key: 'status', label: 'Status', width: 'w-[150px]', sortValue: fileStatus, cell: (j) => <Tooltip delayDuration={200}><TooltipTrigger asChild><span className="inline-flex max-w-full cursor-default"><Pill label={fileStatus(j)} /></span></TooltipTrigger><TooltipContent side="left" className="w-[230px] text-wrap"><FileTip j={j} /></TooltipContent></Tooltip> },
    { key: 'retry', label: 'Retry Count', width: 'w-[136px]', sortValue: retries, cell: (j) => <span className={`${cell} tabular-nums`}>{retries(j)}</span> },
    ...(view === 'done' ? [{ key: 'at', label: 'Finished On', width: 'w-[170px]', sortValue: (j: Job) => Date.parse(j.at ?? '') || 0, cell: (j: Job) => <span className={cell}>{j.at}</span> }] : []),
    { key: 'actions', label: 'Actions', width: 'w-[130px]', fixed: true, cell: (j) => <span className="-ml-2 flex items-center">
      <RowAction label="View" onClick={() => setOpenId(j.id)}><IconEye size={16} /></RowAction>
      {canDo(j, 'stop') && <RowAction label="Stop" reason={blocked} onClick={() => act([j.id], 'stop')}><IconPlayerStop size={16} /></RowAction>}
      {canDo(j, 'resume') && <RowAction label="Resume" reason={blocked} onClick={() => act([j.id], 'resume')}><IconPlayerPlay size={16} /></RowAction>}
      {canDo(j, 'cancel') && <RowAction label="Cancel download" danger reason={blocked} onClick={() => act([j.id], 'cancel')}><IconX size={16} /></RowAction>}
      {canDo(j, 'retry') && <RowAction label="Retry" reason={blocked} onClick={() => act([j.id], 'retry')}><IconRefresh size={16} /></RowAction>}
    </span> },
  ];
  const job = openId ? [...f.jobs, ...f.done].find((j) => j.id === openId) : undefined;
  const bulk = (view === 'active' ? [['stop', IconPlayerStop], ['resume', IconPlayerPlay], ['cancel', IconX]] : [['retry', IconRefresh]]) as [FileAction, TablerIcon][];

  return (
    <div className="pt-4">
      <div className="space-y-4 px-4">
        {!f.active ? <OffBox button={n.master ? 'Start File Server' : 'Turn on in Edit'} onClick={n.master ? () => { startFileServer(n.id); toast.success(`File Server started on ${n.name}`); } : onEdit}>
            {n.master ? 'This server is not downloading or serving any patches. Start it, then link it to a remote office in Edit.' : 'This server is not downloading or serving any patches. Agents in its office use the Main file server until it is on.'}
          </OffBox>
          : <>
            {!f.reach && <Banner tone="warning" icon={IconPlugConnected} title="Not reachable from ServiceOps">Last contact {f.lastSync}. Showing the last known activity. Transfers continue on the server and resume from where they stopped once it reconnects. <button type="button" onClick={onTest} className={`${linkBtn} !text-[13px]`}>Test connection</button></Banner>}
            {!f.office && <Banner tone="warning" icon={IconAlertTriangle} title="Not linked to a remote office">This server serves no agents, so it receives no patches. <button type="button" onClick={onEdit} className={`${linkBtn} !text-[13px]`}>Link it from Edit</button></Banner>}
            {(full || low) && <Banner tone="warning" icon={IconAlertTriangle} title={`Storage ${full ? 'full' : 'low'}: ${f.used} of ${f.cap} GB (${pct}%)`}>{full ? 'New transfers are blocked at 95%. Free up space on the patch store drive.' : 'Transfers stop when storage reaches 95%.'}</Banner>}
          </>}
        <DetailsRow extra={<><RoleTag main={f.main} /><Pill label={state} /></>} note={!f.active ? undefined : f.reach ? `Last updated ${at}` : `Last contact ${f.lastSync}`}
          facts={[['Remote Office', f.office ? `${f.office}${f.main ? '' : ' (Remote)'}` : 'Not linked'], ['Storage Location', f.store], ...(f.main ? [] : [['Download from Internet', f.internet ? 'Enabled' : 'Disabled'] as [string, ReactNode]])]} />
        <div className="grid grid-cols-3 gap-3 xl:grid-cols-5">
          <Kpi label="Patch Source" words tag={!f.main && !f.internet ? <Pill label={mainOk ? 'Reachable' : 'Unreachable'} /> : undefined} value={src} sub={f.main ? 'Vendor & third-party' : f.internet ? "This office's internet" : <span title={main?.name}>{main?.name}</span>} />
          <Kpi label="Downloading" value={count('Downloading')} unit={files(count('Downloading'))} sub={`${count('In Progress')} in progress · ${count('On Hold')} on hold`} onClick={f.jobs.length ? () => go('active') : undefined} />
          <Kpi label="Failed · Last 24 h" value={failed} unit={files(failed)} color={failed ? 'var(--detail-tag-danger-text,#B42318)' : undefined} sub={failed ? <span className="text-[color:var(--page-link-color,#3D8BD0)]">View in Downloaded</span> : 'No failures'} onClick={failed ? () => go('done', 'Failed') : undefined} />
          <Kpi label="Avg. Network Speed" value={live ? f.speed : '—'} unit={live ? 'Mbps' : undefined} sub={live ? 'Last 15 min average' : 'No reading while not serving'} tip="Measured on this machine's network adapter. Shows whether slow downloads come from the network." />
          <Kpi label="Storage" value={f.used} unit={`of ${f.cap} GB used`} tip={`${pct}% used · ${f.cap - f.used} GB free`} bar={<div className="flex h-[18px] items-center"><Progress pct={pct} color={full ? 'var(--red-60,#EF4444)' : low ? 'var(--orange-50,#F97316)' : undefined} /></div>} />
        </div>
        <div className="flex items-center justify-between gap-4">
          <ViewPills value={view} onChange={(v) => go(v)} options={[{ value: 'active', label: 'Downloading', n: f.jobs.length }, { value: 'done', label: 'Downloaded', n: f.done.length }]} />
          <TabListToolbar className="w-[460px] max-w-[60%]" insetItems search={q} onSearch={setQ} value={flt} onChange={setFlt} groups={groups} placeholder="Search by patch or deployment ID" />
        </div>
      </div>
      {picked.size > 0 && <BulkMenuBar className="mx-4 mt-3" count={picked.size} onRun={(a) => a.onClick([...picked])} onClear={() => setPicked(new Set())} actions={bulk.map(([a, Icon]) => ({ label: FILE_ACTIONS[a].label, icon: <Icon size={16} />, danger: a === 'cancel', onClick: (ids: string[]) => (blocked ? toast.error(blocked) : act(ids, a)) }))} />}
      <div className="mt-2"><EdgeGrid rows={rows} cols={cols} rowKey={(j) => j.id} minW={940} perPage={20} picked={picked} onPick={setPicked} resetKey={`${view}${q}${JSON.stringify(flt)}`}
        empty={anyFilter(q, flt) ? <NoMatch what="files" onClear={() => { setQ(''); setFlt({}); }} /> : <Quiet>{view === 'done' ? 'No files have been downloaded to this server yet.' : !f.active ? 'File Server is inactive. Nothing is being downloaded.' : !f.office ? 'Not linked to a remote office. No patches are sent to this server.' : 'Nothing to download. Every file the deployments need is already in this patch store.'}</Quiet>} /></div>
      {job && <FileDrawer server={n} job={job} blocked={blocked} onCancel={() => setCancel([job.id])} onClose={() => setOpenId(null)} />}
      {cancel && <EdgeConfirm danger title={`Cancel ${cancel.length} download${cancel.length === 1 ? '' : 's'}?`} action={cancel.length === 1 ? 'Cancel download' : 'Cancel downloads'} onCancel={() => setCancel(null)} onConfirm={() => { const c = runFiles(n.id, cancel, 'cancel'); setCancel(null); setOpenId(null); setPicked(new Set()); toast.success(`Cancelled · ${c} ${files(c)}`); }}>
        <p>Partial files are discarded. Their deployments won't get these files from this server until they are deployed again.</p></EdgeConfirm>}
    </div>
  );
}
function FileTip({ j }: { j: Job }) {
  const row = (l: string, v: string) => <div key={l} className="flex justify-between gap-3"><span className="opacity-75">{l}</span><span className="text-right font-medium">{v}</span></div>;
  if (j.result) return <div className="space-y-1"><div className="font-semibold">{fileRemark(j)}</div>{row('Finished', j.at ?? '—')}</div>;
  if (!j.started || j.state === 'queued' || j.state === 'waiting') return <div><div className="font-semibold">Not started yet</div><div className="opacity-80">{fileRemark(j)}</div></div>;
  const left = j.state === 'transferring' && j.rate ? Math.round((j.mb * (1 - j.pct / 100)) / j.rate) : null;
  return <div className="space-y-1"><div className="font-semibold">{Math.floor(filePct(j))}% downloaded</div>{row('Downloaded', `${fmtMB((j.mb * j.pct) / 100)} of ${fmtMB(j.mb)}`)}{row('Speed', fileSpeed(j))}{row('Time left', left === null ? '—' : left >= 60 ? `${Math.floor(left / 60)}m ${left % 60}s` : `${left}s`)}{row('Started', j.started)}</div>;
}

/* ── Poller ───────────────────────────────────────────────────────────────── */
interface Task { id: string; task: string; type: string; status: string; out: string; when: string }
function PollerTab({ n }: { n: EdgeServer }) {
  const p = n.caps.poller!, cur = p.active ? p.current : null;
  const [q, setQ] = useState('');
  const [flt, setFlt] = useState<FilterValue>({});
  const all: Task[] = [...(cur ? [{ id: 'now', task: cur.task, type: cur.taskType, status: 'Processing', out: cur.detail, when: `Started ${cur.startedAt}` }] : []), ...p.recent.map((r, i) => ({ id: `${i}`, task: r[0], type: /agent install/i.test(r[0]) ? 'Agent Installation' : 'Network Scan', status: r[1], out: r[2], when: r[3] }))];
  const rows = all.filter((t) => matchesFilter(flt, (g) => (g === 'type' ? t.type : t.status)) && matchesSearch(q, [t.task, t.type, t.status, t.out]));
  const cols: SortCol<Task>[] = [
    { key: 'task', label: 'Task', sortValue: (t) => t.task, cell: (t) => <span className={`${cell} font-medium`} title={t.task}>{t.task}</span> },
    { key: 'type', label: 'Task Type', width: 'w-[160px]', sortValue: (t) => t.type, cell: (t) => <span className={cell}>{t.type}</span> },
    { key: 'status', label: 'Status', width: 'w-[130px]', sortValue: (t) => t.status, cell: (t) => <Pill label={t.status} /> },
    { key: 'out', label: 'Progress / Output', width: 'w-[280px]', cell: (t) => { const m = /^(\d+)\s*\/\s*(\d+)\s+(.*)$/.exec(t.out); return m ? <span className="flex items-center gap-2.5"><span className="w-[90px] flex-shrink-0"><Progress pct={(+m[1] / +m[2]) * 100} /></span><span className={`truncate text-[12px] tabular-nums ${muted}`}>{t.out}</span></span> : <span className={cell} title={t.out}>{t.out}</span>; } },
    { key: 'when', label: 'When', width: 'w-[230px]', sortValue: (t) => Date.parse(t.when.replace('Started ', '')) || 0, cell: (t) => <span className={cell}>{t.when}</span> },
  ];
  return (
    <div className="pt-4">
      <div className="space-y-4 px-4">
        <DetailsRow extra={<Pill label={!p.active ? 'Inactive' : cur ? 'Scanning' : 'Idle'} />} note={`${cur ? '1 task running' : 'No task running'} · ${p.recent.length} completed`} facts={[['Nmap Status', p.nmap], ['Role', p.role]]} />
        <TabListToolbar className="" insetItems search={q} onSearch={setQ} value={flt} onChange={setFlt} placeholder="Search tasks" groups={[{ key: 'type', label: 'Task Type', options: optionsFrom(all.map((t) => t.type)) }, { key: 'status', label: 'Status', options: optionsFrom(all.map((t) => t.status), (v) => TONE[v]) }]} />
      </div>
      <div className="mt-2"><EdgeGrid rows={rows} cols={cols} rowKey={(t) => t.id} minW={980} resetKey={q} empty={anyFilter(q, flt) ? <NoMatch what="tasks" onClear={() => { setQ(''); setFlt({}); }} /> : <Quiet>No scan history for this poller.</Quiet>} /></div>
    </div>
  );
}

/* ── Integration Connector ────────────────────────────────────────────────── */
function ConnectorTab({ n }: { n: EdgeServer }) {
  const c = n.caps.connector!;
  const [q, setQ] = useState('');
  const [flt, setFlt] = useState<FilterValue>({});
  type Row = (typeof c.rows)[number];
  const rows = c.rows.filter((r) => matchesFilter(flt, () => r.result) && matchesSearch(q, [r.name, r.result]));
  const cols: SortCol<Row>[] = [
    { key: 'name', label: 'Name', sortValue: (r) => r.name, cell: (r) => <span className={`${cell} font-medium`}>{r.name}</span> },
    { key: 'result', label: 'Result', width: 'w-[200px]', sortValue: (r) => r.result, cell: (r) => (r.result ? <Pill label={r.result} /> : <Dash />) },
  ];
  const syncing = c.active && c.syncing;
  return (
    <div className="pt-4">
      <div className="space-y-4 px-4">
        <DetailsRow extra={<Pill label={!c.active ? 'Inactive' : syncing ? 'Syncing' : 'Active'} />} facts={[['Sync', syncing ? 'A directory sync is in progress' : 'No sync in progress'], ['Last Completed', c.lastSync ?? '—']]} />
        <TabListToolbar className="" search={q} onSearch={setQ} value={flt} onChange={setFlt} placeholder="Search syncs" groups={[{ key: 'result', label: 'Result', options: optionsFrom(c.rows.map((r) => r.result), (v) => TONE[v]) }]} />
      </div>
      <div className="mt-2"><EdgeGrid rows={rows} cols={cols} rowKey={(r) => r.name} minW={600} resetKey={q} empty={<NoMatch what="syncs" onClear={() => { setQ(''); setFlt({}); }} />} /></div>
    </div>
  );
}
