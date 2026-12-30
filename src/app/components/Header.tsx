import { useOpenCreatePage } from './createFormStore';
import { FORM_STEPS } from './createFormSteps';
import { setCreateFormUi, useCreateFormUi, useExtraCreateOpen } from './createFormUi';
import type { CreateFormUi } from './createFormUi';
import { Plus, Calendar, Bell, Settings, Keyboard, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CURRENT_USER, CURRENT_USER_INITIALS } from './technicianRoster';
import svgPaths from "../../imports/svg-vmnsig04gh";
import { GlobalSearchButton } from './GlobalSearch';
import { openGlobalShortcuts } from './shortcutContext';
import { ProfileMenu } from './ProfileMenu';
import { CreateMenuButton } from './CreateMenuButton';
import { setRelease, useFormRuleRelease } from './formRuleRelease';
import { setComplianceRuleUi, useComplianceRuleUi } from './complianceRuleUi';
import { setLifecycleSyncUi, useLifecycleSyncUi } from './lifecycleSyncUi';
import { LICENCES, setLicence, useLicence } from './edge/edgeLicence';
import { setUncheckedRuleUi, useUncheckedRuleUi } from './complianceUncheckedRuleUi';
import { setVmCveUi, setVmEpColUi, setVmEpUi, setVmFunnelUi, setVmKpiUi, setVmKpiSet, useVmKpiSet, useVmCveUi, useVmEpColUi, useVmEpUi, useVmFunnelUi, useVmKpiUi, VM_CVE_UIS, VM_EPCOL_UIS, VM_EP_UIS, VM_FUNNEL_UIS, VM_KPI_UIS, FINAL_KPI } from './vm/vmCveUi';
import { BUILDERS, setFormStudioUi, useFormStudioUi } from './formStudioUi';
import { formModuleBySlug } from './formStudioData';
import { DEPLOY_POLICY_UI_TIPS, setDeployPolicyUi, useDeployPolicyUi } from './deploymentPolicyUi';
import { setWorkflowUi, useWorkflowUi, useWorkflowHistoryUi, setWorkflowHistoryUi } from './workflow/workflowUi';
import { AI_GLOWS, AI_PILLS, AI_THEMES, setAiPill, setAiTheme, useAiPill, useAiTheme, AI_PANELS, AI_PLACEMENTS, setAiGlow, setAiPanel, setAiPlacement, useAiGlow, useAiPanel, useAiPlacement } from './iris/aiPlacementUi';
import { AiSparkle } from './AiSparkle';
import { Tooltip as AiTip, TooltipTrigger as AiTipTrigger, TooltipContent as AiTipContent } from './ui/tooltip';

/** Where the global AI chat opens from — V1…V5 to compare (Zeni, 17 Dec 2026). See iris/aiPlacementUi.ts. */
function AiPlacementSwitch() {
  const v = useAiPlacement();
  return (
    <div className="pill-track" title="AI chat placement">
      {AI_PLACEMENTS.map((p) => (
        <AiTip key={p.id}>
          <AiTipTrigger asChild>
            <button type="button" aria-pressed={v === p.id} onClick={() => setAiPlacement(p.id)}>{p.id.toUpperCase()}</button>
          </AiTipTrigger>
          <AiTipContent side="bottom">{p.id.toUpperCase()} · {p.tip}</AiTipContent>
        </AiTip>
      ))}
    </div>
  );
}

/** V1 only: the gradient around the chat panel, G1…G6 (Zeni, 17 Dec 2026). */
function AiGlowSwitch() {
  const v = useAiPlacement();
  const g = useAiGlow();
  if (v !== 'v1') return null;
  return (
    <div className="pill-track" title="Gradient around the AI chat">
      {AI_GLOWS.map((o) => (
        <AiTip key={o.id}>
          <AiTipTrigger asChild>
            <button type="button" aria-pressed={g === o.id} onClick={() => setAiGlow(o.id)}>{o.id.toUpperCase()}</button>
          </AiTipTrigger>
          <AiTipContent side="bottom">{o.id.toUpperCase()} · {o.tip}</AiTipContent>
        </AiTip>
      ))}
    </div>
  );
}

