import { useState } from 'react';
import { ChevronDown, CalendarDays, Info, AlertCircle, AlertTriangle, CheckCircle2, Lock } from 'lucide-react';
import { inputCls, RuleSelect } from './FormRuleControls';
import { DateField } from './DateField';
import { toast } from 'sonner';

/* Field states — a review page for Theme Final (Zeni, 16 Dec 2026). Most states (error, disabled…) never appear
   together on a real screen, so this page draws every state of every field kind side by side. The STATIC cells
   paint each state with the --field-* tokens the theme defines (so changing a token changes this page); the
   "Try it" row is the real components, to feel focus, hover and the popups for real. */

type Kind = 'text' | 'select' | 'date' | 'area';
type State = 'rest' | 'hover' | 'focus' | 'filled' | 'disabled' | 'readonly' | 'error' | 'warning' | 'success' | 'help';

const STATES: { id: State; name: string; note: string }[] = [
  { id: 'rest', name: 'Rest', note: 'Empty, waiting' },
  { id: 'hover', name: 'Hover', note: 'Pointer over it' },
  { id: 'focus', name: 'Focus', note: 'Typing in it' },
  { id: 'filled', name: 'Filled', note: 'Has a value' },
  { id: 'disabled', name: 'Disabled', note: 'Cannot change' },
  { id: 'readonly', name: 'Read-only', note: 'Can read and copy' },
  { id: 'error', name: 'Error', note: 'Must be fixed' },
  { id: 'warning', name: 'Warning', note: 'Can save, but check' },
  { id: 'success', name: 'Success', note: 'Checked and fine' },
  { id: 'help', name: 'Help line', note: 'Extra guidance' },
];
const KINDS: { id: Kind; name: string; placeholder: string; value: string }[] = [
  { id: 'text', name: 'Text field', placeholder: 'Enter task subject', value: 'Replace laptop battery' },
  { id: 'select', name: 'Dropdown', placeholder: 'Select', value: 'Sarah Johnson' },
  { id: 'date', name: 'Date picker', placeholder: 'Select', value: '16 Dec 2026' },
  { id: 'area', name: 'Text area', placeholder: 'Describe the issue…', value: 'The battery drains in under an hour.' },
];

const V = {
  border: 'var(--form-field-border, var(--detail-border, #DFE5ED))',
  bg: 'var(--form-field-bg, var(--page-background-color, #fff))',
  text: 'var(--field-value, var(--detail-text, #364658))',
  placeholder: 'var(--field-placeholder, var(--input-placeholder-color, #9CA3AF))',
};

function look(state: State) {
  const s: React.CSSProperties = { borderColor: V.border, background: V.bg, color: V.text };
  if (state === 'hover') s.borderColor = 'var(--field-border-hover, #CBD5E1)';
  if (state === 'focus') { s.borderColor = 'var(--focus-color, #3D8BD0)'; s.boxShadow = '0 0 0 3px var(--field-ring, rgba(61,139,208,.2))'; }
  if (state === 'disabled') { s.borderColor = 'var(--field-disabled-border, #E5E7EB)'; s.background = 'var(--field-disabled-bg, #F9FAFB)'; s.color = 'var(--field-disabled-text, #9CA3AF)'; }
  if (state === 'readonly') { s.borderColor = 'transparent'; s.background = 'var(--field-disabled-bg, #F9FAFB)'; }
  if (state === 'error') s.borderColor = 'var(--field-error, #EF4444)';
  if (state === 'warning') s.borderColor = 'var(--field-warning, #F59E0B)';
  if (state === 'success') s.borderColor = 'var(--field-success, #10B981)';
  return s;
}
const hasValue = (s: State) => ['filled', 'disabled', 'readonly', 'error', 'warning', 'success'].includes(s);
const MSG: Partial<Record<State, { icon: typeof Info; text: string; color: string }>> = {
  error: { icon: AlertCircle, text: 'Subject is required.', color: 'var(--field-error-text, #DC2626)' },
  warning: { icon: AlertTriangle, text: 'This name is used by 2 other tasks.', color: 'var(--field-warning-text, #B45309)' },
  success: { icon: CheckCircle2, text: 'Looks good.', color: 'var(--field-success-text, #047857)' },
  help: { icon: Info, text: 'Shown to the requester.', color: 'var(--field-help-text, #64748B)' },
};

