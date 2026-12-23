/* BOM — the pieces its screens share. Nothing here is new design: the drawer is the admin side drawer (Lifecycle Sync),
 * the confirm box the Benchmark listing's, pills and links the listings' own. */
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, CircleX, Loader2, Monitor, Upload, X } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { useDrawerStack } from '../DrawerStack';
import { mockEndpoints, endpointToPatchShape } from '../EndpointsListPage';
import { mockCis } from '../CmdbListPage';
import { openOnTab } from '../vm/VmShared';
import { bomVulnerability, endpointCode, endpointOffice, sourceLabel } from './bomStore';
import type { AiComponent, BomAgent, BomApp, BomSource, BomSummary, CiRef, SoftComponent } from './bomStore';
import { FILLED_ID, RefId } from './RefId';
import { LICENCE_GROUPS, licenceGroup, licencePillStyle } from './bomFilterAttrs';
/** A licence as a pill in its risk group's colour (Zeni, 23 Dec 2026). */
export function LicenceTag({ licence, label }: { licence?: string | null; label?: string }) {
  const g = licenceGroup(licence); const def = LICENCE_GROUPS.find((x) => x.id === g)!;
  return <span title={`${def.label}: ${def.hint}`} className="inline-block max-w-full truncate rounded-sm px-1.5 py-0.5 align-middle text-[12px] font-medium" style={licencePillStyle(g)}>{label ?? (licence || 'Unknown')}</span>;
}

/* ── buttons ──────────────────────────────────────────────────────────────── */
export const btnPrimary = 'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3479b5)] disabled:cursor-not-allowed disabled:opacity-50';
export const btnSecondary = 'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] disabled:cursor-not-allowed disabled:opacity-50';
export const iconBtn = 'flex size-8 flex-shrink-0 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-text,#364658)]';
export const linkBtn = 'text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline';
export const muted = 'text-[color:var(--detail-text-muted,#7B8FA5)]';
/** The one-line sub-text under a main line in a BOM row (Zeni, 20 Dec 2026): one step dimmer than muted in Dark. */
export const sub = 'text-[color:var(--bom-sub,var(--detail-text-muted,#7B8FA5))]';
export const body = 'text-[color:var(--detail-text,#364658)]';
export const idPill = FILLED_ID;

/** A row's icon action with its name on hover. */
export function ActionIcon({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: ReactNode }) {
  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <button type="button" aria-label={label} onClick={(e) => { e.stopPropagation(); onClick(); }}
          className={`flex size-8 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] hover:text-[color:var(--detail-text,#364658)] ${danger ? 'hover:!bg-[color:var(--detail-tag-danger-bg,#FEF2F2)] hover:!text-[color:var(--detail-tag-danger-text,#DC2626)]' : ''}`}>{children}</button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/* ── side drawer ──────────────────────────────────────────────────────────── */
/* Open drawers, topmost last: Escape closes only the one on top (a picker over a form). */
const OPEN: symbol[] = [];
export function useEscape(onClose: () => void) {
  const ref = useRef(onClose); ref.current = onClose;
  useEffect(() => {
    const me = Symbol('drawer'); OPEN.push(me);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || OPEN[OPEN.length - 1] !== me || document.querySelector('[data-rule-menu]')) return;
      e.stopPropagation(); ref.current();
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); OPEN.splice(OPEN.indexOf(me), 1); };
  }, []);
}

