interface ProblemStatusBadgeProps {
  status: 'Open' | 'In Progress' | 'Pending' | 'Pending QA' | 'Resolved' | 'Closed';
}

export function ProblemStatusBadge({ status }: ProblemStatusBadgeProps) {
  const config: Record<string, { dot: string; text: string }> = {
    'Open':       { dot: 'var(--yellow-60,#F59E0B)', text: 'var(--orange-50,#D97706)' },
    'In Progress':{ dot: 'var(--blue-65,#6366F1)', text: 'var(--blue-60,#4F46E5)' },
    'Pending':    { dot: 'var(--purple-60,#8B5CF6)', text: 'var(--purple-70,#7C3AED)' },
    'Pending QA': { dot: 'var(--pal-neutral-80,#64748B)', text: 'var(--detail-text-secondary,#475569)' },
    'Resolved':   { dot: 'var(--green-50,#10B981)', text: 'var(--green-70,#059669)' },
    'Closed':     { dot: 'var(--pal-neutral-80,#6B7280)', text: 'var(--detail-text-secondary,#4B5563)' },
  };

  const { dot, text } = config[status] ?? config['Open'];

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2 rounded-full flex-shrink-0" style={{ backgroundColor: dot }} />
      <span className="text-[12px] font-medium" style={{ color: text }}>{status}</span>
    </span>
  );
}
