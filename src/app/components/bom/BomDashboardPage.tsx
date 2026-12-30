/* BOM › Dashboard — the estate's BOMs at a glance. Every figure comes from bomDashboard() and opens what it counts. */
import { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Sidebar } from '../Sidebar';
import { Header } from '../Header';
import { PageKpi, PageWidget } from '../dashboard/PageWidget';
import { ChartTile } from '../dashboard/components/ChartTile';
import { useAppPalette, useAppTheme } from '../appTheme';
import { TabSearch } from '../vm/VmShared';
import { applicationById, bomDashboard, bomSummary, bomVulnerabilities, listApplications, plural, useBom, whereAiComponent } from './bomStore';
import { commas, isDeprecatedAi, isFixable, listedAi, listedComponents } from './bomKpis';
import type { SoftComponent } from './bomStore';
import { setBomDrill } from './bomFilterAttrs';
import { body, idPill, linkBtn, muted, SideDrawer, ToneTag, useBomLinks, sub } from './BomUi';
import type { Tone } from './BomUi';
import { CountTile } from './RefId';

const RED = 'var(--red-60,#DC2626)';
const SEV_COLOR: Record<string, string> = { Critical: 'var(--lvl-4,var(--sev-critical,#DC2626))', High: 'var(--lvl-3,var(--sev-high,#EA580C))', Medium: 'var(--lvl-2,var(--sev-medium,#CA8A04))', Low: 'var(--lvl-1,var(--sev-low,#64748B))' };
const BAND_TONE: Record<string, string | undefined> = { expired: 'var(--detail-tag-danger-text,#B42318)', d30: 'var(--detail-tag-danger-text,#B42318)', d120: 'var(--detail-tag-warning-text,#B54708)' };
const rowCls = 'flex h-[39px] w-full items-center gap-3 px-3 text-left text-[13px] transition-colors hover:bg-[color:var(--grid-row-hover,#F9FAFB)]';
const lines = 'divide-y divide-[color:var(--detail-border-soft,#EEF2F6)]';

