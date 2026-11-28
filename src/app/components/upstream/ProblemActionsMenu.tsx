/* VENDORED from the upstream prototype (ronak-patel-motadata/ServiceOps-Ticket-Detail-, refreshed to f8e6271 on 27 Nov 2026).
   Used ONLY by the detail pages and listings brought in from upstream — this project's own detail
   pages keep their own version in ../. Do not edit to change our pages; edit ../ instead. */
import { useState, useRef, useEffect } from 'react';
import { MoreVertical } from 'lucide-react';

interface ProblemActionsMenuProps {
  onOpenApprovalPopup?: () => void;
  onRestartOnboarding?: () => void;
  ticketId?: string;
}

export function ProblemActionsMenu({ onOpenApprovalPopup }: ProblemActionsMenuProps) {
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const actionsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (actionsMenuRef.current && !actionsMenuRef.current.contains(event.target as Node)) {
        setShowActionsMenu(false);
      }
    };
    if (showActionsMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showActionsMenu]);

  const close = () => setShowActionsMenu(false);

  const Item = ({
    onClick,
    icon,
    label,
  }: {
    onClick?: () => void;
    icon: React.ReactNode;
    label: string;
  }) => (
    <button
      onClick={() => { onClick?.(); close(); }}
      className="w-full px-4 py-2 text-[13px] text-left hover:bg-[color:var(--detail-surface,#F9FAFB)] text-[color:var(--detail-text,#364658)] transition-colors flex items-center gap-2"
    >
      <span className="text-[color:var(--detail-text-secondary,#6B7280)] flex-shrink-0">{icon}</span>
      <span className="flex-1">{label}</span>
    </button>
  );

  return (
    <div className="relative" ref={actionsMenuRef}>
      <button
        onClick={() => setShowActionsMenu(!showActionsMenu)}
        className="inline-flex items-center justify-center h-8 w-8 bg-[color:var(--page-background-color,#fff)] border border-[color:var(--detail-border,#DFE5ED)] rounded hover:bg-[color:var(--detail-surface,#F5F7FA)]"
      >
        <MoreVertical size={16} className="text-[color:var(--detail-text-secondary,#6b7280)]" />
      </button>

      {showActionsMenu && (
        <div className="app-menu absolute right-0 top-full mt-1 w-[210px] bg-[color:var(--dropdown-background,#fff)] rounded-lg shadow-lg border border-[color:var(--detail-border,#DFE5ED)] py-1 z-[9999]">
          <Item
            onClick={onOpenApprovalPopup}
            label="Ask for Approval"
            icon={
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <polyline points="16 11 18 13 22 9" />
              </svg>
            }
          />
          <Item
            label="Archive"
            icon={
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="21 8 21 21 3 21 3 8" />
                <rect x="1" y="3" width="22" height="5" />
                <line x1="10" y1="12" x2="14" y2="12" />
              </svg>
            }
          />
          <Item
            label="Print"
            onClick={() => window.print()}
            icon={
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
            }
          />
        </div>
      )}
    </div>
  );
}
