interface ChangeStatusBadgeProps {
  status:
    | 'Submitted: Requested'
    | 'Approval: Pending'
    | 'Planning: In Progress'
    | 'Planning: Pre Approval'
    | 'Implementation: In Progress'
    | 'Submitted: Rejected'
    | 'Completed: Closed';
}

export function ChangeStatusBadge({ status }: ChangeStatusBadgeProps) {
  const config: Record<string, { dot: string; text: string }> = {
    'Submitted: Requested':       { dot: 'var(--blue-40,#3D8BD0)', text: 'var(--detail-accent,#2E6BA4)' },
    'Approval: Pending':          { dot: 'var(--yellow-60,#F59E0B)', text: 'var(--orange-50,#D97706)' },
    'Planning: In Progress':      { dot: 'var(--yellow-60,#EAB308)', text: 'var(--yellow-70,#CA8A04)' },
    'Planning: Pre Approval':     { dot: '#94A3B8', text: 'var(--detail-text-secondary,#64748B)' },
    'Implementation: In Progress':{ dot: 'var(--orange-65,#F97316)', text: 'var(--orange-65,#EA580C)' },
    'Submitted: Rejected':        { dot: 'var(--red-60,#EF4444)', text: 'var(--detail-tag-danger-text,#DC2626)' },
    'Completed: Closed':          { dot: 'var(--pal-neutral-80,#6B7280)', text: 'var(--detail-text-secondary,#4B5563)' },
  };

  const { dot, text } = config[status] ?? config['Submitted: Requested'];

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2 rounded-full flex-shrink-0" style={{ backgroundColor: dot }} />
      <span className="text-[12px] font-medium" style={{ color: text }}>{status}</span>
    </span>
  );
}
