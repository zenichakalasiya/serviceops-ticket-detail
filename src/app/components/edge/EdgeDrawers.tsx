/* Edge Servers — the drawers opened from both the listing and a server's page: Edit, Test Connection and one patch file. */
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { ErrorText, FieldLabel, RuleSelect, ToggleSwitch, inputCls } from '../FormRuleControls';
import { SideDrawer, body, btnPrimary, btnSecondary, idPill, linkBtn, muted } from '../bom/BomUi';
import { REF_PILL } from '../bom/RefId';
import { COMP_ICON, compTile, Pill, Tip } from './EdgeUi';
import { IconAlertTriangle, IconDownload, IconInfoCircle, IconLoader2, IconLock, IconRefresh } from './tablerIcons';
import seed from './edgeData.json';
import { COMP_LABEL, DEPLOYMENTS, OFFICES, SEATS_TOTAL, canDo, compsOf, fileRemark, fileStatus, fmtMB, isOld, mainLocked, officeOwner, patchSource, retries, runFiles, saveServer, useEdge } from './edgeStore';
import type { CompKey, EdgeServer, EditDraft, FileAction, Job } from './edgeStore';

const H = ({ children }: { children: ReactNode }) => <h4 className={`mb-3 text-[14px] font-semibold ${body}`}>{children}</h4>;
export const Warn = ({ children }: { children: ReactNode }) => <div className="flex gap-2 rounded-lg px-3 py-2.5 text-[13px] leading-[1.5]" style={{ backgroundColor: 'var(--detail-tag-warning-bg,#FEF7E6)', color: 'var(--detail-tag-warning-text,#B54708)' }}><IconAlertTriangle size={16} className="mt-0.5 flex-shrink-0" /><span>{children}</span></div>;

