/* Admin › BOM Management — BOM Retention (how many versions of each BOM are kept) and BOM Audit (who changed what). */
import { useMemo, useState } from 'react';
import { NumLink } from '../NumLink';
import { CalendarDays, History, Info, ListFilter, Pencil, Trash2, TriangleAlert, User } from 'lucide-react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { ErrorText, FieldLabel, RuleSelect } from '../FormRuleControls';
import { optionsOf, selectAttr } from '../ComplianceShared';
import type { SortCol } from '../ComplianceShared';
import { appsOf, defaultApps, KEEP_OPTIONS, removeRule, ruleOf, saveDefault, saveRule, useBomAdmin } from './bomAdminStore';
import type { BomAuditEntry, RetentionRule } from './bomAdminStore';
import { listApplications, plural, useBom } from './bomStore';
import type { BomApp } from './bomStore';
import { AdminList, AppsField } from './BomAdminUi';
import { inputCls } from './BomPickers';
import { ActionIcon, body, btnPrimary, btnSecondary, ConfirmBox, muted, SideDrawer, ToneTag } from './BomUi';

const DEFAULT = '__default';
const OWNER = { label: 'Current Rule', of: (a: BomApp) => ruleOf(a.id)?.name ?? 'Default Policy' };
const keepOpts = KEEP_OPTIONS.map((label) => ({ value: label, label }));

export function AdminBomRetention() {
  const s = useBomAdmin();
  useBom();
  const [form, setForm] = useState<RetentionRule | null>(null);
  const [del, setDel] = useState<RetentionRule | null>(null);
  const rows: RetentionRule[] = [{ id: DEFAULT, name: 'Default Policy', keep: s.defaultKeep, apps: defaultApps().map((a) => a.id) }, ...s.rules];
  const keeps = KEEP_OPTIONS.filter((k) => rows.some((r) => r.keep === k)).map((label) => ({ label }));
  const cols: SortCol<RetentionRule>[] = [
    { key: 'name', label: 'Rule', width: 'w-[380px]', sortValue: (r) => r.name, cell: (r) => <span className="flex min-w-0 items-center gap-2"><span className={`line-clamp-2 break-words text-[13px] ${body}`} title={r.name}>{r.name}</span>{r.id === DEFAULT && <ToneTag tone="neutral">Default</ToneTag>}</span> },
    { key: 'apps', label: 'Applications', width: 'w-[180px]', sortValue: (r) => appsOf(r).length, cell: (r) => <span title={appsOf(r).map((a) => `${a.id} · ${a.name}`).join('\n') || 'No applications'}><NumLink n={appsOf(r).length} zero onClick={() => setForm(r)} /></span> },
    { key: 'keep', label: 'Versions to Keep', width: 'w-[200px]', sortValue: (r) => parseInt(r.keep, 10) || Infinity, cell: (r) => <span className={`text-[13px] ${body}`}>{r.keep}</span> },
    { key: 'actions', label: 'Actions', width: 'w-[110px]', fixed: true, cell: (r) => <span className="-ml-2 flex items-center"><ActionIcon label="Edit" onClick={() => setForm(r)}><Pencil size={15} /></ActionIcon>{r.id !== DEFAULT && <ActionIcon label="Delete" danger onClick={() => setDel(r)}><Trash2 size={15} /></ActionIcon>}</span> },
  ];
  return (<>
    <AdminList title="BOM Retention" sub="How many versions of each application's BOM are kept. The current version is never deleted." noun="rule" rows={rows} cols={cols} minW={870}
      attrs={[selectAttr('keep', 'Versions to Keep', History, keeps)]} quick={[{ field: 'keep', icon: History, tip: 'Filter by versions to keep', title: 'Versions to Keep is', width: 220, row: 'plain', options: keeps }]}
      valueOf={(r) => r.keep} search={(r) => [r.name, r.keep, ...appsOf(r).map((a) => a.name)]} add={{ label: 'Create Rule', onClick: () => setForm({ id: '', name: '', keep: s.defaultKeep, apps: [] }) }}
      download={{ name: 'bom-retention', columns: ['Rule', 'Applications', 'Versions to Keep'], row: (r) => [r.name, appsOf(r).length, r.keep] }} />
    {form && <RuleForm key={form.id || 'new'} initial={form} defaultKeep={s.defaultKeep} onClose={() => setForm(null)} />}
    {del && <ConfirmBox title={`Delete ${del.name}?`} text="Its applications will follow the Default Policy." action="Delete" onCancel={() => setDel(null)} onConfirm={() => { removeRule(del); toast.success(`“${del.name}” deleted. Its applications now follow the Default Policy`); setDel(null); }} />}
  </>);
}

