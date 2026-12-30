/* Vulnerability (New) — remediation: fixing a vulnerability with a patch.
 *
 *   FixAction        the last cell of a patch row: "Fix it" (a deployable update), "Manual Patch"
 *                    (a software upgrade: steps, not a deployment) or "No fix yet".
 *   VmFixHost        the one place the two panels those buttons open are drawn — render it once on
 *                    every surface that shows a FixAction.
 *   RemediationList  the patch deployments that touch a record, one row per deployment + endpoint,
 *                    with the drawn empty state when there are none.
 * Deployments live in vmDeployStore (this browser only; nothing is sent to an endpoint). */
import { useEffect, useMemo, useState, useRef } from 'react';
import { toast } from 'sonner';
import { Copy, ExternalLink, Hand, Search, ShieldAlert, Trash2, Wrench, X, ChevronDown } from 'lucide-react';
import { Paginated } from '../Paginated';
import { matchesSearch } from '../ComplianceTabFilter';
import { Card, FactGrid, IdLink, mono, SevDot, StepList, td, tdMuted, th, VmPickGrid, VmSidePanel } from './VmShared';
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
export function FixAction({ fix, endpointId: epArg, after, onWorkload, picked }: { fix?: VmFix; /** one endpoint, or every endpoint the deployment should target */ endpointId?: string | string[]; after?: () => void; onWorkload?: () => void; picked?: boolean }) {
  const endpointId = typeof epArg === 'string' ? epArg : undefined;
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
        className={`${base} border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--default-button-text,#364658)] hover:border-[color:var(--detail-accent,#3D8BD0)] hover:text-[color:var(--detail-accent,#3D8BD0)]`}><Hand size={13} />Manual Patch</button>
    );
  }
  return (
    <button type="button" disabled={picked} title={picked ? 'Selected: deploy it with the Deploy Patch button at the top right' : 'Create a patch deployment for this fix (opens Patch Deployments)'} onClick={(e) => { e.stopPropagation(); if (!picked) deployPatches([fix], epArg); }}
      className={`${base} border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--default-button-text,#364658)] enabled:hover:border-[color:var(--detail-accent,#3D8BD0)] enabled:hover:text-[color:var(--detail-accent,#3D8BD0)] disabled:cursor-not-allowed disabled:opacity-45`}><Wrench size={13} />Deploy Patch</button>
  );
}

