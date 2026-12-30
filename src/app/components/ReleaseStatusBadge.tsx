interface ReleaseStatusBadgeProps {
  status:
    | 'Planning: In Progress'
    | 'Submitted: Requested'
    | 'Planning: Cancelled'
    | 'Review: Failed'
    | 'Approval: Pending'
    | 'Deployment: In Progress'
    | 'Build: In Progress'
    | 'Testing: In Progress'
    | 'Completed: Closed';
}

export function ReleaseStatusBadge({ status }: ReleaseStatusBadgeProps) {
  const config: Record<string, { dot: string; text: string }> = {
    'Planning: In Progress':    { dot: 'var(--yellow-60,#EAB308)', text: 'var(--yellow-70,#CA8A04)' },
    'Submitted: Requested':     { dot: 'var(--blue-40,#3D8BD0)', text: 'var(--detail-accent,#2E6BA4)' },
    'Planning: Cancelled':      { dot: 'var(--pal-neutral-80,#6B7280)', text: 'var(--detail-text-secondary,#4B5563)' },
    'Review: Failed':           { dot: 'var(--red-60,#EF4444)', text: 'var(--detail-tag-danger-text,#DC2626)' },
    'Approval: Pending':        { dot: 'var(--yellow-60,#F59E0B)', text: 'var(--orange-50,#D97706)' },
    'Deployment: In Progress':  { dot: 'var(--orange-65,#F97316)', text: 'var(--orange-65,#EA580C)' },
    'Build: In Progress':       { dot: 'var(--purple-60,#8B5CF6)', text: 'var(--purple-70,#7C3AED)' },
    'Testing: In Progress':     { dot: 'var(--green-50,#10B981)', text: 'var(--green-70,#059669)' },
    'Completed: Closed':        { dot: '#94A3B8', text: 'var(--detail-text-secondary,#64748B)' },
  };

  const { dot, text } = config[status] ?? config['Submitted: Requested'];

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2 rounded-full flex-shrink-0" style={{ backgroundColor: dot }} />
      <span className="text-[12px] font-medium" style={{ color: text }}>{status}</span>
    </span>
  );
}
