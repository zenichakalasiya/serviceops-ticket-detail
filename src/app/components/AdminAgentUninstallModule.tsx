import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Check, Copy, Eye, EyeOff, ExternalLink, KeyRound, RefreshCw, TimerReset } from 'lucide-react';
import { toast } from 'sonner';
import { ErrorText, FieldLabel, ToggleSwitch, inputCls } from './FormRuleControls';

/* Admin › Discovery And Agents › Agent › Agent Uninstallation Settings (Zeni, 11 Dec 2026).
   From PMG's agent-protection-settings.html: one switch protects every agent against being uninstalled;
   while on, the admin picks HOW an uninstall is authorised — a time-based passcode (auto-generated,
   valid 2 hours) or one static password for every agent. Laid out in the mailbox form's grey section
   panels (Zeni's reference): title + one line, then the fields. 4px controls, product switch. */

type Mode = 'passcode' | 'static';
const TTL = 2 * 60 * 60;

const genCode = () => Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)).join('');
const fmt = (s: number) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');
const strong = (p: string) => p.length >= 12 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);

const T = 'text-[color:var(--detail-text,#364658)]';
const MUTED = 'text-[color:var(--detail-text-muted,#7B8FA5)]';

function Section({ title, sub, right, children, plain }: { title: string; sub?: string; right?: ReactNode; children?: ReactNode; /** No grey panel: the sections that appear once protection is on are a title + one line (Zeni). */ plain?: boolean }) {
  return (
    <section className={plain ? "pt-2" : "rounded-lg bg-[color:var(--detail-surface,#F7F9FC)] p-5"}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className={`text-[14px] font-semibold ${T}`}>{title}</h2>
          {sub && <p className={`mt-0.5 text-[12px] ${MUTED}`}>{sub}</p>}
        </div>
        {right}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </section>
  );
}

