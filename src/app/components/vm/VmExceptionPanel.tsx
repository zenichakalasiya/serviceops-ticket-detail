/* Vulnerability (New) › Add exception — the side drawer (Zeni, 1 Dec 2026). Opened from Detected CVEs (Take Action ›
 * Add exception, on the ticked CVEs) and from the endpoint page's Vulnerabilities tab (that endpoint pre-selected).
 *
 *   1. Exception type — two side-by-side cards, a radio each: False positive · Accepted risk, with what each means.
 *   2. Reason — mandatory.
 *   3. Exception validity — Permanent · Temporary; Temporary asks for the last day it is valid (tomorrow at the earliest).
 *   4. Once a type is chosen: WHERE it applies, on sub-tabs Endpoints (n) · Endpoint Groups (n), each a grid with
 *      search + column filter and checkboxes. Endpoints = the ones these CVEs are on; groups = Admin's endpoint groups,
 *      each with how many of its endpoints carry these CVEs (a group with none cannot be picked, and says why).
 *
 * One exception record is saved PER CVE (the Exceptions list names each one), covering the endpoints picked plus the
 * members of the groups picked — only where that CVE actually is. Errors show on Add, next to each field. */
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ColumnFilterSearch, useColumnFilter } from '../ColumnFilterSearch';
import type { ColumnField } from '../ColumnFilterSearch';
import { NoMatch } from '../ComplianceTabFilter';
import { IdLink, ViewPills, VmSidePanel } from './VmShared';
import { vmCve, vmEndpoint } from './vmData';
import { addVmException, ENDPOINT_GROUPS, EXC_TYPES, exceptedPairs, useVmExceptions } from './vmExceptions';
import type { ExcType } from './vmExceptions';

