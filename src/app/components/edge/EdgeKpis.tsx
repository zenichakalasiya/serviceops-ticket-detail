/* Edge Servers — the KPI cards above the listing (one per licensed component), the list drawer a card opens, and the
 * "about this component" drawer behind each card's info icon. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { Dash, SideDrawer, body, btnSecondary, muted } from '../bom/BomUi';
import type { SortCol } from '../ComplianceShared';
import { NoMatch, TabListToolbar, anyFilter, matchesFilter, matchesSearch, optionsFrom } from '../ComplianceTabFilter';
import type { FilterValue } from '../ComplianceTabFilter';
import { COMP_ICON, compTile, IdButton, NameButton, Pill, TONE, Tip } from './EdgeUi';
import { EdgeGrid } from './EdgeGrid';
import { IconCloud, IconDatabase, IconExternalLink, IconFileText, IconInfoCircle, IconNetwork, IconPuzzle, IconRadar2, IconServer2, IconServerCog } from './tablerIcons';
import type { TablerIcon } from './tablerIcons';
import { COMP_LABEL, fsActivity, patchSource, statusOf } from './edgeStore';
import type { CompKey, CompStatus, EdgeServer } from './edgeStore';

const STATUSES: CompStatus[] = ['Active', 'Processing', 'Inactive'];
const HELP: Record<CompKey, { one: string; many: string } & Record<CompStatus, string>> = {
  fileserver: { one: 'file server', many: 'file servers', Active: 'on, with no download running now.', Processing: 'downloading patch files now.', Inactive: 'turned off.' },
  poller: { one: 'poller', many: 'pollers', Active: 'on and waiting for the next task.', Processing: 'scanning a network or installing agents now.', Inactive: 'turned off.' },
  connector: { one: 'connector', many: 'connectors', Active: 'on, with no sync running now.', Processing: 'syncing now.', Inactive: 'turned off.' },
};

export function EdgeKpiCards({ servers, comps, onOpen, onInfo }: { servers: EdgeServer[]; comps: CompKey[]; onOpen: (k: CompKey, s: CompStatus | 'All') => void; onInfo: (k: CompKey) => void }) {
  return (
    <div className={`mb-4 grid gap-3 ${comps.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
      {comps.map((k) => {
        const list = servers.filter((n) => n.caps[k]), Icon = COMP_ICON[k], h = HELP[k];
        const open = (s: CompStatus | 'All') => onOpen(k, s);
        return (
          <div key={k} data-kpi="" role="button" tabIndex={0} aria-label={`${COMP_LABEL[k]}: ${list.length} installed. Open the list`} onClick={() => open('All')} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open('All'); } }}
            className="min-w-0 cursor-pointer rounded-lg border border-[color:var(--widget-border-color,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] px-4 py-3 transition-all hover:border-[color:var(--border-color-hover,#C9D4E0)] hover:shadow-sm">
            <div className="flex items-center gap-2">
              <span className={`${compTile} size-7`}><Icon size={16} /></span>
              <span className={`truncate text-[13px] font-semibold ${body}`}>{COMP_LABEL[k]}</span>
              <Tip text={`What is ${k === 'connector' ? 'an' : 'a'} ${COMP_LABEL[k]}?`}>
                <button type="button" aria-label={`About ${COMP_LABEL[k]}`} onClick={(e) => { e.stopPropagation(); onInfo(k); }} className={`-ml-1 flex size-6 items-center justify-center rounded transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] hover:text-[color:var(--detail-text,#364658)] ${muted}`}><IconInfoCircle size={15} /></button>
              </Tip>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5"><span className="text-[22px] font-semibold leading-7 tabular-nums text-[color:var(--page-text-color,#1E293B)]">{list.length}</span><span className={`text-[12px] ${muted}`}>installed</span></div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {STATUSES.map((s) => {
                const c = list.filter((n) => statusOf(n.caps[k]!) === s).length;
                if (!c) return <Tip key={s} text={`No ${s.toLowerCase()} ${h.many}.`} side="bottom"><span className="inline-flex h-[22px] items-center rounded bg-[color:var(--detail-segment-active-bg,#F1F5F9)] px-2 text-[12px] font-medium text-[color:var(--detail-text-faint,#9CA3AF)]">0 {s}</span></Tip>;
                return (
                  <Tooltip key={s} delayDuration={0}>
                    <TooltipTrigger asChild><button type="button" onClick={(e) => { e.stopPropagation(); open(s); }} className="inline-flex rounded outline-offset-1 transition-shadow hover:shadow-[0_0_0_1px_var(--border-color-hover,#C9D4E0)]"><Pill label={s} text={`${c} ${s}`} /></button></TooltipTrigger>
                    <TooltipContent side="bottom" className="max-w-[260px] text-wrap">{c} {c === 1 ? h.one : h.many} {c === 1 ? 'is' : 'are'} {h[s]} Click to see {c === 1 ? 'it' : 'them'}.</TooltipContent>
                  </Tooltip>);
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── the list behind a card ───────────────────────────────────────────────── */
const cell = `block truncate text-[13px] ${body}`;
const lastRun = (n: EdgeServer) => [...(n.caps.poller?.recent ?? [])].sort((a, b) => Date.parse(b[3]) - Date.parse(a[3]))[0];
const pollerNow = (n: EdgeServer) => { const p = n.caps.poller!; return !p.active ? 'Inactive' : p.current ? 'Scanning' : 'Idle'; };
const syncNow = (n: EdgeServer) => { const c = n.caps.connector!; return !c.active ? 'Inactive' : c.syncing ? 'Syncing' : 'Active'; };

