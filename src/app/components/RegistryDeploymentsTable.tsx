import type { RegistryDeployment } from './RegistryDeploymentsListPage';

interface RegistryDeploymentsTableProps {
  deployments: RegistryDeployment[];
  selected: Set<string>;
  allSelected: boolean;
  onSelectAll: (checked: boolean) => void;
  onSelect: (id: string, checked: boolean) => void;
  /** Opens the deployment's detail page as a drawer tab (wired once that page exists). */
  onDeploymentClick?: (deployment: RegistryDeployment) => void;
}

const Dash = () => <span className="text-[12px] text-[color:var(--detail-text-faint,#9ca3af)]">---</span>;

// Deployment lifecycle status → colored dot (same palette as the other deployment lists).
const statusDot = (s: RegistryDeployment['status']) =>
  s === 'Ready to Deploy' ? 'var(--detail-accent,#3D8BD0)'
    : s === 'In Progress' ? 'var(--status-progress,var(--yellow-60,#F59E0B))'
      : s === 'Completed' ? 'var(--green-60,#22A06B)'
        : s === 'Expired' ? 'var(--red-60,#EF4444)'
          : s === 'Draft' ? '#94A3B8'
            : 'var(--pal-neutral-80,#6B7280)'; // Cancelled

export function RegistryDeploymentsTable({
  deployments,
  selected,
  allSelected,
  onSelectAll,
  onSelect,
  onDeploymentClick,
}: RegistryDeploymentsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1400px]">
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
            <th className="min-w-[280px] px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Name</span></th>
            <th className="min-w-[150px] px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Status</span></th>
            <th className="min-w-[200px] px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Install After</span></th>
            <th className="min-w-[200px] px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Expiry Date</span></th>
            <th className="min-w-[140px] px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Total Installations</span></th>
            <th className="min-w-[180px] px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Created By</span></th>
            <th className="min-w-[150px] px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider"><span className="whitespace-nowrap">Configuration Type</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
          {deployments.map((d) => (
            <tr key={d.id} className="group hover:bg-[color:var(--dropdown-hover-background,#f9fafb)] transition-colors">
              <td className="px-4 py-3">
                <input
                  type="checkbox"
                  checked={selected.has(d.id)}
                  onChange={(e) => onSelect(d.id, e.target.checked)}
                  className="h-3.5 w-3.5 cursor-pointer rounded border-[color:var(--field-border-color,#d1d5db)] text-[color:var(--detail-accent,#3D8BD0)] focus:ring-[color:var(--focus-color,#3D8BD0)] focus:ring-offset-0"
                />
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <button
                  onClick={() => onDeploymentClick?.(d)}
                  className="inline-block rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-2 py-0.5 text-[12px] font-semibold text-[color:var(--detail-accent,#3D8BD0)] transition-colors hover:bg-[color:var(--neutral-lighter,#d0e8f9)]"
                >{d.id}</button>
              </td>
              <td className="px-4 py-3 text-[12px] text-[color:var(--detail-text,#364658)]">
                <button
                  onClick={() => onDeploymentClick?.(d)}
                  className="block max-w-[380px] truncate text-left transition-colors hover:text-[color:var(--detail-accent,#3D8BD0)]"
                  title={d.name}
                >{d.name}</button>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px]">
                <span className="inline-flex items-center gap-1.5 text-[color:var(--detail-text,#364658)]">
                  <span className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: statusDot(d.status) }} />
                  {d.status}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">{d.installAfter ?? <Dash />}</td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">{d.expiryDate ?? <Dash />}</td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)] tabular-nums">{d.totalInstallations ?? <Dash />}</td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]"><span className="block max-w-[170px] truncate" title={d.createdBy}>{d.createdBy}</span></td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">{d.configurationType}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