/** The chat panel's AI theme, T0…T4, V1 only (Zeni, 21 Dec 2026). */
function AiThemeSwitch() {
  const v = useAiPlacement();
  const t = useAiTheme();
  if (v !== 'v1') return null;
  return (
    <div className="pill-track" title="AI theme of the chat panel">
      {AI_THEMES.map((o) => (
        <AiTip key={o.id}>
          <AiTipTrigger asChild>
            <button type="button" aria-pressed={t === o.id} onClick={() => setAiTheme(o.id)}>{o.id.toUpperCase()}</button>
          </AiTipTrigger>
          <AiTipContent side="bottom">{o.id.toUpperCase()} · {o.tip}</AiTipContent>
        </AiTip>
      ))}
    </div>
  );
}

/** The small floating chat box's look, S1…S5, V1 only (Zeni, 21 Dec 2026). */
function AiPillSwitch() {
  const v = useAiPlacement();
  const p = useAiPill();
  if (v !== 'v1') return null;
  return (
    <div className="pill-track" title="Look of the small AI chat box">
      {AI_PILLS.map((o) => (
        <AiTip key={o.id}>
          <AiTipTrigger asChild>
            <button type="button" aria-pressed={p === o.id} onClick={() => setAiPill(o.id)}>{o.id.toUpperCase()}</button>
          </AiTipTrigger>
          <AiTipContent side="bottom">{o.id.toUpperCase()} · {o.tip}</AiTipContent>
        </AiTip>
      ))}
    </div>
  );
}

/** The chat panel's look, P1…P4, every option (Zeni, 18 Dec 2026). */
function AiPanelSwitch() {
  const p = useAiPanel();
  return (
    <div className="pill-track" title="AI chat panel look">
      {AI_PANELS.map((o) => (
        <AiTip key={o.id}>
          <AiTipTrigger asChild>
            <button type="button" aria-pressed={p === o.id} onClick={() => setAiPanel(o.id)}>{o.id.toUpperCase()}</button>
          </AiTipTrigger>
          <AiTipContent side="bottom">{o.id.toUpperCase()} · {o.tip}</AiTipContent>
        </AiTip>
      ))}
    </div>
  );
}

/** V2: Ask AI in the top bar. The chat first opens as a floating card under the bar. */
function AskAiTopButton() {
  const v = useAiPlacement();
  if (v !== 'v2') return null;
  return (
    <button
      type="button"
      onClick={() => import('./iris/AiLauncher').then((m) => m.openForPlacement('v2'))}
      title="Ask AI (Ctrl+J)"
      className="flex h-8 items-center gap-1.5 rounded px-2.5 text-[13px] font-medium text-[color:var(--detail-text,#364658)]"
      style={{ background: 'linear-gradient(var(--page-background-color,#fff), var(--page-background-color,#fff)) padding-box, linear-gradient(90deg, rgba(76,177,254,.85) 0%, rgba(115,30,251,.85) 45%, rgba(249,17,227,.85) 100%) border-box', border: '1.5px solid transparent' }}
    >
      <AiSparkle size={15} /> Ask AI
    </button>
  );
}