export function ComponentDrawer({ k, initial, servers, onClose, onServer }: { k: CompKey; initial: CompStatus | 'All'; servers: EdgeServer[]; onClose: () => void; onServer: (n: EdgeServer) => void }) {
  const [tab, setTab] = useState(initial);
  const [q, setQ] = useState('');
  const [flt, setFlt] = useState<FilterValue>({});
  const all = servers.filter((n) => n.caps[k]);
  const inTab = all.filter((n) => tab === 'All' || statusOf(n.caps[k]!) === tab);
  const go = (n: EdgeServer) => onServer(n);
  const id: SortCol<EdgeServer> = { key: 'id', label: 'ID', width: 'w-[104px]', sortValue: (n) => n.aid, cell: (n) => <IdButton id={n.aid} onClick={() => go(n)} /> };

  const VIEW: Record<CompKey, { cols: SortCol<EdgeServer>[]; get: (n: EdgeServer) => Record<string, string>; groups: [string, string][]; order: (a: EdgeServer, b: EdgeServer) => number; minW: number }> = {
    fileserver: {
      minW: 860, order: (a, b) => (b.caps.fileserver!.active && b.caps.fileserver!.reach ? b.caps.fileserver!.files : -1) - (a.caps.fileserver!.active && a.caps.fileserver!.reach ? a.caps.fileserver!.files : -1),
      get: (n) => { const f = n.caps.fileserver!; return { office: f.office ?? 'Not linked', status: fsActivity(f), source: f.active && f.reach ? patchSource(f) : '', type: f.main ? 'Main' : 'Relay' }; },
      groups: [['status', 'Status'], ['office', 'Office'], ['source', 'Source'], ['type', 'Type']],
      cols: [id,
        { key: 'name', label: 'File Server', width: 'w-[250px]', sortValue: (n) => n.name, cell: (n) => <NameButton name={n.name} onClick={() => go(n)} /> },
        { key: 'office', label: 'Remote Office', sortValue: (n) => n.caps.fileserver!.office ?? '', cell: (n) => <span className={n.caps.fileserver!.office ? cell : `text-[13px] ${muted}`}>{n.caps.fileserver!.office ?? 'Not linked'}</span> },
        { key: 'status', label: 'Status', width: 'w-[140px]', sortValue: (n) => fsActivity(n.caps.fileserver!), cell: (n) => <Pill label={fsActivity(n.caps.fileserver!)} /> },
        { key: 'source', label: 'Patch Source', width: 'w-[150px]', cell: (n) => { const f = n.caps.fileserver!; return f.active && f.reach ? <span className={cell}>{patchSource(f)}</span> : <Dash />; } },
        { key: 'files', label: 'Files', width: 'w-[84px]', sortValue: (n) => n.caps.fileserver!.files, cell: (n) => { const f = n.caps.fileserver!; return f.active && f.reach ? <span className={`${cell} tabular-nums`}>{f.files}</span> : <Dash />; } }],
    },
    poller: {
      minW: 860, order: (a, b) => ['Inactive', 'Scanning', 'Idle'].indexOf(pollerNow(a)) - ['Inactive', 'Scanning', 'Idle'].indexOf(pollerNow(b)),
      get: (n) => ({ status: pollerNow(n), result: lastRun(n)?.[1] ?? '' }), groups: [['status', 'Now'], ['result', 'Last Result']],
      cols: [id,
        { key: 'name', label: 'Poller', width: 'w-[180px]', sortValue: (n) => n.name, cell: (n) => <span className="flex min-w-0"><NameButton name={n.name} onClick={() => go(n)} /></span> },
        { key: 'cid', label: 'Poller ID', width: 'w-[100px]', sortValue: (n) => n.caps.poller!.cid, cell: (n) => <span className={cell}>{n.caps.poller!.cid}</span> },
        { key: 'now', label: 'Now', sortValue: pollerNow, cell: (n) => { const p = n.caps.poller!; return <span className="flex min-w-0 items-center gap-2"><Pill label={pollerNow(n)} />{p.active && p.current && <span className={`truncate text-[12px] ${muted}`} title={p.current.detail}>{p.current.detail}</span>}</span>; } },
        { key: 'result', label: 'Last Result', width: 'w-[120px]', sortValue: (n) => lastRun(n)?.[1] ?? '', cell: (n) => (lastRun(n) ? <Pill label={lastRun(n)[1]} /> : <Dash />) },
        { key: 'out', label: 'Output', width: 'w-[180px]', cell: (n) => (lastRun(n) ? <span className={cell} title={lastRun(n)[2]}>{lastRun(n)[2]}</span> : <Dash />) }],
    },
    connector: {
      minW: 760, order: (a, b) => a.aid.localeCompare(b.aid),
      get: (n) => ({ status: syncNow(n), role: n.caps.connector!.role }), groups: [['status', 'Status'], ['role', 'Role']],
      cols: [id,
        { key: 'name', label: 'Connector', width: 'w-[190px]', sortValue: (n) => n.name, cell: (n) => <span className="flex min-w-0"><NameButton name={n.name} onClick={() => go(n)} /></span> },
        { key: 'cid', label: 'Connector ID', width: 'w-[130px]', sortValue: (n) => n.caps.connector!.cid, cell: (n) => <span className={cell}>{n.caps.connector!.cid}</span> },
        { key: 'role', label: 'Role', sortValue: (n) => n.caps.connector!.role, cell: (n) => <span className={cell}>{n.caps.connector!.role}</span> },
        { key: 'status', label: 'Status', width: 'w-[120px]', sortValue: syncNow, cell: (n) => <Pill label={syncNow(n)} /> },
        { key: 'sync', label: 'Last Sync', width: 'w-[180px]', sortValue: (n) => Date.parse(n.caps.connector!.lastSync ?? '') || 0, cell: (n) => <span className={cell}>{n.caps.connector!.lastSync ?? '—'}</span> }],
    },
  };
  const v = VIEW[k];
  const rows = inTab.filter((n) => matchesFilter(flt, (g) => v.get(n)[g]) && matchesSearch(q, [n.aid, n.name, n.ip, n.caps[k]!.cid, ...Object.values(v.get(n))])).sort(v.order);
  const serving = all.filter((n) => n.caps.fileserver?.active && n.caps.fileserver.reach);
  const viaNet = serving.filter((n) => patchSource(n.caps.fileserver!) === 'Internet').length;
  return (
    <SideDrawer title={COMP_LABEL[k]} width={1000} flush onClose={onClose}>
      <div className="flex flex-shrink-0 items-center gap-2.5 border-b border-[color:var(--detail-border,#e5e7eb)] px-5">
        {(['All', ...STATUSES] as const).map((s) => <InlineTab key={s} on={tab === s} onClick={() => setTab(s)}>{s}</InlineTab>)}
        {k === 'fileserver' && <span className={`ml-auto text-[12px] ${muted}`}>{viaNet} via Internet · {serving.length - viaNet} via Main file server</span>}
      </div>
      <div className="flex-shrink-0 px-5 pt-4"><TabListToolbar search={q} onSearch={setQ} value={flt} onChange={setFlt} insetItems groups={v.groups.map(([key, label]) => ({ key, label, options: optionsFrom(all.map((n) => v.get(n)[key]), key === 'status' || key === 'result' ? (x) => TONE[x] : undefined) }))} placeholder="Search by ID, name or IP address" /></div>
      <div className="[&_td:first-child]:pl-5 [&_th:first-child]:pl-5">
        <EdgeGrid rows={rows} cols={v.cols} rowKey={(n) => n.id} minW={v.minW} resetKey={`${tab}${q}${JSON.stringify(flt)}`}
          empty={anyFilter(q, flt) ? <NoMatch what={HELP[k].many} onClear={() => { setQ(''); setFlt({}); }} /> : <p className={`py-14 text-center text-[13px] ${muted}`}>No {tab === 'All' ? '' : `${tab.toLowerCase()} `}{HELP[k].many}.</p>} />
      </div>
    </SideDrawer>
  );
}

