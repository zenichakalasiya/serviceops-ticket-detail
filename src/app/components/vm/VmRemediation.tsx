/* Vulnerability (New) — remediation: fixing a vulnerability with a patch.
 *
 *   FixAction        the last cell of a patch row: "Fix it" (a deployable update), "Manual Patch"
 *                    (a software upgrade: steps, not a deployment) or "No fix yet".
 *   VmFixHost        the one place the two panels those buttons open are drawn — render it once on
 *                    every surface that shows a FixAction.
 *   RemediationList  the patch deployments that touch a record, one row per deployment + endpoint,
 *                    with the drawn empty state when there are none.
 * Deployments live in vmDeployStore (this browser only; nothing is sent to an endpoint). */
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Hand, Search, ShieldAlert, Trash2, Wrench, X } from 'lucide-react';
import { Paginated } from '../Paginated';
import { matchesSearch } from '../ComplianceTabFilter';
import { Card, FactGrid, IdLink, mono, SevDot, td, tdMuted, th, VmSidePanel } from './VmShared';
import { useVmOpen } from './VmCveParts';
import { cveTitle, FIX_CATEGORY, fixKb, fixReleased, fixSeverity, fmtDay, fmtStamp, isListedPatch, VM_ENDPOINTS, VM_PATCHES, vmCve, vmEndpoint, vmFix } from './vmData';
import type { VmFix } from './vmData';
import { addVmDeployment, closeVmFix, openVmFix, removeVmDeploymentEndpoint, useVmDeployments, useVmFixRequest, vmDepStatus } from './vmDeployStore';
import type { DepTone, VmDeployment } from './vmDeployStore';
import { openCreatePage } from '../createFormStore';
import { PatchInstallationTab } from '../PatchInstallationTab';
import type { PatchInstallation } from '../PatchComputersTab';

export type FixKindOf = 'fix' | 'manual' | 'none';
export const fixActionOf = (f?: VmFix): FixKindOf => (!f ? 'none' : isListedPatch(f) ? 'fix' : f.kind === 'upgrade' ? 'manual' : 'none');

/* ── Fix it: the Patch module's own Create Patch Deployment page ──────────────
   (Zeni, 26 Nov 2026 — it used to open a side panel of our own.) We go to Patch Deployments and
   open its create page with the patch and the endpoints that need it already on the form. The
   patch and endpoints are this module's records, so they travel as `extra` rows in the form's
   own row shape. A saved deployment is also noted in vmDeployStore, so the Remediation /
   Deployment tabs still list it. */
export function fixWithDeployment(fix: VmFix, endpointId?: string) { deployPatches([fix], endpointId); }
/** One deployment carrying SEVERAL patches (the Patches tab's bulk action): the endpoints are every
 *  endpoint any of them is needed on. `label` names the run when it is not one patch. */
export function deployPatches(fixes: VmFix[], endpointId?: string | string[], label?: string) {
  if (!fixes.length) return;
  const only = endpointId == null ? null : new Set(([] as string[]).concat(endpointId));
  const epIds = [...new Set(fixes.flatMap((f) => f.hits.filter((h) => !only || only.has(h.endpointId)).map((h) => h.endpointId)))];
  const patchRows = fixes.map((fix) => ({
    id: fix.id, name: fix.title, category: FIX_CATEGORY[fix.kind] ?? 'Security Updates', severity: fixSeverity(fix.maxCvss), approval: 'Approved',
    application: fix.software.length ? `[${fix.software.slice(0, 2).join(', ')}]` : '---', releaseDate: fmtDay(fixReleased(fix)) || '---', kb: fixKb(fix).replace(/^KB/i, '') || '---', size: '---', uuid: '---',
  }));
  const endpointRows = epIds.map((id) => { const ep = vmEndpoint(id)!; return { id: ep.id, hostName: ep.name, ipAddress: ep.ip || '---', poller: '---', credentialProfile: 'Default', osName: ep.osName, version: ep.displayVersion || ep.osVersion || '---', servicePack: 'None', architecture: ep.arch || '---', reboot: 'No', office: 'Local Office' }; });
  const one = fixes[0];
  const base = fixes.length === 1 ? (fixKb(one) || one.software[0] || one.title) : `${label ? `${label} · ` : ''}${fixes.length} patches`;
  const open = () => openCreatePage({
    spec: 'patch-deployment', target: 'patch-deployments',
    preset: { name: `${base} · ${fmtDay(new Date().toISOString())}`, category: 'Patch', configType: 'Install', patches: fixes.map((f) => f.id), endpoints: epIds },
    extra: { patches: patchRows, endpoints: endpointRows },
    onSaved: (rec) => {
      const v = rec.values as Record<string, unknown>; const iso = (x: unknown) => { const d = x ? new Date(String(x)) : null; return d && !Number.isNaN(d.getTime()) ? d.toISOString() : ''; };
      addVmDeployment({ name: String(v.name ?? ''), draft: rec.via === 'secondary', installAfter: iso(v.installAfter), expiry: iso(v.expiryDate), cfg: v.configType === 'Uninstall' ? 'Uninstall' : 'Install', patches: (v.patches as string[]) ?? [], eps: (v.endpoints as string[]) ?? [], policy: String(v.policy ?? ''), notify: '', reboot: 'If required', retries: v.retry ? 3 : 0 });
    },
  });
  closeVmFix();
  /* The create page closes itself on a page change, so open it once we have arrived. */
  if (window.location.hash.startsWith('#/patch-deployments')) open();
  else { window.location.hash = '#/patch-deployments'; window.setTimeout(open, 60); }
}

