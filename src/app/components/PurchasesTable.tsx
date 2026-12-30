import { ShoppingCart, User } from 'lucide-react';
import type { Purchase, PurchaseStatus } from './PurchasesListPage';

interface PurchasesTableProps {
  purchases: Purchase[];
  selected: Set<string>;
  allSelected: boolean;
  onSelectAll: (checked: boolean) => void;
  onSelect: (id: string, checked: boolean) => void;
  onSort: (column: keyof Purchase) => void;
  sortColumn: keyof Purchase | null;
  sortDirection: 'asc' | 'desc';
  onPurchaseClick?: (purchase: Purchase) => void;
}

const statusColor = (s: PurchaseStatus) =>
  s === 'Approved' ? 'var(--green-50,#22C55E)'
    : s === 'Received' ? 'var(--green-60,#16A34A)'
      : s === 'Sent For Approval' ? 'var(--orange-50,#D97706)'
        : s === 'Partially Received' ? 'var(--neutral-50,#9CA3AF)'
          : s === 'Ordered' ? 'var(--purple-60,#8B5CF6)'
            : 'var(--detail-accent,#3D8BD0)'; // Generated

const Dash = () => <span className="text-[12px] text-[color:var(--detail-text-faint,#9ca3af)]">---</span>;

// Deterministic avatar tint from a name so each owner keeps a stable color.
const AVATAR_COLORS = ['var(--detail-accent,#3D8BD0)', 'var(--purple-70,#7C3AED)', 'var(--cyan-50,#0EA5E9)', 'var(--green-60,#16A34A)', 'var(--orange-50,#D97706)', 'var(--red-60,#DC2626)', 'var(--teal-70,#0D9488)'];
const avatarColor = (name: string) => AVATAR_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase();

export function PurchasesTable({
  purchases,
  selected,
  allSelected,
  onSelectAll,
  onSelect,
  onPurchaseClick,
}: PurchasesTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1300px]">
        <thead className="border-b border-[color:var(--detail-border,#e5e7eb)]">
          <tr className="bg-[color:var(--page-background-color,#fff)]">
            <th className="w-[40px] px-4 py-2.5 text-left">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) => onSelectAll(e.target.checked)}
                className="h-3.5 w-3.5 cursor-pointer rounded border-[color:var(--field-border-color,#d1d5db)] text-[color:var(--detail-accent,#3D8BD0)] focus:ring-[color:var(--focus-color,#3D8BD0)] focus:ring-offset-0"
              />
            </th>
            <th className="px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">ID</span></th>
            <th className="min-w-[240px] px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Name</span></th>
            <th className="px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Order Number</span></th>
            <th className="px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Status</span></th>
            <th className="min-w-[180px] px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Owner</span></th>
            <th className="min-w-[190px] px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Vendor</span></th>
            <th className="px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Required By</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
          {purchases.map((p) => (
            <tr key={p.id} className="group hover:bg-[color:var(--dropdown-hover-background,#f9fafb)] transition-colors">
              <td className="px-4 py-3">
                <input
                  type="checkbox"
                  checked={selected.has(p.id)}
                  onChange={(e) => onSelect(p.id, e.target.checked)}
                  className="h-3.5 w-3.5 cursor-pointer rounded border-[color:var(--field-border-color,#d1d5db)] text-[color:var(--detail-accent,#3D8BD0)] focus:ring-[color:var(--focus-color,#3D8BD0)] focus:ring-offset-0"
                />
              </td>

              {/* ID */}
              <td className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => onPurchaseClick?.(p)}
                  className="whitespace-nowrap inline-block rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-2 py-0.5 text-[12px] font-semibold text-[color:var(--detail-accent,#3D8BD0)] cursor-pointer hover:bg-[color:var(--neutral-lighter,#d0e8f9)] transition-colors"
                >
                  {p.id}
                </button>
              </td>

              {/* Name */}
              <td className="px-4 py-3 text-[12px] text-[color:var(--detail-text,#364658)]">
                <button
                  type="button"
                  onClick={() => onPurchaseClick?.(p)}
                  className="inline-flex items-center gap-1.5 font-medium text-left hover:text-[color:var(--detail-accent,#3D8BD0)] transition-colors"
                >
                  <span className="text-[color:var(--detail-text-secondary,#6B7280)] flex-shrink-0"><ShoppingCart size={14} /></span>
                  <span className="max-w-[280px] truncate">{p.name}</span>
                </button>
              </td>

              {/* Order Number */}
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">{p.orderNumber ? p.orderNumber : <Dash />}</td>

              {/* Status */}
              <td className="px-4 py-3 whitespace-nowrap">
                <span className="inline-flex items-center gap-1.5 text-[12px] text-[color:var(--detail-text,#364658)]">
                  <span className="size-2 rounded-full flex-shrink-0" style={{ backgroundColor: statusColor(p.status) }} />
                  {p.status}
                </span>
              </td>

              {/* Owner */}
              <td className="px-4 py-3 whitespace-nowrap text-[12px]">
                {p.owner ? (
                  <span className="inline-flex items-center gap-2 text-[color:var(--detail-text,#364658)]">
                    <span
                      className="flex size-5 items-center justify-center rounded-full text-[9px] font-semibold text-[color:var(--on-fill,#fff)] flex-shrink-0"
                      style={{ backgroundColor: avatarColor(p.owner) }}
                    >
                      {initials(p.owner)}
                    </span>
                    {p.owner}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-[color:var(--detail-text-faint,#9ca3af)]">
                    <span className="flex size-5 items-center justify-center rounded-full bg-[color:var(--detail-segment-active-bg,#f3f4f6)] text-[color:var(--detail-text-faint,#9ca3af)] flex-shrink-0">
                      <User size={11} />
                    </span>
                    Unassigned
                  </span>
                )}
              </td>

              {/* Vendor */}
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">{p.vendor}</td>

              {/* Required By */}
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">{p.requiredBy}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
