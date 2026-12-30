/* URL routing — the one place that says what a screen is called in the address bar.
 *
 * ⚠️ HASH routing, deliberately. This deploys as a static build to GitHub Pages, which has no
 * SPA rewrite: a real path like /serviceops-ticket-detail/admin/os-upgrade would 404 the moment
 * anyone opened it directly or refreshed. A hash never reaches the server, so every link here
 * works on a cold load with no server config at all.
 *
 * Shape: #/<page>  ·  #/admin/<module>  ·  #/admin/support-portal/<portal>
 *
 * Add a module by adding it in ONE place — a `Page` for a technician-portal listing, or an
 * `ADMIN_ROUTES` row for an admin screen. App reads this, AdminPage reads this; neither keeps
 * its own copy, so a slug can't mean two things.
 */

export type Page =
  | 'request' | 'problem' | 'change' | 'release'
  | 'hardware-assets' | 'software-assets' | 'non-it-assets' | 'consumable-assets'
  | 'software-licenses' | 'contracts' | 'purchases'
  | 'cmdb'
  | 'patches' | 'patch-deployments' | 'endpoints'
  | 'vulnerabilities' | 'detected-cves'
  // Vulnerability (New): the reworked module, kept beside the current one (Nov 2026).
  | 'vm-dashboard' | 'vm-endpoints' | 'vm-cves' | 'vm-vulnerabilities' | 'vm-exceptions' | 'column-gallery' | 'field-states'
  | 'bom-dashboard' | 'bom-software' | 'bom-ai' | 'bom-vulnerabilities' | 'bom-applications'
  // Brought in from the upstream prototype (Oct 2026 sync).
  | 'software-meter' | 'projects' | 'my-approvals' | 'automatic-patch-tests' | 'automatic-patch-deployments' | 'package-deployments' | 'registry-deployments' | 'knowledge' | 'tasks' | 'reports' | 'my-team' | 'icons' | 'views-lab'
  // Compliance, technician side: the four pages of the sidebar's Compliance flyout.
  | 'compliance-dashboard' | 'compliance-rules' | 'compliance-benchmarks' | 'compliance-policies' | 'compliance-endpoints'
  // The Dashboard module (ported from ServiceOps_Dashboard_v2, Oct 2026): one board, and the full listing.
  | 'dashboard' | 'dashboards'
  // The requester's Support Portal (default portal), from the profile popup.
  | 'portal'
  | 'admin';

/** The page a bare URL lands on. */
export const DEFAULT_PAGE: Page = 'request';

/* Page ids ARE the slugs — they were already written that way, so there is no second naming
 * scheme to keep in step. This list only exists so an unknown slug can be rejected. */
const PAGES: readonly Page[] = [
  'request', 'problem', 'change', 'release',
  'hardware-assets', 'software-assets', 'non-it-assets', 'consumable-assets',
  'software-licenses', 'contracts', 'purchases',
  'cmdb',
  'patches', 'patch-deployments', 'endpoints',
  'vulnerabilities', 'detected-cves',
  'vm-dashboard', 'vm-endpoints', 'vm-cves', 'vm-vulnerabilities', 'vm-exceptions', 'column-gallery', 'field-states',
  'bom-dashboard', 'bom-software', 'bom-ai', 'bom-vulnerabilities', 'bom-applications',
  'software-meter', 'projects', 'my-approvals', 'automatic-patch-tests', 'automatic-patch-deployments', 'package-deployments', 'registry-deployments', 'knowledge', 'tasks', 'reports', 'my-team', 'icons', 'views-lab',
  'compliance-dashboard', 'compliance-rules', 'compliance-benchmarks', 'compliance-policies', 'compliance-endpoints',
  'dashboard', 'dashboards',
  'portal',
  'admin',
];

/** An admin destination that owns a screen, addressed as #/admin/<slug>. */
export interface AdminRoute {
  slug: string;
  /** The `ADMIN_SECTIONS` title AdminPage.select() expects. */
  section: string;
  /** The level-2 card, where the screen belongs to one rather than to the section. */
  card?: string;
}

/* Only screens that actually exist. A section that is still a card grid has no slug, because a
 * URL promising a screen that isn't built is worse than no URL. */
