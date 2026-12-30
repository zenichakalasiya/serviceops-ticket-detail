/* Edge Servers — the small pieces its screens share: component marks, status colours, names that open, confirm box. */
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { StatusPill } from '../columnLooks';
import { body, btnPrimary, btnSecondary, idPill, useEscape } from '../bom/BomUi';
import { IconPuzzle, IconRadar2, IconServer2 } from './tablerIcons';
import type { TablerIcon } from './tablerIcons';
import { REF_PILL } from '../bom/RefId';
import { COMP_LABEL, DEPLOYMENTS, statusOf } from './edgeStore';
import type { CompKey, CompStatus, EdgeServer } from './edgeStore';

export const COMP_ICON: Record<CompKey, TablerIcon> = { fileserver: IconServer2, poller: IconRadar2, connector: IconPuzzle };
/* Beside a name (KPI cards, Edit panel, details page) a component's icon is grey; only the Components column colours it, by status
 * (Zeni, 30 Dec 2026). */
export const compTile = 'flex flex-shrink-0 items-center justify-center rounded bg-[color:var(--detail-segment-active-bg,#F1F5F9)] text-[color:var(--detail-text-secondary,#64748B)]';

/* One colour per meaning on every screen: green fine, blue working, orange waiting, red stopped or failed. */
const GREEN = 'var(--green-50,#10B981)', BLUE = 'var(--info-color,#3B82F6)', ORANGE = 'var(--orange-50,#F97316)', RED = 'var(--red-60,#EF4444)', GREY = 'var(--pal-neutral-80,#6B7280)';
export const TONE: Record<string, string> = {
  Active: GREEN, Processing: BLUE, Inactive: RED, Unreachable: ORANGE, 'Not linked': ORANGE, 'Needs upgrade': ORANGE, Idle: GREY,
  Downloading: BLUE, Receiving: BLUE, 'In Progress': BLUE, Scanning: BLUE, Syncing: BLUE, 'On Hold': ORANGE,
  Success: GREEN, Pass: GREEN, Reachable: GREEN, Partial: ORANGE, Failed: RED, Fail: RED, Lost: RED, Main: BLUE, Relay: GREY,
};
export const Pill = ({ label, text }: { label: string; text?: string }) => <span className="edge-tint contents"><StatusPill label={text ?? label} color={TONE[label] ?? GREY} /></span>;
/* The tile behind a status colour: the pill's own tint, so an icon and a pill of one status always match (`.edge-tint`, theme.css). */
const FAMILY: Record<string, string> = { [GREEN]: 'green', [BLUE]: 'blue', [ORANGE]: 'orange', [RED]: 'red' };
const tileOf = (c: string) => `var(--tf-tile-${FAMILY[c] ?? 'grey'}, color-mix(in srgb, ${c} 12%, var(--page-background-color,#fff)))`;

/** Main / Relay — a role, not a status, so it carries no dot. */
export function RoleTag({ main }: { main: boolean }) {
  return <span className="edge-tint inline-block whitespace-nowrap rounded px-2 py-0.5 text-[12px] font-medium" style={main ? { backgroundColor: tileOf(BLUE), color: 'color-mix(in srgb, var(--info-color,#3B82F6) 65%, var(--detail-text,#364658))' } : { backgroundColor: 'var(--detail-segment-active-bg,#F1F5F9)', color: 'var(--detail-text-secondary,#64748B)' }}>{main ? 'Main' : 'Relay'}</span>;
}

/** An instant tooltip around anything, a disabled button included. */
export function Tip({ text, children, side }: { text: ReactNode; children: ReactNode; side?: 'top' | 'bottom' | 'left' | 'right' }) {
  return <Tooltip delayDuration={0}><TooltipTrigger asChild><span className="inline-flex">{children}</span></TooltipTrigger><TooltipContent side={side} className="max-w-[400px] text-wrap">{text}</TooltipContent></Tooltip>;
}

/** The Components column's icon: in its status colour, on a light tile of the same colour. */
export function CompTile({ k, status, archived }: { k: CompKey; status: CompStatus; archived?: boolean }) {
  const Icon = COMP_ICON[k], c = TONE[status];
  return <span role="img" aria-label={`${COMP_LABEL[k]}: ${archived ? 'Archived' : status}`} className="edge-tint inline-flex size-7 items-center justify-center rounded" style={!archived ? { color: c, backgroundColor: tileOf(c) } : { color: 'var(--detail-text-faint,#9CA3AF)', backgroundColor: 'var(--detail-segment-active-bg,#F1F5F9)' }}><Icon size={16} /></span>;
}
export function CompIcons({ n, comps, archived }: { n: EdgeServer; comps: CompKey[]; archived?: boolean }) {
  return <span className="flex items-center gap-1.5">{comps.map((k) => { const c = n.caps[k]!; const s = statusOf(c); return (
    <Tip key={k} text={archived ? `${COMP_LABEL[k]}: Archived` : `${COMP_LABEL[k]}: ${s}${s === 'Processing' && c.detail ? `, ${c.detail}` : ''}`}><CompTile k={k} status={s} archived={archived} /></Tip>); })}</span>;
}

