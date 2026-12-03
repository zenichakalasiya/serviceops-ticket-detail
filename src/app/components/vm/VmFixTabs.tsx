/* Vulnerability (New) › Vulnerabilities — the two tabs this module supplies to the product's own
 * Vulnerability detail page (VulnerabilityDrawer, the page the current Vulnerability module opens).
 *
 * That page is opened for a patch of this module with `vmFixId` on its record (fixToPatchShape);
 * it then draws these two in place of its mock tabs, so the page design is the product's and the
 * rows are the reference scan's:
 *   · CVEs      every CVE the patch resolves — search, then All / Exploited (CISA KEV) / With known
 *               exploits as quick-filter pills (the reference's own three views);
 *   · Endpoint  the endpoints that need the patch. */
import { useEffect, useState } from 'react';
import { Monitor, Search, X } from 'lucide-react';
import { Paginated } from '../Paginated';
import { matchesSearch, NoMatch } from '../ComplianceTabFilter';
import { DeployBulkBar, Cvss, EndpointCard, endpointCardGrid, IconQuickFilter, IdLink, mono, PrioDot, PrioPill, SevDot, TabSearch, Tag, td, tdMuted, th, ViewToggle } from './VmShared';
import type { ListView } from './VmShared';
import { useVmOpen } from './VmCveParts';
import { cveTitle, fmtDay, fmtPct, isZeroDay, vmCve, vmEndpoint, vmFix } from './vmData';
import type { VmFixHit } from './vmData';
import { deployPatches, FixAction, fixActionOf, RemediationList, VmFixHost } from './VmRemediation';
import { useVmDeployments } from './vmDeployStore';

type View = 'all' | 'kev' | 'xp';

