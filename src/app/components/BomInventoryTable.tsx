import { ShieldCheck, RefreshCw, MinusCircle, KeyRound } from 'lucide-react';
import type { Endpoint } from './EndpointsListPage';
import { bomCiId } from './bomData';
import type { BomRecord, BomStatus } from './bomData';

/* BOM Inventory grid — one row per CI, showing what its Bill of Materials contains.
 * Columns are BOM-specific (status / products / components / findings / crypto), unlike the
 * Endpoints listing which is about the agent itself. */

const Dash = () => <span className="text-[12px] text-[color:var(--detail-text-faint,#9ca3af)]">—</span>;

const STATUS_STYLE: Record<BomStatus, { bg: string; text: string; icon: typeof ShieldCheck }> = {
  Generated: { bg: 'var(--detail-tag-success-bg,#ECFDF3)', text: 'var(--detail-tag-success-text,#22A06B)', icon: ShieldCheck },
  Partial: { bg: 'var(--detail-tag-warning-bg,#FEF7E6)', text: 'var(--detail-tag-warning-text,#D97706)', icon: RefreshCw },
  'Not Generated': { bg: 'var(--detail-segment-active-bg,#F1F5F9)', text: 'var(--detail-text-secondary,#64748B)', icon: MinusCircle },
};

function StatusPill({ status }: { status: BomStatus }) {
  const s = STATUS_STYLE[status];
  const Icon = s.icon;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-[12px] font-medium"
      style={{ backgroundColor: s.bg, color: s.text }}
    >
      <Icon size={13} />
      {status}
    </span>
  );
}

interface BomInventoryTableProps {
  rows: { endpoint: Endpoint; bom: BomRecord }[];
  selected: Set<string>;
  allSelected: boolean;
  onSelectAll: (checked: boolean) => void;
  onSelect: (id: string, checked: boolean) => void;
  /** Opens the endpoint's detail page on its BOM tab. */
  onRowClick?: (endpoint: Endpoint) => void;
}

export function BomInventoryTable({ rows, selected, allSelected, onSelectAll, onSelect, onRowClick }: BomInventoryTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1500px]">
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
            {[
              ['CI', ''], ['Host Name', 'min-w-[170px]'], ['IP Address', 'min-w-[130px]'], ['OS', 'min-w-[210px]'],
              ['BOM Status', 'min-w-[140px]'], ['Products', ''], ['Components', ''], ['Findings', ''],
              ['Crypto Assets', 'min-w-[120px]'], ['AI Models', ''], ['Last Generated', 'min-w-[140px]'],
            ].map(([h, cls]) => (
              <th key={h} className={`${cls} px-4 py-2.5 text-left text-[12px] font-semibold text-[color:var(--detail-text,#364658)] tracking-wider`}>
                <span className="whitespace-nowrap">{h}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)]">
          {rows.length === 0 ? (
            <tr><td colSpan={12} className="px-4 py-12 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">No CIs match your search.</td></tr>
          ) : rows.map(({ endpoint: e, bom }) => (
            <tr key={e.id} className="group hover:bg-[color:var(--dropdown-hover-background,#f9fafb)] transition-colors">
              <td className="px-4 py-3">
                <input
                  type="checkbox"
                  checked={selected.has(e.id)}
                  onChange={(ev) => onSelect(e.id, ev.target.checked)}
                  className="h-3.5 w-3.5 cursor-pointer rounded border-[color:var(--field-border-color,#d1d5db)] text-[color:var(--detail-accent,#3D8BD0)] focus:ring-[color:var(--focus-color,#3D8BD0)] focus:ring-offset-0"
                />
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <span className="inline-flex items-center gap-2">
                  {/* agent-health dot, same treatment as the Endpoints listing */}
                  <span className="size-2 flex-shrink-0 rounded-full" style={{ backgroundColor: e.agentOnline ? 'var(--green-50,#22C55E)' : 'var(--yellow-60,#EAB308)' }} />
                  {/* BOM addresses a host by its CI id — Component Intelligence is a CMDB-level
                      view, and this column is literally "CI". */}
                  <button
                    onClick={() => onRowClick?.(e)}
                    className="inline-block rounded bg-[color:var(--detail-pill-bg,#e8f4fd)] px-2 py-0.5 text-[12px] font-semibold text-[color:var(--detail-accent,#3D8BD0)] transition-colors hover:bg-[color:var(--neutral-lighter,#d0e8f9)]"
                  >{bomCiId(e.id)}</button>
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">
                {/* explicit size — a <button> does not inherit the cell's font-size here */}
                <button onClick={() => onRowClick?.(e)} className="text-[12px] transition-colors hover:text-[color:var(--detail-accent,#3D8BD0)]">{e.hostName}</button>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">{e.ipAddress}</td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">
                <span className="block max-w-[230px] truncate" title={e.osName}>{e.osName}</span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap"><StatusPill status={bom.status} /></td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">{bom.products.length || <Dash />}</td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">{bom.components || <Dash />}</td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px]">
                {/* Findings are the reason to look at a BOM at all — coloured when non-zero. */}
                <span className={bom.findings > 0 ? 'font-semibold text-[color:var(--orange-50,#D97706)]' : 'text-[color:var(--detail-text-faint,#9ca3af)]'}>{bom.findings}</span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px]">
                {bom.cryptoAssets ? (
                  <span className="inline-flex items-center gap-1.5 text-[color:var(--detail-text,#364658)]">
                    <KeyRound size={13} className="text-[color:var(--detail-text-muted,#7B8FA5)]" />{bom.cryptoAssets}
                  </span>
                ) : <Dash />}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">{bom.aiModels || <Dash />}</td>
              <td className="px-4 py-3 whitespace-nowrap text-[12px] text-[color:var(--detail-text,#364658)]">{bom.lastGenerated ?? <Dash />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