function ModeCard({ on, onPick, icon, title, desc }: { on: boolean; onPick: () => void; icon: ReactNode; title: string; desc: string }) {
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={on}
      className={'flex w-full items-start gap-3 rounded border bg-[color:var(--page-background-color,#fff)] p-4 text-left transition-colors ' +
        (on ? 'border-[color:var(--detail-accent,#3D8BD0)] ring-1 ring-[color:var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--detail-border,#DFE5ED)] hover:border-[color:var(--border-color-hover,#B8C4D2)]')}
    >
      <span className={'flex size-8 shrink-0 items-center justify-center rounded ' + (on ? 'bg-[color:var(--blue-10,#E6F1FB)] text-[color:var(--detail-accent,#3D8BD0)]' : 'bg-[color:var(--detail-pill-bg,#F1F5F9)] ' + MUTED)}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className={`block text-[13px] font-medium ${T}`}>{title}</span>
        <span className={`mt-0.5 block text-[12px] leading-[1.5] ${MUTED}`}>{desc}</span>
      </span>
      <span className={'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border ' +
        (on ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--border-color-hover,#B8C4D2)]')}>
        {on && <span className="size-1.5 rounded-full bg-[color:var(--on-fill,#fff)]" />}
      </span>
    </button>
  );
}

function PasswordField({ label, value, onChange, error, placeholder }: { label: string; value: string; onChange: (v: string) => void; error?: string; placeholder: string }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <FieldLabel required>{label}</FieldLabel>
      <div className="relative">
        <input type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          className={inputCls + ' pr-9' + (error ? ' !border-[color:var(--red-50,#F25C4E)]' : '')} />
        <button type="button" onClick={() => setShow((v) => !v)} title={show ? 'Hide password' : 'Show password'}
          className={`absolute right-1 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded ${MUTED} hover:bg-[color:var(--dropdown-hover-background,#F3F4F6)]`}>
          {show ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      </div>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

/* ── The 2-hour passcode timer — four looks to compare (Zeni, 11 Dec 2026). Mobbin refs: digits in their own boxes
   (Stripe, Base44), a plain "new code in 00:29" line (Expensify, Zara). Last 10 minutes turn amber. ── */
type TimerUi = 't1' | 't2' | 't3' | 't4';
const TIMER_UIS: TimerUi[] = ['t1', 't2', 't3', 't4'];

function CodeBoxes({ code, size = 'md' }: { code: string; size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-12 w-10 text-[22px]' : 'h-10 w-9 text-[18px]';
  return (
    <div className="flex items-center gap-1.5">
      {code.split('').map((d, i) => (
        <span key={i} className="contents">
          {i === 3 && <span className="mx-1 h-px w-2.5 bg-[color:var(--border-color-hover,#B8C4D2)]" />}
          <span className={`flex items-center justify-center rounded border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] font-mono font-semibold ${box} ${T}`}>{d}</span>
        </span>
      ))}
    </div>
  );
}

function CopyBtn({ code }: { code: string }) {
  return (
    <button onClick={() => { navigator.clipboard?.writeText(code).catch(() => {}); toast.success('Passcode copied'); }} title="Copy passcode"
      className={`flex size-8 shrink-0 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] ${MUTED} hover:bg-[color:var(--dropdown-hover-background,#F3F4F6)]`}><Copy size={14} /></button>
  );
}

function PasscodeTimer({ ui, code, left }: { ui: TimerUi; code: string; left: number }) {
  const low = left <= 10 * 60;
  const tone = low ? 'var(--orange-60,#D97706)' : 'var(--detail-accent,#3D8BD0)';
  const toneText = low ? 'text-[color:var(--orange-60,#D97706)]' : T;
  const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
  const pct = left / TTL;
  const card = 'rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)]';

  /* T1 — Ring: the code beside a ring that empties over 2 hours, time in its centre. */
  if (ui === 't1') {
    const R = 30, C = 2 * Math.PI * R;
    return (
      <div className={`${card} flex flex-wrap items-center gap-6 px-5 py-4`}>
        <div className="relative size-[76px] shrink-0">
          <svg viewBox="0 0 76 76" className="size-full -rotate-90">
            <circle cx="38" cy="38" r={R} fill="none" stroke="var(--detail-border,#E5E7EB)" strokeWidth="6" />
            <circle cx="38" cy="38" r={R} fill="none" stroke={tone} strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} className="transition-[stroke-dashoffset] duration-1000 ease-linear" />
          </svg>
          <span className={`absolute inset-0 flex flex-col items-center justify-center font-mono text-[12px] font-semibold ${toneText}`}>{h}:{String(m).padStart(2, '0')}<span className={`font-sans text-[10px] font-normal ${MUTED}`}>left</span></span>
        </div>
        <div className="min-w-0">
          <CodeBoxes code={code} />
          <p className={`mt-2 text-[12px] ${MUTED}`}>A new passcode is generated in <span className={`font-mono font-medium ${toneText}`}>{fmt(left)}</span></p>
        </div>
        <div className="ml-auto"><CopyBtn code={code} /></div>
      </div>
    );
  }

  /* T2 — Big clock: hours · minutes · seconds as three large tiles, the code on the left. */
  if (ui === 't2') {
    const tile = (n: number, l: string) => (
      <div className="flex flex-col items-center">
        <span className={`flex h-12 w-14 items-center justify-center rounded bg-[color:var(--detail-surface,#F7F9FC)] font-mono text-[24px] font-semibold ${toneText}`}>{String(n).padStart(2, '0')}</span>
        <span className={`mt-1 text-[11px] ${MUTED}`}>{l}</span>
      </div>
    );
    return (
      <div className={`${card} flex flex-wrap items-center gap-6 px-5 py-4`}>
        <div>
          <p className={`mb-2 text-[11px] font-semibold uppercase tracking-wide ${MUTED}`}>Passcode</p>
          <div className="flex items-center gap-3"><CodeBoxes code={code} /><CopyBtn code={code} /></div>
        </div>
        <div className="ml-auto">
          <p className={`mb-2 text-[11px] font-semibold uppercase tracking-wide ${MUTED}`}>Expires in</p>
          <div className="flex items-start gap-1.5">{tile(h, 'hrs')}<span className={`pt-2.5 text-[20px] ${MUTED}`}>:</span>{tile(m, 'min')}<span className={`pt-2.5 text-[20px] ${MUTED}`}>:</span>{tile(s, 'sec')}</div>
        </div>
      </div>
    );
  }

  /* T3 — Steps: the 2 hours as 8 blocks of 15 minutes; spent blocks go grey. Easy to read at a glance. */
  if (ui === 't3') {
    const blocks = 8, spentF = (1 - pct) * blocks;
    return (
      <div className={`${card} px-5 py-4`}>
        <div className="flex flex-wrap items-center gap-4">
          <CodeBoxes code={code} size="lg" />
          <CopyBtn code={code} />
          <div className="ml-auto text-right">
            <p className={`font-mono text-[20px] font-semibold ${toneText}`}>{fmt(left)}</p>
            <p className={`text-[11px] ${MUTED}`}>until a new passcode</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-8 gap-1">
          {Array.from({ length: blocks }, (_, i) => {
            const fill = Math.max(0, Math.min(1, i + 1 - spentF));
            return (
              <div key={i} className="h-1.5 overflow-hidden rounded-sm bg-[color:var(--detail-border,#E5E7EB)]">
                <div className="ml-auto h-full transition-[width] duration-1000 ease-linear" style={{ width: `${fill * 100}%`, background: tone }} />
              </div>
            );
          })}
        </div>
        <div className={`mt-1 flex justify-between text-[10px] ${MUTED}`}><span>Generated</span><span>1 h</span><span>Expires</span></div>
      </div>
    );
  }

  /* T4 — Status chip: one quiet line, Expensify-style. The time sits in a tinted pill beside the code. */
  return (
    <div className={`${card} flex flex-wrap items-center gap-4 px-5 py-4`}>
      <CodeBoxes code={code} />
      <CopyBtn code={code} />
      <span className={'ml-auto inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[13px] font-medium ' +
        (low ? 'bg-[color:var(--detail-tag-warning-bg,#FFF7ED)] text-[color:var(--detail-tag-warning-text,#B45309)]' : 'bg-[color:var(--blue-10,#E6F1FB)] text-[color:var(--detail-accent,#3D8BD0)]')}>
        <TimerReset size={16} /> Expires in <span className="font-mono text-[16px] font-semibold leading-none">{fmt(left)}</span>
      </span>
    </div>
  );
}

export function AdminAgentUninstallModule() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>('passcode');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [tried, setTried] = useState(false);
  const [code, setCode] = useState(genCode);
  const [left, setLeft] = useState(TTL);
  const [dirty, setDirty] = useState(false);

  const timerUi: TimerUi = 't4'; // T4 FINAL (Zeni, 11 Dec 2026): the 'Expires in' chip. T1–T3 stay built in PasscodeTimer.
  const live = enabled && mode === 'passcode';
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setLeft((s) => {
      if (s <= 1) { setCode(genCode()); return TTL; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [live]);

  const touch = <A,>(fn: (a: A) => void) => (a: A) => { fn(a); setDirty(true); };

  const pwErr = mode === 'static' && (tried || pw) && !strong(pw)
    ? 'At least 12 characters, with an upper case and a lower case letter, a number and a special character.' : undefined;
  const pw2Err = mode === 'static' && (tried || pw2) && pw2 !== pw ? 'Passwords do not match.' : undefined;

  const save = () => {
    setTried(true);
    if (enabled && mode === 'static' && (!strong(pw) || pw !== pw2)) { toast.error('Fix the password before saving.'); return; }
    setDirty(false);
    toast.success(enabled ? 'Agent uninstallation protection saved' : 'Agent uninstallation protection turned off');
  };
  const cancel = () => { setEnabled(false); setMode('passcode'); setPw(''); setPw2(''); setTried(false); setDirty(false); };

  return (
    <div className="px-4 pb-10 pt-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className={`text-[16px] font-semibold ${T}`}>Agent Uninstallation Settings</h1>
          <p className={`mt-1 text-[13px] leading-[1.6] ${MUTED}`}>
            Prevent unauthorized uninstallation and tampering of ServiceOps agents.{' '}
            <button onClick={() => toast.success('Opening the documentation')}
              className="inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">View Docs <ExternalLink size={12} /></button>
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button onClick={cancel} disabled={!dirty}
            className={`h-8 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-4 text-[13px] font-medium ${T} hover:bg-[color:var(--dropdown-hover-background,#F3F4F6)] disabled:opacity-50`}>Cancel</button>
          <button onClick={save} disabled={!dirty}
            className="h-8 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] px-4 text-[13px] font-medium text-[color:var(--primary-button-text,#fff)] hover:bg-[color:var(--primary-button-hover-bg,#2E6BA4)] disabled:opacity-50">Save</button>
        </div>
      </div>

      <div className="mt-6 max-w-[1040px] space-y-4">
        <Section
          title="Uninstallation protection"
          sub={enabled ? 'An agent can only be removed with the passcode or password set below.' : 'Off: anyone with local admin rights can uninstall the agent.'}
          right={<ToggleSwitch size="lg" on={enabled} onChange={touch(setEnabled)} title={enabled ? 'Turn off protection' : 'Turn on protection'} />}
        />

        {enabled && (
          <Section plain title="Authorization mode">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <ModeCard on={mode === 'passcode'} onPick={() => touch(setMode)('passcode')} icon={<TimerReset size={18} />}
                title="Time-based passcode" desc="Auto-generated, valid for 2 hours, then regenerated. Safest for most teams." />
              <ModeCard on={mode === 'static'} onPick={() => touch(setMode)('static')} icon={<KeyRound size={18} />}
                title="Static password" desc="One password for all agents. Easier to share, but it does not expire." />
            </div>
          </Section>
        )}

        {enabled && mode === 'passcode' && (
          <Section plain title="Current passcode" sub="Share this with the technician who needs to uninstall. It works on every agent until it expires.">
            <PasscodeTimer ui={timerUi} code={code} left={left} />
          </Section>
        )}

        {enabled && mode === 'static' && (
          <Section plain title="Uninstall password">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <PasswordField label="Password" value={pw} onChange={touch(setPw)} error={pwErr} placeholder="Enter a password" />
              <PasswordField label="Confirm password" value={pw2} onChange={touch(setPw2)} error={pw2Err} placeholder="Enter it again" />
            </div>
            {!pwErr && pw && strong(pw) && (
              <p className="mt-2 inline-flex items-center gap-1 text-[12px] text-[color:var(--detail-tag-success-text,#16A34A)]"><Check size={13} /> Strong password</p>
            )}
            {!pw && <p className={`mt-2 text-[12px] ${MUTED}`}>At least 12 characters, with an upper case and a lower case letter, a number and a special character.</p>}
          </Section>
        )}
      </div>
    </div>
  );
}
