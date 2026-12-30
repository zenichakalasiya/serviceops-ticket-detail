/* BOM — the pickers the Add / Edit Application drawer opens over itself: an endpoint, an Application Service from the
 * CMDB (or a new one), a manufacturer. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Plus } from 'lucide-react';
import { useColumnFilter, ColumnFilterSearch } from '../ColumnFilterSearch';
import type { ColumnField } from '../ColumnFilterSearch';
import { ErrorText, FieldLabel, RuleSelect, TagEditor, inputCls as formInput } from '../FormRuleControls';
import { addManufacturer, agentVersionOf, applicationServices, endpointCode, endpointOffice, lastSyncOf, manufacturerByName, useBom } from './bomStore';
import type { BomAgent, CiRef } from './bomStore';
import { body, btnPrimary, btnSecondary, EndpointPill, idPill, linkBtn, muted, SideDrawer } from './BomUi';

export const inputCls = formInput.replace('rounded-md', 'rounded');
export const areaCls = `${inputCls.replace('h-8 ', '')} py-2`;
const th = `whitespace-nowrap px-3 py-2.5 text-left text-[12px] font-semibold tracking-wider ${body}`;
const td = `whitespace-nowrap px-3 py-3 text-[13px] ${body}`;

interface Col<T> { label: string; cell: (r: T) => ReactNode }
/** Pick one record: search or filter by any column, choose a row, Select. */
function PickOne<T extends { id: string }>({ title, rows, cols, fields, selectedId, describe, noun, onClose, onPick, extra, noMatch }: {
  title: string; rows: T[]; cols: Col<T>[]; fields: ColumnField<T>[]; selectedId?: string; describe: (r: T) => string; noun: string;
  onClose: () => void; onPick: (r: T) => void; extra?: ReactNode; noMatch: (q: string) => ReactNode;
}) {
  const [sel, setSel] = useState(selectedId);
  const f = useColumnFilter(rows, fields);
  const chosen = rows.find((r) => r.id === sel);
  return (
    <SideDrawer title={title} width={980} z={10010} onClose={onClose} flush footer={<>
      <span className={`mr-auto text-[12px] ${muted}`}>{chosen ? <>Selected <b className={`font-semibold ${body}`}>{describe(chosen)}</b></> : `${rows.length} ${noun} · select one`}</span>
      <button type="button" onClick={onClose} className={`${btnSecondary} h-9 px-4`}>Cancel</button>
      <button type="button" disabled={!chosen} onClick={() => chosen && onPick(chosen)} className={`${btnPrimary} h-9 px-4`}>Select</button>
    </>}>
      <div className="flex flex-shrink-0 items-center gap-2 px-5 pb-3 pt-4">
        <ColumnFilterSearch rows={rows} fields={fields} query={f.query} onQuery={f.setQuery} conditions={f.conditions} onConditions={f.setConditions} placeholder="Search, or filter by a column" className="min-w-0 flex-1" />
        {extra}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full [&_tr>:first-child]:!pl-5 [&_tr>:last-child]:!pr-5">
          <thead className="sticky top-0 z-[1] border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
            <tr><th className="w-10" />{cols.map((c) => <th key={c.label} className={th}>{c.label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-[color:var(--detail-border-soft,#e5e7eb)]">
            {f.filtered.map((r) => (
              <tr key={r.id} onClick={() => setSel(r.id)} onDoubleClick={() => onPick(r)} className={`cursor-pointer transition-colors ${r.id === sel ? 'bg-[color:var(--grid-row-selected,var(--detail-surface,#F5FAFF))]' : 'hover:bg-[color:var(--dropdown-hover-background,#f9fafb)]'}`}>
                <td className="w-10 pl-3"><input type="radio" aria-label={describe(r)} checked={r.id === sel} onChange={() => setSel(r.id)} className="align-middle" /></td>
                {cols.map((c) => <td key={c.label} className={td}>{c.cell(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {f.filtered.length === 0 && <div className={`py-12 text-center text-[13px] ${muted}`}>{f.query.trim() ? noMatch(f.query.trim()) : 'Nothing matches these filters.'}</div>}
      </div>
    </SideDrawer>
  );
}

const EP_FIELDS: ColumnField<BomAgent>[] = [
  { label: 'Endpoint ID', get: endpointCode }, { label: 'Host Name', get: (a) => a.hostName }, { label: 'IP Address', get: (a) => a.ipAddress },
  { label: 'OS Name', get: (a) => a.os }, { label: 'Remote Office', get: (a) => endpointOffice(a) ?? '' }, { label: 'Endpoint Version', get: agentVersionOf },
];
export function EndpointPicker({ pool, selectedId, onClose, onPick }: { pool: BomAgent[]; selectedId?: string; onClose: () => void; onPick: (a: BomAgent) => void }) {
  return (
    <PickOne title="Select Endpoint" noun="endpoints" rows={pool} fields={EP_FIELDS} selectedId={selectedId} onClose={onClose} onPick={onPick}
      describe={(a) => `${endpointCode(a)} · ${a.hostName}`} noMatch={(q) => `No endpoint matches “${q}”.`}
      cols={[
        { label: 'Endpoint ID', cell: (a) => <EndpointPill agent={a} /> },
        { label: 'Host Name', cell: (a) => <span className="block max-w-[170px] truncate" title={a.hostName}>{a.hostName}</span> },
        { label: 'IP Address', cell: (a) => a.ipAddress },
        { label: 'OS Name', cell: (a) => <span className="block max-w-[210px] truncate" title={a.os}>{a.os}</span> },
        { label: 'Endpoint Version', cell: agentVersionOf },
        { label: 'Last Sync Date', cell: lastSyncOf },
      ]} />
  );
}

/* Created date and origin as the source project shows them: a service made here carries its own date; a seeded one's are
   sample values dealt from its id. */
const ORIGINS = ['Manual', 'Discovery', 'Manual', 'Manual'];
const originOf = (s: CiRef) => {
  if (s.createdFrom) return { date: s.createdFrom.on, origin: 'Manual' };
  const n = [...s.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const d = new Date(2026, 5 + (n % 3), 1 + (n % 27), 9 + (n % 9), n % 60);
  return { date: `${d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit', year: 'numeric' })} ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`, origin: ORIGINS[n % 4] };
};
const CI_DOT: Record<string, string> = { Operational: 'var(--green-50,#22C55E)', 'Non-Operational': 'var(--red-50,#EF4444)', 'In Maintenance': 'var(--yellow-60,#F59E0B)', Retired: 'var(--detail-text-faint,#94A3B8)' };
const CI_FIELDS: ColumnField<CiRef>[] = [
  { label: 'ID', get: (s) => s.id }, { label: 'Name', get: (s) => s.name }, { label: 'Status', get: (s) => s.status }, { label: 'Origin', get: (s) => originOf(s).origin },
];
export interface CiDraft { name: string; status: string }
export function ServicePicker({ name, selectedId, onClose, onPick, onCreate }: { name: string; selectedId?: string; onClose: () => void; onPick: (s: CiRef) => void; onCreate: (d: CiDraft) => void }) {
  useBom();
  const [creating, setCreating] = useState<string | null>(null);
  return (
    <>
      <PickOne title="Select Application Service" noun="Application Services in the CMDB" rows={applicationServices()} fields={CI_FIELDS} selectedId={selectedId} onClose={onClose} onPick={onPick}
        describe={(s) => `${s.id} · ${s.name}`}
        extra={<button type="button" onClick={() => setCreating(name.trim())} className={`${btnSecondary} h-8`}><Plus size={14} />Create New</button>}
        noMatch={(q) => <>No Application Service matches “{q}”.<button type="button" onClick={() => setCreating(q)} className={`mx-auto mt-2 block ${linkBtn}`}>Create “{q}”</button></>}
        cols={[
          { label: 'Name', cell: (s) => <span className="flex items-center gap-2"><span className={idPill}>{s.id}</span><span className="max-w-[240px] truncate" title={s.name}>{s.name}</span></span> },
          { label: 'CI Type', cell: (s) => s.serviceType },
          { label: 'Status', cell: (s) => <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: CI_DOT[s.status] }} />{s.status}</span> },
          { label: 'Created Date', cell: (s) => originOf(s).date },
          { label: 'Origin', cell: (s) => originOf(s).origin },
        ]} />
      {creating !== null && <CreateCi initial={creating} onClose={() => setCreating(null)} onCreate={onCreate} />}
    </>
  );
}

const opts = (xs: string[]) => xs.map((x) => ({ value: x, label: x }));
/* The optional CI fields of the product's own Create CI form. This prototype does not store them. */
const CI_EXTRA: [string, string[]][] = [
  ['Product', ['Motadata ServiceOps', 'Infosys Finacle', 'Temenos Infinity', 'Murex MX.3', 'FICO Falcon', 'Salesforce']],
  ['Managed By Group', ['Application Support', 'Core Banking Team', 'Digital Channels', 'Payments Team', 'Infrastructure']],
  ['Managed By', ['Priya Nair', 'Vikram Sethi', 'Imran Qureshi', 'Neha Raje', 'Karan Malhotra']],
  ['Department', ['IT Operations', 'Retail Banking', 'Treasury', 'Risk & Compliance', 'Human Resources']],
  ['Location', ['Mumbai DC', 'Bengaluru DR', 'Ahmedabad HQ', 'Hyderabad Office']],
  ['CI Group', ['Business Critical', 'Customer Facing', 'Internal']],
  ['Used By', ['All Branches', 'Retail Customers', 'Treasury Desk', 'HR Team']],
  ['Company', ['Motadata Bank Ltd.', 'Motadata Securities']],
];
function CreateCi({ initial, onClose, onCreate }: { initial: string; onClose: () => void; onCreate: (d: CiDraft) => void }) {
  const [name, setName] = useState(initial);
  const [status, setStatus] = useState('Operational');
  const [impact, setImpact] = useState('Low');
  const [tags, setTags] = useState<string[]>([]);
  const [more, setMore] = useState<Record<string, string>>({});
  const [tried, setTried] = useState(false);
  const taken = applicationServices().find((s) => s.name.trim().toLowerCase() === name.trim().toLowerCase());
  const error = !name.trim() ? 'Name the Application Service.' : taken ? `${taken.id} already has this name — select it instead.` : '';
  return (
    <SideDrawer title="Create CI" width={860} z={10020} onClose={onClose} footer={<>
      <button type="button" onClick={onClose} className={`${btnSecondary} h-9 px-4`}>Cancel</button>
      <button type="button" onClick={() => { setTried(true); if (!error) onCreate({ name: name.trim(), status }); }} className={`${btnPrimary} h-9 px-4`}>Create and Select</button>
    </>}>
      <div className="space-y-4">
        <div><FieldLabel required>Name</FieldLabel><input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className={inputCls} /><ErrorText>{tried ? error : ''}</ErrorText></div>
        <div className="grid grid-cols-2 gap-x-5 gap-y-4">
          <div><FieldLabel>CI Type</FieldLabel><input disabled value="Application Service" className={`${inputCls} cursor-not-allowed opacity-70`} /></div>
          <div><FieldLabel>Status</FieldLabel><RuleSelect className="!rounded" value={[status]} options={opts(['Operational', 'Non-Operational', 'In Maintenance', 'Retired'])} onChange={(v) => setStatus(v[0])} /></div>
          <div><FieldLabel>Impact</FieldLabel><RuleSelect className="!rounded" value={[impact]} options={opts(['Low', 'Medium', 'High'])} onChange={(v) => setImpact(v[0])} /></div>
          {CI_EXTRA.map(([label, values]) => (
            <div key={label}><FieldLabel>{label}</FieldLabel><RuleSelect className="!rounded" value={more[label] ? [more[label]] : []} options={opts(values)} onChange={(v) => setMore((m) => ({ ...m, [label]: v[0] }))} /></div>
          ))}
          <div><FieldLabel>Tags</FieldLabel><TagEditor tags={tags} onChange={setTags} /></div>
        </div>
        <div><FieldLabel>Description</FieldLabel><textarea rows={5} placeholder="Description" className={areaCls} /></div>
      </div>
    </SideDrawer>
  );
}

export function AddManufacturer({ onClose, onAdded }: { onClose: () => void; onAdded: (name: string) => void }) {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [tried, setTried] = useState(false);
  const taken = name.trim() ? manufacturerByName(name) : null;
  const error = !name.trim() ? 'Name the manufacturer.' : taken ? `${taken.name} is already in the catalog — select it instead.` : '';
  const save = () => { setTried(true); if (!error) onAdded(addManufacturer(name, desc).name); };
  return (
    <SideDrawer title="Add Manufacturer" width={560} z={10010} onClose={onClose} footer={<>
      <button type="button" onClick={onClose} className={`${btnSecondary} h-9 px-4`}>Cancel</button>
      <button type="button" onClick={save} className={`${btnPrimary} h-9 px-4`}>Add</button>
    </>}>
      <div className="space-y-4">
        <div><FieldLabel required>Name</FieldLabel><input autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save(); }} placeholder="Name" className={inputCls} /><ErrorText>{tried ? error : ''}</ErrorText></div>
        <div><FieldLabel>Description</FieldLabel><textarea rows={5} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description" className={areaCls} /></div>
      </div>
    </SideDrawer>
  );
}
