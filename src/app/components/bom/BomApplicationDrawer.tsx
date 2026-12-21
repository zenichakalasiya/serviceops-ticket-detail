/* BOM — an application's own page (drawer module `bom-applications`): Overview · SBOM · CBOM · AI BOM · Audit Trail, with
 * the Application Properties panel. Its BOMs come from scans of one folder, or from files uploaded here with Ingest. */
import { useState } from 'react';
import { FileUp, Pencil, ScanLine } from 'lucide-react';
import { toast } from 'sonner';
import { AuditTrailsTabContent } from '../AuditTrailsTabContent';
import type { AuditEntry } from '../AuditTrailsTabContent';
import { kpi, PropCard, useShellTab, VmDetailShell } from '../vm/VmShared';
import type { StackProps } from '../vm/VmShared';
import { applicationById, BOM_TYPES, bomTypesOf, bomVersions, CURRENT_ADMIN, currentFingerprint, endpointCode, endpointOffice, fileFingerprint, historyOf, ingestBoms, itemNoun, logHistory, plural, scopeKey, stamp, useBom } from './bomStore';
import type { BomApp, BomType, FileSlot, IngestedFile } from './bomStore';
import { BomApplicationForm } from './BomApplicationForm';
import { BomFileRows, useBomFiles } from './BomFiles';
import { BomOverview, OverviewSwitch } from './BomOverview';
import { BomVersionsTab } from './BomVersionsTab';
import { body, btnPrimary, btnSecondary, CiPill, EndpointPill, iconBtn, idPill, muted, SideDrawer, SourceTag, useBomLinks } from './BomUi';

const TABS = [{ id: 'overview', label: 'Overview' }, { id: 'sbom', label: 'SBOM' }, { id: 'cbom', label: 'CBOM' }, { id: 'aibom', label: 'AI BOM' }, { id: 'audit', label: 'Audit Trail' }];
const TYPE_OF: Record<string, BomType> = { sbom: 'SBOM', cbom: 'CBOM', aibom: 'AI BOM' };
const TAB_OF: Record<BomType, string> = { SBOM: 'sbom', CBOM: 'cbom', 'AI BOM': 'aibom' };

export function BomApplicationDrawer(stack: StackProps) {
  useBom();
  const app = applicationById(stack.activeAssetId);
  const links = useBomLinks();
  const [tab, setTab] = useShellTab(stack, TABS, 'overview');
  const [editing, setEditing] = useState(false);
  const [ingesting, setIngesting] = useState<BomType | 'any' | null>(null);
  if (!app) return null; // removed from BOM scope while its page was open
  const ingest = app.source === 'Ingest';
  const a = app.agent;
  const none = (t: string) => <span className={muted}>{t}</span>;
  const scan = () => {
    logHistory(app.id, { at: stamp(new Date()), by: CURRENT_ADMIN, action: 'BOM scan requested', detail: `${a ? endpointCode(a) : ''} · ${app.scanPath ?? ''}` });
    toast.success(`BOM scan queued for ${app.name} on ${a?.hostName}`);
  };
  const openIngest = () => setIngesting(TYPE_OF[tab] ?? 'any');
  const types = bomTypesOf(app);

  return (
    <VmDetailShell
      stack={stack} idLabel={app.id} title={app.name}
      kpis={[
        kpi('source', 'Source', <SourceTag source={app.source} />, `Source: ${ingest ? 'Ingest' : 'Endpoint'}`),
        ...(a ? [kpi('ep', 'Endpoint', <button type="button" onClick={() => links.openEndpoint(a)} className="text-[13px] font-medium hover:underline">{endpointCode(a)} · {a.hostName}</button>, `Endpoint: ${endpointCode(a)} · ${a.hostName}`)] : []),
        kpi('maker', 'Manufacturer', app.publisher),
        kpi('ci', 'CMDB', app.linkedCi ? <button type="button" onClick={() => links.openCi(app.linkedCi!)} className="text-[13px] font-medium hover:underline">{app.linkedCi.id}</button> : 'Not linked', `CMDB: ${app.linkedCi?.id ?? 'Not linked'}`),
        ...(ingest ? [] : [kpi('path', 'Scan Path', app.scanPath ?? '—')]),
      ]}
      actions={<>
        <button type="button" aria-label="Edit application" title="Edit application" onClick={() => setEditing(true)} className={iconBtn}><Pencil size={15} /></button>
        {ingest ? <button type="button" onClick={openIngest} className={`${btnPrimary} h-8`}><FileUp size={15} />Ingest</button> : <button type="button" onClick={scan} className={`${btnPrimary} h-8`}><ScanLine size={15} />Scan BOM</button>}
      </>}
      tabs={TABS} tab={tab} onTab={setTab} tabsRight={tab === 'overview' ? <OverviewSwitch /> : undefined} panelTitle="Application Properties"
      panel={<>
        <PropCard title="Application Fields" rows={[
          ['Application ID', app.id], ['Name', app.name], ['Version', app.version !== '—' ? app.version : none('Not set')], ['Manufacturer', app.publisher || none('Not set')],
          ['BOM source', <SourceTag key="s" source={app.source} />], ['CMDB link', app.linkedCi ? <CiPill key="c" ci={app.linkedCi} onOpen={() => links.openCi(app.linkedCi!)} /> : none('Not linked')],
          ['Created By', app.addedBy], ['Created Date', app.createdAt ?? app.addedOn], ['Last Updated Date', app.updatedAt ?? app.createdAt ?? app.addedOn],
        ]} />
        {ingest
          ? <PropCard title="Ingest Details" rows={BOM_TYPES.map(({ type }) => [type, types.includes(type) ? 'Ingested' : none('Not ingested')])} />
          : a && <PropCard title="Endpoint Details" rows={[['Endpoint ID', <EndpointPill key="e" agent={a} dot={false} onOpen={() => links.openEndpoint(a)} />], ['Host name', a.hostName], ['OS', a.os], ['IP address', a.ipAddress], ['Remote office', endpointOffice(a)], ['Scan path', app.scanPath ?? '—']]} />}
      </>}
      overlay={<>
        {editing && <BomApplicationForm mode={app.source} editing={app} onClose={() => setEditing(false)} />}
        {ingesting && <IngestDrawer app={app} focus={ingesting === 'any' ? null : ingesting} onClose={() => setIngesting(null)} onDone={(t) => { setIngesting(null); setTab(TAB_OF[t]); }} />}
      </>}
    >
      {tab === 'overview' && <BomOverview app={app} onGo={setTab} />}
      {/* Keyed by app and type, so a date filter or an open panel never carries over to another BOM. */}
      {TYPE_OF[tab] && <BomVersionsTab key={`${app.id}:${tab}:${app.updatedAt ?? ''}`} app={app} type={TYPE_OF[tab]} onIngest={() => setIngesting(TYPE_OF[tab])} />}
      {tab === 'audit' && <Audit app={app} />}
    </VmDetailShell>
  );
}