/* ── Manual Patch: a software upgrade is applied by hand, so it gets steps ──── */
function ManualPanel({ fix, endpointId, startTab }: { fix: VmFix; endpointId?: string; startTab?: 'remediation' | 'endpoints' }) {
  const open = useVmOpen();
  /* ONE scrolling page, no tabs (Zeni, 1 Dec 2026): Remediation steps, then Details, then Endpoints. Opened on the
     endpoints (from a count) it scrolls to that section. */
  const epRef = useRef<HTMLElement>(null);
  const [metaOpen, setMetaOpen] = useState(true);
  useEffect(() => { if (startTab === 'endpoints') requestAnimationFrame(() => epRef.current?.scrollIntoView({ block: 'start' })); }, [startTab, fix.id]);
  const hits = fix.hits.filter((h) => !endpointId || h.endpointId === endpointId);
  const all = hits.length ? hits : fix.hits;
  const sw = fix.software[0] || 'the software', to = fix.fixVersion || '';
  const versions = [...new Set(all.flatMap((h) => h.versions))];
  /* The steps from Zeni's reference (30 Nov 2026): add the new version as a package, push it with a Package
     Deployment, close the software, rescan. "Microsoft .NET Host - 8.0.32 (x64)" → product "Microsoft .NET Host",
     package name "Microsoft .NET Host 8.0.33 (x64)".
     ⚠️ Admin › Packages has no screen in this prototype: the link opens the Admin hub. */
  const product = sw.replace(/\s+-\s+\d[\w.]*.*$/, '').trim() || sw;
  const arch = (/\((x64|x86|arm64)\)/i.exec(sw) ?? [])[1];
  const pkgName = `${product}${to ? ` ${to}` : ''}${arch ? ` (${arch})` : ''}`;
  const epN = new Set(all.map((h) => h.endpointId)).size;
  const link = (label: string, hash: string) => (
    <a href={`${location.pathname}${hash}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[color:var(--detail-text,#364658)] hover:text-[color:var(--page-link-color,#3D8BD0)]">{label}<ExternalLink size={13} className="text-[color:var(--page-link-color,#3D8BD0)]" /></a>
  );
  const steps = [
    <>Get {product} {to ? <><b className="font-semibold">{to}</b> or later</> : 'the fixed version'} from the vendor and add it as a package in {link('Admin › Packages', '#/admin')}. Name it <b className="font-semibold">{pkgName}</b>
      <button type="button" title="Copy the package name" aria-label="Copy the package name" onClick={() => { navigator.clipboard?.writeText(pkgName).then(() => toast.success('Package name copied'), () => {}); }} className="ml-1 inline-flex size-5 translate-y-[3px] items-center justify-center rounded text-[color:var(--detail-text-muted,#7B8FA5)] hover:bg-[color:var(--dropdown-hover-background,#F1F5F9)] hover:text-[color:var(--page-link-color,#3D8BD0)]"><Copy size={12} /></button></>,
    <>Create a {link('Package Deployment', '#/package-deployments')} with that package. The {epN === 1 ? 'endpoint that needs it is' : `${epN} endpoints that need it are`} already added: pick a deployment policy and publish.</>,
    <>Close {product} on each endpoint so the old version can be replaced. Restart it, or the computer, if the installer asks.</>,
    <>Rescan the endpoint{epN === 1 ? '' : 's'}: {fix.cves.length === 1 ? 'the CVE clears' : `the ${fix.cves.length.toLocaleString()} CVEs clear`} once {to ? `version ${to} or later` : 'the fixed version'} is found.</>,
  ];
  return (
    <VmSidePanel width={860} onClose={closeVmFix} title="Manual Patch" sub={fix.title}>
      {(
        /* Order (Zeni, 1 Dec 2026): the patch's details FIRST, as the software drawer's grey accordion (chevron, opens and
           closes), then the remediation steps, then the endpoints (ticked for one package deployment). */
        <div className="space-y-6 p-5 pb-2">
          <div className="rounded-lg bg-[color:var(--detail-surface,#F9FAFB)]">
            <button type="button" aria-expanded={metaOpen} onClick={() => setMetaOpen((o) => !o)} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">
              <span className="flex-1">Patch details</span><ChevronDown size={16} className={`flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)] transition-transform ${metaOpen ? 'rotate-180' : ''}`} />
            </button>
            {metaOpen && <div className="-mt-2 [&>dl]:pt-2">
            <FactGrid rows={[
              ['Software', fix.software.join(', ')],
              ['Upgrade To', to ? <span key="t"><span className={mono}>{to}</span> or later</span> : ''],
              ['Resolves', <span key="r">{fix.cves.length.toLocaleString()} CVE{fix.cves.length === 1 ? '' : 's'}{fix.exploited.length > 0 && <span className="text-[color:var(--detail-tag-danger-text,#B42318)]"> · {fix.exploited.length} exploited</span>}</span>],
              ['Source', fix.sources.join(', ')],
            ]} />
            </div>}
          </div>
          <section><h3 className="mb-3 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Remediation steps</h3><StepList steps={steps} /></section>
        </div>
      )}
      <section ref={epRef} className="scroll-mt-0">
        <h3 className="flex items-center gap-2 px-5 pt-6 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Endpoints<span className="rounded-full bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 text-[11px] font-semibold text-[color:var(--detail-accent,#3D8BD0)]">{all.length}</span></h3>
        <VmPickGrid rows={all} rowKey={(h) => h.endpointId} what="endpoints" minW={640}
          canDeploy={() => true} bulkLabel="Create Package Deployment"
          onDeploy={(picked) => { location.hash = '#/package-deployments'; toast.success(`Create a package deployment for ${pkgName} on ${picked.length} endpoint${picked.length === 1 ? '' : 's'}: ${picked.map((h) => h.endpointId).join(', ')}`); closeVmFix(); }}
          fields={[
            { label: 'ID', get: (h) => h.endpointId }, { label: 'Host Name', get: (h) => vmEndpoint(h.endpointId)?.name ?? '' },
            { label: 'OS Name', get: (h) => vmEndpoint(h.endpointId)?.osName ?? '' }, { label: 'IP Address', get: (h) => vmEndpoint(h.endpointId)?.ip ?? '' },
            { label: 'Installed', get: (h) => h.versions },
          ]}
          cols={[
            { label: 'ID', w: 'w-[100px]', cell: (h) => <IdLink id={h.endpointId} onClick={() => { closeVmFix(); open.endpoint(h.endpointId); }} title="Open endpoint details" /> },
            { label: 'Host Name', cell: (h) => { const ep = vmEndpoint(h.endpointId)!; return <><span className="block truncate font-medium" title={ep.name}>{ep.name}</span><span className="block truncate text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]" title={ep.osName}>{ep.osName}</span></>; } },
            { label: 'IP Address', w: 'w-[140px]', cell: (h) => <span className="tabular-nums text-[color:var(--detail-text-secondary,#64748B)]">{vmEndpoint(h.endpointId)?.ip || '—'}</span> },
            { label: 'Installed', w: 'w-[200px]', cell: (h) => <span className={`block truncate text-[color:var(--detail-text-secondary,#64748B)] ${mono}`} title={h.versions.join('\n')}>{h.versions.join(', ') || '—'}</span> },
          ]} />
      </section>
    </VmSidePanel>
  );
}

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
            <div className="px-4 py-3"><StepList steps={c.mitigations ?? []} /></div>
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
    ? <ManualPanel key={`m${fix.id}${req.endpointId ?? ''}${req.tab ?? ''}`} fix={fix} endpointId={req.endpointId} startTab={req.tab} />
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
      <ellipse cx="104" cy="100" rx="84" ry="6" fill="var(--detail-border-soft,#F1F5F9)" />
      {/* the patch */}
      <rect x="14" y="34" width="52" height="44" rx="6" fill="#fff" stroke="var(--border-color-hover,#CBD5E1)" strokeWidth="1.5" />
      <path d="M14 48h52" stroke="var(--border-color-hover,#CBD5E1)" strokeWidth="1.5" />
      <rect x="22" y="56" width="26" height="4" rx="2" fill="var(--detail-border-soft,#DFE5ED)" /><rect x="22" y="64" width="18" height="4" rx="2" fill="var(--detail-border-soft,#EEF2F6)" />
      <circle cx="22" cy="41" r="2" fill="var(--chart-blue,#3D8BD0)" /><rect x="28" y="39.5" width="22" height="3" rx="1.5" fill="var(--dual-neutral-40-120,#BFDBF5)" />
      {/* on its way */}
      <path d="M72 56h44" stroke="var(--chart-blue,#3D8BD0)" strokeWidth="1.5" strokeDasharray="4 4" strokeLinecap="round" />
      <path d="M112 51l6 5-6 5" stroke="var(--chart-blue,#3D8BD0)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* the endpoint */}
      <rect x="124" y="28" width="68" height="46" rx="5" fill="#fff" stroke="var(--detail-text-faint,#94A3B8)" strokeWidth="1.5" />
      <path d="M146 84h24M158 74v10" stroke="var(--detail-text-faint,#94A3B8)" strokeWidth="1.5" strokeLinecap="round" />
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