/** Exported so the Support Portal preview renders the same mark the product header does. */
export function MotadataLogo() {
  return (
    <div className="h-[28.577px] w-[99.563px]">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 99.5625 28.5767">
        <g id="motadata logo">
          <path d={svgPaths.p2f2fe400} fill="url(#paint0_linear_1_3107)" id="Ellipse 1" />
          <path d={svgPaths.p2faf4780} fill="url(#paint1_linear_1_3107)" id="Path 1" />
          <path d={svgPaths.p47c1f00} fill="url(#paint2_linear_1_3107)" id="Path 2" />
          <path d={svgPaths.p3f5b3100} fill="url(#paint3_linear_1_3107)" id="Path 3" />
          <path d={svgPaths.p30a56e00} fill="url(#paint4_linear_1_3107)" id="Path 4" />
          <path d={svgPaths.p11a07200} fill="var(--fill-0, #363E50)" id="Path 5" />
          <path d={svgPaths.p1d114600} fill="var(--fill-0, #363E50)" id="Path 6" />
          <path d={svgPaths.p23a21000} fill="var(--fill-0, #363E50)" id="Path 7" />
          <path d={svgPaths.pff61c00} fill="var(--fill-0, #363E50)" id="Path 8" />
          <path d={svgPaths.p3a9a9100} fill="var(--fill-0, #363E50)" id="Path 9" />
          <path d={svgPaths.p310a3f00} fill="var(--fill-0, #363E50)" id="Path 10" />
          <path d={svgPaths.p1bbe2500} fill="var(--fill-0, #363E50)" id="Path 11" />
          <path d={svgPaths.p1d63eb80} fill="url(#paint5_linear_1_3107)" id="Path 12" />
          <path d={svgPaths.p2e79a972} fill="url(#paint6_linear_1_3107)" id="Ellipse 2" />
          <g id="Final">
            <path d={svgPaths.p3d83bd80} fill="var(--fill-0, #0F4F81)" id="Path 13" />
            <path d={svgPaths.pa18dc00} fill="var(--fill-0, var(--pal-cyan-50,#31BADA))" id="Path 14" />
            <path d={svgPaths.p69ff70} fill="var(--fill-0, #5FBD6C)" id="Path 15" />
          </g>
          <g id="Final-2">
            <path d={svgPaths.p10194350} fill="var(--fill-0, #0F4F81)" id="Path 16" />
          </g>
          <g id="Final-3">
            <path d={svgPaths.p272c60b2} fill="var(--fill-0, #0F4F81)" id="Path 17" />
            <path d={svgPaths.p3cd4aec0} fill="var(--fill-0, #1A81C4)" id="Path 18" />
          </g>
        </g>
        <defs>
          <linearGradient gradientUnits="userSpaceOnUse" id="paint0_linear_1_3107" x1="34.7424" x2="88.3066" y1="24.9025" y2="26.1903">
            <stop stopColor="#10122A" />
            <stop offset="0.03" stopColor="var(--indigo-100,#112849)" />
            <stop offset="0.09" stopColor="var(--cyan-80,#14578B)" />
            <stop offset="0.14" stopColor="var(--cyan-70,#1575B4)" />
            <stop offset="0.16" stopColor="var(--cyan-60,#1680C4)" />
            <stop offset="0.35" stopColor="var(--cyan-60,#1885C6)" />
            <stop offset="0.56" stopColor="var(--cyan-60,#1F92CB)" />
            <stop offset="0.79" stopColor="var(--cyan-50,#29A9D4)" />
            <stop offset="0.92" stopColor="var(--pal-cyan-50,#31BADA)" />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id="paint1_linear_1_3107" x1="34.8391" x2="88.3674" y1="25.0435" y2="26.3329">
            <stop stopColor="#10122A" />
            <stop offset="0.06" stopColor="var(--indigo-100,#112240)" />
            <stop offset="0.2" stopColor="var(--cyan-90,#134A79)" />
            <stop offset="0.35" stopColor="var(--cyan-60,#1680C4)" />
            <stop offset="0.46" stopColor="var(--cyan-60,#1C8DC9)" />
            <stop offset="0.65" stopColor="var(--cyan-50,#2CB0D6)" />
            <stop offset="0.7" stopColor="var(--pal-cyan-50,#31BADA)" />
            <stop offset="0.84" stopColor="var(--teal-60,#43BBAA)" />
            <stop offset="1" stopColor="var(--green-50,#59BC6E)" />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id="paint2_linear_1_3107" x1="34.3742" x2="87.916" y1="23.6192" y2="24.9146">
            <stop stopColor="#10122A" />
            <stop offset="0.06" stopColor="var(--indigo-100,#112240)" />
            <stop offset="0.2" stopColor="var(--cyan-90,#134A79)" />
            <stop offset="0.35" stopColor="var(--cyan-60,#1680C4)" />
            <stop offset="0.46" stopColor="var(--cyan-60,#1C8DC9)" />
            <stop offset="0.65" stopColor="var(--cyan-50,#2CB0D6)" />
            <stop offset="0.7" stopColor="var(--pal-cyan-50,#31BADA)" />
            <stop offset="0.84" stopColor="var(--teal-60,#43BBAA)" />
            <stop offset="1" stopColor="var(--green-50,#59BC6E)" />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id="paint3_linear_1_3107" x1="33.0731" x2="86.9829" y1="20.4169" y2="21.715">
            <stop stopColor="#10122A" />
            <stop offset="0.06" stopColor="var(--indigo-100,#112240)" />
            <stop offset="0.2" stopColor="var(--cyan-90,#134A79)" />
            <stop offset="0.35" stopColor="var(--cyan-60,#1680C4)" />
            <stop offset="0.46" stopColor="var(--cyan-60,#1C8DC9)" />
            <stop offset="0.65" stopColor="var(--cyan-50,#2CB0D6)" />
            <stop offset="0.7" stopColor="var(--pal-cyan-50,#31BADA)" />
            <stop offset="0.84" stopColor="var(--teal-60,#43BBAA)" />
            <stop offset="1" stopColor="var(--green-50,#59BC6E)" />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id="paint4_linear_1_3107" x1="25.4342" x2="79.3255" y1="15.0733" y2="16.3623">
            <stop stopColor="#10122A" />
            <stop offset="0.06" stopColor="var(--indigo-100,#112240)" />
            <stop offset="0.2" stopColor="var(--cyan-90,#134A79)" />
            <stop offset="0.35" stopColor="var(--cyan-60,#1680C4)" />
            <stop offset="0.46" stopColor="var(--cyan-60,#1C8DC9)" />
            <stop offset="0.65" stopColor="var(--cyan-50,#2CB0D6)" />
            <stop offset="0.7" stopColor="var(--pal-cyan-50,#31BADA)" />
            <stop offset="0.84" stopColor="var(--teal-60,#43BBAA)" />
            <stop offset="1" stopColor="var(--green-50,#59BC6E)" />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id="paint5_linear_1_3107" x1="-15.7663" x2="105.969" y1="11.326" y2="28.979">
            <stop stopColor="#10122A" />
            <stop offset="0.64" stopColor="var(--cyan-60,#1680C4)" />
            <stop offset="0.77" stopColor="var(--cyan-60,#1782C5)" />
            <stop offset="0.83" stopColor="var(--cyan-60,#1B8AC8)" />
            <stop offset="0.88" stopColor="var(--cyan-60,#2197CD)" />
            <stop offset="0.92" stopColor="var(--cyan-50,#29AAD4)" />
            <stop offset="0.95" stopColor="var(--pal-cyan-50,#31BADA)" />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id="paint6_linear_1_3107" x1="-16.1904" x2="105.383" y1="14.6839" y2="32.3007">
            <stop stopColor="#10122A" />
            <stop offset="0.09" stopColor="var(--indigo-100,#112849)" />
            <stop offset="0.31" stopColor="var(--cyan-80,#14578B)" />
            <stop offset="0.47" stopColor="var(--cyan-70,#1575B4)" />
            <stop offset="0.55" stopColor="var(--cyan-60,#1680C4)" />
            <stop offset="0.64" stopColor="var(--cyan-60,#1885C6)" />
            <stop offset="0.75" stopColor="var(--cyan-60,#1F92CB)" />
            <stop offset="0.86" stopColor="var(--cyan-50,#29A9D4)" />
            <stop offset="0.92" stopColor="var(--pal-cyan-50,#31BADA)" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/** V1 / V2 of the form-rule editor, beside the logo. Shown only on the form-rule screens. */
function FormRuleUiSwitch() {
  const [hash, setHash] = useState(() => location.hash);
  const [v, setV] = useState(() => { try { const s = localStorage.getItem('formRuleUi'); return s === 'v2' || s === 'v3' || s === 'v4' ? s : 'v1'; } catch { return 'v1'; } });
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    const t = window.setInterval(on, 500); // replaceState does not fire hashchange
    return () => { window.removeEventListener('hashchange', on); window.clearInterval(t); };
  }, []);
  if (!hash.startsWith('#/admin/request-form')) return null;
  const pick = (x: 'v1' | 'v2' | 'v3' | 'v4') => {
    setV(x);
    try { localStorage.setItem('formRuleUi', x); } catch { /* private mode */ }
    window.dispatchEvent(new Event('form-rule-ui'));
  };
  return (
    <div className="pill-track" title="Form rule editor version">
      <button type="button" aria-pressed={v === 'v1'} onClick={() => pick('v1')}>V1</button>
      <button type="button" aria-pressed={v === 'v2'} onClick={() => pick('v2')}>V2</button>
      <button type="button" aria-pressed={v === 'v3'} onClick={() => pick('v3')}>V3</button>
      <button type="button" aria-pressed={v === 'v4'} onClick={() => pick('v4')}>V4</button>
    </div>
  );
}

