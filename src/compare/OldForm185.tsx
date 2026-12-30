import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bold, ChevronDown, ChevronLeft, Clock, Filter, Heading1, Heading2, Italic, Link2, List, ListOrdered, PlusCircle, Search, Trash2, Underline, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { OLD_FORMS_185 } from './old185';
import {
  ASSETS_185, CIS_185, DEPARTMENTS_185, ENDPOINTS_185, GROUPS_185, LOCATIONS_185, OFFICES_185, PACKAGES_185, PATCHES_185, PEOPLE_185, REGISTRY_TEMPLATES_185,
} from '../app/components/data185';
import { REPORT_COLUMNS } from '../app/components/createFormSpecs';

/* The 172.16.15.185 create forms, rebuilt from data (old185.ts) for the old-vs-new comparison. It copies
 * that product's own look — grey labels, black primary buttons, its dropdown / "Selected Items" picker,
 * its right-hand sidebars with a table, a row checkbox and Add / Cancel — and its behaviour: the fields
 * the dependency audit found appear and disappear the same way. Nothing here is the redesign. */

type Item = (typeof OLD_FORMS_185)[keyof typeof OLD_FORMS_185]['items'][number] & Record<string, any>;
type Vals = Record<string, any>;

const PEOPLE = PEOPLE_185.map((p) => (p.email ? `${p.name} (${p.email})` : p.name));
const listOf = (o: unknown): string[] => (o === 'PEOPLE' ? PEOPLE : o === 'GROUPS' ? GROUPS_185 : o === 'DEPARTMENTS' ? DEPARTMENTS_185 : o === 'LOCATIONS' ? LOCATIONS_185 : Array.isArray(o) ? (o as string[]) : []);
const initials = (s: string) => { const w = s.replace(/\(.*\)/, '').trim().split(/\s+/); return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase(); };

/* the rows each sidebar lists — the same rows the redesign's pickers show */
const AUTO_APPS = [
  ['Microsoft Windows 11 Enterprise', 'OS'], ['Microsoft Windows 10 Pro', 'OS'], ['OPERA', 'Application'], ['THUNDERBIRD', 'Application'], ['VLC', 'Application'],
  ['WIN_RAR', 'Application'], ['PUTTY', 'Application'], ['SEVEN_Z', 'Application'], ['Microsoft Windows Server 2022 Standard Evaluation', 'OS'],
  ['Microsoft Windows 11 Pro', 'OS'], ['Microsoft Server Operating System-24H2', 'Application'], ['Windows 11 GDR-DU', 'OS'],
];
interface SidebarDef { title: string; search: string; heads: string[]; rows: string[][]; topSelect?: string[]; empty?: string; addProduct?: boolean }
const SIDEBARS: Record<string, SidebarDef> = {
  patches: { title: 'Add Patches', search: 'Select field to search...', heads: ['ID', 'Name', 'Patch Category', 'Severity', 'Approval Status', 'Application', 'Release Date', 'KB Number', 'Download Size', 'UUID'], rows: PATCHES_185.map((p) => [p.id, p.name, p.category, p.severity, p.approval, p.application, p.releaseDate, p.kb, p.size, p.uuid]) },
  packages: { title: 'Add Packages', search: '', heads: ['Packages ID', 'Name', 'Architecture', 'Packages Type'], rows: PACKAGES_185.map((p) => [p.id, p.name, p.arch, p.type]) },
  templates: { title: 'Add Templates', search: '', heads: ['Name', 'Description'], rows: REGISTRY_TEMPLATES_185.map((t) => [t.name, t.description]) },
  applications: { title: 'Add Os Component Applications', search: 'Search By Name', heads: ['Name', 'Type'], rows: AUTO_APPS.filter(([, t]) => t === 'OS').slice(0, 4).map((r) => [...r]) },
  applications_all: { title: 'Add Os Component Applications', search: 'Search By Name', heads: ['Name', 'Type'], rows: AUTO_APPS.map((r) => [...r]) },
  offices: { title: 'Add Remote Office', search: '', heads: ['Name', 'Communication Type', 'Distribution Server IP', 'Port', 'Managed Endpoint'], rows: OFFICES_185.map((o) => [o.id, o.comm, o.dsIp, o.port, String(o.managed)]) },
  endpoints: { title: 'Add Endpoints', search: 'Select field to search...', heads: ['Endpoint ID', 'Host Name', 'IP Address', 'Poller', 'Agent Credential Profile', 'OS Name', 'Version', 'Service Pack', 'Architecture', 'Reboot Required', 'Remote Office'], rows: ENDPOINTS_185.map((e) => [e.id, e.hostName, e.ipAddress, e.poller, e.credentialProfile, e.osName, e.version, e.servicePack, e.architecture, e.reboot, e.office]) },
  assets: { title: 'Link Assets', search: 'Select field or enter a keyword to search...', topSelect: ['Hardware Asset', 'Software Asset', 'Non-IT Asset', 'Consumable Asset'], heads: ['Name', 'Asset Type', 'Status', 'Host Name', 'IP Address', 'Used By'], rows: ASSETS_185.map((a) => [`${a.id} ${a.name}`, a.assetType, a.status, a.hostName, a.ipAddress, a.usedBy]) },
  cis: { title: 'Link CI', search: 'Select field or enter a keyword to search...', heads: ['Name', 'CI Type', 'Status', 'Host Name', 'IP Address', 'Created Date'], rows: CIS_185.map((c) => [`${c.id} ${c.name}`, c.ciType, c.status, c.hostName, c.ipAddress, c.createdDate]) },
  products: { title: 'Products', search: '', heads: ['ID', 'Name', 'Product Type', 'Manufacturer', 'Price', 'Tax Rate (%)', 'Warranty Period'], rows: [], empty: 'No Data Found', addProduct: true },
  software: { title: 'Add Asset', search: 'Select field or enter a keyword to search...', heads: ['Name', 'Asset Type', 'Status', 'Version', 'Software Type', 'Managed By Group', 'Managed By', 'Created Date', 'Category', 'Software Category', 'Vendor'], rows: [], empty: 'No Data Found' },
  columns: { title: 'Select Columns', search: 'Search', heads: ['Column'], rows: REPORT_COLUMNS.default.map((c) => [c]) },
};
const FILTER_FIELDS = ['Computer Group', 'Used By', 'IP Range', 'Host Name', 'Architecture', 'IP Address'];

