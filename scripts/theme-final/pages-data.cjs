/* Page-wise check (Theme Final, from 16 Dec 2026). Every page of the product, in the order we check them.
 * A page is done only when Zeni approves it in BOTH modes. Read by live-page.cjs (Pages tab).
 * route = the hash the live app opens; detail rows open the listing and its first record.
 * CHECK[id] = { light: 'ok' | 'issues' | '', dark: 'ok' | 'issues' | '', issues: ['...'], decision: '...', date: 'DD Mon YYYY' }
 * The component log (APPROVED in review-data.cjs) is separate and is never trimmed. */

// The checklist used on every page, top to bottom, in Light and Dark.
const CHECKLIST = [
  'Left rail and top bar', 'Page header and KPI cards', 'AI banners and cards', 'Filters row',
  'Grid: header, rows, ID pills, status, priority, avatars', 'Pagination', 'Detail header and tabs',
  'Properties panel', 'Forms and fields', 'Charts', 'Popups, dropdowns, toasts and tooltips',
];
// States to look at on every page.
const STATES = ['At rest', 'Hover and selected row', 'Dropdown or popup open', 'Filter applied', 'Empty, loading, error, disabled', 'Scrolled (sticky headers)', 'Small drawer view and narrow window'];

const P = (area, id, name, route, kind) => ({ area, id, name, route, kind });
const PAGES = [
  // 1. Request
  P('1. Request', 'request', 'Requests listing', 'request', 'Listing'),
  P('1. Request', 'request-detail', 'Request detail (V1, INC-32)', 'request', 'Detail'),
  P('1. Request', 'request-v2', 'Request detail V2 (INC-33)', 'request', 'Detail'),
  P('1. Request', 'request-sr', 'Service request detail (INC-35)', 'request', 'Detail'),
  P('1. Request', 'request-create', 'Create incident', 'create/request', 'Create'),
  // 2. Problem, Change, Release
  ...[['problem', 'Problems'], ['change', 'Changes'], ['release', 'Releases']].flatMap(([r, n]) => [
    P('2. Problem, Change, Release', r, n + ' listing', r, 'Listing'),
    P('2. Problem, Change, Release', r + '-detail', n.slice(0, -1) + ' detail', r, 'Detail'),
    P('2. Problem, Change, Release', r + '-create', 'Create ' + n.slice(0, -1).toLowerCase(), 'create/' + r, 'Create')]),
  // 3. Assets and CMDB
  ...[['hardware-assets', 'Hardware assets'], ['software-assets', 'Software assets'], ['non-it-assets', 'Non-IT assets'], ['consumable-assets', 'Consumable assets'],
    ['software-licenses', 'Software licenses'], ['contracts', 'Contracts'], ['purchases', 'Purchases'], ['cmdb', 'CMDB']].flatMap(([r, n]) => [
    P('3. Assets and CMDB', r, n + ' listing', r, 'Listing'), P('3. Assets and CMDB', r + '-detail', n + ' detail', r, 'Detail')]),
  P('3. Assets and CMDB', 'asset-create', 'Add asset', 'create/asset', 'Create'),
  P('3. Assets and CMDB', 'ci-create', 'Add CI', 'create/ci', 'Create'),
  P('3. Assets and CMDB', 'purchase-create', 'Create purchase order', 'create/purchase', 'Create'),
  P('3. Assets and CMDB', 'contract-create', 'Create contract', 'create/contract', 'Create'),
  // 4. Patch
  ...[['patches', 'Patches'], ['patch-deployments', 'Patch deployments'], ['endpoints', 'Endpoints'], ['automatic-patch-tests', 'Automatic patch tests'],
    ['automatic-patch-deployments', 'Automatic patch deployments'], ['package-deployments', 'Package deployments'], ['registry-deployments', 'Registry deployments'], ['bom-applications', 'BOM applications'], ['bom-software', 'BOM software components'], ['bom-ai', 'BOM AI components'], ['bom-vulnerabilities', 'BOM vulnerabilities']].flatMap(([r, n]) => [
    P('4. Patch', r, n + ' listing', r, 'Listing'), P('4. Patch', r + '-detail', n + ' detail', r, 'Detail')]),
  P('4. Patch', 'bom-dashboard', 'BOM dashboard', 'bom-dashboard', 'Dashboard'),
  P('4. Patch', 'patch-deployments-create', 'Create patch deployment', 'patch-deployments', 'Create'),
  // 5. Vulnerability
  P('5. Vulnerability', 'vm-dashboard', 'Vulnerability dashboard', 'vm-dashboard', 'Dashboard'),
  ...[['vm-cves', 'Vulnerabilities (New)'], ['vm-vulnerabilities', 'Remediation (New)'], ['vm-endpoints', 'Vulnerability endpoints'], ['vm-exceptions', 'Exceptions'],
    ['vulnerabilities', 'Vulnerabilities (current)'], ['detected-cves', 'Detected CVEs (current)']].flatMap(([r, n]) => [
    P('5. Vulnerability', r, n + ' listing', r, 'Listing'), ...(r === 'vm-exceptions' ? [] : [P('5. Vulnerability', r + '-detail', n + ' detail', r, 'Detail')])]),
  // 6. Compliance
  P('6. Compliance', 'compliance-dashboard', 'Compliance dashboard', 'compliance-dashboard', 'Dashboard'),
  ...[['compliance-rules', 'Rules'], ['compliance-policies', 'Compliance audit'], ['compliance-endpoints', 'Compliance endpoints'], ['compliance-benchmarks', 'Benchmarks']].flatMap(([r, n]) => [
    P('6. Compliance', r, n + ' listing', r, 'Listing'), P('6. Compliance', r + '-detail', n + ' detail', r, 'Detail')]),
  P('6. Compliance', 'compliance-policies-create', 'Create audit', 'compliance-policies', 'Create'),
  // 7. Work
  ...[['knowledge', 'Knowledge'], ['tasks', 'Tasks'], ['projects', 'Projects'], ['my-approvals', 'My approvals'], ['my-team', 'My team'], ['reports', 'Reports'], ['software-meter', 'Software meter']].flatMap(([r, n]) => [
    P('7. Work', r, n + ' listing', r, 'Listing'), ...(['my-team', 'reports'].includes(r) ? [] : [P('7. Work', r + '-detail', n + ' detail', r, 'Detail')])]),
  P('7. Work', 'project-create', 'Create project', 'create/project', 'Create'),
  // 8. Dashboards
  P('8. Dashboards', 'dashboard', 'Dashboard board', 'dashboard', 'Dashboard'),
  P('8. Dashboards', 'dashboards', 'Manage dashboards', 'dashboards', 'Listing'),
  // 9. Admin
  P('9. Admin', 'admin', 'Admin overview', 'admin', 'Admin'),
  ...[['workflow', 'Workflow'], ['request-form', 'Request form builder'], ['request-form-rules', 'Request form rules'], ['user-form', 'User form'], ['feedback-form', 'Feedback form'],
    ['problem-form', 'Problem form'], ['change-form', 'Change form'], ['release-form', 'Release form'], ['task-form', 'Task form'], ['project-form', 'Project form'],
    ['software-license-fields', 'Software license fields'], ['asset-movement-fields', 'Asset movement fields'], ['product-fields', 'Product fields'], ['vendor-fields', 'Vendor fields'],
    ['contract-fields', 'Contract fields'], ['purchase-fields', 'Purchase fields'], ['purchase-price-fields', 'Purchase price fields'], ['lifecycle-sync', 'Lifecycle sync'],
    ['agent-uninstallation', 'Agent uninstallation'], ['os-upgrade', 'OS upgrade'], ['deployment-policies', 'Deployment policies'], ['support-portal', 'Support portal (listing)'],
    ['user-surveys', 'User surveys'], ['compliance-rules', 'Compliance rules (admin)'], ['compliance-benchmarks', 'Benchmarks (admin)'], ['bom-scope', 'BOM scope'],
    ['bom-audit', 'BOM audit'], ['bom-scheduler', 'BOM scheduler'], ['bom-retention', 'BOM retention']].map(([r, n]) => P('9. Admin', 'admin-' + r, n, 'admin/' + r, 'Admin')),
  P('9. Admin', 'admin-workflow-editor', 'Workflow builder', 'admin/workflow/WF-101', 'Admin'),
  P('9. Admin', 'admin-request-form-rule-editor', 'Form rule editor', 'admin/request-form-rules', 'Admin'),
  // 10. Portals
  P('10. Portals', 'portal-builder', 'Support portal builder', 'admin/support-portal', 'Builder'),
  P('10. Portals', 'portal', 'Requester portal', 'portal', 'Portal'),
  // 11. Review tools (lowest priority)
  ...[['column-gallery', 'Column gallery'], ['field-states', 'Field states'], ['icons', 'Icon gallery'], ['views-lab', 'Views lab']].map(([r, n]) => P('11. Review tools', r, n, r, 'Tool')),
];