/** V1 / V2 of the Request Form screens (Zeni, 26 Oct 2026) — see formRuleRelease.ts. */
/* Admin › Workflow: V1 = the first port (Linear only) · V2 = the whole Linear + Node builder (10 Dec 2026). */
function WorkflowUiSwitch() {
  const [hash, setHash] = useState(() => location.hash);
  const v = useWorkflowUi();
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    const t = window.setInterval(on, 500);
    return () => { window.removeEventListener('hashchange', on); window.clearInterval(t); };
  }, []);
  if (!hash.startsWith('#/admin/workflow')) return null;
  return (
    <div className="pill-track" title="Workflow builder version">
      <button type="button" aria-pressed={v === 'v1'} onClick={() => setWorkflowUi('v1')}>V1</button>
      <button type="button" aria-pressed={v === 'v2'} onClick={() => setWorkflowUi('v2')}>V2</button>
    </div>
  );
}

/** History V1 | V2 — the workflow's version history: side drawer (V1) or full page (V2). Only while a workflow is open. */
function WorkflowHistoryUiSwitch() {
  const [hash, setHash] = useState(() => location.hash);
  const v = useWorkflowHistoryUi();
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    const t = window.setInterval(on, 500);
    return () => { window.removeEventListener('hashchange', on); window.clearInterval(t); };
  }, []);
  if (!/^#\/admin\/workflow\/[^/?]+/.test(hash)) return null;
  return (
    <div className="pill-track" title="Version history design">
      <button type="button" aria-pressed={v === 'v1'} onClick={() => setWorkflowHistoryUi('v1')}>History V1</button>
      <button type="button" aria-pressed={v === 'v2'} onClick={() => setWorkflowHistoryUi('v2')}>V2</button>
    </div>
  );
}