/** The deployments a file is for: reference IDs, so a dashed pill (solid on hover); +N lists every one on hover. */
export function DeploymentIds({ ids, onOpen }: { ids: string[]; onOpen: () => void }) {
  const line = (d: string) => <span key={d} className="block whitespace-nowrap"><span className="font-medium">{d}</span>{DEPLOYMENTS[d] && <span className="opacity-75"> · {DEPLOYMENTS[d]}</span>}</span>;
  return (
    <span className="flex items-center gap-1.5">
      <Tip text={line(ids[0])}><button type="button" onClick={onOpen} className={REF_PILL}>{ids[0]}</button></Tip>
      {ids.length > 1 && <Tip text={<span className="block space-y-1">{ids.map(line)}</span>}><span tabIndex={0} aria-label={`All deployments: ${ids.join(', ')}`} className="inline-flex h-[22px] cursor-default items-center rounded bg-[color:var(--detail-segment-active-bg,#F1F5F9)] px-1.5 text-[12px] font-medium text-[color:var(--detail-text-secondary,#64748B)]">+{ids.length - 1}</span></Tip>}
    </span>
  );
}

export const IdButton = ({ id, onClick }: { id: string; onClick: () => void }) => <button type="button" onClick={onClick} className={`${idPill} transition-colors hover:bg-[color:var(--neutral-lighter,#d0e8f9)]`}>{id}</button>;
/** A server name that opens it: plain text at rest, dotted underline on hover (Zeni). */
export const NameButton = ({ name, onClick }: { name: string; onClick: () => void }) => (
  <button type="button" title={name} onClick={onClick} className={`min-w-0 truncate text-left text-[13px] font-medium underline-offset-4 hover:underline hover:decoration-dotted focus-visible:underline ${body}`}>{name}</button>
);

export function RowAction({ label, reason, danger, onClick, children }: { label: string; /** why it is off */ reason?: string; danger?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Tip text={reason ?? label}>
      <button type="button" aria-label={label} disabled={!!reason} onClick={(e) => { e.stopPropagation(); onClick(); }}
        className={`flex size-8 items-center justify-center rounded text-[color:var(--detail-text-secondary,#64748B)] transition-colors disabled:pointer-events-none disabled:opacity-35 ${danger ? 'hover:bg-[color:var(--detail-tag-danger-bg,#FEF2F2)] hover:text-[color:var(--detail-tag-danger-text,#DC2626)]' : 'hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] hover:text-[color:var(--detail-text,#364658)]'}`}>{children}</button>
    </Tip>
  );
}

export function EdgeConfirm({ title, action, danger, onCancel, onConfirm, children }: { title: string; action: string; danger?: boolean; onCancel: () => void; onConfirm: () => void; children: ReactNode }) {
  useEscape(onCancel);
  return createPortal(
    <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/30" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div role="alertdialog" aria-modal="true" aria-label={title} className="w-[480px] max-w-[94vw] rounded-lg bg-[color:var(--page-background-color,#fff)] p-5 shadow-xl">
        <h3 className={`text-[15px] font-semibold ${body}`}>{title}</h3>
        <div className="mt-1.5 space-y-2.5 text-[13px] leading-[1.6] text-[color:var(--detail-text-secondary,#64748B)]">{children}</div>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className={`${btnSecondary} h-9 px-4`}>Cancel</button>
          <button type="button" autoFocus onClick={onConfirm} className={danger ? 'h-9 rounded bg-[color:var(--red-60-fill,#DC2626)] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[color:var(--red-70-fill,#B91C1C)]' : `${btnPrimary} h-9 px-4`}>{action}</button>
        </div>
      </div>
    </div>, document.body);
}
export const Bullets = ({ items }: { items: ReactNode[] }) => <ul className="space-y-1">{items.map((x, i) => <li key={i} className="flex gap-2"><span className="mt-[9px] size-1 flex-shrink-0 rounded-full bg-[color:var(--border-color-hover,#CBD5E1)]" /><span>{x}</span></li>)}</ul>;