/* ── Edit ─────────────────────────────────────────────────────────────────── */
export function EditDrawer({ server: n, comps, onClose }: { server: EdgeServer; comps: CompKey[]; onClose: () => void }) {
  const { servers, seatsUsed } = useEdge();
  const f = n.caps.fileserver;
  const [d, setD] = useState<EditDraft>({ name: n.name, url: n.url, office: '', internet: !!f?.internet, want: { fileserver: !!f?.active, poller: !!n.caps.poller?.active, connector: !!n.caps.connector?.active } });
  const [err, setErr] = useState<{ name?: string; url?: string }>({});
  const put = (p: Partial<EditDraft>) => setD((x) => ({ ...x, ...p }));
  const none = comps.length > 0 && !n.master && !(['fileserver', 'poller', 'connector'] as CompKey[]).some((k) => d.want[k]);
  const save = () => {
    const name = d.name.trim(), url = d.url.trim(), e: typeof err = {};
    if (!name) e.name = 'Enter a name.';
    else if (servers.some((x) => x.id !== n.id && x.name.toLowerCase() === name.toLowerCase())) e.name = 'Another edge server already uses this name.';
    if (!/^https?:\/\/[^\s/]+/i.test(url)) e.url = 'Enter a valid URL, for example https://server.corp.local:8443';
    setErr(e); if (e.name || e.url) return;
    toast.success(saveServer(n.id, { ...d, name, url }) ? `${name} updated` : 'No changes'); onClose();
  };
  const note = (k: CompKey) => {
    const c = n.caps[k];
    if (k === 'fileserver' && mainLocked(n)) return "Active · Main file server can't be turned off";
    if (n.master && k !== 'fileserver') return 'Not available on this server';
    if (d.want[k] !== !!c?.active) return <span className="text-[color:var(--page-link-color,#3D8BD0)]">{d.want[k] ? (c ? 'Will be turned on' : 'Will be installed') : 'Will be turned off'}</span>;
    return !c ? 'Not installed' : isOld(n, k) ? `Needs upgrade · ${c.version}` : c.active ? 'Active' : 'Inactive';
  };
  const showFs = comps.includes('fileserver') && d.want.fileserver;
  const free = OFFICES.filter((o) => !officeOwner(o, n));
  return (
    <SideDrawer title="Edit Edge Server" sub={<span className="flex items-center gap-2"><span className={idPill}>{n.aid}</span>{n.name}</span>} onClose={onClose}
      footer={<><button type="button" onClick={onClose} className={`${btnSecondary} h-9 px-4`}>Cancel</button><button type="button" disabled={none} onClick={save} className={`${btnPrimary} h-9 px-4`}>Save</button></>}>
      <div className="space-y-6">
        <section><H>General</H>
          <FieldLabel required>Name</FieldLabel><input autoFocus maxLength={64} aria-label="Name" value={d.name} onChange={(e) => { put({ name: e.target.value }); setErr((x) => ({ ...x, name: undefined })); }} className={`${inputCls} !rounded`} /><ErrorText>{err.name}</ErrorText>
          <div className="mt-4"><FieldLabel required>URL</FieldLabel><input aria-label="URL" value={d.url} onChange={(e) => { put({ url: e.target.value }); setErr((x) => ({ ...x, url: undefined })); }} className={`${inputCls} !rounded`} /><ErrorText>{err.url}</ErrorText>
            <p className={`mt-1.5 text-[12px] ${muted}`}>ServiceOps and agents reach this edge server, and all its components, at this address.</p></div>
        </section>
        {comps.length > 0 && <section><H>Components</H>
          {n.master && <p className={`-mt-1 mb-2 text-[12px] leading-[1.5] ${muted}`}>Only File Server can run on this server. It is off by default. This server can't be archived or deleted.</p>}
          <div className="divide-y divide-[color:var(--detail-border-soft,#EEF2F6)]">
            {comps.map((k) => { const Icon = COMP_ICON[k], locked = (k === 'fileserver' && mainLocked(n)) || (n.master && k !== 'fileserver'); return (
              <div key={k} className="flex items-center gap-3 py-3 first:pt-0">
                <span className={`${compTile} size-8`}><Icon size={17} /></span>
                <div className="min-w-0 flex-1"><div className={`flex items-center gap-1.5 text-[13px] font-medium ${body}`}>{COMP_LABEL[k]}{k === 'fileserver' && mainLocked(n) && <Tip text="Relay file servers and local agents depend on the Main file server, so it can't be turned off."><IconLock size={14} className={muted} /></Tip>}</div><div className={`mt-0.5 text-[12px] ${muted}`}>{note(k)}</div></div>
                <ToggleSwitch on={d.want[k]} disabled={locked} title={COMP_LABEL[k]} onChange={(v) => put({ want: { ...d.want, [k]: v } })} />
              </div>); })}
          </div>
          {none && <div className="mt-2"><Warn>Keep at least one component on. To stop using this machine, archive the edge server instead.</Warn></div>}
          {d.want.poller && !n.caps.poller && <p className={`mt-2 text-[12px] ${muted}`}>Turning on the Poller uses one Discovery seat ({seatsUsed}/{SEATS_TOTAL} in use).</p>}
        </section>}
        {showFs && <section><H>File Server</H>
          <div className="mb-1.5 flex items-center gap-1"><span className={`text-[12px] ${muted}`}>Remote Office</span>
            {!f?.main && <Tip text={f?.office ? `This file server is linked to ${f.office}. The link can't be changed here.` : "Only offices without a file server are listed. An office can have only one file server."}><IconInfoCircle size={14} className={muted} /></Tip>}</div>
          {f?.main || f?.office ? <input disabled aria-label="Remote Office" value={f.office ?? 'Local Office'} className={`${inputCls} !rounded cursor-not-allowed opacity-70`} />
            : <RuleSelect className="!rounded" value={d.office ? [d.office] : []} placeholder="Not linked" options={free.map((o) => ({ value: o, label: o }))} onChange={(v) => put({ office: v[0] ?? '' })} />}
          {f?.main ? <p className={`mt-1.5 text-[12px] ${muted}`}>The Main file server serves the local office.</p> : (
            <div className="mt-4 flex items-center gap-3"><div className="min-w-0 flex-1"><div className={`text-[13px] font-medium ${body}`}>Download Patches from Internet</div><div className={`mt-0.5 text-[12px] ${muted}`}>Get patches from the internet instead of the Main file server.</div></div><ToggleSwitch on={d.internet} title="Download Patches from Internet" onChange={(v) => put({ internet: v })} /></div>)}
        </section>}
      </div>
    </SideDrawer>
  );
}

/* ── Test Connection ──────────────────────────────────────────────────────── */
const URLS = seed.urls as [string, string][];
function saveText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); const a = document.createElement('a');
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1500);
}
export function downloadLog(n: EdgeServer, k: CompKey) {
  const c = n.caps[k]!;
  saveText(`${c.cid}-${COMP_LABEL[k].toLowerCase().replace(/\s+/g, '-')}.log`, `MOTADATA SERVICEOPS - ${COMP_LABEL[k]} log\nComponent : ${c.cid}\nHost      : ${n.name}\nIP        : ${n.ip}\nOS        : ${n.os}\nGenerated : ${new Date().toISOString()}\n\n[INFO]  Service heartbeat OK\n[INFO]  Configuration loaded\n[INFO]  Connection to ServiceOps server verified\n[INFO]  Last sync completed successfully\n`);
  toast.success(`Log downloaded · ${c.cid}`);
}
export function TestDrawer({ server: n, onClose }: { server: EdgeServer; onClose: () => void }) {
  const f = n.caps.fileserver!;
  const net = patchSource(f) === 'Internet';
  const checks = useMemo(() => [
    ...(f.main ? [{ label: 'ServiceOps Server to Main File Server', text: 'Primary control-plane connection', ok: f.reach }]
      : [{ label: 'Main ServiceOps connection', text: 'ServiceOps server reachable', ok: true }, { label: 'Main File Server connection', text: 'Upstream main file server reachable', ok: f.reach }]),
    ...(net ? [{ label: 'Patch source URLs', text: 'Whitelisted patch-source URLs reachable', ok: true, urls: true }] : []),
  ] as { label: string; text: string; ok: boolean; urls?: boolean }[], [f, net]);
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(0);
  useEffect(() => { setDone(0); let i = 0; const t = window.setInterval(() => { i += 1; setDone(i); if (i >= checks.length) window.clearInterval(t); }, 480); return () => window.clearInterval(t); }, [run, checks]);
  const busy = done < checks.length, pass = checks.every((c) => c.ok);
  return (
    <SideDrawer title="Test Connection" sub={<span className="flex items-center gap-2"><span className={idPill}>{n.aid}</span>{n.name}</span>} onClose={onClose}
      footer={<><button type="button" onClick={onClose} className={`${btnSecondary} h-9 px-4`}>Close</button><button type="button" disabled={busy} onClick={() => setRun((r) => r + 1)} className={`${btnPrimary} h-9 px-4`}><IconRefresh size={15} />Run Again</button></>}>
      <div className="mb-3 flex h-6 items-center gap-2" role="status">
        {busy ? <><IconLoader2 size={16} className="animate-spin text-[color:var(--info-color,#3D8BD0)]" /><span className={`text-[13px] ${muted}`}>Testing…</span></> : <><Pill label={pass ? 'Pass' : 'Fail'} text={pass ? 'All connections passed' : 'Issue found'} /></>}
      </div>
      <div className="divide-y divide-[color:var(--detail-border-soft,#EEF2F6)] rounded-lg border border-[color:var(--detail-border,#E5E7EB)]">
        {checks.map((c, i) => (
          <div key={c.label} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1"><div className={`text-[13px] font-medium ${body}`}>{c.label}</div><div className={`mt-0.5 text-[12px] ${muted}`}>{c.text}</div></div>
            {i >= done ? <IconLoader2 size={16} className={`animate-spin ${muted}`} /> : <Pill label={c.ok ? 'Pass' : 'Fail'} text={c.urls ? `${URLS.length}/${URLS.length} reachable` : undefined} />}
            {c.urls && !busy && <button type="button" className={`${linkBtn} inline-flex items-center gap-1`} onClick={() => { saveText(`whitelist_${n.aid}.log`, `# URL Whitelist Check\n\nFile server: ${n.name} (${f.main ? 'Main' : 'Relay'})\n\n${URLS.map(([u, g]) => `[OK] ${u}  (${g})`).join('\n')}\n`); toast.success('Whitelist log downloaded'); }}><IconDownload size={14} />Log</button>}
          </div>))}
      </div>
      {!net && <p className={`mt-3 flex gap-2 text-[12px] leading-[1.5] ${muted}`}><IconInfoCircle size={15} className="mt-px flex-shrink-0" />Patch source URLs are not checked: this server gets its patches from the Main file server.</p>}
    </SideDrawer>
  );
}