/* ── 185 look ── */
const inputCls = 'h-8 w-full rounded-md border border-[#DFE5ED] bg-white px-3 text-[13px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:border-[#3D8BD0] focus:outline-none';
const btnDark = 'inline-flex h-8 items-center gap-1.5 rounded-md bg-[#111827] px-4 text-[13px] font-medium text-white hover:bg-[#1F2937] disabled:cursor-not-allowed disabled:bg-[#9CA3AF]';
const btnLight = 'inline-flex h-8 items-center rounded-md border border-[#DFE5ED] bg-white px-4 text-[13px] text-[#1F2937] hover:bg-[#F9FAFB]';
const linkBlue = 'inline-flex items-center gap-1 text-[13px] text-[#2563EB] hover:underline disabled:cursor-not-allowed disabled:text-[#9CA3AF] disabled:no-underline';

function Label({ text, required }: { text: string; required?: boolean }) {
  if (!text) return null;
  return <div className="mb-1 text-[13px] text-[#6B7280]">{text}{required && <sup className="ml-0.5 text-[color:var(--pal-red-50,#EF4444)]">*</sup>}</div>;
}

/** 185's single-value dropdown: a read-only box with a chevron, a plain list under it. */
function OldSelect({ value, options, onChange, invalid }: { value: string; options: string[]; onChange: (v: string) => void; invalid?: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const d = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', d); return () => document.removeEventListener('mousedown', d); }, [open]);
  const shown = options.filter((o) => o.toLowerCase().includes(q.toLowerCase()));
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} className={`${inputCls} flex items-center justify-between text-left ${invalid ? '!border-[color:var(--pal-red-50,#EF4444)]' : ''}`}>
        <span className={`truncate ${value ? '' : 'text-[#9CA3AF]'}`}>{value || 'Select'}</span><ChevronDown size={14} className="flex-shrink-0 text-[#9CA3AF]" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-full min-w-[220px] rounded-md border border-[color:var(--dual-neutral-30-140,#E5E7EB)] bg-white p-1 shadow-lg">
          {options.length > 8 && <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className={`${inputCls} mb-1`} />}
          <div className="max-h-[240px] overflow-y-auto">
            {shown.map((o) => (
              <button key={o} type="button" onClick={() => { onChange(o); setOpen(false); setQ(''); }} className={`flex w-full items-center rounded px-2.5 py-1.5 text-left text-[13px] hover:bg-[#F3F4F6] ${o === value ? 'bg-[#EEF2FF] text-[color:var(--dual-indigo-70-60,#1E40AF)]' : 'text-[#1F2937]'}`}>{o}</button>
            ))}
            {!shown.length && <div className="px-2.5 py-2 text-[12px] text-[#9CA3AF]">No options</div>}
          </div>
        </div>
      )}
    </div>
  );
}

