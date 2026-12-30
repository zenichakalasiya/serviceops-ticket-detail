import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowLeftRight, Check, Copy, Eye, History, Link2, RotateCcw, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { RuleSelect, ToggleSwitch, inputCls, labelCls } from '../FormRuleControls';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

/* Version history of a workflow (Zeni, 22 Dec 2026) — a FULL PAGE over the builder, like Google Docs /
   Figma history: versions on the left, the chosen version's flow in the middle (read-only, with what
   changed since the version before it marked), its details and Restore on the right. A Compare mode
   puts any two versions side by side. Opened from the builder's own history button (serviceops-host.js
   posts { wf2: 'history' }). The builder has no backend, so the versions are a realistic demo history. */

type Kind = 'when' | 'or' | 'if' | 'then' | 'wait';
type Step = { id: string; kind: Kind; text: string; depth?: number };
type Status = 'Published' | 'Draft';
export type WfVersion = { n: number; name?: string; note?: string; author: string; at: string; status: Status; live?: boolean; steps: Step[] };

const S = {
  trig: { id: 't1', kind: 'when', text: 'an Incident is created' } as Step,
  trig2: { id: 't2', kind: 'or', text: 'an Incident’s priority is updated to High' } as Step,
  ifHigh: { id: 'c1', kind: 'if', text: 'the Incident’s priority is High' } as Step,
  ifNet: { id: 'c1', kind: 'if', text: 'the Incident’s priority is High and its category is Network' } as Step,
  assign: { id: 'a1', kind: 'then', text: 'assign the Incident to the Network Team group', depth: 1 } as Step,
  assignRR: { id: 'a1', kind: 'then', text: 'assign the Incident to the Network Team group by Round Robin', depth: 1 } as Step,
  mail: { id: 'a2', kind: 'then', text: 'send an Email to the requester: “We are on it”', depth: 1 } as Step,
  wait2: { id: 'w1', kind: 'wait', text: 'for 2 hours', depth: 1 } as Step,
  wait1: { id: 'w1', kind: 'wait', text: 'for 1 hour', depth: 1 } as Step,
  sms: { id: 'a3', kind: 'then', text: 'send an SMS to the Incident’s technician group manager', depth: 1 } as Step,
  teams: { id: 'a4', kind: 'then', text: 'post a Teams message in #network-oncall', depth: 1 } as Step,
  status: { id: 'a5', kind: 'then', text: 'update the Incident’s status to In Progress', depth: 1 } as Step,
};

/** Newest first. Version 12 is the working draft; 11 is live. */
export const DEMO_VERSIONS: WfVersion[] = [
  { n: 12, author: 'Zeni Chakalasiya', at: '2026-12-22T14:20', status: 'Draft', steps: [S.trig, S.trig2, S.ifNet, S.assignRR, S.mail, S.wait1, S.sms, S.teams] },
  { n: 11, name: 'Escalation tuned for Network', note: 'Only Network incidents escalate now. Wait cut to 1 hour after the NOC review.', author: 'Ravi Mehta', at: '2026-12-22T11:05', status: 'Published', live: true, steps: [S.trig, S.trig2, S.ifNet, S.assignRR, S.mail, S.wait1, S.sms] },
  { n: 10, author: 'Ravi Mehta', at: '2026-12-21T17:40', status: 'Draft', steps: [S.trig, S.trig2, S.ifNet, S.assign, S.mail, S.wait1, S.sms] },
  { n: 9, name: 'Second trigger added', note: 'Also runs when priority is raised to High later, not only on create.', author: 'Zeni Chakalasiya', at: '2026-12-21T10:12', status: 'Published', steps: [S.trig, S.trig2, S.ifHigh, S.assign, S.mail, S.wait2, S.sms] },
  { n: 8, author: 'Zeni Chakalasiya', at: '2026-12-20T16:30', status: 'Draft', steps: [S.trig, S.ifHigh, S.assign, S.mail, S.wait2, S.sms, S.status] },
  { n: 7, author: 'Amit Verma', at: '2026-12-20T09:48', status: 'Draft', steps: [S.trig, S.ifHigh, S.assign, S.mail, S.wait2, S.sms] },
  { n: 6, name: 'Manager escalation', note: 'Manager gets an SMS if nobody picks the incident up in 2 hours.', author: 'Amit Verma', at: '2026-12-18T15:02', status: 'Published', steps: [S.trig, S.ifHigh, S.assign, S.mail, S.wait2, S.sms] },
  { n: 5, author: 'Amit Verma', at: '2026-12-18T12:20', status: 'Draft', steps: [S.trig, S.ifHigh, S.assign, S.mail, S.wait2] },
  { n: 4, author: 'Zeni Chakalasiya', at: '2026-12-17T18:05', status: 'Draft', steps: [S.trig, S.ifHigh, S.assign, S.mail] },
  { n: 3, name: 'Requester email', author: 'Zeni Chakalasiya', at: '2026-12-17T11:30', status: 'Published', steps: [S.trig, S.ifHigh, S.assign, S.mail] },
  { n: 2, author: 'Zeni Chakalasiya', at: '2026-12-16T16:45', status: 'Draft', steps: [S.trig, S.ifHigh, S.assign] },
  { n: 1, name: 'First version', note: 'High-priority incidents go straight to the Network Team.', author: 'Zeni Chakalasiya', at: '2026-12-16T10:00', status: 'Published', steps: [S.trig, S.assign] },
];

