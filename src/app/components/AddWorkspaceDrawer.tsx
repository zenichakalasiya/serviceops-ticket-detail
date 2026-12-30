import { useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Check, ChevronRight, X } from 'lucide-react';
import { toast } from 'sonner';
import { ErrorText, FieldLabel, inputCls, RuleSelect } from './FormRuleControls';
import { useWorkspaces, workspaceStore } from './workspaceStore';
import { TYPE_ICON, WORKSPACE_PEOPLE, WORKSPACE_TEMPLATES } from './workspaceTemplates';
import type { WorkspaceTemplate } from './workspaceTemplates';

/* Add Workspace — PMG's two steps (template, then details) in the product's create drawer: the same 840px
 * and the same step trail as Create Support Portal. Closes from X or Cancel only, so a click outside
 * never throws away a half-filled form. */

const MAX_NAME = 64;
const MAX_DESC = 255;
const field = `${inputCls} !text-[13px]`;
const initials = (n: string) => n.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
const PEOPLE = WORKSPACE_PEOPLE.map((n) => ({ value: n, label: n, avatar: { initials: initials(n), color: '#3D8BD0' } }));

const secondary = 'inline-flex h-9 items-center gap-1.5 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-4 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]';
const primary = 'inline-flex h-9 items-center rounded bg-[color:var(--primary-button-bg,#3D8BD0)] px-4 text-[13px] font-medium text-[color:var(--primary-button-text,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3478B5)] disabled:cursor-not-allowed disabled:opacity-50';

function Included({ t }: { t: WorkspaceTemplate }) {
  const head = 'mb-1.5 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]';
  const body = 'text-[13px] leading-[1.6] text-[color:var(--detail-text,#364658)]';
  return (
    <section aria-live="polite" className="mt-5 rounded-lg bg-[color:var(--detail-surface,#F9FAFB)] p-4">
      <h4 className="text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">{t.type === 'General' ? 'Starts blank' : `What the ${t.title} template adds`}</h4>
      {t.type === 'General' ? (
        <p className={`mt-1.5 ${body}`}>Nothing is added for you. You create the service catalog, technician groups and knowledge articles.</p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-3 gap-5">
            <div><p className={head}>Service catalog</p><p className={body}>{t.services} services{t.categories.length > 0 && ` in ${t.categories.length} categories`}</p></div>
            <div><p className={head}>Technician groups</p><p className={body}>{t.groups.length} groups</p></div>
            <div><p className={head}>Knowledge</p><p className={body}>{t.articles} draft articles</p></div>
          </div>
          <div className="mt-3 space-y-3 border-t border-[color:var(--detail-border-soft,#E5E7EB)] pt-3">
            {t.categories.length > 0 && <div><p className={head}>Service categories</p><p className={body}>{t.categories.join(' · ')}</p></div>}
            <div><p className={head}>Groups</p><p className={body}>{t.groups.join(' · ')}</p></div>
          </div>
          <p className="mt-3 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">You can change all of this later.</p>
        </>
      )}
    </section>
  );
}

