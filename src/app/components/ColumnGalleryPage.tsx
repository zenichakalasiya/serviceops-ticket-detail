/* Column Gallery (Zeni, 30 Nov 2026) — ONE listing that shows every distinct column look the product's
 * listings use, side by side, so a decision (first: how a CLICKABLE NUMBER should look) can be made by
 * comparing them rather than by opening twenty modules.
 *
 * ⚠️ Nothing here is a copy. Every column is drawn by the REAL listing grid (TicketTable): a column key of
 * the form `g~<module>~<key>[~<variant>]` tells TicketTable to render `<key>` exactly as module `<module>`
 * renders it (see the top of its renderCell). So a look changed in a module changes here too.
 * The header names the look and the module it comes from. Rows are sample data. */
import { MOCK_TICKETS } from './TicketListPage';
import { AssetRegisterPage } from './AssetRegisterPage';
import type { Ticket } from './TicketTable';

const NAMES = ['Arjun Mehta', 'Priya Nair', 'Rahul Deshmukh', 'Sneha Iyer', 'System', 'Karan Shah'];
const sample = (i: number) => ({
  /* numbers */
  x_purchaseCount: [25, 4, 0, 120, 9, 60][i], x_availableQty: [6, 0, 42, 3, 18, 11][i], x_missing: [12, null, 0, 5, 1, 30][i],
  x_tasks: ['8/15', '2/2', '0/6', '11/20', '4/9', '1/1'][i], x_endpoints: [14, 3, 0, 52, 7, 1][i], x_impacted: [6, 3, 0, 12, 1, 2][i],
  x_kevCount: [3, 0, 12, 1, 0, 5][i], x_total: [6138, 1095, 240, 37, 0, 912][i], x_likes: [42, 3, 0, 18, 7, 1][i], x_dislikes: [2, 5, 0, 1, 0, 3][i],
  /* scores */
  x_cvss: [9.8, 8.8, 7.5, 5.3, 3.1, 0][i], x_cpScore: [96, 78, 42, null, 88, 63][i], x_completion: [100, 64, 12, 80, 35, 0][i],
  /* states */
  x_prio: ['P0', 'P1', 'P2', 'P3', 'P4', 'P1'][i], x_severity: ['Critical', 'High', 'Medium', 'Low', 'High', 'Critical'][i],
  x_exploit: ['Yes', 'No', 'Yes', 'No', 'No', 'Yes'][i], x_fixAvail: ['Yes', 'Partly', 'No', 'Yes', 'Yes', 'No'][i],
  x_latestTip: i === 0 ? 'Patch arrived on 24 Nov 2026. This tag stays for 7 days: 7 more days.' : '',
  x_reboot: ['Yes', 'No', 'May be', 'No', 'Yes', 'No'][i], x_approval: ['Approved', 'Declined', 'Approved', 'Approved', 'Declined', 'Approved'][i],
  x_approvalStatus: ['Approved', 'Pending Approval', 'Rejected', 'Draft', 'Approved', 'Not Approved'][i],
  x_approvalState: ['Approved', 'Pending', 'Rejected', 'Pending', 'Approved', 'Referred Back'][i],
  x_cpResult: ['Compliant', 'Non-Compliant', 'Compliant', null, 'Non-Compliant', 'Compliant'][i],
  x_posture: ['Excellent', 'Good', 'Fair', 'Poor', 'Critical', 'Good'][i], x_profile: ['L1', 'L2', 'L1', 'L2', 'L1', 'L1'][i],
  x_health: ['Healthy', 'Warning', 'Critical', 'Healthy', 'Not reported', 'Healthy'][i],
  x_type: ['Tabular', 'Matrix', 'Summary', 'Tabular', 'Chart', 'Matrix'][i], x_enabled: ['Enabled', 'Disabled', 'Enabled', 'Enabled', 'Disabled', 'Enabled'][i],
  /* people, links, chips */
  x_createdBy: NAMES[i], x_name: NAMES[(i + 1) % 6], x_isYou: i === 0, x_outOfOffice: i === 2, x_leaveNote: 'On leave until 4 Dec · Priya Nair covers',
  x_email: `${NAMES[(i + 1) % 6].split(' ')[0].toLowerCase()}@motadata.com`, x_reference: ['INC-32', 'CHG-2091', 'PRB-4412', '', 'INC-35', 'REQ-108'][i],
  x_referenceSubject: 'VPN not connecting for the finance team', x_office: ['Ahmedabad HQ', 'Pune', 'Bengaluru DC', 'Mumbai', 'Remote', 'Delhi'][i],
  x_tags: [['production', 'critical', 'finance'], ['dev'], [], ['production', 'eu'], ['lab', 'test', 'old', 'spare'], ['critical']][i],
  x_exploitedCves: [['CVE-2026-111497', 'CVE-2025-59287', 'CVE-2024-49039'], ['CVE-2023-36025'], [], ['CVE-2026-21510', 'CVE-2026-21513'], ['CVE-2022-26923'], []][i],
  x_ruleCode: `RUL-${101 + i}`, x_taskType: ['Investigation', 'Implementation', 'Testing', 'Approval', 'Documentation', 'Deployment'][i],
  x_ciType: ['Server', 'Application', 'Switch', 'Windows Laptop', 'Mac Laptop', 'Base CI'][i],
  x_softwareType: ['Managed', 'Discovered', 'Unmanaged', 'Managed', 'Discovered', 'Managed'][i],
  x_startDate: new Date(2026, 9 + (i % 3), 3 + i * 4), x_cvss31Vector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',
  x_model: ['Dell PowerEdge R750', 'HP EliteBook 840', 'Cisco Catalyst 9300', 'Lenovo ThinkPad T14', 'MacBook Pro 14', 'HPE ProLiant DL380'][i],
});

export const GALLERY_ROWS: Ticket[] = MOCK_TICKETS.slice(0, 6).map((t, i) => ({ ...t, ...sample(i) } as unknown as Ticket));

export function ColumnGalleryPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  return (
    <AssetRegisterPage
      activePage="column-gallery" stackModule="request" viewsStore="gallery" noun="row" moduleCols="gallery"
      defaultViewName="Every Column Look" footerNoun="rows" rows={GALLERY_ROWS} recordOf={() => null}
      layouts={['list']} showQuickFilters={false} showFilterBuilder={false} hideSelection moreActions={[]}
      onOpenRow={() => {}} onRowAction={() => {}} onNavigate={onNavigate}
    />
  );
}