export function BomDashboardPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const tick = useBom();
  const links = useBomLinks();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const d = useMemo(() => bomDashboard(), [tick]);
  /* The four KPI cards (decision md 3.1) read the SAME lists the pages they open use, so each number equals that page's
     filtered row count (rule 6). */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const k = useMemo(() => {
    const apps = listApplications(), vulns = bomVulnerabilities(), dep = listedAi().filter(isDeprecatedAi);
    return {
      apps: apps.length, vulnerableApps: apps.filter((a) => bomSummary(a).vulnerabilities > 0).length,
      cves: vulns.length, crit: vulns.filter((v) => v.severity === 'Critical').length, high: vulns.filter((v) => v.severity === 'High').length,
      fixable: listedComponents().filter(isFixable).length,
      deprecated: dep.length, depApps: new Set(dep.flatMap((c) => whereAiComponent(c.ref, c.name).map((w) => w.product.id))).size,
    };
  }, [tick]);
  const [list, setList] = useState<{ title: string; sub: string; rows: SoftComponent[] } | null>(null);
  const palette = useAppPalette(), theme = useAppTheme();
  const go = (page: string, field?: string, value?: string) => { if (field) setBomDrill(page, [{ field, condition: 'is', values: [value!] }]); onNavigate?.(page); };
  const all = (page: string) => <button type="button" onClick={() => go(page)} className={`inline-flex items-center gap-0.5 ${linkBtn}`}>View all<ChevronRight size={13} /></button>;
  const openApp = (id: string, tab: string) => { const a = applicationById(id); if (a) links.openApp(a, tab); };
  /* One slice of the licence chart → its components; "Other" = whatever is outside the named ones. */
  const pickLicence = (name: string) => {
    const named = new Set(d.licences.map((l) => l.licence).filter((l) => l !== 'Other'));
    const hit = (c: SoftComponent) => (name === 'Other' ? !named.has(c.license) : name === 'Undeclared' ? !c.license || c.license === 'Undeclared' : c.license === name);
    setList({ title: name === 'Other' ? 'Other licences' : name, sub: name === 'Other' ? `Outside the ${named.size} largest licences` : `Components licensed ${name}`, rows: d.components.filter(hit).sort((a, b) => b.cis - a.cis || a.name.localeCompare(b.name)) });
  };
  const licChart = useMemo(() => ({ kind: 'donut', labels: d.licences.map((l) => l.licence), series: [{ name: 'Components', values: d.licences.map((l) => l.count) }] }), [d]);
  const srcChart = useMemo(() => ({ kind: 'donut', labels: d.sources.map((s) => (s.kind === 'ingest' ? 'Ingest' : 'Endpoint')), series: [{ name: 'Applications', values: d.sources.map((s) => s.products) }] }), [d]);
  const span4 = 'max-md:!col-span-12';

  return (
    <div className="flex h-screen bg-[color:var(--page-background-color,#fff)]">
      <Sidebar activePage="bom-dashboard" onNavigate={onNavigate} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header selectedCount={0} />
        <div className="flex flex-shrink-0 items-center border-b border-[color:var(--detail-border,#e5e7eb)] px-6 py-3"><h1 className="text-[17px] font-semibold text-[color:var(--page-text-color,#1E293B)]">BOM Dashboard</h1></div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="dash-root" data-theme={palette !== 'blue' && theme === 'dark' ? 'dark' : 'light'} style={{ background: 'transparent' }}>
            <div className={`grid grid-cols-12 gap-3 px-6 pb-24 pt-4 ${span4}`}>
              <PageWidget title="Vulnerable applications" span={3} hint="Open the vulnerable applications" onClick={() => go('bom-applications', 'x_bomVulnerable', 'Yes')}><PageKpi value={commas(k.vulnerableApps)} of={commas(k.apps)} sub="have at least one CVE" color={k.vulnerableApps ? RED : undefined} /></PageWidget>
              <PageWidget title="Critical & high CVEs" span={3} hint="Open the critical and high CVEs" onClick={() => go('bom-vulnerabilities', 'x_bomPrio', 'Yes')}><PageKpi value={commas(k.crit + k.high)} of={commas(k.cves)} sub={`${commas(k.crit)} critical · ${commas(k.high)} high`} color={k.crit + k.high ? RED : undefined} /></PageWidget>
              <PageWidget title="Fix available" span={3} hint="Open the components with a fix" onClick={() => go('bom-software', 'x_bomFixable', 'Yes')}><PageKpi value={commas(k.fixable)} sub="components fixed by an upgrade" /></PageWidget>
              <PageWidget title="Deprecated AI models" span={3} hint="Open the deprecated models" onClick={() => go('bom-ai', 'x_aiDeprecated', 'Yes')}><PageKpi value={commas(k.deprecated)} sub={`still used in ${commas(k.depApps)} application${plural(k.depApps)}`} color={k.deprecated ? RED : undefined} /></PageWidget>

              <PageWidget title="Vulnerable software components" span={4} height={360} flush right={all('bom-software')} info="The vulnerable components that reach the most applications.">
                <ul className={lines}>
                  {d.affected.map((x) => (
                    <li key={x.key}>
                      <button type="button" className={rowCls} title={`In ${x.reach} of ${d.bomProducts} applications · ${x.versions} version${plural(x.versions)} in use`} onClick={() => { const c = d.components.find((k) => k.name === x.name && k.version === x.version); if (c) links.openSoftware(c); }}>
                        <span className="flex min-w-0 flex-1 items-baseline gap-2"><span className={`truncate ${body}`}>{x.name}</span><span className={`flex-shrink-0 text-[12px] ${muted}`}>{x.version}</span></span>
                        <span aria-hidden className="h-1.5 w-[64px] flex-shrink-0 overflow-hidden rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)]"><span className="block h-full rounded-full" style={{ width: `${(x.reach / Math.max(1, d.bomProducts)) * 100}%`, backgroundColor: SEV_COLOR[x.severity ?? 'Low'] }} /></span>
                        <span className={`w-[44px] flex-shrink-0 text-right text-[12px] tabular-nums ${muted}`}>{x.reach} app{plural(x.reach)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </PageWidget>
              <PageWidget title="Licence distribution" span={4} height={360} right={all('bom-software')} info="Software components by their licence. Click a slice to see its components."><ChartTile chart={licChart} height={296} onPick={pickLicence} /></PageWidget>
              <PageWidget title="BOM sources" span={4} height={360} right={all('bom-applications')} info="Endpoint = an agent scans the application's folder. Ingest = its BOM files were uploaded."><ChartTile chart={srcChart} height={296} onPick={(l: string) => go('bom-applications', 'x_bomSource', l)} /></PageWidget>

              <PageWidget title="Certificate lifecycle" span={6} height={330} flush right={all('bom-applications')}>
                <div className="grid grid-cols-5 border-b border-[color:var(--detail-border-soft,#EEF2F6)] px-3 py-3">
                  {d.certBands.map((b) => <div key={b.key} className="min-w-0"><p className={`text-[18px] font-semibold leading-6 tabular-nums ${body}`} style={b.count ? { color: BAND_TONE[b.key] } : undefined}>{b.count}</p><p className={`truncate text-[12px] ${sub}`}>{b.label[0].toUpperCase() + b.label.slice(1)}</p></div>)}
                </div>
                <ul className={lines}>
                  {[...d.certs].sort((a, b) => a.days - b.days).slice(0, 5).map((c) => <Line key={c.key} name={c.name} app={c.productName} onClick={() => openApp(c.productId, 'cbom')} tone={c.days < 0 ? 'danger' : c.days <= 30 ? 'warning' : 'neutral'} tag={c.days < 0 ? `Expired ${-c.days}d ago` : `${c.days}d left`} />)}
                </ul>
              </PageWidget>
              <PageWidget title="AI models" span={6} height={330} flush right={<>{d.modelsPastEol > 0 && <ToneTag tone="danger">{d.modelsPastEol} deprecated</ToneTag>}{all('bom-ai')}</>}>
                <ul className={lines}>
                  {d.allModels.slice(0, 6).map((m) => <Line key={m.name} name={m.name} sub={m.hosted ? 'Hosted API' : 'Local'} app={m.productName} onClick={() => openApp(m.productId, 'aibom')} tone={m.days !== null && m.days < 0 ? 'danger' : 'warning'} tag={m.days === null ? null : m.days < 0 ? `Shut down ${-m.days}d ago` : `Shuts down in ${m.days}d`} />)}
                </ul>
              </PageWidget>
            </div>
          </div>
        </div>
      </div>
      {list && <ComponentList {...list} onClose={() => setList(null)} onOpen={(c) => links.openSoftware(c)} />}
    </div>
  );
}

function Line({ name, sub, app, tag, tone, onClick }: { name: string; sub?: string; app: string; tag: string | null; tone: Tone; onClick: () => void }) {
  return (
    <li><button type="button" onClick={onClick} className={rowCls}>
      <span className="flex min-w-0 flex-[1.2] items-baseline gap-2"><span className={`truncate ${body}`} title={name}>{name}</span>{sub && <span className={`flex-shrink-0 text-[12px] ${muted}`}>{sub}</span>}</span>
      <span className={`min-w-0 flex-1 truncate text-[12px] ${muted}`} title={app}>{app}</span>
      <span className="w-[130px] flex-shrink-0 text-right">{tag ? <ToneTag tone={tone}>{tag}</ToneTag> : <span className={`text-[12px] ${muted}`}>—</span>}</span>
    </button></li>
  );
}

/** The components behind one licence. */
function ComponentList({ title, sub, rows, onClose, onOpen }: { title: string; sub: string; rows: SoftComponent[]; onClose: () => void; onOpen: (c: SoftComponent) => void }) {
  const [q, setQ] = useState('');
  const s = q.trim().toLowerCase();
  const shown = s ? rows.filter((r) => [r.id, r.name, r.version, r.license].some((x) => x.toLowerCase().includes(s))) : rows;
  const th = `whitespace-nowrap px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider ${body}`, td = `px-4 py-3 text-[13px] ${body}`;
  return (
    <SideDrawer title={title} sub={`${sub} · ${rows.length}`} width={820} flush onClose={onClose}>
      <div className="px-5 py-3"><TabSearch compact value={q} onChange={setQ} placeholder="Search components" /></div>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full table-fixed [&_tr>:first-child]:!pl-5 [&_tr>:last-child]:!pr-5">
          <colgroup><col className="w-[130px]" /><col /><col className="w-[130px]" /><col className="w-[190px]" /><col className="w-[110px]" /></colgroup>
          <thead className="sticky top-0 border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]"><tr>{['ID', 'Component', 'Version', 'License', 'CVEs'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody className={lines}>
            {shown.map((r) => (
              <tr key={r.id} onClick={() => { onClose(); onOpen(r); }} className="cursor-pointer transition-colors hover:bg-[color:var(--grid-row-hover,#FBFCFD)]">
                <td className={td}><span className={idPill}>{r.id}</span></td><td className={`${td} truncate`} title={r.name}>{r.name}</td><td className={`${td} truncate`}>{r.version}</td><td className={`${td} truncate`} title={r.license}>{r.license}</td><td className={td}><CountTile n={r.vulnerabilities} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <p className={`py-12 text-center text-[13px] ${muted}`}>No components match your search.</p>}
      </div>
    </SideDrawer>
  );
}