export function VmFixCvesTab({ id }: { id: string }) {
  const f = vmFix(id);
  const open = useVmOpen();
  const [q, setQ] = useState(''); const [view, setView] = useState<View>('all');
  useEffect(() => { setQ(''); setView('all'); }, [id]);
  if (!f) return null;
  const kev = new Set(f.exploited), xp = new Set(f.withExploits);
  const ownUpdate = Object.keys(f.cveKbs ?? {}).length > 0;
  const rows = f.cves.map((cid) => vmCve(cid)!).filter(Boolean)
    .filter((c) => (view === 'all' || (view === 'kev' ? kev.has(c.id) : xp.has(c.id))) && matchesSearch(q, [c.id, c.title, f.cveKbs?.[c.id]]));
  const pills: [View, string, number][] = [['all', 'All', f.cves.length], ['kev', 'Exploited (CISA KEV)', f.exploited.length], ['xp', 'With known exploits', f.withExploits.length]];
  const cols = ['CVE ID', 'Title', 'Priority', 'Severity', 'CVSS 3.1 Score', 'EPSS', 'Exploited (KEV)', 'Known Exploits', ...(ownUpdate ? ["CVE's Own Update"] : []), 'Published Date'];

  return (
    <div className="px-6 pb-6 pt-4">
      {f.package && <div className="mb-3 rounded-lg bg-[color:var(--detail-surface,#F9FAFB)] px-4 py-2.5 text-[13px] text-[color:var(--detail-text,#364658)]">Windows Update, WSUS and the Microsoft Update Catalog deliver {f.key} inside <b className="font-semibold">{f.package}</b>{f.packageTitle ? `: ${f.packageTitle}` : ''}.</div>}
      {ownUpdate && <div className="mb-3 rounded-lg bg-[color:var(--detail-surface,#F9FAFB)] px-4 py-2.5 text-[13px] text-[color:var(--detail-text,#364658)]">{f.key} is cumulative: it includes the updates Microsoft lists for each CVE (the CVE's Own Update column). Install {f.package ? `${f.package} (contains ${f.key})` : f.key} rather than those older updates.</div>}
      <div className="relative mb-2.5 w-[320px] max-w-full">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)]" size={15} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search CVE ID or title" className="h-8 w-full rounded border border-[color:var(--field-border-color,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] pl-9 pr-8 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9CA3AF)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none" />
        {q && <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)] hover:text-[color:var(--detail-text,#364658)]"><X size={15} /></button>}
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {pills.map(([v, label, n]) => {
          const on = view === v;
          return (
            <button key={v} type="button" aria-pressed={on} disabled={!n && v !== 'all'} onClick={() => setView(v)}
              className={`inline-flex h-8 items-center gap-1.5 rounded border px-3 text-[13px] font-medium transition-colors disabled:cursor-default disabled:opacity-50 ${on ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--default-button-text,#364658)] enabled:hover:border-[color:var(--detail-accent,#3D8BD0)] enabled:hover:text-[color:var(--detail-accent,#3D8BD0)]'}`}>
              {label}<span className={`text-[12px] tabular-nums ${on ? 'text-[color:var(--detail-accent,#3D8BD0)]' : 'text-[color:var(--detail-text-muted,#7B8FA5)]'}`}>{n.toLocaleString()}</span>
            </button>
          );
        })}
      </div>
      <Paginated rows={rows} perPage={25}>
        {(page) => (
          <div className="overflow-x-auto"><table className="w-full table-fixed" style={{ minWidth: ownUpdate ? 1480 : 1330 }}>
            <colgroup><col className="w-[210px]" /><col /><col className="w-[90px]" /><col className="w-[110px]" /><col className="w-[125px]" /><col className="w-[80px]" /><col className="w-[130px]" /><col className="w-[125px]" />{ownUpdate && <col className="w-[150px]" />}<col className="w-[130px]" /></colgroup>
            <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{cols.map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
              {page.map((c) => (
                <tr key={c.id} onClick={() => open.cve(c.id)} className="cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
                  <td className="px-4 py-3"><span className="flex items-center gap-1.5"><IdLink id={c.id} onClick={() => open.cve(c.id)} title="Open this CVE" />{isZeroDay(c) && <Tag tone="dark">Zero-day</Tag>}</span></td>
                  <td className={`${td} truncate`} title={cveTitle(c)}>{cveTitle(c)}</td>
                  <td className="px-4 py-3"><PrioDot p={c.priority} /></td>
                  <td className="px-4 py-3"><SevDot s={c.severity} /></td>
                  <td className="px-4 py-3"><Cvss n={c.cvss} /></td>
                  <td className={`${tdMuted} tabular-nums`}>{fmtPct(c.epss)}</td>
                  <td className="px-4 py-3 text-[13px]">{kev.has(c.id) ? <span className="inline-flex items-center gap-2 text-[color:var(--detail-tag-danger-text,#B42318)]"><span className="size-2 rounded-full bg-[color:var(--red-60-fill,#DC2626)]" />Yes</span> : <span className="text-[color:var(--detail-text-muted,#7B8FA5)]">No</span>}</td>
                  <td className={`${c.exploitCount ? td : tdMuted} tabular-nums`}>{c.exploitCount}</td>
                  {ownUpdate && <td className={`${tdMuted} ${mono}`} title={f.cveKbs?.[c.id] ? `The update Microsoft lists for this CVE, included in ${f.key}` : undefined}>{f.cveKbs?.[c.id] ?? '—'}</td>}
                  <td className={`${tdMuted} whitespace-nowrap`}>{fmtDay(c.published)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </Paginated>
      {rows.length === 0 && <NoMatch what="CVEs" onClear={() => { setQ(''); setView('all'); }} />}
    </div>
  );
}

export function VmFixEndpointsTab({ id }: { id: string }) {
  const f = vmFix(id);
  const open = useVmOpen();
  const [q, setQ] = useState('');
  const [os, setOs] = useState<string[]>([]);
  const [view, setView] = useState<ListView>('card');
  const [pick, setPick] = useState<string[]>([]);
  if (!f) return null;
  const can = fixActionOf(f) === 'fix';
  const osOf = (h: VmFixHit) => vmEndpoint(h.endpointId)!.osName;
  const rows = f.hits.filter((h) => { const ep = vmEndpoint(h.endpointId)!; return matchesSearch(q, [ep.id, ep.name, ep.ip, ep.osName, ...h.components]) && (!os.length || os.includes(ep.osName)); });
  const fixedIn = (h: VmFixHit) => h.fixVersion || f.fixVersion || (f.kind === 'kb' ? f.key : '—');
  return (
    <div className="px-6 pb-6 pt-4">
      {/* The product's Endpoint tab: search, a quick filter, Card | List (cards first). */}
      <div className="mb-3 flex items-center gap-2">
        <TabSearch value={q} onChange={setQ} placeholder="Search host name, IP address, OS or software" />
        <IconQuickFilter icon={Monitor} label="OS Name" value={os} onChange={setOs} options={[...new Set(f.hits.map(osOf))].sort().map((v) => ({ value: v, n: f.hits.filter((h) => osOf(h) === v).length }))} />
        <ViewToggle value={view} onChange={setView} />
      </div>
      {rows.length === 0 && <p className="py-10 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No endpoints match.</p>}
      {view === 'card' && (
        <div className="@container">
          <Paginated rows={rows} perPage={12}>
            {(page) => (
              <div className={endpointCardGrid}>
                {page.map((h) => { const ep = vmEndpoint(h.endpointId)!; return (
                  <EndpointCard key={ep.id} id={ep.id} name={ep.name} osName={ep.osName} onOpen={() => open.endpoint(ep.id)} nameExtra={<PrioPill p={h.priority} />}
                    fields={[
                      ['IP Address', ep.ip || '—'], ['OS Name', <span key="o" title={ep.osName}>{ep.osName}</span>],
                      ['Software', <span key="s" title={h.components.join('\n')}>{h.components.slice(0, 2).join(', ')}{h.components.length > 2 ? ` +${h.components.length - 2}` : ''}</span>],
                      ['Installed Version', h.versions.slice(0, 2).join(', ') || '—'], ['Fixed Version', fixedIn(h)], ['CVEs', h.cves.toLocaleString()],
                    ]} />
                ); })}
              </div>
            )}
          </Paginated>
        </div>
      )}
      {view === 'list' && can && <DeployBulkBar count={pick.length} onClear={() => setPick([])} onDeploy={() => { deployPatches([f], pick, f.id); setPick([]); }} />}
      {view === 'list' && (
      <Paginated rows={rows} perPage={25}>
        {(page) => (
          <div className="overflow-x-auto"><table className="w-full min-w-[1340px] table-fixed">
            <colgroup>{can && <col className="w-[44px]" />}<col className="w-[220px]" /><col className="w-[120px]" /><col className="w-[200px]" /><col /><col className="w-[130px]" /><col className="w-[130px]" /><col className="w-[70px]" /><col className="w-[100px]" /></colgroup>
            <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{can && <th className="px-4 py-2.5 text-left"><input type="checkbox" aria-label="Select every endpoint" className="size-4 cursor-pointer accent-[color:var(--detail-accent,#3D8BD0)]" checked={rows.length > 0 && rows.every((h) => pick.includes(h.endpointId))} onChange={() => setPick(rows.every((h) => pick.includes(h.endpointId)) ? [] : rows.map((h) => h.endpointId))} /></th>}{['Endpoint', 'IP Address', 'OS Name', 'Software', 'Installed Version', 'Fixed Version', 'CVEs', 'Priority'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
              {page.map((h) => {
                const ep = vmEndpoint(h.endpointId)!;
                return (
                  <tr key={ep.id} onClick={() => open.endpoint(ep.id)} className="cursor-pointer transition-colors hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]">
                    {can && <td className="px-4 py-3" onClick={(ev) => ev.stopPropagation()}><input type="checkbox" aria-label={`Select ${ep.id}`} className="size-4 cursor-pointer accent-[color:var(--detail-accent,#3D8BD0)]" checked={pick.includes(ep.id)} onChange={() => setPick((s) => (s.includes(ep.id) ? s.filter((x) => x !== ep.id) : [...s, ep.id]))} /></td>}
                    <td className="px-4 py-3"><span className="flex min-w-0 items-center gap-2"><IdLink id={ep.id} onClick={() => open.endpoint(ep.id)} title="Open endpoint details" /><span className="truncate text-[13px] text-[color:var(--detail-text,#364658)]">{ep.name}</span></span></td>
                    <td className={`${tdMuted} tabular-nums`}>{ep.ip || '—'}</td>
                    <td className={`${tdMuted} truncate`} title={ep.osName}>{ep.osName}</td>
                    <td className={`${td} truncate`} title={h.components.join('\n')}>{h.components.slice(0, 2).join(', ')}{h.components.length > 2 && <span className="text-[color:var(--detail-text-muted,#7B8FA5)]"> +{h.components.length - 2}</span>}</td>
                    <td className={`${tdMuted} truncate ${mono}`} title={h.versions.join('\n')}>{h.versions.slice(0, 2).join(', ') || '—'}{h.versions.length > 2 && <span> +{h.versions.length - 2}</span>}</td>
                    <td className={`${tdMuted} truncate ${mono}`}>{h.fixVersion || f.fixVersion || (f.kind === 'kb' ? f.key : '—')}</td>
                    <td className={`${td} tabular-nums`}>{h.cves.toLocaleString()}</td>
                    <td className="px-4 py-3"><PrioDot p={h.priority} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table></div>
        )}
      </Paginated>
      )}
      <VmFixHost />
    </div>
  );
}

/** Deployment — the patch deployments that carry this patch (created by Fix it). */
export function VmFixDeploymentTab({ id }: { id: string }) {
  const f = vmFix(id);
  const n = useVmDeployments().filter((d) => d.patches.includes(id)).length;
  if (!f) return null;
  const kind = fixActionOf(f);
  return (
    <div className="px-6 pb-6 pt-4">
      {n > 0 && kind !== 'none' && <div className="mb-3 flex justify-end"><FixAction fix={f} /></div>}
      <RemediationList
        keep={(d) => d.patches.includes(id)}
        emptyTitle="No deployments of this patch yet"
        emptyText={kind === 'fix' ? 'Deploy Patch creates a patch deployment for the endpoints that need this patch. It will be listed here.' : kind === 'manual' ? 'This is a manual patch: it is applied by hand on each endpoint, following the remediation steps.' : 'No vendor fix is published for this yet, so there is nothing to deploy.'}
        emptyAction={kind === 'none' ? undefined : <FixAction fix={f} />}
      />
      <VmFixHost />
    </div>
  );
}
