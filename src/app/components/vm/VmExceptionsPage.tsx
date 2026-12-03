/* Vulnerability (New) › Exceptions (Zeni, 1 Dec 2026) — every CVE exception, one row per CVE.
 * KPIs: All · False positive · Accepted risk. Search + quick filters (Type, Validity). Columns: Exception (the CVE id
 * only) · Type · Endpoint · Endpoint Group (names only) · Found on · Reason · Validity · Added · Actions (Remove).
 * Removing an exception brings its CVE back into Detected CVEs and onto the endpoint pages. */
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AssetRegisterPage } from '../AssetRegisterPage';
import type { StatCard } from '../AssetStatsRow';
import type { Ticket } from '../TicketListPage';
import { useVmOpen } from './VmCveParts';
import { vmEndpoint } from './vmData';
import { endpointsOf, groupById, removeVmException, useVmExceptions, validityOf } from './vmExceptions';
import { VM_EXC_FILTER_ATTRS, VM_EXC_QUICK_FILTERS } from './vmFilterAttrs';

const day = (iso: string) => { const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso); return `${String(d.getDate()).padStart(2, '0')} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]} ${d.getFullYear()}`; };

export function VmExceptionsPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const list = useVmExceptions();
  const open = useVmOpen();
  const [confirm, setConfirm] = useState<string | null>(null);
  const rows = useMemo<Ticket[]>(() => list.map((e) => {
    const eps = endpointsOf(e), named = e.endpoints.map((id) => `${id} ${vmEndpoint(id)?.name ?? ''}`.trim());
    const v = validityOf(e);
    return {
      id: e.id, subject: e.name, requester: '', assignedTo: { name: '', initials: '' }, status: 'Open', priority: 'Medium',
      dueBy: new Date(e.created), createdBy: new Date(e.created),
      x_excType: e.type, x_excEndpoint: named.length ? named[0] + (named.length > 1 ? ` +${named.length - 1}` : '') : '—',
      x_excEndpointAll: named.join(', '),
      x_excGroup: e.groups.map((g) => groupById(g)?.name ?? g).join(', ') || '—',
      x_foundOn: `${eps.length} endpoint${eps.length === 1 ? '' : 's'}`, x_reason: e.reason,
      x_validity: v, x_validityText: v === 'Permanent' ? 'Permanent' : `${v === 'Expired' ? 'Expired' : 'Until'} ${day(e.until!)}`,
      x_added: day(e.created), x_addedBy: e.createdBy,
    } as unknown as Ticket;
  }), [list]);
  const cards = (rs: Ticket[]): StatCard[] => {
    const n = (t: string) => rs.filter((r) => (r as any).x_excType === t).length;
    return [
      { label: 'All', value: rs.length, sub: 'CVE exceptions' },
      { label: 'False positive', value: n('False positive'), sub: 'the scan was wrong', valueColor: 'var(--purple-80,#7C3AED)', filter: [{ id: 'k-fp', field: 'x_excType', condition: 'is', values: ['False positive'] }] },
      { label: 'Accepted risk', value: n('Accepted risk'), sub: 'real, accepted by the business', valueColor: 'var(--orange-80,#B45309)', filter: [{ id: 'k-ar', field: 'x_excType', condition: 'is', values: ['Accepted risk'] }] },
    ] as StatCard[];
  };
  const target = list.find((e) => e.id === confirm);
  return (
    <>
      <AssetRegisterPage
        activePage="vm-exceptions" stackModule="vm-cves" viewsStore="vm-exception" noun="exception" moduleCols="vm-exception"
        defaultViewName="Exceptions" footerNoun="exceptions" rows={rows} recordOf={() => null}
        filterAttrs={VM_EXC_FILTER_ATTRS} quickFilters={VM_EXC_QUICK_FILTERS} layouts={['list-kpi']} buildCards={() => cards(rows)}
        searchFields={['x_excType', 'x_excEndpointAll', 'x_excGroup', 'x_reason']}
        hideSelection moreActions={[]} onNavigate={onNavigate}
        onOpenRow={(t) => open.cve(t.subject)}
        onRowAction={(t, a) => { if (a === 'remove-exception') setConfirm(t.id); }}
      />
      {target && (
        /* a removal asks first: it puts the CVE back on every endpoint the exception covered */
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40" onClick={() => setConfirm(null)}>
          <div className="w-[440px] max-w-[92vw] rounded-lg bg-[color:var(--page-background-color,#fff)] p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Remove this exception?</h3>
            <p className="mt-2 text-[13px] leading-[1.55] text-[color:var(--detail-text-secondary,#64748B)]">{target.name} comes back in Detected CVEs on {endpointsOf(target).length} endpoint{endpointsOf(target).length === 1 ? '' : 's'}.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirm(null)} className="inline-flex h-8 items-center rounded border border-[color:var(--default-button-border,#DFE5ED)] px-3 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">Cancel</button>
              <button type="button" onClick={() => { removeVmException(target.id); setConfirm(null); toast.success(`Exception removed. ${target.name} is back in Detected CVEs.`); }} className="inline-flex h-8 items-center rounded bg-[color:var(--red-60-fill,#DC2626)] px-3 text-[13px] font-medium text-white hover:opacity-90">Remove</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