function FormRuleReleaseSwitch() {
  const [hash, setHash] = useState(() => location.hash);
  const v = useFormRuleRelease();
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    const t = window.setInterval(on, 500); // replaceState does not fire hashchange
    return () => { window.removeEventListener('hashchange', on); window.clearInterval(t); };
  }, []);
  /* Rules tab only: the Form Builder tab has its own Builder V1 | V2 (FormStudioUiSwitch), and this
     release never changed the builder. */
  if (!hash.startsWith('#/admin/request-form-rules')) return null;
  return (
    <div className="pill-track" title="Request Form version">
      <button type="button" aria-pressed={v === 'v1'} onClick={() => setRelease('v1')}>V1</button>
      <button type="button" aria-pressed={v === 'v2'} onClick={() => setRelease('v2')}>V2</button>
    </div>
  );
}

const BUILDER_TIPS = {
  v1: 'The old builder: custom fields on the left, form on the right',
  v2: 'New: custom fields on the right; click a field for its settings',
  v3: 'Inline + menu, configuration always open',
  v4: 'Drag fields from a Fields | Settings | Guide panel',
};

/** Builder V1 / V2 on every admin form page (Form Studio, 2 Nov 2026) — see formStudioUi.ts. */
function FormStudioUiSwitch() {
  const [hash, setHash] = useState(() => location.hash);
  const v = useFormStudioUi();
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    const t = window.setInterval(on, 500);
    return () => { window.removeEventListener('hashchange', on); window.clearInterval(t); };
  }, []);
  const slug = hash.slice('#/admin/'.length).split('/')[0];
  if (BUILDERS.length < 2 || !hash.startsWith('#/admin/') || slug.startsWith('request-form') || !formModuleBySlug(slug)) return null; // the Request form always uses the old builder (2 Dec 2026)
  return (
    <div className="flex items-center gap-2">
      <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">Builder</span>
      <div className="pill-track" title="Form builder version">
        {BUILDERS.map((b) => <button key={b} type="button" title={BUILDER_TIPS[b]} aria-pressed={v === b} onClick={() => setFormStudioUi(b)}>{b.toUpperCase()}</button>)}
      </div>
    </div>
  );
}

/** Which licence the client has, on #/admin/edge-servers (Zeni, 30 Dec 2026): a demo control to show the three cases. */
function EdgeLicenceSwitch() {
  const [hash, setHash] = useState(() => location.hash);
  const v = useLicence();
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    const t = window.setInterval(on, 500);
    return () => { window.removeEventListener('hashchange', on); window.clearInterval(t); };
  }, []);
  if (!hash.startsWith('#/admin/edge-servers')) return null;
  return (
    <div className="pill-track" role="group" aria-label="Client licence">
      {LICENCES.map((l) => <button key={l.id} type="button" title={l.tip} aria-pressed={v === l.id} onClick={() => setLicence(l.id)}>{l.label}</button>)}
    </div>
  );
}