/* ---- helpers ------------------------------------------------------------------------------------ */
const TODAY = new Date('2026-12-22T23:59');
const d = (s: string) => new Date(s);
const time = (s: string) => d(s).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const dayLabel = (s: string) => {
  const diff = Math.floor((TODAY.getTime() - d(s).getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return d(s).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
};
const full = (s: string) => `${d(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}, ${time(s)}`;
const title = (v: WfVersion) => v.name || `Version ${v.n}`;
const initials = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');

type Mark = { step: Step; state: 'same' | 'added' | 'changed' | 'removed'; was?: string };
/** `to` read against `from`, step by step (steps keep their id across versions). */
function diff(from: Step[] | undefined, to: Step[]): Mark[] {
  if (!from) return to.map((step) => ({ step, state: 'same' }));
  const before = new Map(from.map((s) => [s.id, s]));
  const out: Mark[] = to.map((step) => {
    const b = before.get(step.id);
    if (!b) return { step, state: 'added' };
    return b.text !== step.text ? { step, state: 'changed', was: b.text } : { step, state: 'same' };
  });
  // A removed step goes back where it stood: after the step that came before it.
  from.forEach((s, i) => {
    if (to.some((t) => t.id === s.id)) return;
    const prevId = from[i - 1]?.id;
    const at = prevId ? out.findIndex((m) => m.step.id === prevId) + 1 : 0;
    out.splice(at, 0, { step: s, state: 'removed' });
  });
  return out;
}
const summary = (marks: Mark[]) => ({
  added: marks.filter((m) => m.state === 'added').length,
  changed: marks.filter((m) => m.state === 'changed').length,
  removed: marks.filter((m) => m.state === 'removed').length,
});

/* ---- small pieces ------------------------------------------------------------------------------- */
const TAG: Record<Kind, [string, string, string]> = {
  when: ['WHEN', 'var(--blue-60,#3D8BD0)', 'var(--blue-05,#E6F0F9)'],
  or: ['OR', 'var(--blue-60,#3D8BD0)', 'var(--blue-05,#E6F0F9)'],
  if: ['IF', 'var(--orange-70,#C2820A)', 'var(--yellow-05,#FBF1D6)'],
  then: ['THEN', 'var(--green-60,#15A04A)', 'var(--green-05,#E7F6ED)'],
  wait: ['WAIT', 'var(--purple-60,#7C3AED)', 'var(--purple-05,#F3EEFF)'],
};
const MARK: Record<Mark['state'], { label: string; bg: string; line: string; ink: string } | null> = {
  same: null,
  added: { label: 'Added', bg: 'var(--detail-tag-success-bg,#EBF9F2)', line: 'var(--green-30,#9FD7B8)', ink: 'var(--detail-tag-success-text,#228756)' },
  changed: { label: 'Changed', bg: 'var(--detail-tag-warning-bg,#FCF6F3)', line: 'var(--orange-30,#F3C9A8)', ink: 'var(--detail-tag-warning-text,#994200)' },
  removed: { label: 'Removed', bg: 'var(--detail-tag-danger-bg,#FEF6F6)', line: 'var(--red-30,#F5B5B5)', ink: 'var(--detail-tag-danger-text,#AC1111)' },
};

function Flow({ marks, showChanges, compact, flat }: { marks: Mark[]; showChanges: boolean; compact?: boolean; /** No indent for steps inside the IF — for a narrow drawer. */ flat?: boolean }) {
  return (
    <div className={`relative flex flex-col ${compact ? 'gap-3' : 'gap-4'}`}>
      <span aria-hidden className="absolute bottom-2 left-[5px] top-2 w-px bg-[color:var(--detail-border,#E3E8F2)]" />
      {marks.filter((m) => showChanges || m.state !== 'removed').map((m, i) => {
        const [lab, ink, bg] = TAG[m.step.kind];
        const mk = showChanges ? MARK[m.state] : null;
        return (
          <div key={m.step.id + i} className="relative flex items-start gap-3" style={{ paddingLeft: (flat ? 0 : m.step.depth ?? 0) * 28 }}>
            <span aria-hidden className="relative z-[1] mt-[9px] size-[11px] flex-shrink-0 rounded-full border-2 bg-[color:var(--page-background-color,#fff)]" style={{ borderColor: ink, marginLeft: -(flat ? 0 : m.step.depth ?? 0) * 28 }} />
            <span style={{ marginLeft: (flat ? 0 : m.step.depth ?? 0) * 28 - 4 }} />
            <div className="min-w-0 flex-1 rounded-md px-2 py-1" style={mk ? { background: mk.bg, boxShadow: `inset 0 0 0 1px ${mk.line}` } : undefined}>
              <div className="flex items-start gap-2">
                <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-[0.06em]" style={{ color: ink, background: bg }}>{lab}</span>
                <span className={`min-w-0 flex-1 text-[14px] text-[color:var(--detail-text,#1D2A3E)] ${m.state === 'removed' && showChanges ? 'line-through opacity-70' : ''}`}>{m.step.text}</span>
                {mk && <span className="ml-auto text-[11px] font-medium" style={{ color: mk.ink }}>{mk.label}</span>}
              </div>
              {mk && m.was && <p className="mt-1 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">Was: <span className="line-through">{m.was}</span></p>}
            </div>
          </div>
        );
      })}
      <div className="relative flex items-center gap-3">
        <span aria-hidden className="relative z-[1] size-[11px] rounded-full border-2 border-dashed border-[color:var(--detail-border,#C7D0DD)] bg-[color:var(--page-background-color,#fff)]" />
        <span className="text-[10px] font-semibold tracking-[0.08em] text-[color:var(--detail-text-muted,#7B8FA5)]">END</span>
      </div>
    </div>
  );
}

function Pill({ v }: { v: WfVersion }) {
  if (v.live) return <span className="rounded-sm bg-[color:var(--detail-tag-success-bg,#EBF9F2)] px-1.5 py-0.5 text-[11px] font-medium text-[color:var(--detail-tag-success-text,#228756)]">Live</span>;
  return v.status === 'Published'
    ? <span className="rounded-sm bg-[color:var(--detail-pill-bg,#EEF2F7)] px-1.5 py-0.5 text-[11px] font-medium text-[color:var(--detail-text-secondary,#516281)]">Published</span>
    : <span className="rounded-sm bg-[color:var(--detail-tag-warning-bg,#FCF6F3)] px-1.5 py-0.5 text-[11px] font-medium text-[color:var(--detail-tag-warning-text,#994200)]">Draft</span>;
}
function Avatar({ name, square }: { name: string; square?: boolean }) {
  return <span data-av-role="technician" className={`inline-flex size-5 flex-shrink-0 items-center justify-center ${square ? 'rounded' : 'rounded-full'} bg-[color:var(--avatar-technician-bg,#337eff)] text-[9px] font-semibold text-[color:var(--on-fill,#fff)]`}>{initials(name)}</span>;
}
function Counts({ c }: { c: { added: number; changed: number; removed: number } }) {
  const parts = [c.added && `+${c.added} added`, c.changed && `${c.changed} changed`, c.removed && `${c.removed} removed`].filter(Boolean);
  return <span className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{parts.length ? parts.join(' · ') : 'No step changes'}</span>;
}
const btn = 'inline-flex h-8 items-center gap-1.5 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] disabled:cursor-not-allowed disabled:opacity-50';
const btnPri = 'inline-flex h-8 items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] px-3 text-[13px] font-medium text-[color:var(--primary-button-text,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#2F78B9)] disabled:cursor-not-allowed disabled:opacity-50';

/* ---- the page ----------------------------------------------------------------------------------- */
export function WorkflowVersionHistory({ workflowName, onClose }: { workflowName: string; onClose: () => void }) {
  const [versions, setVersions] = useState<WfVersion[]>(DEMO_VERSIONS);
  const current = versions[0];
  const [sel, setSel] = useState(current.n);
  const [mode, setMode] = useState<'history' | 'compare'>('history');
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('all');
  const [who, setWho] = useState('all');
  const [showChanges, setShowChanges] = useState(true);
  const [cmp, setCmp] = useState<{ from: number; to: number }>({ from: versions[1].n, to: current.n });
  const [ask, setAsk] = useState<WfVersion | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const byN = (n: number) => versions.find((v) => v.n === n)!;
  const prevOf = (v: WfVersion) => versions[versions.indexOf(v) + 1];
  const authors = useMemo(() => [...new Set(versions.map((v) => v.author))], [versions]);
  const shown = versions.filter((v) =>
    (kind === 'all' || (kind === 'named' ? !!v.name : v.status === kind)) &&
    (who === 'all' || v.author === who) &&
    (!q.trim() || `${title(v)} ${v.note ?? ''} ${v.author} version ${v.n}`.toLowerCase().includes(q.trim().toLowerCase())));
  const groups = shown.reduce<{ day: string; items: WfVersion[] }[]>((acc, v) => {
    const day = dayLabel(v.at);
    (acc.at(-1)?.day === day ? acc.at(-1)!.items : (acc.push({ day, items: [] }), acc.at(-1)!.items)).push(v);
    return acc;
  }, []);
  const v = byN(sel);
  const marks = diff(prevOf(v)?.steps, v.steps);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input,textarea,[data-rule-menu]')) return;
      if (e.key === 'Escape' && !ask) onClose();
      if (mode !== 'history' || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
      e.preventDefault();
      const i = shown.findIndex((x) => x.n === sel);
      const next = shown[Math.max(0, Math.min(shown.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))];
      if (next) { setSel(next.n); listRef.current?.querySelector(`[data-v="${next.n}"]`)?.scrollIntoView({ block: 'nearest' }); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const patch = (n: number, p: Partial<WfVersion>) => setVersions((all) => all.map((x) => (x.n === n ? { ...x, ...p } : x)));
  const restore = (from: WfVersion) => {
    const n = current.n + 1;
    setVersions((all) => [{ n, name: undefined, note: `Restored from ${title(from)} (Version ${from.n}).`, author: 'Zeni Chakalasiya', at: '2026-12-22T15:00', status: 'Draft', steps: from.steps }, ...all]);
    setSel(n); setAsk(null); setMode('history');
    toast.success(`Version ${from.n} restored as a new draft, Version ${n}`);
  };
  const vOpts = versions.map((x) => ({ value: String(x.n), label: `${title(x)}${x.name ? ` · v${x.n}` : ''}`, hint: `${x.author} · ${full(x.at)}` }));

  return (
    <div className="absolute inset-0 z-[50] flex flex-col bg-[color:var(--page-background-color,#fff)]">
      {/* top bar */}
      <div className="flex h-12 flex-shrink-0 items-center gap-3 border-b border-[color:var(--detail-border,#E3E8F2)] px-4">
        <Tooltip><TooltipTrigger asChild>
          <button type="button" aria-label="Back to the builder" onClick={onClose} className="flex size-8 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]"><ArrowLeft size={16} /></button>
        </TooltipTrigger><TooltipContent side="bottom">Back to the builder (Esc)</TooltipContent></Tooltip>
        <History size={16} className="text-[color:var(--detail-text-secondary,#64748B)]" />
        <h1 className="text-[15px] font-semibold text-[color:var(--detail-text,#1D2A3E)]">Version history</h1>
        <span className="truncate text-[13px] text-[color:var(--detail-text-secondary,#64748B)]">· {workflowName}</span>
        <div className="ml-auto pill-track">
          <button type="button" aria-pressed={mode === 'history'} onClick={() => setMode('history')}>History</button>
          <button type="button" aria-pressed={mode === 'compare'} onClick={() => setMode('compare')}>Compare</button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* versions */}
        <aside className="flex w-[300px] flex-shrink-0 flex-col border-r border-[color:var(--detail-border,#E3E8F2)]">
          <div className="space-y-2 p-3">
            <label className="relative block">
              <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-muted,#94A3B8)]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search versions" className={`${inputCls} pl-8`} />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <RuleSelect compact value={[kind]} onChange={(x) => setKind(x[0] ?? 'all')} options={[{ value: 'all', label: 'All versions' }, { value: 'Published', label: 'Published' }, { value: 'Draft', label: 'Drafts' }, { value: 'named', label: 'Named only' }]} />
              <RuleSelect compact value={[who]} onChange={(x) => setWho(x[0] ?? 'all')} options={[{ value: 'all', label: 'Everyone' }, ...authors.map((a) => ({ value: a, label: a, avatar: { initials: initials(a), color: '#337eff' } }))]} />
            </div>
          </div>
          <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
            {!groups.length && <p className="px-3 py-8 text-center text-[13px] text-[color:var(--detail-text-secondary,#64748B)]">No versions match.</p>}
            {groups.map((g) => (
              <div key={g.day} className="mb-2">
                <div className="sticky top-0 z-[1] bg-[color:var(--page-background-color,#fff)] px-2 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[color:var(--detail-text-muted,#7B8FA5)]">{g.day}</div>
                {g.items.map((x) => {
                  const on = mode === 'history' ? x.n === sel : x.n === cmp.from || x.n === cmp.to;
                  const c = summary(diff(prevOf(x)?.steps, x.steps));
                  return (
                    <button key={x.n} data-v={x.n} type="button" onClick={() => (mode === 'history' ? setSel(x.n) : setCmp((p) => ({ from: p.to, to: x.n })))}
                      className={`mb-1 block w-full rounded-md px-2.5 py-2 text-left transition-colors ${on ? 'bg-[color:var(--grid-row-selected,#EEF4FF)]' : 'hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]'}`}>
                      <div className="flex items-center gap-2">
                        <span className={`truncate text-[13px] ${x.name ? 'font-semibold' : 'font-medium'} text-[color:var(--detail-text,#1D2A3E)]`}>{title(x)}</span>
                        <Pill v={x} />
                        {x.n === current.n && <span className="text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">Current</span>}
                        <span className="ml-auto flex-shrink-0 text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{time(x.at)}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5"><Avatar name={x.author} /><span className="truncate text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{x.author}{x.name ? ` · v${x.n}` : ''}</span></div>
                      <div className="mt-0.5 pl-[26px]"><Counts c={c} /></div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          {mode === 'compare' && <p className="border-t border-[color:var(--detail-border,#E3E8F2)] px-4 py-2.5 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">Click a version to compare it with the last one you picked.</p>}
        </aside>

        {/* centre */}
        {mode === 'history' ? (
          <>
            <main className="min-w-0 flex-1 overflow-y-auto bg-[color:var(--page-background-color,#F7F9FB)]" style={{ backgroundImage: 'radial-gradient(var(--detail-border,#D8E0EA) 1.2px, transparent 1.2px)', backgroundSize: '22px 22px' }}>
              <div className="sticky top-0 z-[2] flex flex-wrap items-center gap-3 border-b border-[color:var(--detail-border,#E3E8F2)] bg-[color:var(--page-background-color,#fff)] px-6 py-2.5">
                <span className="text-[13px] font-medium text-[color:var(--detail-text,#1D2A3E)]">{title(v)}</span>
                <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">Read-only preview</span>
                <label className="ml-auto flex items-center gap-2 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">
                  Show changes {prevOf(v) ? `since Version ${prevOf(v).n}` : ''}
                  <ToggleSwitch on={showChanges} onChange={setShowChanges} disabled={!prevOf(v)} />
                </label>
              </div>
              <div className="mx-auto max-w-[760px] px-6 py-8">
                <Flow marks={marks} showChanges={showChanges && !!prevOf(v)} />
                {showChanges && prevOf(v) && (
                  <div className="mt-8 flex flex-wrap gap-4 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">
                    {(['added', 'changed', 'removed'] as const).map((s) => <span key={s} className="flex items-center gap-1.5"><span className="size-3 rounded-sm" style={{ background: MARK[s]!.bg, boxShadow: `inset 0 0 0 1px ${MARK[s]!.line}` }} />{MARK[s]!.label}</span>)}
                  </div>
                )}
              </div>
            </main>
            <Details key={v.n} v={v} isCurrent={v.n === current.n} prev={prevOf(v)} counts={summary(marks)}
              onName={(name) => patch(v.n, { name: name || undefined })} onNote={(note) => patch(v.n, { note: note || undefined })}
              onRestore={() => setAsk(v)} onCompare={() => { setCmp({ from: v.n, to: current.n }); setMode('compare'); }} />
          </>
        ) : (
          <main className="flex min-w-0 flex-1 flex-col bg-[color:var(--page-background-color,#F7F9FB)]">
            <div className="flex flex-wrap items-center gap-3 border-b border-[color:var(--detail-border,#E3E8F2)] bg-[color:var(--page-background-color,#fff)] px-6 py-2.5">
              <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">From</span>
              <div className="w-[240px]"><RuleSelect compact value={[String(cmp.from)]} options={vOpts} onChange={(x) => x[0] && setCmp((p) => ({ ...p, from: +x[0] }))} /></div>
              <Tooltip><TooltipTrigger asChild>
                <button type="button" aria-label="Swap" onClick={() => setCmp((p) => ({ from: p.to, to: p.from }))} className="flex size-8 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]"><ArrowLeftRight size={15} /></button>
              </TooltipTrigger><TooltipContent side="bottom">Swap the two versions</TooltipContent></Tooltip>
              <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">To</span>
              <div className="w-[240px]"><RuleSelect compact value={[String(cmp.to)]} options={vOpts} onChange={(x) => x[0] && setCmp((p) => ({ ...p, to: +x[0] }))} /></div>
              <span className="ml-auto"><Counts c={summary(diff(byN(cmp.from).steps, byN(cmp.to).steps))} /></span>
            </div>
            <div className="grid min-h-0 flex-1 grid-cols-2 divide-x divide-[color:var(--detail-border,#E3E8F2)] overflow-y-auto">
              {[byN(cmp.from), byN(cmp.to)].map((x, i) => (
                <section key={i} className="min-w-0 p-6">
                  <div className="mb-5 flex items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[color:var(--detail-text-muted,#7B8FA5)]">{i ? 'To' : 'From'}</span>
                    <span className="text-[14px] font-semibold text-[color:var(--detail-text,#1D2A3E)]">{title(x)}</span><Pill v={x} />
                    <span className="ml-auto text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{x.author} · {full(x.at)}</span>
                  </div>
                  <Flow compact showChanges={!!i} marks={i ? diff(byN(cmp.from).steps, x.steps) : x.steps.map((step) => ({ step, state: 'same' as const }))} />
                  {x.n !== current.n && <button type="button" onClick={() => setAsk(x)} className={`${btn} mt-6`}><RotateCcw size={14} />Restore {title(x)}</button>}
                </section>
              ))}
            </div>
          </main>
        )}
      </div>

      {ask && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) setAsk(null); }}>
          <div role="alertdialog" aria-labelledby="vh-restore" className="w-[460px] max-w-full rounded-lg bg-[color:var(--page-background-color,#fff)] shadow-2xl">
            <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-4">
              <h2 id="vh-restore" className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Restore {title(ask)}?</h2>
              <button type="button" aria-label="Close" onClick={() => setAsk(null)} className="flex size-8 flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)]"><X size={18} /></button>
            </div>
            <p className="px-5 pb-5 text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">
              A copy of Version {ask.n} is saved as a new draft, Version {current.n + 1}. Nothing is lost: Version {current.n} stays in the history,
              and the live version keeps running until you publish.
            </p>
            <div className="flex justify-end gap-2 border-t border-[color:var(--detail-border,#e5e7eb)] px-5 py-3">
              <button type="button" onClick={() => setAsk(null)} className={btn}>Cancel</button>
              <button type="button" onClick={() => restore(ask)} className={btnPri}><RotateCcw size={14} />Restore as new draft</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Details({ v, isCurrent, prev, counts, onName, onNote, onRestore, onCompare }: {
  v: WfVersion; isCurrent: boolean; prev?: WfVersion; counts: { added: number; changed: number; removed: number };
  onName: (s: string) => void; onNote: (s: string) => void; onRestore: () => void; onCompare: () => void;
}) {
  const [name, setName] = useState(v.name ?? '');
  const [note, setNote] = useState(v.note ?? '');
  const saveName = () => { if (name.trim() !== (v.name ?? '')) { onName(name.trim()); toast.success(name.trim() ? 'Version named' : 'Name removed'); } };
  const saveNote = () => { if (note.trim() !== (v.note ?? '')) { onNote(note.trim()); toast.success('Note saved'); } };
  const row = (k: string, val: React.ReactNode) => (
    <div className="flex items-center justify-between gap-3 py-1.5 text-[13px]"><span className="text-[color:var(--detail-text-muted,#7B8FA5)]">{k}</span><span className="text-right text-[color:var(--detail-text,#1D2A3E)]">{val}</span></div>
  );
  return (
    <aside className="flex w-[320px] flex-shrink-0 flex-col border-l border-[color:var(--detail-border,#E3E8F2)]">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        <div>
          <div className="flex items-center gap-2"><h2 className="text-[15px] font-semibold text-[color:var(--detail-text,#1D2A3E)]">Version {v.n}</h2><Pill v={v} />{isCurrent && <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">Current</span>}</div>
          <p className="mt-0.5 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">{v.live ? 'This version is running now.' : isCurrent ? 'The draft you are editing.' : v.status === 'Published' ? 'Was live until a later version replaced it.' : 'A saved draft. It never ran.'}</p>
        </div>
        <div>
          <label className={labelCls}>Version name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} onBlur={saveName} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} placeholder={`Version ${v.n}`} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Note</label>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} onBlur={saveNote} rows={3} placeholder="What changed, and why?" className={`${inputCls} h-auto resize-y py-2 leading-[1.5]`} />
        </div>
        <div className="border-t border-[color:var(--detail-border-soft,#ECF1F9)] pt-3">
          {row('Saved by', <span className="inline-flex items-center gap-1.5"><Avatar name={v.author} />{v.author}</span>)}
          {row('Saved on', full(v.at))}
          {row('Steps', v.steps.length)}
          {row(prev ? `Since Version ${prev.n}` : 'Changes', prev ? <Counts c={counts} /> : 'First version')}
        </div>
      </div>
      <div className="space-y-2 border-t border-[color:var(--detail-border,#E3E8F2)] p-4">
        {isCurrent ? (
          <Tooltip><TooltipTrigger asChild><span className="block"><button type="button" disabled className={`${btnPri} w-full justify-center`}><Check size={14} />This is the current version</button></span></TooltipTrigger>
            <TooltipContent side="top">You are already editing this version.</TooltipContent></Tooltip>
        ) : (
          <button type="button" onClick={onRestore} className={`${btnPri} w-full justify-center`}><RotateCcw size={14} />Restore this version</button>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onCompare} disabled={isCurrent} className={`${btn} justify-center`}><ArrowLeftRight size={14} />Compare</button>
          <button type="button" onClick={() => { navigator.clipboard?.writeText(`${location.href.split('#')[0]}#/admin/workflow?v=${v.n}`).catch(() => {}); toast.success('Link copied'); }} className={`${btn} justify-center`}><Link2 size={14} />Copy link</button>
        </div>
        <button type="button" onClick={() => toast.success(`A new workflow was made from Version ${v.n}`)} className={`${btn} w-full justify-center`}><Copy size={14} />Duplicate as new workflow</button>
      </div>
    </aside>
  );
}

/* ---- V1: the side drawer ------------------------------------------------------------------------ */
/* The dev build's layout (Zeni's screenshot): one card per stored version — "Version v1", Published,
   who · when, View and Restore — in a right side drawer with Cancel at the foot. Drawn with our
   components. View opens the version's flow read-only inside its card; Restore asks first. */
const STORED: WfVersion[] = [
  { n: 1, author: 'john', at: '2026-12-15T18:26', status: 'Published', live: true, steps: [S.trig, S.ifHigh, S.assign, S.mail] },
];
const longDate = (s: string) => d(s).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export function WorkflowVersionDrawer({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const [ask, setAsk] = useState<WfVersion | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') (ask ? setAsk(null) : onClose()); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [ask, onClose]);
  const iconBtn = (on: boolean) => `flex size-8 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] ${on ? 'bg-[color:var(--dropdown-hover-background,#F5F7FA)]' : 'bg-[color:var(--page-background-color,#fff)]'}`;
  return (
    <div className="absolute inset-0 z-[50]" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside role="dialog" aria-labelledby="vh1-title" className="absolute bottom-0 right-0 top-0 flex w-[440px] max-w-full flex-col border-l border-[color:var(--detail-border,#E3E8F2)] bg-[color:var(--page-background-color,#fff)] shadow-[-8px_0_24px_rgba(16,24,40,0.08)]">
        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--detail-border,#E3E8F2)] px-4 py-3">
          <h2 id="vh1-title" className="text-[15px] font-semibold text-[color:var(--detail-text,#1D2A3E)]">Version History</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="flex size-8 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F3F4F6)]"><X size={18} /></button>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden p-4">
          {STORED.map((v) => (
            <article key={v.n} className="rounded-lg border border-[color:var(--detail-border,#E3E8F2)] p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-semibold text-[color:var(--detail-text,#1D2A3E)]">Version v{v.n}</h3>
                    <span className="rounded-sm bg-[color:var(--detail-tag-success-bg,#EBF9F2)] px-1.5 py-0.5 text-[11px] font-medium text-[color:var(--detail-tag-success-text,#228756)]">Published</span>
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[color:var(--detail-text,#364658)]"><Avatar square name={v.author} />{v.author}<span aria-hidden>·</span>{longDate(v.at)}</p>
                </div>
                <div className="flex flex-shrink-0 items-center gap-1.5">
                  <Tooltip><TooltipTrigger asChild>
                    <button type="button" aria-label={open === v.n ? 'Hide this version' : 'View this version'} aria-pressed={open === v.n} onClick={() => setOpen(open === v.n ? null : v.n)} className={iconBtn(open === v.n)}><Eye size={15} /></button>
                  </TooltipTrigger><TooltipContent side="bottom">{open === v.n ? 'Hide' : 'View'}</TooltipContent></Tooltip>
                  <Tooltip><TooltipTrigger asChild>
                    <button type="button" aria-label="Restore this version" onClick={() => setAsk(v)} className={iconBtn(false)}><RotateCcw size={15} /></button>
                  </TooltipTrigger><TooltipContent side="bottom">Restore</TooltipContent></Tooltip>
                </div>
              </div>
              {open === v.n && (
                <div className="mt-3 rounded-md border border-[color:var(--detail-border-soft,#ECF1F9)] bg-[color:var(--detail-surface,#F7F9FB)] p-3">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[color:var(--detail-text-muted,#7B8FA5)]">Read-only preview</p>
                  <Flow compact flat showChanges={false} marks={v.steps.map((step) => ({ step, state: 'same' as const }))} />
                </div>
              )}
            </article>
          ))}
        </div>
        <div className="flex justify-end border-t border-[color:var(--detail-border,#E3E8F2)] px-4 py-3">
          <button type="button" onClick={onClose} className={btn}>Cancel</button>
        </div>
      </aside>
      {ask && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) setAsk(null); }}>
          <div role="alertdialog" aria-labelledby="vh1-restore" className="w-[440px] max-w-full rounded-lg bg-[color:var(--page-background-color,#fff)] shadow-2xl">
            <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-4">
              <h2 id="vh1-restore" className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Restore Version v{ask.n}?</h2>
              <button type="button" aria-label="Close" onClick={() => setAsk(null)} className="flex size-8 flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)]"><X size={18} /></button>
            </div>
            <p className="px-5 pb-5 text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">This replaces the current draft with Version v{ask.n}. The live workflow keeps running until you publish.</p>
            <div className="flex justify-end gap-2 border-t border-[color:var(--detail-border,#e5e7eb)] px-5 py-3">
              <button type="button" onClick={() => setAsk(null)} className={btn}>Cancel</button>
              <button type="button" onClick={() => { toast.success(`Version v${ask.n} restored as the current draft`); setAsk(null); onClose(); }} className={btnPri}><RotateCcw size={14} />Restore version</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