/** The product's underline tab. No counts: the backend cannot supply them (Zeni, 30 Dec 2026). */
export function InlineTab({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" role="tab" aria-selected={on} onClick={onClick} className={`-mb-px inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-2 py-3 text-[14px] font-medium transition-colors ${on ? 'border-[color:var(--tab-active-color,#3D8BD0)] text-[color:var(--tab-active-color,#3D8BD0)]' : 'border-transparent text-[color:var(--tab-inactive-color,#6b7280)] hover:border-[color:var(--default-button-border,#CBD5E1)] hover:text-[color:var(--detail-text,#364658)]'}`}>
      {children}
    </button>
  );
}

/* ── about a component ────────────────────────────────────────────────────── */
/** Three boxes in a row with arrows, and an optional dashed way round — PMG's picture, in the theme's colours. */
function Flow({ nodes, twoWay, route }: { nodes: { icon: TablerIcon; label: string; sub?: string; tone: 'blue' | 'orange' | 'green' }[]; twoWay?: boolean; route?: { text: string; back?: boolean } }) {
  const X = [66, 210, 354], line = 'var(--border-color-hover,#AEB7C4)', words = 'var(--detail-text-muted,#6B7280)';
  const tone = { blue: ['var(--blue-05,#E3F3FB)', 'var(--info-color,#009DDC)'], orange: ['var(--orange-05,#FDF3E2)', 'var(--orange-50,#F58518)'], green: ['var(--green-05,#E2F4EF)', 'var(--green-50,#129E84)'] };
  const end = route?.back ? 66 : 354, from = route?.back ? 354 : 66;
  return (
    <div className="mt-3 rounded-lg border border-[color:var(--detail-border,#E5E7EB)] px-3 pb-1 pt-2">
      <svg viewBox="0 0 420 152" width="100%" className="mx-auto block max-w-[430px]" role="img" aria-label={nodes.map((n) => n.label).join(' to ')}>
        {nodes.map((n, i) => { const Icon = n.icon, [bg, ink] = tone[n.tone]; return (
          <g key={n.label}>
            <rect x={X[i] - 27} y="14" width="54" height="54" rx="8" style={{ fill: bg }} />
            <g transform={`translate(${X[i] - 11},30)`} style={{ color: ink }}><Icon size={22} /></g>
            <text x={X[i]} y="86" textAnchor="middle" fontSize="12.5" fontWeight="600" style={{ fill: 'var(--detail-text,#364658)' }}>{n.label}</text>
            {n.sub && <text x={X[i]} y="100" textAnchor="middle" fontSize="10.5" style={{ fill: words }}>{n.sub}</text>}
          </g>); })}
        {[0, 1].map((i) => { const a = X[i] + 34, b = X[i + 1] - 34; return (
          <g key={i} style={{ stroke: line, fill: line }}>
            <line x1={a + (twoWay ? 5 : 0)} y1="41" x2={b - 5} y2="41" strokeWidth="1.8" />
            <path d={`M${b - 6} 37 L${b} 41 L${b - 6} 45 Z`} stroke="none" />
            {twoWay && <path d={`M${a + 6} 37 L${a} 41 L${a + 6} 45 Z`} stroke="none" />}
          </g>); })}
        {route && !twoWay && <g style={{ stroke: line, fill: line }}><path d={`M${from} 95 L${from} 116 L${end} 116 L${end} 102`} fill="none" strokeWidth="1.6" strokeDasharray="5 4" /><path d={`M${end - 4} 103 L${end} 96 L${end + 4} 103 Z`} stroke="none" /></g>}
        {route && <text x="210" y={twoWay ? 128 : 136} textAnchor="middle" fontSize="11.5" style={{ fill: words }}>{route.text}</text>}
      </svg>
    </div>
  );
}
const INFO: Record<CompKey, { doc: string; line: string; sections: [string, string, ReactNode?][] }> = {
  fileserver: { doc: 'https://docs.motadata.com/serviceops/patch-management/file-server', line: 'Stores downloaded patches and distributes them to your endpoints.', sections: [
    ['Overview', 'The file server stores every patch ServiceOps downloads and serves it to the agents on your endpoints. It is critical infrastructure: without a healthy file server, no patch can be deployed.'],
    ['Main vs. Relay', 'A file server can be installed anywhere in your network. The one you designate as the Main file server becomes the central store, and patches are downloaded to it first. Every other file server is a Relay file server that takes patches from the Main and relays them to the endpoints at its own location, so they don’t pull across the WAN.',
      <Flow nodes={[{ icon: IconCloud, label: 'Patch sources', tone: 'orange' }, { icon: IconServer2, label: 'Main', tone: 'blue' }, { icon: IconServer2, label: 'Relay', tone: 'green' }]} route={{ text: 'Optional: direct from the internet' }} />],
    ['How patches flow', 'Patches are downloaded to the Main file server first, then replicated out to each Relay file server, which delivers them to the endpoints at its location. A Relay file server can also download patches directly from the internet when that option is enabled.'],
    ['Remote office link required', 'A Relay file server delivers patches only after it is linked to a Remote Office (Deployment Management → Remote Offices). Until it is linked it serves no endpoints and this console flags it. The Main file server serves the head / local office by default.'],
    ['Housekeeping & upgrades', 'Cleanup rules remove superseded and older patches to reclaim storage, and a space alert warns before the disk fills. From v8.6.5, older file servers are unsupported: every file server must run the latest build.'],
    ['Managing it here', 'Open a file server to edit its URL, run a Test connection, review its patch-source allow-list and whitelist log, and check consumed storage.']] },
  poller: { doc: 'https://docs.motadata.com/serviceops/discovery/poller', line: 'Discovers and monitors assets across firewalls and remote networks.', sections: [
    ['Overview', 'A poller is ServiceOps’s remote eyes. It runs inside a network the central server can’t reach directly, scans it for devices, and reports what it finds back. Without a poller, anything behind a firewall or on a remote-office subnet stays invisible to discovery.'],
    ['Local vs. remote reach', 'The ServiceOps server can scan its own network, but not across firewalls, NAT, or into remote offices. A poller is placed inside each isolated network so discovery runs over the local LAN, instead of trying, and failing, to scan across the WAN.',
      <Flow nodes={[{ icon: IconServerCog, label: 'ServiceOps', tone: 'blue' }, { icon: IconRadar2, label: 'Poller', tone: 'green' }, { icon: IconNetwork, label: 'Remote network', tone: 'orange' }]} route={{ text: 'Discovers and reports back', back: true }} />],
    ['What it scans', 'A poller runs scheduled discovery over the IP ranges you assign it, using Nmap to find live hosts and identify them. Each cycle it probes the range, updates asset records, and reports results.'],
    ['Managing it here', 'Open a poller to see its live activity and current scan progress, its recent tasks with success / partial / failed results, its version and Nmap status, and to download its logs. No host access needed.']] },
  connector: { doc: 'https://docs.motadata.com/serviceops/integrations/integration-connector', line: 'Secure bridge to Active Directory / LDAP and third-party applications.', sections: [
    ['Overview', 'The Integration Connector is a secure two-way bridge between ServiceOps and the systems it must talk to: Active Directory / LDAP for users and authentication, and third-party apps for assets, tickets, or events. It runs on a host that can reach both sides.'],
    ['How it bridges', 'ServiceOps usually can’t, and shouldn’t, connect straight into your directory or every third-party app. The connector sits in between: ServiceOps talks only to the connector, and the connector talks to the external system. That keeps the integration’s credentials and traffic contained to one controlled hop.',
      <Flow twoWay nodes={[{ icon: IconServerCog, label: 'ServiceOps', sub: 'central server', tone: 'blue' }, { icon: IconPuzzle, label: 'Connector', sub: 'one controlled hop', tone: 'green' }, { icon: IconDatabase, label: 'AD / apps', sub: 'directory / third-party', tone: 'orange' }]} route={{ text: 'Secure two-way sync between both sides' }} />],
    ['What it connects to', 'A single connector can serve several integrations at once, for example syncing users from Active Directory while also pulling data from a third-party app. The detail view lists which integrations each connector serves.'],
    ['Managing it here', 'Open a connector to see its version, last sync time, architecture, and the integrations it serves, and to request and download its logs from the portal. No host access required.']] },
};
export function InfoDrawer({ k, onClose }: { k: CompKey; onClose: () => void }) {
  const Icon = COMP_ICON[k], d = INFO[k];
  return (
    <SideDrawer width={680} onClose={onClose} sub={d.line} title={<><Icon size={18} className="text-[color:var(--detail-accent,#3D8BD0)]" />{COMP_LABEL[k]}</>}
      footer={<a href={d.doc} target="_blank" rel="noopener noreferrer" className={`${btnSecondary} h-9`}><IconFileText size={15} />Documentation<IconExternalLink size={14} /></a>}>
      <div className="space-y-5">{d.sections.map(([t, p, art]) => <section key={t}><h4 className={`text-[14px] font-semibold ${body}`}>{t}</h4><p className="mt-1 text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">{p}</p>{art}</section>)}</div>
    </SideDrawer>
  );
}