/** V1 / V2 of the Lifecycle Sync vendor cards (Zeni, 19 Nov 2026) — see lifecycleSyncUi.ts. */
function LifecycleSyncUiSwitch() {
  const [hash, setHash] = useState(() => location.hash);
  const v = useLifecycleSyncUi();
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    const t = window.setInterval(on, 500);
    return () => { window.removeEventListener('hashchange', on); window.clearInterval(t); };
  }, []);
  if (!hash.startsWith('#/admin/lifecycle-sync')) return null;
  return (
    <div className="pill-track" title="Vendor card version">
      <button type="button" aria-pressed={v === 'v1'} onClick={() => setLifecycleSyncUi('v1')}>V1</button>
      <button type="button" aria-pressed={v === 'v2'} onClick={() => setLifecycleSyncUi('v2')}>V2</button>
    </div>
  );
}

/** V1 / V2 of the admin rule detail (Zeni, 27 Oct 2026) — see complianceRuleUi.ts. */
function ComplianceRuleUiSwitch() {
  const [hash, setHash] = useState(() => location.hash);
  const v = useComplianceRuleUi();
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    const t = window.setInterval(on, 500);
    return () => { window.removeEventListener('hashchange', on); window.clearInterval(t); };
  }, []);
  if (!hash.startsWith('#/admin/compliance')) return null;
  return (
    <div className="pill-track" title="Rule detail version">
      <button type="button" aria-pressed={v === 'v1'} onClick={() => setComplianceRuleUi('v1')}>V1</button>
      <button type="button" aria-pressed={v === 'v2'} onClick={() => setComplianceRuleUi('v2')}>V2</button>
    </div>
  );
}

/** V1 / V2 of a not-yet-run rule's drawer on Compliance › Rules (Zeni, 17 Nov 2026) — see complianceUncheckedRuleUi.ts. */
function ComplianceUncheckedRuleSwitch() {
  const [hash, setHash] = useState(() => location.hash);
  const v = useUncheckedRuleUi();
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  if (!hash.startsWith('#/compliance-rules')) return null;
  return (
    <div className="pill-track" title="A rule no audit has run yet">
      <button type="button" title="No Endpoints tab" aria-pressed={v === 'v1'} onClick={() => setUncheckedRuleUi('v1')}>V1</button>
      <button type="button" title="Endpoints tab with an empty state" aria-pressed={v === 'v2'} onClick={() => setUncheckedRuleUi('v2')}>V2</button>
    </div>
  );
}

/** V1 / V2 / V3 of the Endpoints dashboard (Zeni, 26 Nov 2026) — see vm/vmCveUi.ts. */
function VmEpUiSwitch() {
  const [hash, setHash] = useState(() => location.hash);
  const v = useVmEpUi();
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  if (true || !hash.startsWith('#/vm-endpoints')) return null; /* dashboard options removed (Zeni, 2 Dec 2026) */
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] font-medium text-[color:var(--detail-text-muted,#7B8FA5)]">Dashboard</span>
      <div className="pill-track" title="Endpoints dashboard options">
        {VM_EP_UIS.map((u) => <button key={u.id} type="button" title={`${u.name}: ${u.tip}`} aria-pressed={v === u.id} onClick={() => setVmEpUi(u.id)}>{u.id.toUpperCase()}</button>)}
      </div>
    </div>
  );
}