export function SideDrawer({ title, sub, width = 560, z = 10000, onClose, footer, flush, children }: {
  title: ReactNode; sub?: ReactNode; width?: number; z?: number; onClose: () => void; footer?: ReactNode; /** no padding around the body */ flush?: boolean; children: ReactNode;
}) {
  useEscape(onClose);
  return createPortal(
    <div className="fixed inset-0 flex justify-end bg-black/50" style={{ zIndex: z }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" className="flex h-full max-w-[96vw] flex-col bg-[color:var(--page-background-color,#fff)] shadow-xl" style={{ width }}>
        <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-[color:var(--detail-border,#DFE5ED)] px-5 py-3">
          <div className="min-w-0">
            <h3 className={`flex min-w-0 items-center gap-2 text-[16px] font-semibold ${body}`}>{title}</h3>
            {sub && <p className={`mt-0.5 text-[13px] ${muted}`}>{sub}</p>}
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className={`flex size-8 flex-shrink-0 items-center justify-center rounded transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] ${muted}`}><X size={18} /></button>
        </div>
        <div className={`flex min-h-0 flex-1 flex-col overflow-y-auto ${flush ? '' : 'px-5 py-5'}`}>{children}</div>
        {footer && <div className="flex flex-shrink-0 items-center justify-end gap-2 border-t border-[color:var(--detail-border,#DFE5ED)] px-5 py-3">{footer}</div>}
      </div>
    </div>, document.body);
}

export function ConfirmBox({ title, text, action, onCancel, onConfirm }: { title: string; text: string; action: string; onCancel: () => void; onConfirm: () => void }) {
  useEscape(onCancel);
  return createPortal(
    <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/30" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div role="alertdialog" aria-modal="true" className="w-[440px] rounded-lg bg-[color:var(--page-background-color,#fff)] p-5 shadow-xl">
        <h3 className={`text-[15px] font-semibold ${body}`}>{title}</h3>
        <p className="mt-1.5 text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">{text}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className={`${btnSecondary} h-9 px-4`}>Cancel</button>
          <button type="button" onClick={onConfirm} className="h-9 rounded bg-[color:var(--red-60-fill,#DC2626)] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[color:var(--red-70-fill,#B91C1C)]">{action}</button>
        </div>
      </div>
    </div>, document.body);
}

/* ── marks ────────────────────────────────────────────────────────────────── */
export const Dash = () => <span className="text-[12px] text-[color:var(--input-placeholder-color,#B6C0CC)]">—</span>;

export function SourceTag({ source }: { source: BomSource }) {
  const Icon = source === 'Agent' ? Monitor : Upload;
  /* The listing's BOM Source chip (Zeni, 21 Dec 2026): Endpoint on blue, Ingest on purple, so the panel, the Affected
     lists and Admin › BOM Scope read the same as the column. */
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-0.5 text-[12px] ${body}`} style={{ backgroundColor: source === 'Agent' ? 'var(--blue-05,#EFF6FC)' : 'var(--bom-ingest-bg,var(--purple-05,#F3ECFB))' }}><Icon size={12} className={muted} />{sourceLabel(source)}</span>;
}

const STATUS = {
  Success: { Icon: CheckCircle2, tone: 'success' }, 'In Progress': { Icon: Loader2, tone: 'warning' }, Failed: { Icon: CircleX, tone: 'danger' },
} as const;
export function BomStatusPill({ status }: { status: BomSummary['status'] }) {
  if (!status) return <Dash />;
  const s = STATUS[status];
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-0.5 text-[12px] font-medium" style={FALLBACK[s.tone]}>
      <s.Icon size={13} className={status === 'In Progress' ? 'animate-spin' : ''} />{status}
    </span>
  );
}
/* Tag colours per tone; the hex is the Blue theme's own. */
const FALLBACK = {
  success: { backgroundColor: 'var(--detail-tag-success-bg,#ECFDF3)', color: 'var(--detail-tag-success-text,#22A06B)' },
  warning: { backgroundColor: 'var(--detail-tag-warning-bg,#FEF7E6)', color: 'var(--detail-tag-warning-text,#B54708)' },
  danger: { backgroundColor: 'var(--detail-tag-danger-bg,#FEF3F2)', color: 'var(--detail-tag-danger-text,#DC2626)' },
  info: { backgroundColor: 'var(--detail-pill-bg,#E8F4FD)', color: 'var(--detail-pill-text,var(--detail-accent,#3D8BD0))' },
  neutral: { backgroundColor: 'var(--detail-segment-active-bg,#F1F5F9)', color: 'var(--detail-text-secondary,#64748B)' },
} as const;
export type Tone = keyof typeof FALLBACK;
export function ToneTag({ tone, children, title }: { tone: Tone; children: ReactNode; title?: string }) {
  return <span title={title} className="inline-flex items-center gap-1 whitespace-nowrap rounded-sm px-2 py-0.5 text-[12px] font-medium" style={FALLBACK[tone]}>{children}</span>;
}
export const POSTURE_TONE: Record<string, Tone> = { Compliant: 'success', Deprecated: 'warning', 'Quantum-vulnerable': 'info', 'Exposed secret': 'danger' };

/* ── links to the records a BOM names ─────────────────────────────────────── */
/** Opens an application, its endpoint or its CI in the shared drawer. The BOM's own servers (EP-1…) and Application
 *  Services (CI-811…) are not in the Endpoints / CMDB listings, so they open on a record built from what the BOM knows. */
export function useBomLinks() {
  const { open } = useDrawerStack();
  return {
    openApp: (a: BomApp, tab?: string) => { if (tab) openOnTab(a.id, tab); open('bom-applications', a.id, a.name, a); },
    openSoftware: (c: SoftComponent) => open('bom-software', c.id, `${c.name} ${c.version}`, c),
    openAi: (c: AiComponent) => open('bom-ai', c.id, c.name, c),
    openVuln: (id: string) => { const v = bomVulnerability(id); if (v) open('bom-vulnerabilities', v.id, v.adv?.title ?? v.id, v); },
    openEndpoint: (a: BomAgent) => {
      const code = endpointCode(a);
      const e = mockEndpoints.find((x) => x.id === code) ?? {
        id: code, agentOnline: a.agentOnline, hostName: a.hostName, ipAddress: a.ipAddress, osName: a.os, version: null, servicePack: null,
        architecture: '64 BIT' as const, remoteOffice: endpointOffice(a), systemHealth: 'Healthy' as const, tags: [], rebootRequired: 'No' as const,
      };
      open('endpoints', e.id, e.hostName, endpointToPatchShape(e));
    },
    openCi: (ci: CiRef) => {
      const c = mockCis.find((x) => x.id === ci.id) ?? { id: ci.id, name: ci.name, ciType: 'Application', status: 'Operational', hostName: '---', ipAddress: '---', usedBy: null, managedByGroup: 'IT Operations', managedBy: null };
      open('cmdb', c.id, c.name, c);
    },
  };
}

/* An endpoint and a CI named on another record: a reference ID (see RefId). */
export const EndpointPill = ({ agent, onOpen, dot = true }: { agent: BomAgent; onOpen?: () => void; dot?: boolean }) => (
  <RefId id={endpointCode(agent)} name={agent.hostName} online={dot ? agent.agentOnline : undefined} onOpen={onOpen} />
);
export const CiPill = ({ ci, onOpen }: { ci: CiRef; onOpen: () => void }) => <RefId id={ci.id} name={ci.name} onOpen={onOpen} />;