export const ADMIN_ROUTES: readonly AdminRoute[] = [
  { slug: 'workflow', section: 'Automation', card: 'Workflow' },
  { slug: 'request-form', section: 'Request Management', card: 'Request Form' },
  { slug: 'request-form-rules', section: 'Request Management', card: 'Request Form Rule' },
  /* Every admin form page (Form Studio, 2 Nov 2026) — one form each, opened straight into its builder. */
  { slug: 'user-form', section: 'Users', card: 'User Form' },
  { slug: 'feedback-form', section: 'Request Management', card: 'Feedback Form' },
  { slug: 'problem-form', section: 'Problem Management', card: 'Problem Form' },
  { slug: 'change-form', section: 'Change Management', card: 'Change Form' },
  { slug: 'release-form', section: 'Release Management', card: 'Release Form' },
  { slug: 'task-form', section: 'Task Management', card: 'Task Form' },
  { slug: 'project-form', section: 'Project Management', card: 'Project Form' },
  { slug: 'software-license-fields', section: 'Asset Management', card: 'Software License Custom Fields' },
  { slug: 'asset-movement-fields', section: 'Asset Management', card: 'Asset Movement Custom Fields' },
  { slug: 'product-fields', section: 'Supplier Management', card: 'Product Custom Fields' },
  { slug: 'vendor-fields', section: 'Supplier Management', card: 'Vendor Custom Fields' },
  { slug: 'lifecycle-sync', section: 'Supplier Management', card: 'Lifecycle Sync' },
  { slug: 'edge-servers', section: 'Discovery And Agents', card: 'Edge Servers' },
  { slug: 'agent-uninstallation', section: 'Discovery And Agents', card: 'Agent Uninstallation Settings' },
  { slug: 'contract-fields', section: 'Contract Management', card: 'Contract Custom Fields' },
  { slug: 'purchase-fields', section: 'Purchase Management', card: 'Purchase Custom Fields' },
  { slug: 'purchase-price-fields', section: 'Purchase Management', card: 'Purchase Price Fields' },
  { slug: 'os-upgrade', section: 'Patch Management', card: 'OS Upgrade' },
  { slug: 'deployment-policies', section: 'Patch Management', card: 'Deployment Policies' },
  { slug: 'support-portal', section: 'Support Channels', card: 'Support Portal' },
  { slug: 'workspaces', section: 'Organization', card: 'Workspaces' },
  { slug: 'user-surveys', section: 'User Survey', card: 'User Surveys' },
  { slug: 'compliance-rules', section: 'Compliance Management', card: 'Rules' },
  { slug: 'compliance-benchmarks', section: 'Compliance Management', card: 'Benchmark' },
  { slug: 'bom-scope', section: 'BOM Management', card: 'BOM Scope' },
  { slug: 'bom-scheduler', section: 'BOM Management', card: 'BOM Scheduler' },
  { slug: 'bom-retention', section: 'BOM Management', card: 'BOM Retention' },
  { slug: 'bom-audit', section: 'BOM Management', card: 'BOM Audit' },
];

export const adminRouteBySlug = (slug: string): AdminRoute | undefined =>
  ADMIN_ROUTES.find((r) => r.slug === slug);

/** Reverse lookup for what the admin shell just opened, so it can report its own address. */
export const adminSlugFor = (section: string, card?: string): string | undefined =>
  (ADMIN_ROUTES.find((r) => r.section === section && r.card === card)
    ?? (card ? undefined : ADMIN_ROUTES.find((r) => r.section === section && !r.card)))?.slug;

export interface Route {
  page: Page;
  /** Admin module slug, when the page is 'admin' and a module is open. */
  admin?: string;
  /* A record INSIDE an admin module — today only a support portal, which is why it is named for
     what it is rather than a generic `id`. A second module wanting one should widen this
     deliberately rather than inherit a name that stopped describing it. */
  portal?: string;
  /** A form rule opened straight into its editor — #/admin/request-form-rules/<rule id>. The
      conflict / similar sidebars open a rule this way, in a new tab. */
  rule?: string;
  /** A workflow open in its editor — #/admin/workflow/<id> (e.g. WF-101). */
  workflow?: string;
  /** The board open on #/dashboard/<id>. Absent = the default board. */
  dashboard?: string;
}

/** The address of one portal, as a slug. Names are unique (see `uniquePageName`), so the slug is
 *  too — and it is far more use in a shared link than `spp-3`. */