// Results, filled in as Zeni approves each page.
/* Each note is ONE short line with a state: fixed | open | kept | ok. */
const N = (s, t) => ({ s, t });
const CHECK = {
  request: { light: 'ok', dark: 'ok', date: '16 Dec 2026', notes: [
    N('fixed', 'Dark grid hovers: editable cell zinc-800, column header zinc-900 (29 Dec)'),
    N('ok', 'Machine check: no errors, no off-palette colours'),
    N('kept', 'Dark orange row tint'),
    N('kept', 'Pagination words quieter in Dark (minor text)'),
    N('fixed', 'Light grid lines: slate-100'),
    N('fixed', 'Light row hover: slate-50; selected: slate-100 70%'),
    N('fixed', 'Light Filters button: same colour as icon buttons'),
    N('fixed', 'Popup search boxes: plain field, one thin line'),
    N('fixed', 'Unread dots: solid orange and blue'),
    N('fixed', 'Light fields: lines slate-200, placeholder slate-400'),
    N('fixed', 'KPI hover: border only, no fill')] },
  'request-v2': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Shared tabs and right panel carry every request-detail fix'), N('fixed', 'Status colours match the grid everywhere: In Progress blue, Pending and On Hold orange (all detail pages)'), N('fixed', 'Header Priority and Incident Details Priority: approved priority icon (header fix reaches Problem, Change, Release too)'), N('fixed', 'Incident Details form: Assignee shows the technician avatar'), N('fixed', 'Urgency and Impact: small dot in the level colour, neutral text (columns, right panel, forms)'), N('kept', 'Request Fields / Additional Fields buttons: ignored (V2 was a PMG option; the product uses the INC-30 design)')] },
  'request-sr': { light: 'issues', dark: 'issues', date: '17 Dec 2026', notes: [N('ok', 'Header, right panel, Tasks (staged), Approvals, Service Request item: all on approved colours'), N('open', 'Tasks (Dark): the Service Catalog Task box keeps an outline around the filled task cards (a box inside a box)')] },
  'problem': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Same as the approved Requests listing: KPI cards, grid, status pills, flags, avatars'), N('fixed', 'AI suggestion strip uses the approved listing AI banner colours (Linear)')] },
  'problem-detail': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('fixed', 'System Information card title and icon now match Problem / Requester Information'), N('fixed', 'Dark: Analysis card titles (Root Cause, Symptoms, Impact, Work Around) one step brighter, like approved item cards'), N('ok', 'Conversation, Tasks, Relations, Audit Trails, Resolution and the right panel follow the approved components')] },
  'change': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Same as the approved listings: KPI cards, grid, status pills, risk and type dots, avatars')] },
  'change-detail': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('fixed', 'View less is a blue text link like View more (every detail page)'), N('fixed', 'P1 to P4 priority shows its coloured flag in the header and Key Information'), N('fixed', 'Date picker opens 4px from its field'), N('fixed', 'Planned / Actual Rollout headings one step brighter in Dark'), N('fixed', 'Field labels one step dimmer in Dark (zinc-500)'), N('fixed', 'Attachment row hover: no white fade, product tooltips, long names scroll')] },
  'change-create': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Same as the approved Create Incident')] },
  'release': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Same as the approved listings')] },
  'release-detail': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('fixed', 'Release Calendar drawn like the product date picker (also Change Calendar)'), N('fixed', 'Header Type = the record’s own type, in the grid’s colour (Change too)'), N('fixed', 'In Progress is blue and Pending orange in Key Information and the status button (Change, Problem too)')] },
  'hardware-assets': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'software-assets': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'non-it-assets': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'consumable-assets': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'software-licenses': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'contracts': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'purchases': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'hardware-detail': { light: 'issues', dark: 'issues', date: '20 Dec 2026', notes: [N('fixed', 'Overview: timeline bars — Light 500 shades, Dark one step dimmer (600)'), N('fixed', 'Overview: inner tiles of Users / Location / Financial / Contracts zinc-925 in Dark'), N('fixed', 'Overview: 7 lower cards 1px less padding top and bottom, title gap 20px'), N('fixed', 'Header and panel status now one value (AST-007)'), N('open', 'Overview: the two AI summary buttons look different (outline vs fill) — waiting for Zeni'), N('open', 'AI box floats over the Overview cards (no reply bar on asset pages)'), N('open', 'Agent health dot in Light is yellow-700 (brownish)'), N('fixed', 'Properties: Hardware / Computer Properties boxes zinc-925 in Dark'), N('fixed', 'Hardware tab data boxes and Financials cost rows / chips zinc-925 in Dark'), N('ok', 'Software, Baseline, Relationship, Approvals, Relations, History follow the approved components'), N('open', 'Financials: 4 cost KPI cards are the approved KPI card (zinc-900) — ask Zeni'), N('open', 'Orange + buttons (Software tab, Hardware tab rows) — the 67-button question')] },
  'cmdb': { light: 'issues', dark: 'issues', date: '20 Dec 2026', notes: [N('ok', 'Listing: approved components; no old-theme colours'), N('ok', 'Detail (Dependency Map + all 8 CI Details tabs): cards, tabs, rail, properties panel follow the approved components, Light and Dark'), N('fixed', 'AI box on the listing read "cmdb" in lowercase; now "CMDB"'), N('open', 'Software tab "Add Software" + button is orange: it reads the technician avatar colour, not the main button (same mistake in 67 buttons across 20 files)')] },
  'patch-deployments': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'endpoints': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'automatic-patch-tests': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'automatic-patch-deployments': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'package-deployments': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'registry-deployments': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'vm-cves': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'vm-vulnerabilities': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'vm-endpoints': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'vulnerabilities': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'detected-cves': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'compliance-rules': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'compliance-policies': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'compliance-endpoints': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'compliance-benchmarks': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'knowledge': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'tasks': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'my-team': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'reports': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'software-meter': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'dashboards': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Matches the approved listing components; no old-theme colours found (scan, Light and Dark)')] },
  'vm-exceptions': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('fixed', 'Was not themed (old Blue look even in Dark); added to the Theme Final pages')] },
  'projects': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('fixed', 'Status by meaning: Open violet, Planning orange, Implementation blue, On Hold orange, Completed green, Cancelled red')] },
  'my-approvals': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('fixed', 'Approval Pending tag: no dot; Light amber-50 / amber-800, Dark unchanged'), N('kept', 'Selected KPI card and coloured action buttons kept as they are')] },
  'patches': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('fixed', 'Approval Pending / Not Approved tag: Light amber, Dark unchanged')] },
  'hardware-assets-detail': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Header, Overview, properties panel and every tab match the approved components'), N('fixed', 'Financials: cost cards are the approved KPI card, Cost breakdown bars use the chart colours (no white bar in Dark)')] },
  'software-assets-detail': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Header, Overview, properties panel and every tab match the approved components'), N('fixed', 'Financials: cost cards are the approved KPI card, Cost breakdown bars use the chart colours (no white bar in Dark)')] },
  'non-it-assets-detail': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Header, Overview, properties panel and every tab match the approved components'), N('fixed', 'Financials: cost cards are the approved KPI card, Cost breakdown bars use the chart colours (no white bar in Dark)')] },
  'consumable-assets-detail': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Header, Overview, properties panel and every tab match the approved components'), N('fixed', 'Financials: cost cards are the approved KPI card, Cost breakdown bars use the chart colours (no white bar in Dark)')] },
  'software-licenses-detail': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Header, Overview, properties panel and tabs match the approved components')] },
  'contracts-detail': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Header, Overview, properties panel and tabs match the approved components')] },
  'purchases-detail': { light: 'ok', dark: 'issues', date: '17 Dec 2026', notes: [N('ok', 'Header, Overview, properties panel and tabs match the approved components'), N('open', 'Purchase Details: Total Cost bar is a white-to-blue gradient in Dark, label unreadable; asked Zeni')] },
  'problem-create': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('fixed', 'Due By is now the product date field with its calendar popup (every date / date-time field on create forms)')] },
  'request-create': { light: 'ok', dark: 'ok', date: '17 Dec 2026', notes: [N('ok', 'Light: fields on the approved firmer lines, sections, buttons and Linked items cards all clean'), N('kept', 'Dark: description editor colour buttons kept as they are (Zeni: good to go)'), N('fixed', 'Dark: empty-state pictures redrawn in zinc (all create forms)')] },
  'request-detail': { light: 'issues', dark: 'issues', date: '16 Dec 2026', notes: [
    N('ok', 'Machine check: no errors, no off-palette colours'),
    N('kept', 'AI card small grey lines quieter in Dark (minor text)'),
    N('fixed', 'Attachments: sub-line one step darker (Dark)'), N('fixed', 'Avatars product-wide: tint chosen from the letters'), N('fixed', 'Conversation: requester name in the title colour'), N('fixed', 'Tab toolbar icon buttons filled, no outline (Dark, every detail page)'), N('fixed', 'Tasks: filled cards, calmer second line, lucide edit and delete icons'), N('fixed', 'Approvals: softer card hover, tinted avatars'), N('fixed', 'Relations: ID in the theme colour, filled cards'), N('fixed', 'Tasks: approved status pill, priority bars, soft avatars'),
    N('fixed', 'Relations: approved status pill, priority bars, soft avatars (all modules)'),
    N('fixed', 'Header Status button: dot uses the approved status colour'),
    N('fixed', 'Right panel Urgency: coloured word'),
    N('fixed', 'Right panel Priority: approved priority icon'),
    N('fixed', 'AI Suggestions: approved status pills, tinted avatars, visible card fill + hover'),
    N('fixed', 'Audit Trail: new values in their accent colour (all detail pages)'),
    N('fixed', 'Stacked avatars: more room, a ring between each, own tint'),
    N('fixed', 'AI Summary: two filled buttons in a calm pastel gradient'),
    N('kept', 'Activity: solid + buttons kept (Zeni)')] },
  admin: { light: 'ok', dark: 'ok', date: '27 Dec 2026', notes: [
    N('fixed', 'Three layers in Dark: page zinc-950, sections zinc-925, module cards zinc-900'),
    N('fixed', 'Icon tiles fill only, no ring; one step off their surface (Dark section zinc-900 / card zinc-800; Light section slate-100 / card slate-100)'),
    N('fixed', 'Section header hover: row Light slate-100 / Dark zinc-900, its icon tile Light slate-200 / Dark zinc-800'),
    N('fixed', 'Card hover: no outline, slight shadow (Dark kept subtle); icon tile Light slate-300 / Dark zinc-700 with zinc-200 icon'),
    N('fixed', 'Page padding 16px on all sides, full width'),
    N('fixed', 'Dark: subtitles, card descriptions, counts and the admin menu headings raised to zinc-400 (all admin pages)')] },
  'admin-request-form-rules': { light: 'ok', dark: 'ok', date: '27 Dec 2026', notes: [
    N('fixed', 'Pill tabs: track corners 4px in both themes; Dark 4px around the filled tab'),
    N('fixed', 'Popups (Dark): hover one step lighter (zinc-700 on zinc-800); unchecked checkbox outline zinc-500')] },
  'admin-request-form-rule-editor': { light: 'ok', dark: 'ok', date: '27 Dec 2026', notes: [
    N('fixed', 'Section panels (Rule details, When, Check if, Then, Reverse) zinc-925 (Dark)'),
    N('fixed', 'Help guide panel = page colour, topic cards zinc-925 (Dark)'),
    N('fixed', 'Similar rule card yellow-500 12% (hover 15%), Conflict card red-500 12% (Dark)'),
    N('fixed', 'Info popup under a card zinc-900; title zinc-200, points zinc-300, dots zinc-500; Got it = primary button (Dark)'),
    N('fixed', 'Similar rules / Resolve conflicts drawers: second-layer panels zinc-925 (Dark)'),
    N('fixed', 'Similar rules banner yellow like the Similar card (both themes)'),
    N('fixed', 'Action-row conflict icon red, like delete (Dark)')] },
  'admin-support-portal': { light: 'ok', dark: 'ok', date: '27 Dec 2026', notes: [
    N('fixed', 'Editor chrome on the approved colours: panels, rail (hover zinc-900 in Dark), toolbars, popups, colour picker, banner tools'),
    N('fixed', 'Theme panel: Theme style / Font family are product fields; theme list = product popup with each row in its own colour tint'),
    N('fixed', 'Portal preview on canvas follows the palette; in Dark page zinc-950, cards zinc-900, lines zinc-800; portal dark toggle uses the same layers'),
    N('fixed', 'Template hover: picture dimmed, Use template always a white button (any theme)'),
    N('kept', 'Banner art and colour, theme colour dots and swatches, admin-chosen top bar colour (the portal\'s own design)'),
    N('fixed', 'Editor hovers follow the theme (no pale flash in Dark); red delete hovers kept')] },
  'admin-os-upgrade': { light: 'ok', dark: 'ok', date: '28 Dec 2026', notes: [
    N('fixed', 'Upload Status = the approved status pill (tinted tile + dot): Uploaded green, Failed red, In Progress blue, Paused orange, Cancelled / Not Uploaded grey'),
    N('fixed', 'Muted text zinc-400 (Dark, all admin pages)')] },
  dashboard: { light: 'ok', dark: 'ok', date: '28 Dec 2026', notes: [
    N('fixed', 'Header buttons (Groups, time range, refresh, interval, export, more, sidebar toggle) = the listing toolbar buttons in Dark: zinc-925 fill, no outline, zinc-300 text and icons'),
    N('fixed', 'Widget header band and stroke in Dark = zinc-900, one solid shade (was zinc-600 at 22%, an opacity colour). Zeni, 29 Dec'),
    N('ok', 'Section bars, widget cards, charts and the AI button already on the approved colours'),
    N('ok', 'No page errors in Light or Dark')] },
  dashboards: { light: 'ok', dark: 'ok', date: '28 Dec 2026', notes: [
    N('fixed', 'Sidebar toggle = the listing toolbar button (Dark)'),
    N('ok', 'Status switches green = the approved grid Enable switch; pill tabs with the 4px track')] },
};

module.exports = { PAGES, CHECK, CHECKLIST, STATES };
