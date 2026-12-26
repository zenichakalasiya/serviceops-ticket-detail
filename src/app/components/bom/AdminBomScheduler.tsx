/* Admin › BOM Management › BOM Scheduler — when each endpoint application's BOM is rebuilt. */
import { useMemo, useState } from 'react';
import { NumLink } from '../NumLink';
import { CalendarClock, ExternalLink, Pencil, Play, Plus, ToggleRight, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DateField } from '../DateField';
import { ErrorText, FieldLabel, RuleSelect, ToggleSwitch } from '../FormRuleControls';
import { selectAttr } from '../ComplianceShared';
import type { SortCol } from '../ComplianceShared';
import { appsOf, blankSchedule, clockText, dayText, lastRunOf, MONTHS, nextRun, OCCURRENCES, parseCron, removeSchedule, runningOf, runNow, saveSchedule, SCHEDULE_TYPES, scheduleOf, setScheduleOn, timeText, triggerText, useBomAdmin, WEEKDAYS } from './bomAdminStore';
import type { Schedule } from './bomAdminStore';
import { listApplications, plural, useBom } from './bomStore';
import type { BomApp } from './bomStore';
import { AdminList, AppsField } from './BomAdminUi';
import { inputCls } from './BomPickers';
import { ActionIcon, body, btnPrimary, btnSecondary, ConfirmBox, Dash, muted, SideDrawer, ToneTag } from './BomUi';

const cell = `block text-[13px] ${body}`, small = `block text-[12px] ${muted}`;
const STATUS = [{ label: 'Enabled', color: 'var(--green-50,#22C55E)' }, { label: 'Disabled', color: 'var(--detail-text-faint,#94A3B8)' }];
const KINDS = SCHEDULE_TYPES.map((label) => ({ label }));

export function AdminBomScheduler() {
  const s = useBomAdmin();
  useBom();
  const [form, setForm] = useState<Schedule | null>(null);
  const [del, setDel] = useState<Schedule | null>(null);
  const attrs = useMemo(() => [selectAttr('status', 'Status', ToggleRight, STATUS), selectAttr('type', 'Schedule Type', CalendarClock, KINDS)], []);
  const run = (p: Schedule) => { const k = appsOf(p, true).length; runNow(p); toast.success(`Running “${p.name}” on ${k} application${plural(k)}`); };
  const cols: SortCol<Schedule>[] = [
    { key: 'name', label: 'Policy', width: 'w-[270px]', sortValue: (p) => p.name, cell: (p) => <span className={`line-clamp-2 break-words text-[13px] ${body}`} title={p.name}>{p.name}</span> },
    { key: 'apps', label: 'Applications', width: 'w-[130px]', sortValue: (p) => appsOf(p, true).length, cell: (p) => <span title={appsOf(p, true).map((a) => `${a.id} · ${a.name}`).join('\n') || 'No applications'}><NumLink n={appsOf(p, true).length} zero onClick={() => setForm(p)} /></span> },
    { key: 'trigger', label: 'Trigger', width: 'w-[190px]', sortValue: triggerText, cell: (p) => <><span className={cell}>{triggerText(p)}</span><span className={small}>{clockText(p)}</span></> },
    { key: 'next', label: 'Next Run', width: 'w-[210px]', sortValue: (p) => nextRun(p)?.getTime() ?? Infinity, cell: (p) => { const n = nextRun(p), l = lastRunOf(p.id); const d = l && new Date(l.finishedAt!); return <>{n ? <span className={cell}>{dayText(n)}, {timeText(n)}</span> : <span className={cell}>{p.on ? <Dash /> : 'Paused'}</span>}{d && <span className={small}>Last run {dayText(d)}, {timeText(d)}</span>}</>; } },
    { key: 'exec', label: 'Execution Status', width: 'w-[160px]', sortValue: (p) => (runningOf(p.id) ? 'Running' : 'Idle'), cell: (p) => { const r = runningOf(p.id); return r ? <ToneTag tone="info"><ToggleRight size={12} className="animate-spin" />Running {r.done}/{r.total}</ToneTag> : <span className={cell}>Idle</span>; } },
    { key: 'status', label: 'Status', width: 'w-[100px]', sortValue: (p) => (p.on ? 'Enabled' : 'Disabled'), cell: (p) => <span className="inline-flex [--switch-on:var(--green-50,#22C55E)] [--primary-button-bg:var(--green-50,#22C55E)] [--primary-button-text:#fff]" title="Enable or disable this schedule">{/* green when on (Zeni, 26 Dec 2026) */}<ToggleSwitch on={p.on} title={p.on ? 'Enabled' : 'Disabled'} onChange={(v) => { setScheduleOn(p.id, v); toast.success(`“${p.name}” ${v ? 'enabled' : 'disabled'}`); }} /></span> },
    { key: 'actions', label: 'Actions', width: 'w-[130px]', fixed: true, cell: (p) => {
      const busy = !!runningOf(p.id), off = busy || !p.on;
      return (
        <span className="-ml-2 flex items-center">
          <span title={busy ? 'Already running' : !p.on ? 'Enable the schedule to run it' : undefined} className={off ? 'cursor-not-allowed opacity-40 [&>*]:pointer-events-none' : ''}><ActionIcon label="Run now" onClick={() => run(p)}><Play size={15} /></ActionIcon></span>
          <ActionIcon label="Edit" onClick={() => setForm(p)}><Pencil size={15} /></ActionIcon>
          <ActionIcon label="Delete" danger onClick={() => setDel(p)}><Trash2 size={15} /></ActionIcon>
        </span>);
    } },
  ];
  return (<>
    <AdminList title="BOM Scheduler" sub="Rebuild the BOMs of endpoint applications on a schedule." noun="schedule" rows={s.schedules} cols={cols} minW={1190} attrs={attrs}
      quick={[{ field: 'status', icon: ToggleRight, tip: 'Filter by status', title: 'Status is', width: 180, row: 'dot', options: STATUS }]}
      valueOf={(p, f) => (f === 'status' ? (p.on ? 'Enabled' : 'Disabled') : p.type)} search={(p) => [p.name, p.id, triggerText(p), clockText(p)]}
      add={{ label: 'Create Schedule', onClick: () => setForm(blankSchedule()) }}
      download={{ name: 'bom-scheduler', columns: ['Policy', 'Applications', 'Trigger', 'Time', 'Next Run', 'Execution Status', 'Status'], row: (p) => { const n = nextRun(p); return [p.name, appsOf(p, true).length, triggerText(p), clockText(p), n ? `${dayText(n)} ${timeText(n)}` : '', runningOf(p.id) ? 'Running' : 'Idle', p.on ? 'Enabled' : 'Disabled']; } }}
      empty={<div className="flex flex-col items-center py-16 text-center"><CalendarClock size={28} className={muted} /><p className={`mt-3 text-[14px] font-semibold ${body}`}>No schedules yet</p><p className={`mb-4 mt-1 max-w-[420px] text-[13px] ${muted}`}>Nothing is rebuilt automatically. Create a schedule and pick its applications.</p><button type="button" onClick={() => setForm(blankSchedule())} className={`${btnSecondary} h-9`}><Plus size={15} />Create Schedule</button></div>} />
    {form && <ScheduleForm key={form.id || 'new'} initial={form} onClose={() => setForm(null)} />}
    {del && <ConfirmBox title={`Delete ${del.name}?`} text="Its applications keep their BOMs, but they are no longer rebuilt automatically." action="Delete" onCancel={() => setDel(null)} onConfirm={() => { removeSchedule(del); toast.success(`“${del.name}” deleted`); setDel(null); }} />}
  </>);
}