export function AddWorkspaceDrawer({ onClose }: { onClose: () => void }) {
  const all = useWorkspaces();
  const [step, setStep] = useState<1 | 2>(1);
  const [tpl, setTpl] = useState<WorkspaceTemplate | null>(null);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [admins, setAdmins] = useState<string[]>([]);
  const [tried, setTried] = useState(false);

  const taken = (n: string) => all.some((w) => w.name.trim().toLowerCase() === n.trim().toLowerCase());
  /** The template's own name, unless a workspace already has it. */
  const suggested = (t: WorkspaceTemplate | null) => (t && t.name && !taken(t.name) ? t.name : '');

  const pick = (t: WorkspaceTemplate) => {
    // A name the admin typed is kept; only an untouched suggestion follows the template.
    if (!name.trim() || name === suggested(tpl)) setName(suggested(t));
    setTpl(t);
  };

  const nameError = !name.trim() ? 'Enter a workspace name' : taken(name) ? 'A workspace with this name already exists' : '';
  const adminError = admins.length === 0 ? 'Choose at least one Workspace Admin' : '';

  const create = () => {
    setTried(true);
    if (!tpl || nameError || adminError) return;
    workspaceStore.add({ name: name.trim(), type: tpl.type, description: desc.trim(), admins });
    toast.success(`${name.trim()} created`, { description: 'It is in Setup. Employees can’t see it until you make it live.' });
    onClose();
  };

  const trail = (n: 1 | 2, title: string) => {
    const on = step === n;
    const back = n === 1 && step === 2;
    return (
      <button type="button" disabled={!back} aria-current={on ? 'step' : undefined} onClick={() => setStep(1)}
        className={`rounded px-1.5 py-0.5 text-[13px] transition-colors ${on ? 'font-semibold text-[color:var(--detail-accent,#3D8BD0)]' : back ? 'text-[color:var(--detail-text-muted,#7B8FA5)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-text,#364658)]' : 'cursor-default text-[color:var(--detail-text-faint,#9CA3AF)]'}`}
      >{title}</button>
    );
  };

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex justify-end bg-black/40">
      <div role="dialog" aria-modal="true" aria-labelledby="ws-add-title" className="flex h-full w-[840px] max-w-[96vw] flex-col overflow-hidden bg-[color:var(--page-background-color,#fff)] shadow-[0_0_40px_rgba(16,24,40,0.18)]">
        <div className="flex flex-shrink-0 items-center gap-3 border-b border-[color:var(--detail-border,#E5E7EB)] px-5 py-3.5">
          <h2 id="ws-add-title" className="flex-1 text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Add Workspace</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="flex size-8 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)]"><X size={18} /></button>
        </div>
        <div className="flex flex-shrink-0 items-center gap-1.5 border-b border-[color:var(--detail-border,#E5E7EB)] px-3.5 py-2.5">
          {trail(1, 'Choose a template')}
          <ChevronRight size={13} className="flex-shrink-0 text-[color:var(--detail-text-faint,#9CA3AF)]" />
          {trail(2, 'Workspace details')}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {step === 1 ? (
            <>
              <div role="radiogroup" aria-label="Template" className="grid grid-cols-3 gap-3">
                {WORKSPACE_TEMPLATES.map((t) => {
                  const on = tpl?.type === t.type;
                  const Icon = TYPE_ICON[t.type];
                  return (
                    <button key={t.type} type="button" role="radio" aria-checked={on} onClick={() => pick(t)}
                      className={`relative flex flex-col items-start rounded-lg border p-4 text-left transition-colors ${t.type === 'General' && !on ? 'border-dashed' : ''} ${on ? 'border-[color:var(--detail-accent,#3D8BD0)] shadow-[inset_0_0_0_1px_var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--default-button-border,#DFE5ED)] hover:border-[color:var(--border-color-hover,#B6C2D5)]'}`}
                    >
                      {on && <span className="absolute right-3 top-3 flex size-5 items-center justify-center rounded-full bg-[color:var(--primary-button-bg,#3D8BD0)] text-[color:var(--primary-button-text,#fff)]"><Check size={12} strokeWidth={3} /></span>}
                      <span className="flex size-9 items-center justify-center rounded bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text-secondary,#64748B)]"><Icon size={18} /></span>
                      <span className="mt-3 text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">{t.title}</span>
                      <span className="mt-1 text-[12px] font-normal leading-[1.5] text-[color:var(--detail-text-muted,#7B8FA5)]">{t.desc}</span>
                    </button>
                  );
                })}
              </div>
              {tpl && <Included t={tpl} />}
            </>
          ) : (
            <div className="space-y-5">
              <div>
                <FieldLabel required>Workspace Name</FieldLabel>
                <input autoFocus aria-label="Workspace Name" value={name} maxLength={MAX_NAME} onChange={(e) => setName(e.target.value)} placeholder={tpl?.type === 'IT' ? 'e.g. IT Europe' : 'e.g. Marketing'} className={field} />
                <ErrorText>{tried ? nameError : name.trim() && taken(name) ? nameError : ''}</ErrorText>
              </div>
              <div>
                <FieldLabel>What does this team handle?</FieldLabel>
                <textarea aria-label="What does this team handle?" value={desc} maxLength={MAX_DESC} rows={3} onChange={(e) => setDesc(e.target.value)} placeholder={tpl && tpl.type !== 'General' ? `e.g. ${tpl.desc}` : 'e.g. Campaigns, events and brand requests'} className={`${field} !h-auto resize-none py-2 leading-[1.5]`} />
                <p className="mt-1 text-right text-[11px] tabular-nums text-[color:var(--detail-text-muted,#7B8FA5)]">{desc.length}/{MAX_DESC}</p>
              </div>
              <div>
                <FieldLabel required>Workspace Admins</FieldLabel>
                <RuleSelect multi searchable value={admins} options={PEOPLE} onChange={setAdmins} placeholder="Select technicians" invalid={tried && !!adminError} className="!rounded" />
                <ErrorText>{tried ? adminError : ''}</ErrorText>
                <p className="mt-1.5 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">They manage this workspace’s team, settings and requests.</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-shrink-0 items-center gap-2 border-t border-[color:var(--detail-border,#E5E7EB)] px-5 py-3">
          {step === 2 && <button type="button" onClick={() => setStep(1)} className={`${secondary} !px-3.5`}><ArrowLeft size={15} /> Back</button>}
          <span className="flex-1" />
          <button type="button" onClick={onClose} className={secondary}>Cancel</button>
          {step === 1
            ? <button type="button" disabled={!tpl} onClick={() => setStep(2)} className={primary}>Continue</button>
            : <button type="button" onClick={create} className={primary}>Create Workspace</button>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