/* ── Audit Trail ──────────────────────────────────────────────────────────── */
const two = (n: number) => String(n).padStart(2, '0');
const iso = (s: string) => { const d = new Date(s); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:00`; };
function Audit({ app }: { app: BomApp }) {
  const entries: AuditEntry[] = [...historyOf(app.id)].sort((x, y) => Date.parse(y.at) - Date.parse(x.at)).map((h, i) => ({
    id: String(i), timestamp: iso(h.at), user: h.by, userInitials: h.by.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase(), userColor: 'var(--avatar-technician-bg,#3D8BD0)',
    action: h.action, details: h.detail ?? '', changes: (h.changes ?? []).map((c) => ({ field: c.field, oldValue: c.from, newValue: c.to })),
  }));
  return <AuditTrailsTabContent entries={entries} />;
}

/* ── Ingest ───────────────────────────────────────────────────────────────── */
/** Upload a new version of any of the application's BOMs. The same contents as the current version is refused: a version
 *  means something changed. */
function IngestDrawer({ app, focus, onClose, onDone }: { app: BomApp; focus: BomType | null; onClose: () => void; onDone: (t: BomType) => void }) {
  const key = scopeKey(app);
  const types = bomTypesOf(app);
  const current = (t: BomType) => (types.includes(t) ? bomVersions(app.id, key, t)[0] : undefined);
  const files = useBomFiles((t: BomType, s: FileSlot): FileSlot => (
    s.status === 'ok' && types.includes(t) && s.rows?.length && fileFingerprint(t, s.rows) === currentFingerprint(app.id, key, t)
      ? { status: 'error', file: s.file, message: `Same ${itemNoun(t, 2)} as the current v${current(t)?.v} — there is nothing new to ingest.` } : s));
  const ready = files.ok.length > 0 && !files.bad.length && !files.reading.length;
  const save = () => {
    const made = ingestBoms(app.id, Object.fromEntries(files.ok.map((t) => { const s = files.slots[t]; return [t, { file: s.file!, format: s.format!, count: s.count, rows: s.rows, tool: s.tool } as IngestedFile]; })));
    toast.success(`Ingested ${files.ok.map((t) => `${t} v${made[t]}`).join(', ')} for ${app.name}`);
    onDone(files.ok[0]);
  };
  return (
    <SideDrawer width={640} title="Ingest BOM" onClose={onClose} footer={<>
      {files.bad.length > 0 && <span role="status" className="mr-auto text-[12px] font-medium text-[color:var(--detail-tag-danger-text,#DC2626)]">Fix or remove {files.bad.length} file{plural(files.bad.length)} with a problem</span>}
      <button type="button" onClick={onClose} className={`${btnSecondary} h-9 px-4`}>Cancel</button>
      <button type="button" disabled={!ready} onClick={save} className={`${btnPrimary} h-9 px-4`}>{files.ok.length ? `Ingest ${files.ok.length} BOM${plural(files.ok.length)}` : 'Ingest'}</button>
    </>}>
      <div className="mb-5 flex items-center gap-2 rounded-lg border border-[color:var(--detail-border,#E5E7EB)] px-3.5 py-2.5">
        <span className={idPill}>{app.id}</span><span className={`truncate text-[13px] font-medium ${body}`}>{app.name}</span>{app.version !== '—' && <span className={`text-[12px] ${muted}`}>{app.version}</span>}
      </div>
      <BomFileRows files={files} focus={focus} pickLabel={(t) => (current(t) ? 'Upload new version' : `Add ${t}`)}
        note={(t) => { const v = current(t); return <span className={`text-[12px] ${muted}`}>{v ? `Current v${v.v}` : 'Not ingested'}</span>; }} />
    </SideDrawer>
  );
}