/* ── one patch file ───────────────────────────────────────────────────────── */
export const FILE_ACTIONS: Record<FileAction, { label: string; past: string }> = { stop: { label: 'Stop', past: 'Stopped' }, resume: { label: 'Resume', past: 'Resumed' }, cancel: { label: 'Cancel download', past: 'Cancelled' }, retry: { label: 'Retry', past: 'Retry started' } };
export const Progress = ({ pct, color }: { pct: number; color?: string }) => <div className="h-1.5 w-full overflow-hidden rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)]"><div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${Math.min(100, pct)}%`, backgroundColor: color ?? 'var(--info-color,#3D8BD0)' }} /></div>;
export const filePct = (j: Job) => (j.result ? (j.result === 'fail' ? 0 : 100) : j.pct);
export const fileSpeed = (j: Job) => (j.state === 'transferring' ? `${(j.rate ?? 0).toFixed(1)} MB/s` : j.result === 'ok' && j.dur ? `${(j.mb / j.dur).toFixed(1)} MB/s average` : '—');
export function FileDrawer({ server: n, job: j, blocked, onCancel, onClose }: { server: EdgeServer; job: Job; /** why actions are off */ blocked?: string; onCancel: () => void; onClose: () => void }) {
  const acts = (['cancel', 'stop', 'resume', 'retry'] as FileAction[]).filter((a) => canDo(j, a));
  const facts: [string, ReactNode][] = [['Started On', j.started ?? 'Not started yet'], ...(j.at ? [['Finished On', j.at] as [string, ReactNode]] : []), ['Size', fmtMB(j.mb)], ['Retry Count', retries(j)], ['Source', j.src === 'internet' ? 'Internet' : 'Main file server']];
  return (
    <SideDrawer width={600} title={<><span className={idPill}>{j.patch}</span><span className="truncate" title={j.name}>{j.name}</span></>} sub={<span className="mt-1 flex items-center gap-2"><Pill label={fileStatus(j)} />{fileRemark(j)}</span>} onClose={onClose}
      footer={<><button type="button" onClick={onClose} className={`${btnSecondary} h-9 px-4`}>Close</button>{acts.map((a) => <Tip key={a} text={blocked ?? FILE_ACTIONS[a].label}><button type="button" disabled={!!blocked} onClick={() => { if (a === 'cancel') return onCancel(); runFiles(n.id, [j.id], a); toast.success(`${FILE_ACTIONS[a].past} · ${j.patch}`); if (a === 'retry') onClose(); }} className={`${a === 'resume' || a === 'retry' ? btnPrimary : btnSecondary} h-9 px-4 disabled:pointer-events-none`}>{FILE_ACTIONS[a].label}</button></Tip>)}</>}>
      <div className="mb-2 flex items-center justify-between text-[13px]"><span className={body}><b className="font-semibold">{Math.floor(filePct(j))}%</b> · {fmtMB((j.mb * filePct(j)) / 100)} of {fmtMB(j.mb)}</span><span className={muted}>{fileSpeed(j)}</span></div>
      <Progress pct={filePct(j)} color={j.state === 'paused' ? 'var(--orange-50,#F97316)' : j.result && j.result !== 'fail' ? 'var(--green-50,#10B981)' : undefined} />
      <dl className="mt-5 grid grid-cols-3 gap-x-6 gap-y-4 rounded-lg bg-[color:var(--detail-surface,#F9FAFB)] p-4">{facts.map(([l, v]) => <div key={l} className="min-w-0"><dt className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{l}</dt><dd className={`mt-1 text-[13px] font-medium ${body}`}>{v}</dd></div>)}</dl>
      <h4 className={`mb-2 mt-6 text-[14px] font-semibold ${body}`}>Deployments <span className={`text-[13px] font-normal ${muted}`}>{j.deps.length}</span></h4>
      <div className="divide-y divide-[color:var(--detail-border-soft,#EEF2F6)] rounded-lg border border-[color:var(--detail-border,#E5E7EB)]">{j.deps.map((d) => <div key={d} className={`flex items-center gap-3 px-4 py-2.5 text-[13px] ${body}`}><span className={REF_PILL}>{d}</span><span className="truncate">{DEPLOYMENTS[d] ?? '—'}</span></div>)}</div>
    </SideDrawer>
  );
}