/** 185's multi picker: search + filter icon, a "Selected Items" strip, rows with a blue initials square. */
function OldMulti({ value, options, onChange, people }: { value: string[]; options: string[]; onChange: (v: string[]) => void; people?: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const d = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', d); return () => document.removeEventListener('mousedown', d); }, [open]);
  const shown = options.filter((o) => o.toLowerCase().includes(q.toLowerCase()));
  const toggle = (o: string) => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o]);
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} className={`${inputCls} flex items-center gap-1.5 overflow-hidden text-left`}>
        {value.length === 0 ? <span className="flex-1 text-[#9CA3AF]">Select</span> : (
          <span className="flex min-w-0 flex-1 items-center gap-1">
            <span className="truncate rounded bg-[#F3F4F6] px-1.5 py-0.5 text-[12px]">{value[0].replace(/\s*\(.*\)$/, '')}</span>
            {value.length > 1 && <span className="rounded bg-[#F3F4F6] px-1.5 py-0.5 text-[12px]">+{value.length - 1}</span>}
          </span>
        )}
        <ChevronDown size={14} className="flex-shrink-0 text-[#9CA3AF]" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-full min-w-[320px] rounded-lg border border-[color:var(--dual-neutral-30-140,#E5E7EB)] bg-white p-2 shadow-lg">
          <div className="flex rounded-md border border-[#DFE5ED]">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="h-8 min-w-0 flex-1 rounded-l-md px-3 text-[13px] focus:outline-none" />
            <span className="flex w-8 items-center justify-center text-[#9CA3AF]"><Search size={14} /></span>
            <span className="flex w-9 items-center justify-center border-l border-[#DFE5ED] text-[#2563EB]"><Filter size={14} /></span>
          </div>
          {value.length > 0 && (
            <div className="mt-2 border-b border-[color:var(--dual-neutral-30-140,#E5E7EB)] pb-2">
              <div className="mb-1.5 text-[13px] text-[#1F2937]">Selected Items</div>
              <div className="flex flex-wrap gap-1.5">
                {value.map((v) => <span key={v} className="inline-flex items-center gap-1.5 rounded-md bg-[#EEF2F6] px-2 py-1 text-[12px] text-[#1F2937]">{v}<button type="button" onClick={() => toggle(v)}><X size={12} /></button></span>)}
              </div>
            </div>
          )}
          <div className="mt-1 max-h-[240px] overflow-y-auto">
            {shown.map((o) => (
              <button key={o} type="button" onClick={() => toggle(o)} className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[13px] hover:bg-[#EEF2F6] ${value.includes(o) ? 'bg-[#EEF2F6]' : ''}`}>
                {people && <span className="flex size-6 flex-shrink-0 items-center justify-center rounded bg-[#3D8BD0] text-[10px] font-semibold text-white">{initials(o)}</span>}
                <span className="truncate text-[#1F2937]">{o}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function OldSwitch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!on)} className="flex h-8 items-center">
      <span className={`flex h-5 w-9 items-center rounded-full border px-0.5 transition-colors ${on ? 'border-[#22C55E] bg-white' : 'border-[color:var(--dual-neutral-30-140,#E5E7EB)] bg-white'}`}>
        <span className={`size-3.5 rounded-full transition-transform ${on ? 'translate-x-4 bg-[#22C55E]' : 'bg-[#64748B]'}`} />
      </span>
    </button>
  );
}

function OldChoice({ value, choices, onChange }: { value: string; choices: string[]; onChange: (v: string) => void }) {
  return (
    <div className="inline-flex rounded-md bg-[#E2E8F0] p-0.5">
      {choices.map((c) => <button key={c} type="button" onClick={() => onChange(c)} className={`rounded px-3 py-1 text-[13px] ${c === value ? 'bg-[color:var(--dual-neutral-110-60,#374151)] text-white' : 'text-[#64748B]'}`}>{c}</button>)}
    </div>
  );
}

function OldTags({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [adding, setAdding] = useState(false);
  const [t, setT] = useState('');
  return (
    <div className="flex min-h-8 flex-wrap items-center gap-1.5">
      {value.map((x) => <span key={x} className="inline-flex items-center gap-1 rounded bg-[#F3F4F6] px-2 py-0.5 text-[12px]">{x}<button type="button" onClick={() => onChange(value.filter((y) => y !== x))}><X size={11} /></button></span>)}
      {adding
        ? <input autoFocus value={t} onChange={(e) => setT(e.target.value)} onBlur={() => { if (t.trim()) onChange([...value, t.trim()]); setT(''); setAdding(false); }} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} className="h-7 w-[180px] rounded border border-[#DFE5ED] px-2 text-[12px] focus:outline-none" />
        : <button type="button" onClick={() => setAdding(true)} className="flex size-6 items-center justify-center rounded bg-[#111827] text-white">+</button>}
    </div>
  );
}

function RichOld() {
  return (
    <div className="rounded-md border border-[#DFE5ED]">
      <textarea className="block h-24 w-full resize-y rounded-t-md px-3 py-2 text-[13px] focus:outline-none" />
      <div className="flex gap-3 border-t border-[#EEF1F4] px-3 py-1.5 text-[#64748B]">{[Bold, Italic, Underline, Heading1, Heading2, List, ListOrdered, Link2].map((I, i) => <I key={i} size={15} />)}</div>
    </div>
  );
}

/** 185's sidebar: a right-hand drawer with search, a checkbox table, a count, and Add / Cancel. */
function OldSidebar({ def, onClose, onAdd, picked }: { def: SidebarDef; onClose: () => void; onAdd: (rows: string[][]) => void; picked: string[] }) {
  const [sel, setSel] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const rows = def.rows.filter((r) => !picked.includes(r[0]) && r.join(' ').toLowerCase().includes(q.toLowerCase()));
  const toggle = (k: string) => setSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex justify-end bg-black/30" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="flex h-full w-[900px] max-w-[95vw] flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[color:var(--dual-neutral-30-140,#E5E7EB)] px-5 py-4"><h3 className="text-[17px] text-[#1F2937]">{def.title}</h3><button type="button" onClick={onClose} className="text-[#64748B]"><X size={18} /></button></div>
        <div className="min-h-0 flex-1 overflow-auto px-5 py-4">
          {def.topSelect && <div className="mb-4 w-[360px]"><Label text="Asset Type" /><OldSelect value={def.topSelect[0]} options={def.topSelect} onChange={() => {}} /></div>}
          {def.addProduct && <div className="mb-3 text-right"><button type="button" className={linkBlue}><PlusCircle size={14} /> Add Product</button></div>}
          {def.search && <div className="relative mb-3 w-[360px]"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={def.search} className={`${inputCls} pl-8`} /></div>}
          <table className="w-full text-[13px]">
            <thead><tr className="border-b border-[color:var(--dual-neutral-30-140,#E5E7EB)]"><th className="w-8 py-2" />{def.heads.map((h) => <th key={h} className="whitespace-nowrap px-2 py-2 text-left font-medium text-[#1F2937]">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} className="border-b border-[#F1F5F9] hover:bg-[#F9FAFB]">
                  <td className="py-2"><input type="checkbox" checked={sel.includes(r[0])} onChange={() => toggle(r[0])} /></td>
                  {r.map((c, i) => <td key={i} className="max-w-[260px] truncate px-2 py-2 text-[color:var(--dual-neutral-110-60,#374151)]" title={c}>{c}</td>)}
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={def.heads.length + 1} className="py-10 text-center text-[#9CA3AF]">{def.empty ?? 'No Data Found'}</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[color:var(--dual-neutral-30-140,#E5E7EB)] px-5 py-2 text-right text-[12px] text-[#64748B]">Showing 1-{rows.length} of {rows.length} items</div>
        <div className="flex justify-end gap-2 border-t border-[color:var(--dual-neutral-30-140,#E5E7EB)] px-5 py-3">
          <button type="button" disabled={!sel.length} onClick={() => onAdd(def.rows.filter((r) => sel.includes(r[0])))} className={btnDark}>{def.title.startsWith('Link') ? 'Link' : 'Add'}</button>
          <button type="button" onClick={onClose} className={btnLight}>Cancel</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** 185's Filters sidebar on an Automatic Patch Deployment remote office. */
function OldFilters({ onClose, onSave }: { onClose: () => void; onSave: (n: number) => void }) {
  type Cond = { field: string; value: string };
  const [inc, setInc] = useState<{ join: 'And' | 'Or'; conds: Cond[] }[]>([]);
  const [exc, setExc] = useState<{ join: 'And' | 'Or'; conds: Cond[] }[]>([]);
  const Groups = ({ groups, set }: { groups: typeof inc; set: (g: typeof inc) => void }) => (
    <div className="space-y-3">
      {groups.map((g, gi) => (
        <div key={gi} className="space-y-2 rounded-md border border-[color:var(--dual-neutral-30-140,#E5E7EB)] bg-[#F9FAFB] p-3">
          {g.conds.map((c, ci) => (
            <div key={ci}>
              {ci > 0 && <div className="mb-2"><OldChoice value={g.join} choices={['And', 'Or']} onChange={(j) => set(groups.map((x, i) => (i === gi ? { ...x, join: j as 'And' | 'Or' } : x)))} /></div>}
              <div className="flex items-center gap-2 rounded-md border border-[color:var(--dual-neutral-30-140,#E5E7EB)] bg-white p-2">
                <div className="w-[200px]"><OldSelect value={c.field} options={FILTER_FIELDS} onChange={(f) => set(groups.map((x, i) => (i === gi ? { ...x, conds: x.conds.map((y, j) => (j === ci ? { ...y, field: f } : y)) } : x)))} /></div>
                {c.field && <input value={c.value} onChange={(e) => set(groups.map((x, i) => (i === gi ? { ...x, conds: x.conds.map((y, j) => (j === ci ? { ...y, value: e.target.value } : y)) } : x)))} placeholder="Value" className={`${inputCls} flex-1`} />}
                <button type="button" className="ml-auto text-[#64748B]" onClick={() => set(groups.map((x, i) => (i === gi ? { ...x, conds: x.conds.filter((_, j) => j !== ci) } : x)).filter((x) => x.conds.length))}><X size={15} /></button>
              </div>
            </div>
          ))}
          <button type="button" className={btnLight} onClick={() => set(groups.map((x, i) => (i === gi ? { ...x, conds: [...x.conds, { field: '', value: '' }] } : x)))}><PlusCircle size={14} className="mr-1.5" /> Add Condition</button>
        </div>
      ))}
      <div className="flex gap-2">
        <button type="button" className={btnLight} onClick={() => set([...groups, { join: 'And', conds: [{ field: '', value: '' }] }])}><PlusCircle size={14} className="mr-1.5" /> Add Condition Group</button>
        {groups.length > 0 && <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#FEF2F2] px-4 text-[13px] text-[#DC2626]" onClick={() => set([])}>Remove All Condition</button>}
      </div>
    </div>
  );
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex justify-end bg-black/30" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="flex h-full w-[960px] max-w-[95vw] flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[color:var(--dual-neutral-30-140,#E5E7EB)] px-5 py-4"><h3 className="text-[17px] text-[#1F2937]">Filters</h3><button type="button" onClick={onClose} className="text-[#64748B]"><X size={18} /></button></div>
        <div className="min-h-0 flex-1 space-y-5 overflow-auto px-5 py-4">
          <div><Label text="Include Rules" /><Groups groups={inc} set={setInc} /></div>
          <div className="border-t border-[color:var(--dual-neutral-30-140,#E5E7EB)] pt-4"><Label text="Exclude Rules" /><Groups groups={exc} set={setExc} /></div>
        </div>
        <div className="flex justify-end gap-2 border-t border-[color:var(--dual-neutral-30-140,#E5E7EB)] px-5 py-3">
          <button type="button" className={btnDark} onClick={() => onSave([...inc, ...exc].reduce((s, g) => s + g.conds.filter((c) => c.field).length, 0))}>Save</button>
          <button type="button" className={btnLight} onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const VENDOR_FIELDS = ['Name', 'Email', 'Contact Person Name', 'Contact No.', 'Description', 'Street', 'Landmark', 'City', 'Pincode', 'State', 'Country'];
function OldVendor({ onClose }: { onClose: () => void }) {
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex justify-end bg-black/30" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="flex h-full w-[760px] max-w-[95vw] flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[color:var(--dual-neutral-30-140,#E5E7EB)] px-5 py-4"><h3 className="text-[17px] text-[#1F2937]">Add Vendor</h3><button type="button" onClick={onClose} className="text-[#64748B]"><X size={18} /></button></div>
        <div className="grid min-h-0 flex-1 grid-cols-2 content-start gap-x-6 gap-y-3 overflow-auto px-5 py-4">
          {VENDOR_FIELDS.map((f) => <div key={f} className={f === 'Description' ? 'col-span-2' : ''}><Label text={f} required={f === 'Name'} />{f === 'Description' ? <textarea className={`${inputCls} h-20 py-2`} /> : <input className={inputCls} />}</div>)}
        </div>
        <div className="flex justify-end gap-2 border-t border-[color:var(--dual-neutral-30-140,#E5E7EB)] px-5 py-3"><button type="button" className={btnDark} onClick={() => { toast('Vendor saved (old form)'); onClose(); }}>Save</button><button type="button" className={btnLight} onClick={onClose}>Cancel</button></div>
      </div>
    </div>,
    document.body,
  );
}

export function OldForm185({ id }: { id: keyof typeof OLD_FORMS_185 }) {
  const form = OLD_FORMS_185[id];
  const items = form.items as readonly Item[];
  const initial = useMemo(() => {
    const v: Vals = {};
    for (const it of items) if (it.t === 'field' && it.value) v[it.key] = it.kind === 'multi' ? String(it.value).split(/,\s*/) : it.value;
    return v;
  }, [items]);
  const [vals, setVals] = useState<Vals>(initial);
  const [rows, setRows] = useState<Record<string, string[][]>>({});
  const [filters, setFilters] = useState<Record<string, number>>({});
  const [side, setSide] = useState<null | { key: string; def: string }>(null);
  const [filterFor, setFilterFor] = useState<string | null>(null);
  const [vendor, setVendor] = useState(false);
  const [tried, setTried] = useState(false);

  const shown = (w?: any) => {
    if (!w) return true;
    const x = w.f === 'billSame' ? !!vals.billSame : vals[w.f];
    if ('on' in w) return !!x === w.on;
    if ('rows' in w) return (rows[w.f]?.length ?? 0) > 0;
    if (w.in) return w.in.includes(x);
    if (w.notIn) return !w.notIn.includes(x);
    return true;
  };
  const set = (k: string, v: any, it?: Item) => setVals((s) => {
    const next = { ...s, [k]: v };
    if (it?.fills && it.fills[v]) Object.assign(next, it.fills[v]);
    return next;
  });
  const missing = items.filter((it) => it.t === 'field' && it.required && shown(it.when) && (it.kind === 'table' ? !(rows[it.key]?.length) : !vals[it.key] || (Array.isArray(vals[it.key]) && !vals[it.key].length)));
  const save = () => {
    setTried(true);
    if (missing.length) { toast.error(`${missing[0].label} is required`); return; }
    toast.success(`${form.title.replace(/^(Create|Add) /, '')} created (old form)`);
    setVals(initial); setRows({}); setTried(false);
  };

  const field = (it: Item) => {
    const bad = tried && missing.includes(it);
    const v = vals[it.key];
    switch (it.kind) {
      case 'dropdown': return <OldSelect value={v ?? ''} options={listOf(it.options)} onChange={(x) => set(it.key, x, it)} invalid={bad} />;
      case 'multi': return <OldMulti value={v ?? []} options={listOf(it.options)} onChange={(x) => set(it.key, x)} people={it.options === 'PEOPLE'} />;
      case 'date': return <div className="relative"><input type="datetime-local" value={v ?? ''} onChange={(e) => set(it.key, e.target.value)} className={`${inputCls} ${bad ? '!border-[color:var(--pal-red-50,#EF4444)]' : ''}`} /><Clock size={14} className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 text-[#6B7280]" /></div>;
      case 'time': return <input type="time" value={v ?? ''} onChange={(e) => set(it.key, e.target.value)} className={inputCls} />;
      case 'number': return it.unit
        ? <div className="flex"><input type="number" value={v ?? ''} onChange={(e) => set(it.key, e.target.value)} className={`${inputCls} rounded-r-none`} /><div className="w-[110px]"><OldSelect value={vals[it.key + '_unit'] ?? it.unit[0]} options={it.unit} onChange={(x) => set(it.key + '_unit', x)} /></div></div>
        : <input type="number" value={v ?? ''} onChange={(e) => set(it.key, e.target.value)} className={`${inputCls} ${bad ? '!border-[color:var(--pal-red-50,#EF4444)]' : ''}`} />;
      case 'textarea': return <textarea value={v ?? ''} onChange={(e) => set(it.key, e.target.value)} className={`${inputCls} h-[52px] py-2`} />;
      case 'rich text': return <RichOld />;
      case 'switch': return <OldSwitch on={!!v} onChange={(x) => set(it.key, x)} />;
      case 'choice': return <OldChoice value={v ?? it.choices?.[0]} choices={it.choices ?? []} onChange={(x) => set(it.key, x)} />;
      case 'checkbox': return <label className="flex h-8 items-center gap-2 text-[13px]"><input type="checkbox" checked={!!v} onChange={(e) => set(it.key, e.target.checked)} /> {it.text ?? it.value ?? ''}</label>;
      case 'keys': {
        /* 185's License Key: a dark + that adds one key input at a time. */
        const ks: string[] = v ?? [];
        return (
          <div className="space-y-1.5">
            {ks.map((k, i) => <div key={i} className="flex items-center gap-2"><input value={k} onChange={(e) => set(it.key, ks.map((x, j) => (j === i ? e.target.value : x)))} className={inputCls} /><button type="button" onClick={() => set(it.key, ks.filter((_, j) => j !== i))} className="text-[color:var(--pal-red-50,#EF4444)]"><Trash2 size={15} /></button></div>)}
            <button type="button" onClick={() => set(it.key, [...ks, ''])} className="inline-flex size-[26px] items-center justify-center rounded bg-[#111827] text-[16px] leading-none text-white">+</button>
          </div>
        );
      }
      case 'tags': return <OldTags value={v ?? []} onChange={(x) => set(it.key, x)} />;
      case 'upload': return <button type="button" className={btnDark}><Upload size={14} /> Attach Files</button>;
      case 'link': return (
        <div className="space-y-1.5">
          <button type="button" onClick={() => setSide({ key: it.key, def: it.sidebar })} className={btnDark}><Link2 size={14} /> {it.add}</button>
          {(rows[it.key] ?? []).map((r) => <div key={r[0]} className="flex items-center gap-2 text-[13px] text-[color:var(--dual-neutral-110-60,#374151)]">{r[0]}<button type="button" onClick={() => setRows((s) => ({ ...s, [it.key]: s[it.key].filter((x) => x[0] !== r[0]) }))} className="text-[color:var(--pal-red-50,#EF4444)]"><Trash2 size={13} /></button></div>)}
        </div>
      );
      case 'button': return <button type="button" onClick={() => setSide({ key: it.key, def: it.sidebar })} className={btnLight}>{it.add}</button>;
      case 'conditions': return (
        <div className="space-y-2">
          {(rows[it.key] ?? []).map((_, gi) => <div key={gi} className="flex items-center gap-2 rounded-md border border-[color:var(--dual-neutral-30-140,#E5E7EB)] bg-[#F9FAFB] p-2"><div className="w-[200px]"><OldSelect value="" options={REPORT_COLUMNS.default} onChange={() => {}} /></div><button type="button" className={btnLight}><PlusCircle size={14} className="mr-1.5" />Add Condition</button></div>)}
          <button type="button" onClick={() => setRows((s) => ({ ...s, [it.key]: [...(s[it.key] ?? []), ['g']] }))} className={btnLight}><PlusCircle size={14} className="mr-1.5" /> {it.add}</button>
        </div>
      );
      case 'table': {
        const rs = rows[it.key] ?? [];
        const blocked = it.needs && it.needs.some((n: string) => !vals[n]);
        return (
          <div>
            <div className="mb-1 flex items-end justify-between">
              <Label text={it.label} required={it.required} />
              <button type="button" onClick={() => (blocked ? toast.error('Vendor and Currency are required to perform this operation') : setSide({ key: it.key, def: it.sidebar }))} className={linkBlue}><PlusCircle size={14} /> {it.add}</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-[13px]">
                <thead><tr className="border-b border-[color:var(--dual-neutral-30-140,#E5E7EB)]">{it.heads.map((h: string) => <th key={h} className="whitespace-nowrap px-2 py-2 text-left font-medium text-[#1F2937]">{h}</th>)}</tr></thead>
                <tbody>
                  {rs.map((r) => (
                    <tr key={r[0]} className="border-b border-[#F1F5F9]">
                      {it.heads.slice(0, -1).map((h: string, i: number) => <td key={h} className="max-w-[240px] truncate px-2 py-2 text-[color:var(--dual-neutral-110-60,#374151)]" title={r[i]}>{h === 'Filter Applied' ? (filters[r[0]] ? 'Yes' : 'No') : h === 'User Type' ? 'System' : r[i] ?? '---'}</td>)}
                      <td className="px-2 py-2"><span className="flex items-center gap-2">
                        <button type="button" onClick={() => setRows((s) => ({ ...s, [it.key]: s[it.key].filter((x) => x[0] !== r[0]) }))} className="text-[color:var(--pal-red-50,#EF4444)]"><Trash2 size={15} /></button>
                        {it.filterIcon && <button type="button" onClick={() => setFilterFor(r[0])} className="text-[#1F2937]"><Filter size={15} /></button>}
                      </span></td>
                    </tr>
                  ))}
                  {!rs.length && <tr><td colSpan={it.heads.length} className="h-16" /></tr>}
                </tbody>
              </table>
            </div>
          </div>
        );
      }
      default: return <input value={v ?? ''} onChange={(e) => set(it.key, e.target.value)} placeholder={it.placeholder || it.label} className={`${inputCls} ${bad ? '!border-[color:var(--pal-red-50,#EF4444)]' : ''}`} />;
    }
  };

  const body = (
    <div className="grid grid-cols-6 gap-x-6 gap-y-3">
      {items.map((it, i) => {
        if (!shown(it.when)) return null;
        if (it.t === 'section') return (
          <div key={i} className="col-span-6 mt-3 border-b border-[color:var(--dual-neutral-30-140,#E5E7EB)] pb-2">
            <div className="flex items-center gap-3"><h3 className="text-[16px] text-[#1F2937]">{it.label}</h3>
              {it.check && <label className="flex items-center gap-1.5 text-[13px] text-[color:var(--dual-neutral-110-60,#374151)]"><input type="checkbox" checked={!!vals.billSame} onChange={(e) => set('billSame', e.target.checked)} /> {it.check.label}</label>}
            </div>
          </div>
        );
        const span = it.span === 6 ? 'col-span-6' : it.span === 3 ? 'col-span-3' : 'col-span-2';
        return (
          <div key={i} className={span}>
            {it.kind !== 'table' && it.label && <div className="flex items-end justify-between"><Label text={it.label} required={it.required} />{it.extra && <button type="button" onClick={() => setVendor(true)} className={`${linkBlue} mb-1`}><PlusCircle size={13} /> {it.extra}</button>}</div>}
            {field(it)}
            {it.fills && vals[it.key] && <button type="button" onClick={() => setVals(initial)} className={`${linkBlue} mt-1`}>↺ Reset to Default</button>}
            {tried && missing.includes(it) && <div className="mt-0.5 text-[12px] text-[color:var(--pal-red-50,#EF4444)]">{it.label} is required</div>}
          </div>
        );
      })}
    </div>
  );

  const overlays = (
    <>
      {side && <OldSidebar def={SIDEBARS[side.def]} picked={(rows[side.key] ?? []).map((r) => r[0])} onClose={() => setSide(null)} onAdd={(rs) => { setRows((s) => ({ ...s, [side.key]: [...(s[side.key] ?? []), ...rs] })); setSide(null); }} />}
      {filterFor && <OldFilters onClose={() => setFilterFor(null)} onSave={(n) => { setFilters((s) => ({ ...s, [filterFor]: n })); setFilterFor(null); }} />}
      {vendor && <OldVendor onClose={() => setVendor(false)} />}
    </>
  );

  if (form.mode === 'drawer') return (
    <div className="flex h-full flex-col bg-white font-[Inter,system-ui,sans-serif]">
      <div className="flex items-center justify-between border-b border-[color:var(--dual-neutral-30-140,#E5E7EB)] px-5 py-4"><h2 className="text-[17px] text-[#1F2937]">{form.title}</h2><X size={18} className="text-[#64748B]" /></div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{body}</div>
      <div className="flex justify-end gap-2 border-t border-[color:var(--dual-neutral-30-140,#E5E7EB)] px-5 py-3">{form.buttons.map((b) => <button key={b} type="button" onClick={save} className={btnDark}>{b}</button>)}<button type="button" className={btnLight}>Cancel</button></div>
      {overlays}
    </div>
  );
  return (
    <div className="flex h-full flex-col bg-white font-[Inter,system-ui,sans-serif]">
      <div className="flex items-center gap-3 border-b border-[color:var(--dual-neutral-30-140,#E5E7EB)] px-4 py-3">
        <span className="flex size-6 items-center justify-center rounded border border-[#DFE5ED] text-[#64748B]"><ChevronLeft size={14} /></span>
        <h2 className="text-[16px] text-[#1F2937]">{form.title}</h2>
        <div className="ml-auto flex gap-2">{form.buttons.map((b) => <button key={b} type="button" onClick={save} className={btnDark}>{b}</button>)}<button type="button" className={btnLight}>Cancel</button></div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{body}</div>
      {overlays}
    </div>
  );
}
