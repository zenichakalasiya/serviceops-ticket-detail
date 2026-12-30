import { useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import { ModuleCreatePage } from '../app/components/ModuleCreatePage';
import { MODULE_SPECS } from '../app/components/createFormSpecs';
import { OldForm185 } from './OldForm185';
import { OLD_FORMS_185 } from './old185';

/* Old vs new create pages, module by module. LEFT: the 172.16.15.185 form rebuilt from data it was read
 * from (fields, order, widths, dropdown values, sidebars, dependent fields). RIGHT: the redesign — the
 * prototype's real create page, so every click behaves exactly as it does in the app. */

interface Mod { id: keyof typeof OLD_FORMS_185; name: string; group: string; spec: string; target: string }
const ALL_MODULES: Mod[] = [
  { id: 'request', name: 'Request', group: 'Service desk', spec: 'request', target: 'request' },
  { id: 'problem', name: 'Problem', group: 'Service desk', spec: 'problem', target: 'problem' },
  { id: 'change', name: 'Change', group: 'Service desk', spec: 'change', target: 'change' },
  { id: 'release', name: 'Release', group: 'Service desk', spec: 'release', target: 'release' },
  { id: 'task', name: 'Task', group: 'Service desk', spec: 'task', target: 'tasks' },
  { id: 'asset', name: 'Asset', group: 'Assets & CMDB', spec: 'asset', target: 'hardware-assets' },
  { id: 'ci', name: 'CMDB CI', group: 'Assets & CMDB', spec: 'ci', target: 'cmdb' },
  { id: 'license', name: 'Software License', group: 'Assets & CMDB', spec: 'license', target: 'software-licenses' },
  { id: 'purchase', name: 'Purchase Order', group: 'Procurement', spec: 'purchase', target: 'purchases' },
  { id: 'contract', name: 'Contract', group: 'Procurement', spec: 'contract', target: 'contracts' },
  { id: 'patch', name: 'Patch', group: 'Patch & deployment', spec: 'patch', target: 'patches' },
  { id: 'patch-deployment', name: 'Patch Deployment', group: 'Patch & deployment', spec: 'patch-deployment', target: 'patch-deployments' },
  { id: 'package-deployment', name: 'Package Deployment', group: 'Patch & deployment', spec: 'package-deployment', target: 'package-deployments' },
  { id: 'registry-deployment', name: 'Registry Deployment', group: 'Patch & deployment', spec: 'registry-deployment', target: 'registry-deployments' },
  { id: 'auto-patch-test', name: 'Automatic Patch Test', group: 'Patch & deployment', spec: 'auto-patch-test', target: 'automatic-patch-tests' },
  { id: 'auto-patch-deployment', name: 'Automatic Patch Deployment', group: 'Patch & deployment', spec: 'auto-patch-deployment', target: 'automatic-patch-deployments' },
  { id: 'project', name: 'Project', group: 'Other', spec: 'project', target: 'projects' },
  { id: 'knowledge', name: 'Knowledge', group: 'Other', spec: 'knowledge', target: 'knowledge' },
  { id: 'report', name: 'Report', group: 'Other', spec: 'report', target: 'reports' },
];
/* The header + menu's forms are hidden (Zeni, 30 Oct 2026) — only create pages a left-rail module opens are compared. */
const HIDDEN = ['request', 'problem', 'change', 'release', 'asset', 'ci', 'purchase', 'project', 'contract'];
const MODULES = ALL_MODULES.filter((m) => !HIDDEN.includes(m.id));
type View = 'both' | 'old' | 'new';

const readHash = () => { const h = window.location.hash.slice(1); return MODULES.some((m) => m.id === h) ? h : MODULES[0].id; };

export function CompareApp() {
  const [active, setActive] = useState<string>(readHash);
  const [view, setView] = useState<View>(() => (window.innerWidth < 1100 ? 'new' : 'both'));
  const [resetKey, setResetKey] = useState(0);
  useEffect(() => { try { history.replaceState(null, '', '#' + active); } catch { /* the viewer may not allow it */ } }, [active]);
  const mod = MODULES.find((m) => m.id === active)!;
  const pane = (side: 'old' | 'new') => (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-[#DFE5ED] bg-white">
      <div className={`flex flex-shrink-0 items-center gap-2 border-b px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider ${side === 'old' ? 'border-[color:var(--dual-neutral-30-140,#E5E7EB)] bg-[#F3F4F6] text-[color:var(--dual-neutral-100-60,#4B5563)]' : 'border-[color:var(--dual-indigo-20-90,#D6E6F5)] bg-[#EBF5FF] text-[#2F6FAE]'}`}>
        <span className={`size-1.5 rounded-full ${side === 'old' ? 'bg-[#6B7280]' : 'bg-[#3D8BD0]'}`} />
        {side === 'old' ? 'Old · 172.16.15.185' : 'New · redesign'}
      </div>
      <div className="min-h-0 flex-1">
        {side === 'old'
          ? <OldForm185 key={mod.id + resetKey} id={mod.id} />
          : <ModuleCreatePage key={mod.id + resetKey} embedded spec={MODULE_SPECS[mod.spec]} target={{ spec: mod.spec, target: mod.target }} onClose={() => setResetKey((k) => k + 1)} />}
      </div>
    </section>
  );
  let lastGroup = '';
  return (
    <div className="flex h-screen flex-col bg-[#F4F6FA] font-[Inter,system-ui,sans-serif] text-[#1D2A3E]">
      <header className="flex flex-shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#DFE5ED] bg-white px-4 py-2.5">
        <div className="min-w-0">
          <h1 className="text-[15px] font-semibold">Create Pages · Old vs New</h1>
          <p className="text-[11px] text-[#7B8FA5]">Same fields, dropdown values and sidebars on both sides — read from 172.16.15.185 on 29 Oct 2026. Click anything.</p>
        </div>
        <div className="pill-track ml-auto !inline-flex w-fit [&>button]:!flex-none [&>button]:!px-3">
          {(['both', 'old', 'new'] as View[]).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{v === 'both' ? 'Side by side' : v === 'old' ? 'Old only' : 'New only'}</button>)}
        </div>
        <button type="button" onClick={() => setResetKey((k) => k + 1)} className="h-8 rounded border border-[#DFE5ED] bg-white px-3 text-[12px] font-medium text-[color:var(--dual-neutral-110-80,#364658)] hover:bg-[#F5F7FA]">Reset both</button>
      </header>
      <nav aria-label="Modules" className="flex flex-shrink-0 items-end gap-1 overflow-x-auto border-b border-[#DFE5ED] bg-white px-4">
        {MODULES.map((m) => {
          const head = m.group !== lastGroup; lastGroup = m.group;
          return (
            <div key={m.id} className="flex items-end">
              {head && <span className="mb-[11px] ml-2 mr-1.5 whitespace-nowrap text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">{m.group}</span>}
              <button type="button" onClick={() => setActive(m.id)} className={`whitespace-nowrap border-b-2 px-2 py-2.5 text-[13px] transition-colors ${m.id === active ? 'border-[#3D8BD0] font-medium text-[#3D8BD0]' : 'border-transparent text-[#6B7280] hover:border-[#CBD5E1] hover:bg-[#F5F7FA]'}`}>{m.name}</button>
            </div>
          );
        })}
      </nav>
      <main className="flex min-h-0 flex-1 gap-3 p-3">
        {view !== 'new' && pane('old')}
        {view !== 'old' && pane('new')}
      </main>
      <Toaster position="top-right" />
    </div>
  );
}