const label = 'mb-1.5 block text-[13px] font-medium text-[color:var(--detail-text,#364658)]';
const err = 'mt-1 text-[12px] text-[color:var(--detail-tag-danger-text,#B42318)]';
const box = 'size-4 cursor-pointer rounded border-[color:var(--detail-border,#CBD5E1)] accent-[color:var(--detail-accent,#3D8BD0)] disabled:cursor-not-allowed disabled:opacity-40';
const thc = 'px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[color:var(--detail-text,#364658)] whitespace-nowrap';
const tdc = 'px-4 py-2.5 text-[13px] text-[color:var(--detail-text,#364658)]';
const tomorrow = () => { const d = new Date(Date.now() + 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

type EpRow = { id: string; name: string; os: string; ip: string; cves: string[]; open: string[] };
type GrRow = { id: string; name: string; description: string; eps: string[] };

export function VmExceptionPanel({ cveIds, preselect = [], onClose, onDone }: { cveIds: string[]; preselect?: string[]; onClose: () => void; onDone?: () => void }) {
  const list = useVmExceptions();
  const hidden = useMemo(() => exceptedPairs(list), [list]);
  const [type, setType] = useState<ExcType | null>(null);
  const [reason, setReason] = useState('');
  const [valid, setValid] = useState<'permanent' | 'temporary'>('permanent');
  const [until, setUntil] = useState('');
  const [tab, setTab] = useState<'endpoints' | 'groups'>('endpoints');
  const [eps, setEps] = useState<string[]>(preselect);
  const [grs, setGrs] = useState<string[]>([]);
  const [tried, setTried] = useState(false);

  /* the endpoints these CVEs are on; `open` = the selected CVEs NOT yet excepted there */
  const epRows: EpRow[] = useMemo(() => {
    const m = new Map<string, Set<string>>();
    for (const id of cveIds) for (const h of vmCve(id)?.hits ?? []) (m.get(h.endpointId) ?? m.set(h.endpointId, new Set()).get(h.endpointId)!).add(id);
    return [...m].map(([id, set]) => { const e = vmEndpoint(id); const cves = [...set]; return { id, name: e?.name ?? id, os: e?.osName ?? '', ip: e?.ip ?? '', cves, open: cves.filter((c) => !hidden.has(`${c}|${id}`)) }; })
      .sort((a, b) => b.open.length - a.open.length || a.name.localeCompare(b.name));
  }, [cveIds, hidden]);
  const onCve = new Set(epRows.filter((r) => r.open.length).map((r) => r.id));
  const grRows: GrRow[] = useMemo(() => ENDPOINT_GROUPS.map((g) => ({ id: g.id, name: g.name, description: g.description, eps: g.members.filter((m) => onCve.has(m)) })), [epRows]); // eslint-disable-line react-hooks/exhaustive-deps

  const epFields = useMemo<ColumnField<EpRow>[]>(() => [{ label: 'ID', get: (r) => r.id }, { label: 'Host Name', get: (r) => r.name }, { label: 'OS Name', get: (r) => r.os }, { label: 'IP Address', get: (r) => r.ip }], []);
  const grFields = useMemo<ColumnField<GrRow>[]>(() => [{ label: 'Name', get: (r) => r.name }, { label: 'Description', get: (r) => r.description }], []);
  const epF = useColumnFilter(epRows, epFields);
  const grF = useColumnFilter(grRows, grFields);

  /* everything the exception would cover */
  const covered = [...new Set([...eps.filter((e) => onCve.has(e)), ...grs.flatMap((g) => grRows.find((x) => x.id === g)?.eps ?? [])])];
  const errs = {
    type: !type ? 'Choose False positive or Accepted risk.' : '',
    reason: !reason.trim() ? 'Enter why this exception is needed.' : '',
    until: valid === 'temporary' && !until ? 'Pick the last day this exception is valid.' : valid === 'temporary' && until < tomorrow() ? 'The date has to be after today.' : '',
    scope: type && !covered.length ? 'Pick at least one endpoint or endpoint group.' : '',
  };
  const ok = !errs.type && !errs.reason && !errs.until && !errs.scope;

  const save = () => {
    setTried(true);
    if (!ok || !type) return;
    let n = 0;
    for (const c of cveIds) {
      const here = covered.filter((e) => vmCve(c)?.hits.some((h) => h.endpointId === e) && !hidden.has(`${c}|${e}`));
      if (!here.length) continue;
      addVmException({ name: c, cves: [c], type, reason: reason.trim(), until: valid === 'temporary' ? until : null, endpoints: here.filter((e) => eps.includes(e)), groups: grs.filter((g) => grRows.find((x) => x.id === g)?.eps.some((e) => here.includes(e))) });
      n++;
    }
    if (!n) { toast.error('Nothing to add: these CVEs already have an exception on the endpoints picked.'); return; }
    toast.success(`${type} exception added for ${n} CVE${n === 1 ? '' : 's'} on ${covered.length} endpoint${covered.length === 1 ? '' : 's'}. They are hidden from Detected CVEs; find them under Exceptions.`);
    onDone?.(); onClose();
  };

  const toggle = (set: (f: (x: string[]) => string[]) => void, id: string) => set((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));
  const headBox = (ids: string[], sel: string[], set: (f: (x: string[]) => string[]) => void) => { const on = ids.length > 0 && ids.every((i) => sel.includes(i)), some = ids.some((i) => sel.includes(i)); return (
    <input type="checkbox" aria-label="Select every row shown" className={box} disabled={!ids.length} checked={on} ref={(el) => { if (el) el.indeterminate = some && !on; }} onChange={() => set((x) => (on ? x.filter((i) => !ids.includes(i)) : [...new Set([...x, ...ids])]))} />
  ); };
  const first = cveIds[0];

  return (
    <VmSidePanel width={980} onClose={onClose}
      title={<>Add exception</>}
      sub={cveIds.length === 1 ? <span className="inline-flex items-center gap-1.5">For <IdLink id={first} /></span> : `For ${cveIds.length} CVEs: ${cveIds.slice(0, 3).join(', ')}${cveIds.length > 3 ? ` and ${cveIds.length - 3} more` : ''}`}>
      <div className="flex min-h-full flex-col">
        <div className="flex-1 space-y-6 p-5">
          {/* 1 · type */}
          <section>
            <span className={label}>Exception type <span className="text-[color:var(--red-60,#DC2626)]">*</span></span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Exception type">
              {EXC_TYPES.map((t) => { const on = type === t.type; return (
                <label key={t.type} className={`flex cursor-pointer gap-3 rounded-lg border p-3.5 transition-colors ${on ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--blue-05,#F5F9FF)]' : 'border-[color:var(--detail-border,#DFE5ED)] hover:border-[color:var(--border-color-hover,#B6C0CC)]'}`}>
                  <input type="radio" name="exc-type" className="mt-0.5 size-4 accent-[color:var(--detail-accent,#3D8BD0)]" checked={on} onChange={() => setType(t.type)} />
                  <span><span className="block text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">{t.type}</span><span className="mt-1 block text-[12.5px] leading-[1.5] text-[color:var(--detail-text-secondary,#64748B)]">{t.text}</span></span>
                </label>
              ); })}
            </div>
            {tried && errs.type && <div className={err}>{errs.type}</div>}
          </section>

          {/* 2 · reason */}
          <section>
            <label htmlFor="exc-reason" className={label}>Reason <span className="text-[color:var(--red-60,#DC2626)]">*</span></label>
            <textarea id="exc-reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder={type === 'False positive' ? 'e.g. The vendor backported the fix to this build.' : 'e.g. No patch exists yet; the server is isolated from the internet.'}
              className={`w-full resize-y rounded border bg-[color:var(--page-background-color,#fff)] px-3 py-2 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9CA3AF)] focus:outline-none ${tried && errs.reason ? 'border-[color:var(--red-60,#DC2626)]' : 'border-[color:var(--field-border-color,#DFE5ED)] focus:border-[color:var(--focus-color,#3D8BD0)]'}`} />
            {tried && errs.reason && <div className={err}>{errs.reason}</div>}
          </section>

          {/* 3 · validity */}
          <section>
            <span className={label}>Exception validity <span className="text-[color:var(--red-60,#DC2626)]">*</span></span>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {(['permanent', 'temporary'] as const).map((v) => (
                <label key={v} className="flex cursor-pointer items-center gap-2 text-[13px] text-[color:var(--detail-text,#364658)]">
                  <input type="radio" name="exc-valid" className="size-4 accent-[color:var(--detail-accent,#3D8BD0)]" checked={valid === v} onChange={() => setValid(v)} />{v === 'permanent' ? 'Permanent' : 'Temporary'}
                </label>
              ))}
              {valid === 'temporary' && (
                <span className="flex items-center gap-2 text-[13px] text-[color:var(--detail-text-secondary,#64748B)]">valid until
                  <input type="date" aria-label="Valid until" min={tomorrow()} value={until} onChange={(e) => setUntil(e.target.value)}
                    className={`h-8 rounded border bg-[color:var(--page-background-color,#fff)] px-2 text-[13px] text-[color:var(--detail-text,#364658)] focus:outline-none ${tried && errs.until ? 'border-[color:var(--red-60,#DC2626)]' : 'border-[color:var(--field-border-color,#DFE5ED)] focus:border-[color:var(--focus-color,#3D8BD0)]'}`} />
                </span>
              )}
            </div>
            {tried && errs.until && <div className={err}>{errs.until}</div>}
            {valid === 'temporary' && <div className="mt-1 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">After this day the CVEs come back in Detected CVEs on their own.</div>}
          </section>

          {/* 4 · where — appears once a type is chosen */}
          {type && (
            <section>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className={`${label} !mb-0`}>Apply to <span className="text-[color:var(--red-60,#DC2626)]">*</span></span>
                <span className="text-[12.5px] text-[color:var(--detail-text-secondary,#64748B)]">Covers <b className="font-semibold text-[color:var(--detail-text,#364658)]">{covered.length}</b> of {onCve.size} endpoint{onCve.size === 1 ? '' : 's'}</span>
              </div>
              <ViewPills value={tab} onChange={setTab} options={[{ value: 'endpoints', label: 'Endpoints', n: epRows.length }, { value: 'groups', label: 'Endpoint Groups', n: grRows.length }]} />
              {tried && errs.scope && <div className={err}>{errs.scope}</div>}
              <div className="mt-3 rounded-lg border border-[color:var(--detail-border,#E5E7EB)]">
                {tab === 'endpoints' ? (
                  <>
                    <div className="p-3"><ColumnFilterSearch rows={epRows} fields={epFields} query={epF.query} onQuery={epF.setQuery} conditions={epF.conditions} onConditions={epF.setConditions} placeholder="Search endpoints, or filter by a column" /></div>
                    {epRows.length === 0 ? <div className="px-4 pb-4 text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">These CVEs are not on any endpoint in the detailed scan.</div> : (
                      <div className="max-h-[300px] overflow-auto"><table className="w-full min-w-[640px]">
                        <thead className="sticky top-0 bg-[color:var(--page-background-color,#fff)]"><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">
                          <th className="w-[44px] px-4 py-2.5 text-left">{headBox(epF.filtered.filter((r) => r.open.length).map((r) => r.id), eps, setEps)}</th>
                          {['ID', 'Host Name', 'OS Name', 'IP Address', 'CVEs here'].map((h) => <th key={h} className={thc}>{h}</th>)}
                        </tr></thead>
                        <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                          {epF.filtered.map((r) => { const done = !r.open.length, viaGroup = !eps.includes(r.id) && covered.includes(r.id); return (
                            <tr key={r.id} className={done ? 'opacity-60' : 'hover:bg-[color:var(--grid-row-hover,#FBFCFD)]'}>
                              <td className="px-4 py-2.5"><input type="checkbox" aria-label={`Select ${r.id}`} className={box} disabled={done} title={done ? 'These CVEs already have an exception on this endpoint' : undefined} checked={eps.includes(r.id) || viaGroup} onChange={() => !viaGroup && toggle(setEps, r.id)} /></td>
                              <td className="px-4 py-2.5"><span className="tf-idpill inline-flex rounded bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 py-0.5 text-[12px] font-semibold text-[color:var(--id-pill-text,var(--detail-accent,#3D8BD0))]">{r.id}</span></td>
                              <td className={tdc}>{r.name}{viaGroup && <span className="ml-1.5 text-[11.5px] text-[color:var(--detail-text-muted,#7B8FA5)]">via a group</span>}</td>
                              <td className={`${tdc} text-[color:var(--detail-text-secondary,#64748B)]`}>{r.os || '—'}</td>
                              <td className={`${tdc} tabular-nums text-[color:var(--detail-text-secondary,#64748B)]`}>{r.ip || '—'}</td>
                              <td className={`${tdc} tabular-nums`}>{done ? <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">Already excepted</span> : `${r.open.length} of ${cveIds.length}`}</td>
                            </tr>
                          ); })}
                        </tbody>
                      </table></div>
                    )}
                    {epRows.length > 0 && epF.filtered.length === 0 && <NoMatch what="endpoints" onClear={epF.reset} />}
                  </>
                ) : (
                  <>
                    <div className="p-3"><ColumnFilterSearch rows={grRows} fields={grFields} query={grF.query} onQuery={grF.setQuery} conditions={grF.conditions} onConditions={grF.setConditions} placeholder="Search groups, or filter by a column" /></div>
                    <div className="max-h-[300px] overflow-auto"><table className="w-full min-w-[640px]">
                      <thead className="sticky top-0 bg-[color:var(--page-background-color,#fff)]"><tr className="border-b border-[color:var(--detail-border,#e5e7eb)]">
                        <th className="w-[44px] px-4 py-2.5 text-left">{headBox(grF.filtered.filter((r) => r.eps.length).map((r) => r.id), grs, setGrs)}</th>
                        {['Name', 'Description', 'Endpoints with these CVEs'].map((h) => <th key={h} className={thc}>{h}</th>)}
                      </tr></thead>
                      <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)]">
                        {grF.filtered.map((r) => { const none = !r.eps.length; return (
                          <tr key={r.id} className={none ? 'opacity-60' : 'hover:bg-[color:var(--grid-row-hover,#FBFCFD)]'}>
                            <td className="px-4 py-2.5"><input type="checkbox" aria-label={`Select ${r.name}`} className={box} disabled={none} title={none ? 'None of this group\'s endpoints carry these CVEs' : undefined} checked={grs.includes(r.id)} onChange={() => toggle(setGrs, r.id)} /></td>
                            <td className={`${tdc} font-medium`}>{r.name}</td>
                            <td className={`${tdc} text-[color:var(--detail-text-secondary,#64748B)]`}>{r.description || '—'}</td>
                            <td className={`${tdc} tabular-nums`}>{none ? <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">None</span> : r.eps.length}</td>
                          </tr>
                        ); })}
                      </tbody>
                    </table></div>
                    {grF.filtered.length === 0 && <NoMatch what="groups" onClear={grF.reset} />}
                  </>
                )}
              </div>
            </section>
          )}
        </div>
        <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-5 py-3">
          <button type="button" onClick={onClose} className="inline-flex h-8 items-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">Cancel</button>
          <button type="button" onClick={save} className="inline-flex h-8 items-center rounded bg-[color:var(--primary-button-bg,#3D8BD0)] px-3 text-[13px] font-medium text-[color:var(--primary-button-text,#fff)] hover:bg-[color:var(--primary-button-hover-bg,#3478B5)]">Add exception</button>
        </div>
      </div>
    </VmSidePanel>
  );
}
