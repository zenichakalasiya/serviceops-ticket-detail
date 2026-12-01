/* Vulnerability (New) › Dashboard — #/vm-dashboard, the first page of the module's flyout.
 * The estate at a glance, and every number clicks through:
 *   · a KPI card or a priority tile → the Endpoints / Detected CVEs / Vulnerabilities listing,
 *     opened already filtered (setVmDrill, read once on arrival);
 *   · a row of "Endpoints most at risk" / "Most urgent CVEs" → that record's detail page. */
import { useMemo, useState } from 'react';
import { VmDashboardV2 } from './VmDashboardV2';
import { Sidebar } from '../Sidebar';
import { Header } from '../Header';
import { StatsCardsRow } from '../AssetStatsRow';
import { useVmOpen } from './VmCveParts';
import { IdLink, PrioDot, td, tdMuted, th } from './VmShared';
import { ago, fmtStamp, isZeroDay, PRIO_COLOR, PRIO_HINT, PRIO_ORDER, prioLabel, PRIOS, VM_CVES, VM_DATA_UPDATED, VM_ENDPOINTS, VM_PATCHES } from './vmData';
import { setVmDrill } from './vmFilterAttrs';

type Rule = { field: string; condition: 'is' | 'is not'; values: string[] };
const is = (field: string, ...values: string[]): Rule[] => [{ field, condition: 'is', values }];

function Panel({ title, link, onLink, children }: { title: string; link: string; onLink: () => void; children: React.ReactNode }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
      <div className="flex items-center justify-between border-b border-[color:var(--detail-border,#e5e7eb)] px-4 py-3">
        <h2 className="text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">{title}</h2>
        <button type="button" onClick={onLink} className="text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{link}</button>
      </div>
      {children}
    </section>
  );
}

