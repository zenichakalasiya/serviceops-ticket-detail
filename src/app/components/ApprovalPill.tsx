/* THE approval-status cell (Zeni, 3 Dec 2026): a soft tinted pill, the word in the tint's dark shade —
   green Approved, amber Pending, red Declined / Rejected, grey Not Requested. Used by every Approval Status
   column in the product (listings and detail-tab grids), so the same state reads the same everywhere. */
type Tone = 'success' | 'warning' | 'danger' | 'purple' | 'neutral';

const TONE_OF: Record<string, Tone> = {
  Approved: 'success',
  Pending: 'warning', 'Pending Approval': 'warning', 'Sent For Approval': 'warning', 'Not Approved': 'warning',
  Rejected: 'danger', Declined: 'danger',
  'Referred Back': 'purple',
};

const CLS: Record<Tone, string> = {
  success: 'bg-[color:var(--detail-tag-success-bg,#E8F7F1)] text-[color:var(--detail-tag-success-text,#15803D)]',
  warning: 'bg-[color:var(--approval-pending-bg,var(--detail-tag-warning-bg,#FEF6E7))] text-[color:var(--approval-pending-text,var(--detail-tag-warning-text,#B45309))]',
  danger: 'bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] text-[color:var(--detail-tag-danger-text,#B42318)]',
  purple: 'bg-[color:var(--purple-05,#EDE9FE)] text-[color:var(--purple-90,#5B21B6)]',
  neutral: 'bg-[color:var(--detail-pill-bg,#EEF2F8)] text-[color:var(--detail-text,#364658)]',
};

export function ApprovalPill({ value }: { value?: string | null }) {
  const v = (value ?? '').trim();
  if (!v || v === '---' || v === '—') return <span className="text-[12px] text-[color:var(--input-placeholder-color,#B6C0CC)]">—</span>;
  return (
    <span className={`inline-flex h-6 items-center whitespace-nowrap rounded px-2 text-[12px] font-medium leading-none ${CLS[TONE_OF[v] ?? 'neutral']}`}>{v}</span>
  );
}