/* ── the row action ────────────────────────────────────────────────────────── */
/* Patch Availability has FOUR values (Zeni, 26 Nov 2026), on every patch table of the module:
     Deploy Patch       a patch exists and is in our Patches list
     Manual Patch       a patch exists, but it is not in our Patches list (applied by hand)
     Manual Workaround  no patch exists, but a mitigation does — opens the mitigation in a side panel
     No fix yet         no patch and no mitigation
   A row that covers ONE CVE passes `onWorkload` (the CVE page). Any other row is a no-fix action
   covering many CVEs: it is a Manual Workaround when any of them has a mitigation, and the panel
   (VmFixHost) lists them CVE by CVE. */
const MIT_CACHE = new Map<string, string[]>();
/** The CVEs of a no-fix action that carry a vendor mitigation. */
export function fixWorkarounds(fix?: VmFix): string[] {
  if (!fix || fixActionOf(fix) !== 'none') return [];
  let ids = MIT_CACHE.get(fix.id);
  if (!ids) { ids = fix.cves.filter((id) => (vmCve(id)?.mitigations?.length ?? 0) > 0); MIT_CACHE.set(fix.id, ids); }
  return ids;
}
/** The row's value as words — the same four the button shows (filters use it). */
export const patchAvailability = (fix?: VmFix, hasMitigation?: boolean) => {
  const k = fixActionOf(fix);
  return k === 'fix' ? 'Deploy Patch' : k === 'manual' ? 'Manual Patch' : (hasMitigation ?? fixWorkarounds(fix).length > 0) ? 'Manual Workaround' : 'No fix yet';
};
/* `picked` (Zeni, 26 Nov 2026): the row is ticked for the bulk Deploy Patch at the top right, so its own Deploy Patch is disabled. */
export function FixAction({ fix, endpointId, after, onWorkload, picked }: { fix?: VmFix; endpointId?: string; after?: () => void; onWorkload?: () => void; picked?: boolean }) {
  const kind = fixActionOf(fix);
  const own = !onWorkload && fix && kind === 'none' && fixWorkarounds(fix).length > 0;
  if ((kind === 'none' || !fix) && (onWorkload || own)) {
    return (
      <button type="button" title="No patch exists yet: open the mitigation" onClick={(e) => { e.stopPropagation(); if (onWorkload) onWorkload(); else openVmFix({ kind: 'workaround', fixId: fix!.id, endpointId }); }}
        className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded border border-[color:var(--yellow-30,#FEDF89)] bg-[color:var(--detail-tag-warning-bg,#FFFAEB)] px-2.5 text-[12px] font-medium text-[color:var(--detail-tag-warning-text,#B54708)] transition-colors hover:border-[color:var(--orange-50,#F79009)]"><ShieldAlert size={13} />Manual Workaround</button>
    );
  }
  if (kind === 'none' || !fix) return <span className="inline-flex h-7 items-center whitespace-nowrap rounded-sm bg-[color:var(--detail-segment-active-bg,#F1F5F9)] px-2 text-[12px] font-medium text-[color:var(--detail-text-secondary,#64748B)]" title="No vendor fix is published yet">No fix yet</span>;
  const base = 'inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded px-2.5 text-[12px] font-medium transition-colors';
  if (kind === 'manual') {
    return (
      <button type="button" title="Manual patch: remediation steps" onClick={(e) => { e.stopPropagation(); openVmFix({ kind: 'manual', fixId: fix.id, endpointId }); }}
        className={`${base} border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text,#364658)] hover:border-[color:var(--detail-accent,#3D8BD0)] hover:text-[color:var(--detail-accent,#3D8BD0)]`}><Hand size={13} />Manual Patch</button>
    );
  }
  return (
    <button type="button" disabled={picked} title={picked ? 'Selected: deploy it with the Deploy Patch button at the top right' : 'Create a patch deployment for this fix (opens Patch Deployments)'} onClick={(e) => { e.stopPropagation(); if (!picked) fixWithDeployment(fix, endpointId); }}
      className={`${base} bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] text-[color:var(--on-fill,#fff)] enabled:hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] enabled:hover:[--on-fill:var(--primary-button-text,#fff)] disabled:cursor-not-allowed disabled:opacity-45`}><Wrench size={13} />Deploy Patch</button>
  );
}

/* ── Manual Patch: a software upgrade is applied by hand, so it gets steps ──── */
function ManualPanel({ fix, endpointId }: { fix: VmFix; endpointId?: string }) {
  const open = useVmOpen();
  const hits = fix.hits.filter((h) => !endpointId || h.endpointId === endpointId);
  const all = hits.length ? hits : fix.hits;
  const sw = fix.software[0] || 'the software', to = fix.fixVersion || '';
  const versions = [...new Set(all.flatMap((h) => h.versions))];
  const steps = [
    <>Get {sw} {to ? <><b className={`font-semibold ${mono}`}>{to}</b> or later</> : 'the fixed version'} from the vendor.</>,
    <>Close {sw} on each endpoint, then run the installer for the new version.</>,
    <>Restart {sw}, or the computer if the installer asks for it.</>,
    <>Rescan the endpoint{all.length === 1 ? '' : 's'}: {fix.cves.length === 1 ? 'the CVE clears' : `the ${fix.cves.length.toLocaleString()} CVEs clear`} once {to ? `version ${to} or later` : 'the fixed version'} is found.</>,
  ];
  return (
    <VmSidePanel width={720} onClose={closeVmFix} title={<>Manual Patch<IdLink id={fix.id} onClick={() => { closeVmFix(); open.fix(fix.id); }} title="Open this patch" /></>} sub={fix.title}>
      <div className="space-y-4 p-5">
        <FactGrid rows={[
          ['Software', fix.software.join(', ')],
          ['Installed', versions.length ? <span key="v" className={mono}>{versions.join(', ')}</span> : ''],
          ['Upgrade To', to ? <span key="t"><span className={mono}>{to}</span> or later</span> : ''],
          ['Resolves', <span key="r">{fix.cves.length.toLocaleString()} CVE{fix.cves.length === 1 ? '' : 's'}{fix.exploited.length > 0 && <span className="text-[color:var(--detail-tag-danger-text,#B42318)]"> · {fix.exploited.length} exploited</span>}</span>],
          ['Source', fix.sources.join(', ')],
        ]} />
        <Card title="Remediation steps" count={steps.length}>
          <ol className="list-decimal space-y-2 pl-4 text-[13px] leading-[1.55] text-[color:var(--detail-text,#364658)]">{steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </Card>
        <Card title="Endpoints" count={all.length} flush>
          <table className="w-full table-fixed">
            <colgroup><col className="w-[100px]" /><col /><col className="w-[220px]" /></colgroup>
            <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['ID', 'Host Name', 'Installed'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
              {all.map((h) => { const ep = vmEndpoint(h.endpointId)!; return (
                <tr key={ep.id}>
                  <td className="px-4 py-3"><IdLink id={ep.id} onClick={() => { closeVmFix(); open.endpoint(ep.id); }} title="Open endpoint details" /></td>
                  <td className={td}><span className="font-medium">{ep.name}</span><span className="block text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{ep.osName}</span></td>
                  <td className={`${tdMuted} truncate ${mono}`} title={h.versions.join('\n')}>{h.versions.join(', ') || '—'}</td>
                </tr>
              ); })}
            </tbody>
          </table>
        </Card>
      </div>
    </VmSidePanel>
  );
}

/* ── Fix it: Create Patch Deployment, filled from the patch and the endpoints that need it ── */
const pad = (n: number) => String(n).padStart(2, '0');
const localInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const field = 'h-9 w-full rounded border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9CA3AF)] focus:border-[color:var(--detail-accent,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--detail-accent,#3D8BD0)]';
const label = 'mb-1.5 block text-[13px] font-medium text-[color:var(--detail-text,#364658)]';
const iconBtn = 'flex size-7 items-center justify-center rounded text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] hover:text-[color:var(--detail-tag-danger-text,#B42318)]';

function DeployPanel({ fix, endpointId, after }: { fix: VmFix; endpointId?: string; after?: () => void }) {
  const now = useMemo(() => new Date(), []);
  const [name, setName] = useState(`${fixKb(fix) || fix.software[0] || fix.title} · ${fmtDay(now.toISOString())}`);
  const [installAfter, setInstallAfter] = useState(localInput(now));
  const [expiry, setExpiry] = useState(localInput(new Date(now.getTime() + 15 * 864e5)));
  const [cfg, setCfg] = useState<'Install' | 'Uninstall'>('Install');
  const [patches, setPatches] = useState<string[]>([fix.id]);
  const [eps, setEps] = useState<string[]>(fix.hits.filter((h) => !endpointId || h.endpointId === endpointId).map((h) => h.endpointId));
  const [policy, setPolicy] = useState('Instant deployment');
  const [notify, setNotify] = useState(''); const [reboot, setReboot] = useState('If required'); const [retries, setRetries] = useState(3);
  const [err, setErr] = useState(''); const [pick, setPick] = useState<'' | 'patches' | 'eps'>('');
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') closeVmFix(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const days = Math.round((new Date(expiry).getTime() - Date.now()) / 864e5);
  const morePatches = VM_PATCHES.filter((p) => !patches.includes(p.id));
  const moreEps = VM_ENDPOINTS.filter((e) => !eps.includes(e.id));

  const save = (draft: boolean) => {
    const problem = !name.trim() ? 'Give the deployment a name.' : draft ? '' : !patches.length ? 'Add at least one patch.' : !eps.length ? 'Add at least one target endpoint.' : '';
    if (problem) { setErr(problem); return; }
    const d = addVmDeployment({ name: name.trim(), draft, installAfter: installAfter ? new Date(installAfter).toISOString() : '', expiry: expiry ? new Date(expiry).toISOString() : '', cfg, patches, eps, policy, notify, reboot, retries });
    closeVmFix();
    toast.success(draft ? `${d.id} saved as a draft` : `${d.id} published to ${eps.length} endpoint${eps.length === 1 ? '' : 's'}`);
    after?.();
  };
  const addLink = (what: 'patches' | 'eps', text: string, n: number) => (
    <button type="button" disabled={!n} onClick={() => setPick(pick === what ? '' : what)} className="text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline disabled:cursor-default disabled:text-[color:var(--detail-text-faint,#94A3B8)] disabled:no-underline">{text}</button>
  );
  const picker = (what: 'patches' | 'eps') => pick === what && (
    <div className="border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--detail-surface,#F9FAFB)] px-4 py-2">
      <div className="max-h-[168px] space-y-0.5 overflow-y-auto">
        {what === 'patches'
          ? morePatches.map((p) => <button key={p.id} type="button" onClick={() => setPatches([...patches, p.id])} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[13px] text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--page-background-color,#fff)]"><IdLink id={p.id} /><span className="min-w-0 flex-1 truncate">{p.title}</span><span className="flex-shrink-0 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{p.endpoints} endpoint{p.endpoints === 1 ? '' : 's'}</span></button>)
          : moreEps.map((e) => <button key={e.id} type="button" onClick={() => setEps([...eps, e.id])} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[13px] text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--page-background-color,#fff)]"><IdLink id={e.id} /><span className="min-w-0 flex-1 truncate">{e.name}</span><span className="flex-shrink-0 truncate text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{e.osName}</span></button>)}
      </div>
    </div>
  );

  return (
    <VmSidePanel width={1040} onClose={closeVmFix} title="Create Patch Deployment" sub={<>Remediates <span className="font-medium text-[color:var(--detail-text,#364658)]">{fix.id}</span> · {fix.title}</>}>
      <div className="flex min-h-full flex-col">
        <div className="flex-1 space-y-5 p-5">
          {err && <div className="rounded-lg border border-[color:var(--red-20,#FECDCA)] bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] px-4 py-2.5 text-[13px] text-[color:var(--detail-tag-danger-text,#B42318)]">{err}</div>}
          <div><label className={label}>Name <span className="text-[color:var(--detail-tag-danger-text,#DC2626)]">*</span></label><input className={field} value={name} onChange={(e) => { setName(e.target.value); setErr(''); }} placeholder="Name" /></div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className={label}>Install After</label><input type="datetime-local" className={field} value={installAfter} onChange={(e) => setInstallAfter(e.target.value)} /></div>
            <div><label className={label}>Expiry Date</label><input type="datetime-local" className={field} value={expiry} onChange={(e) => setExpiry(e.target.value)} /><span className="mt-1 block text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{days > 0 ? `Expires in ${days} day${days === 1 ? '' : 's'}` : 'Already expired'}</span></div>
            <div><label className={label}>Configuration Type</label><div className="pill-track w-fit">{(['Install', 'Uninstall'] as const).map((c) => <button key={c} type="button" aria-pressed={cfg === c} onClick={() => setCfg(c)}>{c}</button>)}</div></div>
          </div>

          <Card title="Patches" count={patches.length} right={addLink('patches', '+ Add Patches', morePatches.length)} flush>
            {picker('patches')}
            <div className="overflow-x-auto"><table className="w-full min-w-[900px] table-fixed">
              <colgroup><col className="w-[110px]" /><col /><col className="w-[150px]" /><col className="w-[110px]" /><col className="w-[120px]" /><col className="w-[110px]" /><col className="w-[70px]" /><col className="w-[52px]" /></colgroup>
              <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['ID', 'Name', 'Patch Category', 'Severity', 'Release Date', 'KB Number', 'CVEs', ''].map((h, i) => <th key={i} className={th}>{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                {patches.map((id) => { const p = vmFix(id)!; return (
                  <tr key={id}>
                    <td className="px-4 py-3"><IdLink id={p.id} /></td>
                    <td className={`${td} truncate`} title={p.title}>{p.title}</td>
                    <td className={tdMuted}>{FIX_CATEGORY[p.kind] ?? p.kind}</td>
                    <td className="px-4 py-3"><SevDot s={fixSeverity(p.maxCvss) === 'Important' ? 'High' : fixSeverity(p.maxCvss) === 'Moderate' ? 'Medium' : fixSeverity(p.maxCvss)} /></td>
                    <td className={`${tdMuted} whitespace-nowrap`}>{fmtDay(fixReleased(p))}</td>
                    <td className={`${tdMuted} ${mono}`}>{fixKb(p) || '—'}</td>
                    <td className={`${td} tabular-nums`}>{p.cves.length.toLocaleString()}</td>
                    <td className="px-2 py-2"><button type="button" aria-label="Remove patch" title="Remove" onClick={() => setPatches(patches.filter((x) => x !== id))} className={iconBtn}><Trash2 size={14} /></button></td>
                  </tr>
                ); })}
                {!patches.length && <tr><td colSpan={8} className="px-4 py-6 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No patches: add at least one.</td></tr>}
              </tbody>
            </table></div>
          </Card>

          <Card title="Target Endpoints" count={eps.length} right={addLink('eps', '+ Add Endpoints', moreEps.length)} flush>
            {picker('eps')}
            <table className="w-full table-fixed">
              <colgroup><col className="w-[110px]" /><col /><col className="w-[150px]" /><col /><col className="w-[52px]" /></colgroup>
              <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['Endpoint ID', 'Host Name', 'IP Address', 'OS Name', ''].map((h, i) => <th key={i} className={th}>{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                {eps.map((id) => { const e = vmEndpoint(id)!; return (
                  <tr key={id}>
                    <td className="px-4 py-3"><IdLink id={e.id} /></td>
                    <td className={`${td} truncate font-medium`}>{e.name}</td>
                    <td className={`${tdMuted} tabular-nums`}>{e.ip || '—'}</td>
                    <td className={`${tdMuted} truncate`} title={e.osName}>{e.osName}</td>
                    <td className="px-2 py-2"><button type="button" aria-label="Remove endpoint" title="Remove" onClick={() => setEps(eps.filter((x) => x !== id))} className={iconBtn}><Trash2 size={14} /></button></td>
                  </tr>
                ); })}
                {!eps.length && <tr><td colSpan={5} className="px-4 py-6 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No endpoints: add at least one.</td></tr>}
              </tbody>
            </table>
          </Card>

          <Card title="Configuration Settings">
            <div className="grid grid-cols-2 gap-4">
              <div><label className={label}>Deployment Policy <span className="text-[color:var(--detail-tag-danger-text,#DC2626)]">*</span></label><select className={`${field} app-select`} value={policy} onChange={(e) => setPolicy(e.target.value)}>{['Instant deployment', 'Business hours (09:00–18:00)', 'Weekend maintenance window'].map((o) => <option key={o}>{o}</option>)}</select></div>
              <div><label className={label}>Notify To</label><input className={field} value={notify} onChange={(e) => setNotify(e.target.value)} placeholder="Email addresses, comma separated" /></div>
              <div><label className={label}>Reboot After Install</label><select className={`${field} app-select`} value={reboot} onChange={(e) => setReboot(e.target.value)}>{['If required', 'Always', 'Never'].map((o) => <option key={o}>{o}</option>)}</select></div>
              <div><label className={label}>Retry Attempts</label><input type="number" min={0} max={5} className={field} value={retries} onChange={(e) => setRetries(Math.max(0, Math.min(5, Number(e.target.value) || 0)))} /></div>
            </div>
          </Card>
        </div>
        <div className="sticky bottom-0 flex flex-shrink-0 items-center justify-end gap-2 border-t border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-5 py-3">
          <button type="button" onClick={closeVmFix} className="h-9 rounded border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-4 text-[13px] font-medium text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--detail-surface,#F9FAFB)]">Cancel</button>
          <button type="button" onClick={() => save(true)} className="h-9 rounded border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-4 text-[13px] font-medium text-[color:var(--detail-text,#364658)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)] hover:text-[color:var(--detail-accent,#3D8BD0)]">Save as Draft</button>
          <button type="button" onClick={() => save(false)} className="h-9 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-4 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] hover:[--on-fill:var(--primary-button-text,#fff)]">Publish</button>
        </div>
      </div>
    </VmSidePanel>
  );
}

/** Draws whichever panel a FixAction asked for. One per surface. */
/* ── Manual Workaround: the mitigations of a no-fix action, CVE by CVE ─────── */
function WorkaroundPanel({ fix }: { fix: VmFix }) {
  const open = useVmOpen();
  const ids = fixWorkarounds(fix);
  const shown = ids.slice(0, 25);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') closeVmFix(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  return (
    <VmSidePanel width={680} onClose={closeVmFix} title="Manual Workaround" sub={`No patch exists yet for ${fix.software[0] || 'this software'}. Apply these mitigations to lower the risk until one is published.`}>
      <div className="space-y-4 p-5">
        <p className="text-[13px] text-[color:var(--detail-text-secondary,#64748B)]"><b className="font-semibold text-[color:var(--detail-text,#364658)]">{ids.length.toLocaleString()}</b> of {fix.cves.length.toLocaleString()} CVE{fix.cves.length === 1 ? '' : 's'} here {ids.length === 1 ? 'has' : 'have'} a vendor mitigation.</p>
        {shown.map((id) => { const c = vmCve(id)!; return (
          <section key={id} className="rounded-lg border border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
            <div className="flex min-w-0 items-center gap-2 border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-2.5"><IdLink id={id} onClick={() => { closeVmFix(); open.cve(id); }} title="Open this CVE" /><span className="min-w-0 truncate text-[13px] font-medium text-[color:var(--detail-text,#364658)]" title={cveTitle(c)}>{cveTitle(c)}</span></div>
            <ol className="list-decimal space-y-2 px-4 py-3 pl-8 text-[13px] leading-[1.55] text-[color:var(--detail-text,#364658)]">{(c.mitigations ?? []).map((m, k) => <li key={k}>{m}</li>)}</ol>
          </section>
        ); })}
        {ids.length > shown.length && <p className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">and {(ids.length - shown.length).toLocaleString()} more CVEs with a mitigation. Open a CVE to read its own.</p>}
      </div>
    </VmSidePanel>
  );
}

export function VmFixHost() {
  const req = useVmFixRequest();
  const fix = req ? vmFix(req.fixId) : undefined;
  if (!req || !fix) return null;
  if (req.kind === 'workaround') return <WorkaroundPanel key={`w${fix.id}`} fix={fix} />;
  return req.kind === 'manual'
    ? <ManualPanel key={`m${fix.id}${req.endpointId ?? ''}`} fix={fix} endpointId={req.endpointId} />
    : <DeployPanel key={`d${fix.id}${req.endpointId ?? ''}`} fix={fix} endpointId={req.endpointId} after={req.after} />;
}

/* ── Remediation list ──────────────────────────────────────────────────────── */
const TONE: Record<DepTone, string> = {
  draft: 'bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text-secondary,#475467)]', expired: 'bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] text-[color:var(--detail-tag-danger-text,#B42318)]', scheduled: 'bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#2E6BA4)]', pending: 'bg-[color:var(--detail-tag-warning-bg,#FFFAEB)] text-[color:var(--detail-tag-warning-text,#B54708)]',
};

/** The empty state's picture: a patch on its way to an endpoint that a shield then clears. */
export function RemediationArt() {
  return (
    <svg width="208" height="112" viewBox="0 0 208 112" fill="none" aria-hidden="true">
      <ellipse cx="104" cy="100" rx="84" ry="6" fill="#F1F5F9" />
      {/* the patch */}
      <rect x="14" y="34" width="52" height="44" rx="6" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
      <path d="M14 48h52" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="22" y="56" width="26" height="4" rx="2" fill="#DFE5ED" /><rect x="22" y="64" width="18" height="4" rx="2" fill="#EEF2F6" />
      <circle cx="22" cy="41" r="2" fill="var(--blue-50,#3D8BD0)" /><rect x="28" y="39.5" width="22" height="3" rx="1.5" fill="#BFDBF5" />
      {/* on its way */}
      <path d="M72 56h44" stroke="var(--blue-50,#3D8BD0)" strokeWidth="1.5" strokeDasharray="4 4" strokeLinecap="round" />
      <path d="M112 51l6 5-6 5" stroke="var(--blue-50,#3D8BD0)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* the endpoint */}
      <rect x="124" y="28" width="68" height="46" rx="5" fill="#fff" stroke="#94A3B8" strokeWidth="1.5" />
      <path d="M146 84h24M158 74v10" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
      {/* cleared */}
      <path d="M158 36l14 5v9c0 8-6 13-14 16-8-3-14-8-14-16v-9l14-5z" fill="var(--green-05,#ECFDF3)" stroke="var(--green-50,#22C55E)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M152 51l4.5 4.5L165 47" stroke="var(--green-60,#16A34A)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
export function RemediationEmpty({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <RemediationArt />
      <div className="mt-4 text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">{title}</div>
      <p className="mt-1 max-w-[440px] text-[13px] leading-[1.5] text-[color:var(--detail-text-muted,#7B8FA5)]">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** One row per deployment + endpoint, for the deployments passing `keep` (and the endpoints passing `keepEp`). */
export function RemediationList({ keep, keepEp, emptyTitle, emptyText, emptyAction }: {
  keep: (d: VmDeployment) => boolean; keepEp?: (endpointId: string) => boolean; emptyTitle: string; emptyText: string; emptyAction?: React.ReactNode;
}) {
  const list = useVmDeployments();
  const open = useVmOpen();
  const [q, setQ] = useState('');
  const all = list.filter(keep).flatMap((d) => d.eps.filter((e) => !keepEp || keepEp(e)).map((e) => ({ d, ep: vmEndpoint(e) })).filter((r) => r.ep));
  if (!all.length) return <RemediationEmpty title={emptyTitle} text={emptyText} action={emptyAction} />;
  /* The product's own Deployment tab (PatchInstallationTab: search, status filter, card | list,
     View Configuration) over our deployments — the same UI the current Vulnerability module's
     CVE page uses for Remediation (Zeni, 26 Nov 2026). One row per deployment + endpoint. Every
     caller pads its tab; that tab pads itself, so the padding is taken back here. */
  const rows: PatchInstallation[] = all.map(({ d, ep }) => ({
    id: `${d.id}|${ep!.id}`, agentId: ep!.id, hostName: ep!.name, ipAddress: ep!.ip || '---', configType: d.cfg,
    deploymentDate: d.draft ? '---' : fmtStamp(d.installAfter || d.created), installationStatus: 'Yet to Receive', retryStatus: 0,
    downloadStatus: d.draft ? '---' : 'Pending', taskType: 'Manual Remote Deployment',
  }));
  return <div className="-mx-6 -mt-4"><PatchInstallationTab installations={rows} setInstallations={() => {}} onInstalled={() => {}} /></div>;
}