export function VmDashboardPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const open = useVmOpen();
  /* V2 (Zeni, 1 Dec 2026) is the whole-module board; V1 is the first dashboard, kept to compare. */
  const [ver, setVer] = useState<'v1' | 'v2'>(() => { try { return localStorage.getItem('vmDashVer') === 'v1' ? 'v1' : 'v2'; } catch { return 'v2'; } });
  const pick = (v: 'v1' | 'v2') => { setVer(v); try { localStorage.setItem('vmDashVer', v); } catch { /* private mode */ } };
  const go = (page: string, rules?: Rule[]) => { if (rules?.length) setVmDrill(page, rules); onNavigate?.(page); };
  const d = useMemo(() => {
    const cves = VM_CVES, eps = VM_ENDPOINTS;
    const byP = Object.fromEntries(PRIOS.map((p) => [p, cves.filter((c) => c.priority === p).length])) as Record<string, number>;
    return {
      cves, eps, byP, patches: VM_PATCHES.length,
      findings: eps.reduce((n, e) => n + e.total, 0),
      urgent: byP.P0 + byP.P1 + byP.P2,
      kev: cves.filter((c) => c.kev).length,
      zd: cves.filter(isZeroDay).length,
      xp: cves.filter((c) => c.exploitCount).length,
      topEps: [...eps].sort((a, b) => (b.byPriority.P0 + b.byPriority.P1) - (a.byPriority.P0 + a.byPriority.P1) || b.urgent - a.urgent || b.total - a.total).slice(0, 8),
      topCves: [...cves].sort((a, b) => PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority] || b.endpoints - a.endpoints || b.cvss - a.cvss).slice(0, 8),
    };
  }, []);
  const red = (n: number) => (n ? 'var(--red-60,#DC2626)' : undefined);
  const cards = [
    { label: 'Endpoints', value: d.eps.length, sub: 'sending scans', to: () => go('vm-endpoints') },
    { label: 'Detected CVEs', value: d.cves.length, sub: `${d.findings.toLocaleString()} findings in all`, to: () => go('vm-cves') },
    { label: 'Urgent (P0–P2)', value: d.urgent, sub: 'exploited or likely to be', valueColor: red(d.urgent), to: () => go('vm-cves', is('x_urgentYN', 'Yes')) },
    { label: 'Exploited (CISA KEV)', value: d.kev, sub: 'confirmed exploitation in the wild', valueColor: red(d.kev), to: () => go('vm-cves', is('x_exploit', 'Yes')) },
    { label: 'Zero-days', value: d.zd, sub: 'exploited, no fix available', valueColor: red(d.zd), to: () => go('vm-cves', is('x_zd', 'Yes')) },
    { label: 'Known Exploits', value: d.xp, sub: 'Metasploit or Exploit-DB', valueColor: red(d.xp), to: () => go('vm-cves', is('x_hasExploits', 'Yes')) },
    { label: 'Patches', value: d.patches, sub: 'updates to deploy', to: () => go('vm-vulnerabilities') },
  ];

  return (
    <div className="flex h-screen bg-[color:var(--detail-surface,#f9fafb)]">
      <Sidebar activePage="vm-dashboard" onNavigate={onNavigate} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header selectedCount={0} />
        <div className="flex flex-shrink-0 items-center justify-between border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] px-6 py-3">
          <div className="flex items-center gap-3"><h1 className="text-[17px] font-semibold text-[color:var(--page-text-color,#1E293B)]">Vulnerability Dashboard</h1><div className="pill-track w-fit">{(["v1", "v2"] as const).map((v) => <button key={v} type="button" aria-pressed={ver === v} onClick={() => pick(v)}>{v.toUpperCase()}</button>)}</div></div>
          <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">All endpoints · vulnerability data updated {fmtStamp(VM_DATA_UPDATED)} ({ago(VM_DATA_UPDATED)})</span>
        </div>
        {ver === "v2" ? <div className="min-h-0 flex-1 overflow-y-auto bg-[color:var(--page-background-color,#fff)]"><VmDashboardV2 onNavigate={onNavigate} /></div> : <div className="min-h-0 flex-1 overflow-y-auto bg-[color:var(--detail-surface,#F6F8FB)] pb-6 pt-4">
          <StatsCardsRow
            rules={[]} onApplyFilter={() => {}} fit
            onCardClick={(c) => cards.find((x) => x.label === c.label)?.to()}
            cards={cards.map(({ to, ...c }) => ({ ...c, value: c.value.toLocaleString(), hint: `Open ${c.label}` }))}
          />
          <div className="grid grid-cols-1 gap-4 px-6 xl:grid-cols-2">
            <Panel title="Endpoints most at risk" link="All endpoints" onLink={() => go('vm-endpoints')}>
              <table className="w-full table-fixed">
                <colgroup><col className="w-[92px]" /><col /><col /><col className="w-[84px]" /><col className="w-[96px]" /><col className="w-[76px]" /></colgroup>
                <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['ID', 'Host Name', 'OS Name', 'Urgent', 'Exploited', 'Total'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                  {d.topEps.map((e) => (
                    <tr key={e.id} onClick={() => open.endpoint(e.id)} className="cursor-pointer transition-colors hover:bg-[color:var(--detail-surface,#f9fafb)]">
                      <td className="px-4 py-3"><IdLink id={e.id} onClick={() => open.endpoint(e.id)} title="Open endpoint details" /></td>
                      <td className={`${td} truncate`} title={e.name}>{e.name}</td>
                      <td className={`${tdMuted} truncate`} title={e.osName}>{e.osName}</td>
                      <td className={`${td} tabular-nums`} style={{ color: e.urgent ? 'var(--detail-tag-danger-text,#B42318)' : undefined }}>{e.urgent}</td>
                      <td className={`${td} tabular-nums`}>{e.kev}</td>
                      <td className={`${td} tabular-nums`}>{e.total.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
            <Panel title="Most urgent CVEs" link="All detected CVEs" onLink={() => go('vm-cves')}>
              <table className="w-full table-fixed">
                <colgroup><col className="w-[166px]" /><col /><col className="w-[180px]" /><col className="w-[100px]" /></colgroup>
                <thead><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">{['CVE ID', 'Affected Software', 'Priority', 'Endpoints'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                  {d.topCves.map((c) => (
                    <tr key={c.id} onClick={() => open.cve(c.id)} className="cursor-pointer transition-colors hover:bg-[color:var(--detail-surface,#f9fafb)]">
                      <td className="px-4 py-3"><IdLink id={c.id} onClick={() => open.cve(c.id)} title="Open this CVE" /></td>
                      <td className={`${tdMuted} truncate`} title={c.software.join(', ')}>{c.software.join(', ')}</td>
                      <td className="px-4 py-3"><PrioDot p={c.priority} /></td>
                      <td className={`${td} tabular-nums`}>{c.endpoints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          </div>

          <div className="mt-5 flex items-baseline gap-3 px-6">
            <h2 className="text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">Detected CVEs by priority</h2>
            <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{d.cves.length.toLocaleString()} CVEs on {d.eps.length} endpoints</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 px-6 lg:grid-cols-5">
            {PRIOS.map((p) => {
              const n = d.byP[p], on = d.eps.filter((e) => e.byPriority[p]).length;
              const share = d.cves.length ? (n / d.cves.length) * 100 : 0;
              return (
                <button key={p} type="button" title={PRIO_HINT[p]} onClick={() => go('vm-cves', is('x_prio', p))} className="rounded-lg border border-[color:var(--default-button-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] p-4 text-left transition-shadow hover:border-[color:var(--default-button-border,#CBD5E1)] hover:shadow-sm">
                  <span className="flex items-center gap-2 text-[13px] text-[color:var(--detail-text,#364658)]"><span className="size-2 rounded-full" style={{ backgroundColor: PRIO_COLOR[p] }} />{prioLabel(p)}</span>
                  <span className="mt-2 block text-[22px] font-semibold tabular-nums text-[color:var(--page-text-color,#1E293B)]">{n.toLocaleString()}</span>
                  <span className="mt-1 block text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{share.toFixed(n && share < 1 ? 2 : 0)}% of CVEs · on {on} endpoint{on === 1 ? '' : 's'}</span>
                  <span className="block text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{PRIO_HINT[p]}</span>
                </button>
              );
            })}
          </div>
        </div>}
      </div>
    </div>
  );
}