function RuleForm({ initial, defaultKeep, onClose }: { initial: RetentionRule; defaultKeep: string; onClose: () => void }) {
  const isDefault = initial.id === DEFAULT;
  const [name, setName] = useState(initial.name);
  const [keep, setKeep] = useState(initial.keep);
  const [apps, setApps] = useState(() => appsOf(initial).map((a) => a.id));
  const [tried, setTried] = useState(false);
  const locked = isDefault ? initial.apps : [];
  const err = isDefault ? { name: '', apps: '', same: false } : { name: name.trim() ? '' : 'Enter a rule name.', apps: apps.length ? '' : 'Select at least one application.', same: keep === defaultKeep };
  const save = () => {
    setTried(true);
    if (err.name || err.apps || err.same) return;
    if (isDefault) { const add = apps.filter((a) => !locked.includes(a)); saveDefault(keep, add); toast.success(`Default Policy saved${add.length ? ` · ${add.length} moved from another rule` : ''}`); }
    else { const moved = saveRule({ ...initial, name: name.trim(), keep, apps }); toast.success(`“${name.trim()}” ${initial.id ? 'saved' : 'created'} for ${apps.length} application${plural(apps.length)}${moved ? ` · ${moved} moved from another rule` : ''}`); }
    onClose();
  };
  return (
    <SideDrawer width={820} title={isDefault ? 'Edit Default Policy' : initial.id ? 'Edit Retention Rule' : 'Create Retention Rule'} onClose={onClose} footer={<>
      <button type="button" onClick={onClose} className={`${btnSecondary} h-9 px-4`}>Cancel</button><button type="button" onClick={save} className={`${btnPrimary} h-9 px-4`}>{initial.id ? 'Save' : 'Create'}</button>
    </>}>
      <div className="space-y-7">
        <div>
          <div className="grid grid-cols-2 gap-x-5">
            <div><FieldLabel required={!isDefault}>Rule name</FieldLabel><input autoFocus={!initial.id} disabled={isDefault} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Core banking — audit history" className={`${inputCls} disabled:cursor-not-allowed disabled:opacity-70`} /><ErrorText>{tried && err.name}</ErrorText></div>
            <div>
              <span className="flex items-start gap-1"><FieldLabel>Keep the latest</FieldLabel><Tooltip delayDuration={0}><TooltipTrigger asChild><button type="button" aria-label="About versions to keep" className={`mt-0.5 ${muted}`}><Info size={13} /></button></TooltipTrigger><TooltipContent className="max-w-[260px] text-wrap">Older versions beyond this count are deleted. The current version is never deleted.</TooltipContent></Tooltip></span>
              <RuleSelect className="!rounded" value={[keep]} options={keepOpts.map((o) => (o.value === defaultKeep && !isDefault ? { ...o, label: `${o.label} (default)` } : o))} onChange={(v) => setKeep(v[0] ?? keep)} invalid={tried && err.same} />
            </div>
          </div>
          {tried && err.same && <p role="alert" className="mt-3 flex items-start gap-2 text-[12px] leading-[1.5] text-[color:var(--detail-tag-warning-text,#B54708)]"><TriangleAlert size={14} className="mt-0.5 flex-shrink-0" />This is the default value, so the rule would change nothing. Choose a different number of versions.</p>}
        </div>
        <AppsField kind="any" owner={OWNER} pool={listApplications()} value={apps} onChange={setApps} required={!isDefault} locked={locked} error={tried ? err.apps : ''}
          hint={isDefault ? 'Every application that is on no other rule. Adding one here takes it off its rule.' : 'Endpoint and Ingest applications can both be on a rule. An application is on one rule at a time.'} />
      </div>
    </SideDrawer>
  );
}