/** V1 / V2 / V3 of the Detected CVEs dashboard (Zeni, 25 Nov 2026) — see vm/vmCveUi.ts. */
function VmCveUiSwitch() {
  const [hash, setHash] = useState(() => location.hash);
  const v = useVmCveUi();
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const k = useVmKpiUi();
  const ks = useVmKpiSet();
  const fn = useVmFunnelUi();
  const ec = useVmEpColUi();
  if (!hash.startsWith('#/vm-cves')) return null;
  const cap = 'text-[11px] font-medium text-[color:var(--detail-text-muted,#7B8FA5)]';
  return (
    <div className="flex items-center gap-2">
      {false && <><span className={cap}>Dashboard</span>
      <div className="pill-track" title="Detected CVEs dashboard options">
        {VM_CVE_UIS.map((u) => <button key={u.id} type="button" title={`${u.name}: ${u.tip}`} aria-pressed={v === u.id} onClick={() => setVmCveUi(u.id)}>{u.id.toUpperCase()}</button>)}
      </div></>}
      {!FINAL_KPI && <><span className={cap}>KPI set</span>
      <div className="pill-track" title="Which KPI cards: the doc's five, or the earlier split cards">
        <button type="button" title="The five cards from the doc" aria-pressed={ks === 'doc'} onClick={() => setVmKpiSet('doc')}>Doc</button>
        <button type="button" title="The earlier cards, each split by its own filter" aria-pressed={ks === 'split'} onClick={() => setVmKpiSet('split')}>Split</button>
      </div>
      <span className={`${cap} ml-1`}>KPI</span>
      <div className="pill-track" title="KPI strip looks">
        {VM_KPI_UIS.map((u) => <button key={u.id} type="button" title={`${u.name}: ${u.tip}`} aria-pressed={k === u.id} onClick={() => setVmKpiUi(u.id)}>{u.id.toUpperCase()}</button>)}
      </div></>}
      {/* Endpoints col E1–E4 is retired: every clickable count now uses NumLink (Zeni, 30 Nov 2026) */}
      {false && <><span className={`${cap} ml-1`}>Endpoints col</span>
      <div className="pill-track" title="Impacted Endpoints column: how the count reads as clickable">
        {VM_EPCOL_UIS.map((u) => <button key={u.id} type="button" title={u.name} aria-pressed={ec === u.id} onClick={() => setVmEpColUi(u.id)}>{u.id.toUpperCase()}</button>)}
      </div></>}
      {false && v === 'v3' && (
        <>
          <span className={`${cap} ml-1`}>Funnel</span>
          <div className="pill-track" title="Funnel widget looks">
            {VM_FUNNEL_UIS.map((u) => <button key={u.id} type="button" title={`${u.name}: ${u.tip}`} aria-pressed={fn === u.id} onClick={() => setVmFunnelUi(u.id)}>{u.id.toUpperCase()}</button>)}
          </div>
        </>
      )}
    </div>
  );
}

/** V1 / V2 / V3 of the Create Deployment Policy page (Zeni, 18 Nov 2026) — see deploymentPolicyUi.ts. */
function DeployPolicyUiSwitch() {
  const [hash, setHash] = useState(() => location.hash);
  const v = useDeployPolicyUi();
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  if (!hash.startsWith('#/admin/deployment-policies')) return null;
  return (
    <div className="pill-track" title="Create Deployment Policy version">
      {(['v1', 'v2', 'v3'] as const).map((k) => (
        <button key={k} type="button" title={DEPLOY_POLICY_UI_TIPS[k]} aria-pressed={v === k} onClick={() => setDeployPolicyUi(k)}>{k.toUpperCase()}</button>
      ))}
    </div>
  );
}

/** V1 / V2 / V3 of every create form (Zeni, 30 Oct 2026) — see createFormUi.ts. Shown only while a
 *  create page is open. */
function CreateFormUiSwitch() {
  const open = useOpenCreatePage();
  const extra = useExtraCreateOpen();
  const v = useCreateFormUi();
  if (!extra && (!open || !FORM_STEPS[open.spec])) return null;
  const opts: [CreateFormUi, string, string][] = [['v2', 'V1', 'Full page, stepper on the left'], ['v3', 'V2', 'Side drawer, stepper on top']];
  /* The full-page layout (id 'v1') is HIDDEN too, and the pills are RELABELLED: pill V1 = id 'v2', pill V2 = id 'v3' (Zeni, 17 Nov 2026). */
  /* V4 (essentials first) and V5 (live summary) are HIDDEN (Zeni, 17 Nov 2026) — both stay built; add their rows back here and in readCreateFormUi. */
  return (
    <div className="pill-track" title="Create form version">
      {opts.map(([id, label, tip]) => <button key={id} type="button" title={tip} aria-pressed={v === id} onClick={() => setCreateFormUi(id)}>{label}</button>)}
    </div>
  );
}

interface HeaderProps {
  selectedCount: number;
  /** Opens the Admin hub. Passed only where the gear should navigate. */
  onOpenAdmin?: () => void;
}