export const portalSlug = (name: string, id: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || id.toLowerCase();

/** Read the address bar. Anything unrecognised falls back to the default page rather than
 *  rendering nothing — a mistyped link should land somewhere, not on a blank screen. */
export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  /* The old Compliance Visualization page (removed 23 Oct 2026) became the Compliance Dashboard
     plus the Benchmark and Endpoints pages; a saved link to it lands on the dashboard, and the
     canonicalising effect rewrites the bar. */
  /* The Compliance Dashboard is now a view of the Compliance Audit listing (10 Dec 2026): both old
     links land on that listing. */
  if (parts[0] === 'bom') return { page: 'bom-applications' }; // the per-endpoint BOM it replaced
  if (parts[0] === 'compliance-visualization' || parts[0] === 'compliance-dashboard') return { page: 'compliance-policies' };
  const page = parts[0] as Page | undefined;
  if (!page || !PAGES.includes(page)) return { page: DEFAULT_PAGE };
  if (page === 'dashboard') return { page, dashboard: parts[1] };
  if (page !== 'admin') return { page };
  const slug = parts[1];
  if (!slug || !adminRouteBySlug(slug)) return { page };
  /* ⚠️ A third segment only means something for the one module that has records. Anywhere else it
     is ignored rather than rejected — a stray segment should still land you on the module, not on
     the default page with no explanation. */
  return { page, admin: slug, portal: slug === 'support-portal' ? parts[2] : undefined, rule: slug === 'request-form-rules' ? parts[2] : undefined, workflow: slug === 'workflow' ? parts[2] : undefined };
}

export function formatHash(route: Route): string {
  if (route.page === 'admin' && route.admin) {
    if (route.rule) return `#/admin/${route.admin}/${route.rule}`;
    if (route.workflow) return `#/admin/${route.admin}/${route.workflow}`;
    return route.portal ? `#/admin/${route.admin}/${route.portal}` : `#/admin/${route.admin}`;
  }
  if (route.page === 'dashboard' && route.dashboard) return `#/dashboard/${route.dashboard}`;
  return `#/${route.page}`;
}

// ── Document title ─────────────────────────────────────────────────────────

/* What the browser tab, the bookmark and the history entry are called. The module leads, because
 * that is the part someone scanning a row of tabs is looking for. */
export const PRODUCT = 'Motadata ServiceOps';

const PAGE_TITLES: Record<Page, string> = {
  request: 'Requests',
  problem: 'Problems',
  change: 'Changes',
  release: 'Releases',
  'hardware-assets': 'Hardware Assets',
  'software-assets': 'Software Assets',
  'non-it-assets': 'Non-IT Assets',
  'consumable-assets': 'Consumable Assets',
  'software-licenses': 'Software Licenses',
  contracts: 'Contracts',
  purchases: 'Purchases',
  cmdb: 'CMDB',
  patches: 'Patches',
  'patch-deployments': 'Patch Deployments',
  endpoints: 'Endpoints',
  vulnerabilities: 'Vulnerabilities',
  'detected-cves': 'Detected CVEs',
  'vm-dashboard': 'Vulnerability Dashboard',
  'vm-endpoints': 'Vulnerability Endpoints',
  'vm-cves': 'Vulnerabilities (New)',
  'column-gallery': 'Column Gallery',
  'field-states': 'Field States',
  'vm-vulnerabilities': 'Remediation (New)',
  'vm-exceptions': 'Exceptions (New)',
  'bom-dashboard': 'BOM Dashboard',
  'bom-software': 'Software Components',
  'bom-ai': 'AI Components',
  'bom-vulnerabilities': 'BOM Vulnerabilities',
  'bom-applications': 'BOM Applications',
  'software-meter': 'Software Meter',
  'projects': 'Projects',
  'my-approvals': 'My Approvals',
  'automatic-patch-tests': 'Automatic Patch Tests',
  'automatic-patch-deployments': 'Automatic Patch Deployments',
  'package-deployments': 'Package Deployments',
  'registry-deployments': 'Registry Deployments',
  'compliance-dashboard': 'Compliance Dashboard',
  'compliance-rules': 'Compliance Rules',
  'compliance-benchmarks': 'Compliance Benchmarks',
  'compliance-policies': 'Compliance Audit',
  'compliance-endpoints': 'Compliance Endpoints',
  'knowledge': 'Knowledge',
  'tasks': 'Tasks',
  'reports': 'Reports',
  'my-team': 'My Team',
  'icons': 'Icon Gallery',
  'views-lab': 'Views Lab',
  dashboard: 'Dashboard',
  dashboards: 'Manage Dashboards',
  portal: 'Support Portal',
  admin: 'Admin',
};

/* An admin screen is named by its CARD where it has one, otherwise by its section — the same
 * words the sidebar uses, so the tab agrees with the nav rather than inventing a third name. */
export function titleFor(route: Route): string {
  const r = route.page === 'admin' && route.admin ? adminRouteBySlug(route.admin) : undefined;
  const name = r ? (r.card ?? r.section) : PAGE_TITLES[route.page];
  return `${name} · ${PRODUCT}`;
}

/** The absolute link to a portal — what Copy link puts on the clipboard. Built from the page's own
 *  origin and path so it is correct on localhost, on Pages and behind any base path. */
export const portalLink = (slug: string) =>
  `${window.location.origin}${window.location.pathname}#/admin/support-portal/${slug}`;