const OWNER = { label: 'Current Schedule', of: (a: BomApp) => scheduleOf(a.id)?.name };
const opts = (xs: readonly string[]) => xs.map((x) => ({ value: x, label: x }));
const HOURS = opts(Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))), MINUTES = opts(Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')));

function ScheduleForm({ initial, onClose }: { initial: Schedule; onClose: () => void }) {
  const [d, setD] = useState<Schedule>({ ...initial, apps: appsOf(initial, true).map((a) => a.id) });
  const [tried, setTried] = useState(false);
  const put = (p: Partial<Schedule>) => setD((x) => ({ ...x, ...p }));
  const pool = listApplications().filter((a) => a.source === 'Agent');
  const monthly = d.type === 'Monthly', timed = d.type === 'Daily' || d.type === 'Weekly' || monthly;
  const err = {
    name: d.name.trim() ? '' : 'Enter a schedule name.', type: d.type ? '' : 'Select a schedule type.',
    start: d.type && d.type !== 'Cron' && !d.startAt ? 'Select a start date and time.' : '', day: d.type === 'Weekly' && !d.day ? 'Select a day.' : '',
    date: monthly && d.mMode === 'date' && !d.mDate ? 'Select a date.' : '', occ: monthly && d.mMode === 'day' && !d.mOcc ? 'Select an occurrence.' : '', dow: monthly && d.mMode === 'day' && !d.mDow ? 'Select a weekday.' : '',
    months: monthly && !d.months.length ? 'Select at least one month.' : '', cron: d.type === 'Cron' && !parseCron(d.cron) ? (d.cron.trim() ? 'Enter a valid cron expression.' : 'Enter a cron expression.') : '',
    apps: d.apps.length ? '' : 'Select at least one application.',
  };
  const show = (e: string) => (tried ? e : '');
  const save = () => {
    setTried(true);
    if (Object.values(err).some(Boolean)) return;
    const moved = saveSchedule({ ...d, name: d.name.trim(), cron: d.cron.trim() });
    toast.success(`“${d.name.trim()}” ${d.id ? 'saved' : 'created'} for ${d.apps.length} application${plural(d.apps.length)}${moved ? ` · ${moved} moved from another schedule` : ''}`);
    onClose();
  };
  const pick = (label: string, value: string, xs: readonly string[], on: (v: string) => void, e: string) => (
    <div><FieldLabel required>{label}</FieldLabel><RuleSelect className="!rounded" value={value ? [value] : []} options={opts(xs)} onChange={(v) => on(v[0] ?? '')} invalid={!!show(e)} /><ErrorText>{show(e)}</ErrorText></div>
  );
  const start = <div><FieldLabel required>Start At</FieldLabel><DateField mode="datetime" value={d.startAt} onChange={(v) => put({ startAt: v })} /><ErrorText>{show(err.start)}</ErrorText></div>;
  const next = !Object.entries(err).some(([k, v]) => v && k !== 'name' && k !== 'apps') ? nextRun({ ...d, on: true }) : null;
  return (
    <SideDrawer width={820} title={d.id ? 'Edit Schedule' : 'Create Schedule'} onClose={onClose} footer={<>
      <button type="button" onClick={onClose} className={`${btnSecondary} h-9 px-4`}>Cancel</button><button type="button" onClick={save} className={`${btnPrimary} h-9 px-4`}>{d.id ? 'Save' : 'Create'}</button>
    </>}>
      <div className="space-y-7">
        <section className="space-y-4">
          <div><FieldLabel required>Schedule name</FieldLabel><input autoFocus={!d.id} value={d.name} onChange={(e) => put({ name: e.target.value })} placeholder="e.g. Nightly — core banking" className={inputCls} /><ErrorText>{show(err.name)}</ErrorText></div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-4">
            {pick('Schedule Type', d.type, SCHEDULE_TYPES, (v) => put({ type: v as Schedule['type'] }), err.type)}
            {d.type && d.type !== 'Cron' && start}
            {d.type === 'Weekly' && pick('Day', d.day, WEEKDAYS, (v) => put({ day: v }), err.day)}
            {monthly && <div className="col-span-2"><FieldLabel required>When should it run?</FieldLabel><div className="pill-track w-fit">{([['date', 'On a date'], ['day', 'On a weekday']] as const).map(([v, l]) => <button key={v} type="button" aria-pressed={d.mMode === v} onClick={() => put({ mMode: v })}>{l}</button>)}</div></div>}
            {monthly && d.mMode === 'date' && pick('Date', d.mDate, Array.from({ length: 31 }, (_, i) => String(i + 1)), (v) => put({ mDate: v }), err.date)}
            {monthly && d.mMode === 'day' && <>{pick('Occurrence', d.mOcc, OCCURRENCES, (v) => put({ mOcc: v }), err.occ)}{pick('Weekday', d.mDow, WEEKDAYS, (v) => put({ mDow: v }), err.dow)}</>}
            {monthly && <div><FieldLabel required>Months</FieldLabel><RuleSelect className="!rounded" multi value={d.months} options={opts(MONTHS)} onChange={(v) => put({ months: v })} invalid={!!show(err.months)} /><ErrorText>{show(err.months)}</ErrorText></div>}
            {timed && <div><FieldLabel>Time</FieldLabel><div className="flex items-center gap-2"><RuleSelect className="!rounded" value={[d.hh]} options={HOURS} onChange={(v) => put({ hh: v[0] ?? d.hh })} /><span className={muted}>:</span><RuleSelect className="!rounded" value={[d.mm]} options={MINUTES} onChange={(v) => put({ mm: v[0] ?? d.mm })} /></div></div>}
            {d.type === 'Cron' && <div className="col-span-2"><div className="flex items-baseline justify-between"><FieldLabel required>Cron</FieldLabel><a href="http://www.cronmaker.com/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">Cron expression generator<ExternalLink size={11} /></a></div><input value={d.cron} onChange={(e) => put({ cron: e.target.value })} placeholder="e.g. 0 2 * * *" className={inputCls} /><ErrorText>{d.cron.trim() ? err.cron : show(err.cron)}</ErrorText></div>}
          </div>
          {next && <p className={`text-[12px] ${muted}`}>Next run: {dayText(next)}, {timeText(next)} IST</p>}
        </section>
        <AppsField kind="scan" owner={OWNER} pool={pool} value={d.apps} onChange={(apps) => put({ apps })} required hint="Only endpoint applications can be scheduled. An application is on one schedule at a time." error={show(err.apps)} />
      </div>
    </SideDrawer>
  );
}