function Cell({ kind, state }: { kind: (typeof KINDS)[number]; state: State }) {
  const st = look(state); const v = hasValue(state); const m = MSG[state];
  const words = <span className="truncate" style={{ color: v ? (state === 'disabled' ? st.color : V.text) : V.placeholder }}>{v ? kind.value : kind.placeholder}</span>;
  const box = 'flex w-full items-center justify-between gap-2 rounded border px-3 text-[12px]';
  return (
    <div>
      {kind.id === 'area'
        ? <div className="h-[64px] w-full rounded border px-3 py-2 text-[12px]" style={st}>{words}</div>
        : <div className={`${box} h-8`} style={st}>
            {words}
            {state === 'disabled' && kind.id === 'text' && <Lock size={12} style={{ color: st.color }} />}
            {kind.id === 'select' && <ChevronDown size={14} style={{ color: 'var(--detail-text-muted, #7B8FA5)', opacity: state === 'disabled' ? 0.5 : 1 }} />}
            {kind.id === 'date' && <CalendarDays size={14} style={{ color: 'var(--detail-text-muted, #7B8FA5)', opacity: state === 'disabled' ? 0.5 : 1 }} />}
          </div>}
      <div className="mt-1 flex h-4 items-center gap-1 text-[11px]" style={{ color: m?.color }}>
        {m && <><m.icon size={12} className="flex-shrink-0" /><span className="truncate">{m.text}</span></>}
      </div>
    </div>
  );
}

export function FieldStatesPage() {
  const [txt, setTxt] = useState('');
  const [sel, setSel] = useState<string[]>([]);
  const [date, setDate] = useState('');
  const label = 'text-[12px] font-medium';
  return (
    <div className="h-full overflow-auto pb-16 bg-[color:var(--page-background-color,#fff)] px-6 py-5">
      <h1 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Field states</h1>
      <p className="mt-1 text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">Every state of every form field, side by side. The last row is the real fields: click into them to feel focus, and open the dropdown and date picker to see the popup colour.</p>

      <div className="mt-5 overflow-x-auto">
        <table className="border-separate border-spacing-x-3 border-spacing-y-2">
          <thead>
            <tr>
              <th className="w-[110px]" />
              {STATES.map((s) => (
                <th key={s.id} className="w-[190px] text-left align-bottom">
                  <div className={label} style={{ color: 'var(--field-label, var(--detail-text,#364658))' }}>{s.name}</div>
                  <div className="text-[11px] font-normal text-[color:var(--detail-text-muted,#7B8FA5)]">{s.note}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {KINDS.map((k) => (
              <tr key={k.id}>
                <td className="pr-2 align-top pt-2 text-[12px] font-medium text-[color:var(--detail-text,#364658)]">{k.name}</td>
                {STATES.map((s) => <td key={s.id} className="align-top"><Cell kind={k} state={s.id} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-8 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Label and required star</h2>
      <div className="mt-2 flex items-center gap-1 text-[12px]" style={{ color: 'var(--field-label, var(--detail-text,#364658))' }}>
        Subject <span style={{ color: 'var(--field-required, #EF4444)' }}>*</span>
      </div>


      <h2 className="mt-8 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Toasts</h2>
      <p className="mt-1 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">Each button fires that tone, top right. The second row adds a description line.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]" onClick={() => toast.success('Changes saved successfully')}>Success</button>
        <button className="rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]" onClick={() => toast.error('Could not save the task')}>Danger</button>
        <button className="rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]" onClick={() => toast.warning('Two tasks share this name')}>Warning</button>
        <button className="rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]" onClick={() => toast.info('A new version is available')}>Info</button>
        <button className="rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]" onClick={() => toast('Link copied')}>Neutral</button>
        <button className="rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]" onClick={() => toast.loading('Saving changes…', { duration: 3000 })}>Loading</button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button className="rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]" onClick={() => toast.success('Domain verified', { description: 'portal.acmehealth.com now serves the branded portal.' })}>Success + description</button>
        <button className="rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]" onClick={() => toast.error('Upload failed', { description: 'The file is larger than 10 MB.' })}>Danger + description</button>
        <button className="rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]" onClick={() => toast.warning('SLA at risk', { description: 'INC-32 is due in 30 minutes.' })}>Warning + description</button>
        <button className="rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]" onClick={() => toast.info('Sync scheduled', { description: 'Warranty data will refresh at 02:00.' })}>Info + description</button>
        <button className="rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 py-1.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]" onClick={() => toast('Draft kept', { description: 'You can finish it later from My drafts.' })}>Neutral + description</button>
      </div>
      <h2 className="mt-8 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Try it — the real fields</h2>
      <div className="mt-3 grid max-w-[900px] grid-cols-3 gap-4">
        <div><div className="mb-1.5 text-[12px]" style={{ color: 'var(--field-label, var(--detail-text,#364658))' }}>Subject</div>
          <input className={inputCls} placeholder="Enter task subject" value={txt} onChange={(e) => setTxt(e.target.value)} /></div>
        <div><div className="mb-1.5 text-[12px]" style={{ color: 'var(--field-label, var(--detail-text,#364658))' }}>Assignee</div>
          <RuleSelect value={sel} onChange={setSel} options={['Unassigned', 'John Doe', 'Sarah Smith', 'Michael Chen', 'Emily Rodriguez'].map((n) => ({ value: n, label: n }))} /></div>
        <div><div className="mb-1.5 text-[12px]" style={{ color: 'var(--field-label, var(--detail-text,#364658))' }}>Start date</div>
          <DateField value={date} onChange={setDate} mode="datetime" className="h-8 !py-0 !text-[12px] !rounded" /></div>
      </div>
    </div>
  );
}