/* ── BOM Audit ────────────────────────────────────────────────────────────── */
const RANGES = [['today', 'Today', 0], ['7d', 'Last 7 days', 6], ['30d', 'Last 30 days', 29]] as const;
const stampOf = (ms: number) => { const d = new Date(ms); return `${d.toLocaleDateString('en-US', { weekday: 'short' })}, ${d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })} ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`; };
type Row = BomAuditEntry & { id: string };

export function AdminBomAudit() {
  const s = useBomAdmin();
  const [range, setRange] = useState<(typeof RANGES)[number][0]>('7d');
  const rows = useMemo<Row[]>(() => {
    const from = new Date(); from.setDate(from.getDate() - RANGES.find((r) => r[0] === range)![2]); from.setHours(0, 0, 0, 0);
    return s.audit.filter((e) => e.at >= from.getTime()).sort((a, b) => b.at - a.at).map((e, i) => ({ ...e, id: `${e.at}-${i}` }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.audit, s.audit.length, range]);
  const events = optionsOf(s.audit, (e) => e.event).map(({ label }) => ({ label })), users = optionsOf(s.audit, (e) => e.user).map(({ label }) => ({ label }));
  const text = (get: (r: Row) => string) => (r: Row) => <span className={`block text-[13px] ${body}`}>{get(r)}</span>;
  const cols: SortCol<Row>[] = [
    { key: 'event', label: 'Event', width: 'w-[200px]', sortValue: (r) => r.event, cell: text((r) => r.event) },
    { key: 'at', label: 'Event Time', width: 'w-[220px]', sortValue: (r) => r.at, cell: (r) => <span className={`whitespace-nowrap text-[13px] ${body}`}>{stampOf(r.at)}</span> },
    { key: 'user', label: 'User', width: 'w-[150px]', sortValue: (r) => r.user, cell: text((r) => r.user) },
    { key: 'summary', label: 'Change Summary', width: '', sortValue: (r) => r.summary, /* Zeni, 26 Dec 2026: one line, the full summary in an instant tooltip. */
      cell: (r) => <Tooltip delayDuration={0}><TooltipTrigger asChild><span className={`block truncate text-[13px] ${body}`}>{r.summary}</span></TooltipTrigger><TooltipContent side="top" className="max-w-[460px] text-wrap">{r.summary}</TooltipContent></Tooltip> },
    { key: 'ip', label: 'IP Address', width: 'w-[140px]', sortValue: (r) => r.ip, cell: text((r) => r.ip) },
  ];
  return (
    <AdminList title="BOM Audit" sub="Who changed what in BOM Scope, Scheduler and Retention." noun="entry" rows={rows} cols={cols} minW={1080} valueOf={(r, f) => (f === 'event' ? r.event : r.user)} search={(r) => [r.event, r.user, r.summary, r.ip]}
      attrs={[selectAttr('event', 'Event', ListFilter, events), selectAttr('user', 'User', User, users)]} quick={[{ field: 'event', icon: ListFilter, tip: 'Filter by event', title: 'Event is', width: 240, row: 'plain', options: events }]}
      left={<div className="relative"><CalendarDays size={14} className={`pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 ${muted}`} />{/* the product's dropdown, not a native select (Zeni, 26 Dec 2026) */}<RuleSelect className="!h-9 w-[170px] !rounded !pl-8" value={[range]} options={RANGES.map(([v, l]) => ({ value: v, label: l }))} onChange={(v) => v[0] && setRange(v[0] as typeof range)} /></div>}
      download={{ name: 'bom-audit', columns: ['Event', 'Event Time', 'User', 'Change Summary', 'IP Address'], row: (r) => [r.event, stampOf(r.at), r.user, r.summary, r.ip] }}
      empty={<p className={`py-14 text-center text-[13px] ${muted}`}>No audit entries in this period.</p>} />
  );
}