export function Header({ selectedCount, onOpenAdmin }: HeaderProps) {
  return (
    <header data-topbar="" className="flex h-[56px] items-center justify-between border-b border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] px-6">
      <div className="flex items-center gap-4">
        <MotadataLogo />
        <AiPlacementSwitch />
        {false && <AiGlowSwitch />}{/* G1 is final (Zeni, 21 Dec 2026); G2–G6 stay built */}
        {false && <AiPillSwitch />}{/* S6 is final (Zeni, 21 Dec 2026); S1–S9 stay built */}
        {false && <AiThemeSwitch />}{/* plain background + T2 cards are final (Zeni, 21 Dec 2026) */}
        {/* P1 is FINAL (Zeni, 20 Dec 2026): FINAL_AI_PANEL in iris/aiPlacementUi.ts; the switch stays built. */}
        {false && <AiPanelSwitch />}
        {/* V3 is FINAL (Zeni, 12 Oct 2026): the switch is hidden; V1, V2 and V4 stay built.
            Restoring it is this line plus FINAL_UI in FormRuleEditor. */}
        {false && <FormRuleUiSwitch />}
        <FormRuleReleaseSwitch />
        <WorkflowUiSwitch />
        <WorkflowHistoryUiSwitch />
        <CreateFormUiSwitch />
        <FormStudioUiSwitch />
        {/* Hidden: V2 is the only rule-group builder (29 Oct 2026). */}
        {false && <ComplianceRuleUiSwitch />}
        <ComplianceUncheckedRuleSwitch />
        <VmCveUiSwitch />
        <VmEpUiSwitch />
        <DeployPolicyUiSwitch />
        <LifecycleSyncUiSwitch />
        <EdgeLicenceSwitch />
      </div>
      
      <div className="flex items-center gap-2">
        {/* The product's create menu — the only way into Request, Problem, Change, Release, Asset,
            CI, Purchase Order, Project and Contract create pages (their listings have no button). */}
        {/* Hidden (Zeni, 30 Oct 2026): its 10 forms (Incident, Problem, Change, Release, Asset, CI, PO, Project,
            Contract, Request Service) are not ours to redesign — create pages exist only for the left-rail modules
            whose own listing opens one. The menu and its specs stay built; restoring it is this one line. */}
        {false && <CreateMenuButton />}

        {/* Global Search — before Calendar. Hides itself for a role with nothing to search. */}
        <AskAiTopButton />
        <GlobalSearchButton />

        <button className="flex h-[32px] w-[32px] items-center justify-center rounded text-[color:var(--detail-text-secondary,#6b7280)] hover:bg-[color:var(--detail-segment-active-bg,#f3f4f6)]">
          <Calendar size={18} strokeWidth={2} />
        </button>
        
        <button className="flex h-[32px] w-[32px] items-center justify-center rounded text-[color:var(--detail-text-secondary,#6b7280)] hover:bg-[color:var(--detail-segment-active-bg,#f3f4f6)]">
          <Bell size={18} strokeWidth={2} />
        </button>
        
        <button
          onClick={onOpenAdmin ?? (() => { window.location.hash = '#/admin'; })}
          title="Admin"
          className="flex h-[32px] w-[32px] items-center justify-center rounded text-[color:var(--detail-text-secondary,#6b7280)] hover:bg-[color:var(--detail-segment-active-bg,#f3f4f6)]"
        >
          <Settings size={18} strokeWidth={2} />
        </button>
        
        {/* The GLOBAL Keyboard shortcuts panel — every module's keys, opened on the page you are on. */}
        <button onClick={openGlobalShortcuts} title="Keyboard shortcuts (?)" aria-label="Keyboard shortcuts" className="flex h-[32px] w-[32px] items-center justify-center rounded text-[color:var(--detail-text-secondary,#6b7280)] hover:bg-[color:var(--detail-segment-active-bg,#f3f4f6)]">
          <Keyboard size={18} strokeWidth={2} />
        </button>
        
        {/* The GLOBAL Help guide — opens on the guide for the module you are on. */}
        <button onClick={() => window.dispatchEvent(new CustomEvent('open-global-help'))} title="Help guide" aria-label="Help guide" className="flex h-[32px] w-[32px] items-center justify-center rounded text-[color:var(--detail-text-secondary,#6b7280)] hover:bg-[color:var(--detail-segment-active-bg,#f3f4f6)]">
          <Info size={18} strokeWidth={2} />
        </button>
        
        {/* The avatar opens the profile popup (theme on Dashboard screens, switch to Support Portal). */}
        <ProfileMenu />
      </div>
    </header>
  );
}