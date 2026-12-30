import { useRef } from 'react';
import { AiSparkle } from './AiSparkle';
import {
  IconDashboard,
  IconRequest,
  IconProblem,
  IconChange,
  IconRelease,
  IconAssets,
  IconCMDB,
  IconVulnerability,
  IconPatch,
  IconPackage,
  IconProject,
  IconKnowledge,
  IconReport,
  IconMyApproval,
  IconTask,
  IconMyTeam,
  IconBom,
} from './SidebarIcons';
import { Shapes, ShieldCheck, LayoutTemplate, Cpu, AppWindow, Boxes, Recycle, KeyRound, Gauge, FileText, ShoppingCart, Rocket, Monitor, ClipboardCheck, Settings, LayoutDashboard, ListChecks, ScrollText, ShieldOff, ShieldAlert, Sparkles, Layers } from 'lucide-react';
import { Tooltip, TooltipTrigger, TooltipContent } from './ui/tooltip';
import { useAiPlacement, useAiRailDock } from './iris/aiPlacementUi';

// Asset sub-modules surfaced in the hover flyout (grouped with dividers).
const ASSET_GROUPS: { icon: React.ReactNode; label: string }[][] = [
  [
    { icon: <Cpu size={16} />, label: 'Hardware Assets' },
    { icon: <AppWindow size={16} />, label: 'Software Assets' },
    { icon: <Boxes size={16} />, label: 'Non-IT Assets' },
    { icon: <Recycle size={16} />, label: 'Consumable Assets' },
  ],
  [
    { icon: <KeyRound size={16} />, label: 'Software Licenses' },
    { icon: <Gauge size={16} />, label: 'Software Meter' },
  ],
  [
    { icon: <FileText size={16} />, label: 'Contracts' },
    { icon: <ShoppingCart size={16} />, label: 'Purchases' },
  ],
];

/** Assets nav item with a hover flyout listing the asset sub-modules. */
function AssetsNavItem({ activePage, onNavigate }: { activePage?: string; onNavigate?: (page: string) => void }) {
  // Map flyout labels to a navigable page.
  const pageFor = (label: string): string | undefined =>
    label === 'Hardware Assets' ? 'hardware-assets'
      : label === 'Software Assets' ? 'software-assets'
      : label === 'Non-IT Assets' ? 'non-it-assets'
      : label === 'Consumable Assets' ? 'consumable-assets'
      : label === 'Software Licenses' ? 'software-licenses'
      : label === 'Software Meter' ? 'software-meter'
      : label === 'Contracts' ? 'contracts'
      : label === 'Purchases' ? 'purchases'
      : undefined;
  const sectionActive = activePage === 'hardware-assets' || activePage === 'software-assets' || activePage === 'non-it-assets' || activePage === 'consumable-assets' || activePage === 'software-licenses' || activePage === 'software-meter' || activePage === 'contracts' || activePage === 'purchases';
  return (
    <div className="relative group">
      <NavItem icon={<IconAssets size={20} />} active={sectionActive} title="Assets" disableTooltip />
      {/* Flyout — pl-2 keeps a visual gap while bridging the hover area */}
      <div className="absolute left-full top-0 z-[9999] hidden group-hover:block pl-2">
        <div className="app-menu w-[210px] bg-[color:var(--page-background-color,#fff)] rounded-lg shadow-lg border border-[color:var(--detail-border,#DFE5ED)] py-1">
          {ASSET_GROUPS.map((group, gi) => (
            <div key={gi}>
              {gi > 0 && <div className="my-1 border-t border-[color:var(--detail-border-soft,#F0F2F5)]" />}
              {group.map((item) => {
                const page = pageFor(item.label);
                const isActive = !!page && page === activePage;
                return (
                  <button
                    key={item.label}
                    onClick={() => page && onNavigate?.(page)}
                    className={`w-full px-3 py-2 text-[13px] text-left transition-colors flex items-center gap-2.5 ${
                      isActive ? 'bg-[color:var(--nav-selected-bg,#3D8BD0)] [--on-fill:var(--nav-selected-text,#fff)] text-[color:var(--on-fill,#fff)]' : 'hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] text-[color:var(--detail-text,#364658)]'
                    }`}
                  >
                    <span className={`flex-shrink-0 ${isActive ? 'text-[color:var(--on-fill,#fff)]' : 'text-[color:var(--detail-text-secondary,#6B7280)]'}`}>{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Vulnerability sub-modules surfaced in the hover flyout. All three navigate; Endpoint reuses the
// Patch module's Endpoints listing + detail page (same 'endpoints' route).
const VULNERABILITY_ITEMS: { icon: React.ReactNode; label: string; page?: string }[] = [
  { icon: <IconPatch size={16} />, label: 'Vulnerabilities', page: 'vulnerabilities' },
  { icon: <IconVulnerability size={16} />, label: 'Detected CVEs', page: 'detected-cves' },
  { icon: <Monitor size={16} />, label: 'Endpoint', page: 'endpoints' },
];

/** Vulnerability nav item with a hover flyout listing its sub-modules (mirrors PatchNavItem). */
function VulnerabilityNavItem({ activePage, onNavigate }: { activePage?: string; onNavigate?: (page: string) => void }) {
  const sectionActive = activePage === 'vulnerabilities' || activePage === 'detected-cves';
  return (
    <div className="relative group">
      <NavItem icon={<IconVulnerability size={20} />} active={sectionActive} title="Vulnerability" disableTooltip />
      {/* Flyout — pl-2 keeps a visual gap while bridging the hover area */}
      <div className="absolute left-full top-0 z-[9999] hidden group-hover:block pl-2">
        <div className="app-menu w-[210px] bg-[color:var(--page-background-color,#fff)] rounded-lg shadow-lg border border-[color:var(--detail-border,#DFE5ED)] py-1">
          {VULNERABILITY_ITEMS.map((item) => {
            const isActive = !!item.page && item.page === activePage;
            return (
              <button
                key={item.label}
                onClick={() => item.page && onNavigate?.(item.page)}
                className={`w-full px-3 py-2 text-[13px] text-left transition-colors flex items-center gap-2.5 whitespace-nowrap ${
                  isActive ? 'bg-[color:var(--nav-selected-bg,#3D8BD0)] [--on-fill:var(--nav-selected-text,#fff)] text-[color:var(--on-fill,#fff)]' : 'hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] text-[color:var(--detail-text,#364658)]'
                }`}
              >
                <span className={`flex-shrink-0 ${isActive ? 'text-[color:var(--on-fill,#fff)]' : 'text-[color:var(--detail-text-secondary,#6B7280)]'}`}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* Vulnerability (New) — the reworked module (Dashboard · Endpoints · Detected CVEs · Vulnerabilities),
   kept as its own icon directly under the current Vulnerability one so the two can be compared.
   The small blue dot on the icon is what tells the two shields apart at a glance. */
const VM_NEW_ITEMS: { icon: React.ReactNode; label: string; page: string }[] = [
  { icon: <LayoutDashboard size={16} />, label: 'Dashboard', page: 'vm-dashboard' },
  { icon: <IconVulnerability size={16} />, label: 'Vulnerabilities', page: 'vm-cves' },
  { icon: <IconPatch size={16} />, label: 'Remediation', page: 'vm-vulnerabilities' },
  { icon: <Monitor size={16} />, label: 'Endpoints', page: 'vm-endpoints' },
  { icon: <ShieldOff size={16} />, label: 'Exceptions', page: 'vm-exceptions' },
];
function VulnerabilityNewNavItem({ activePage, onNavigate }: { activePage?: string; onNavigate?: (page: string) => void }) {
  const sectionActive = VM_NEW_ITEMS.some((i) => i.page === activePage);
  return (
    <div className="relative group">
      <NavItem icon={<span className="relative inline-flex"><IconVulnerability size={20} /><span className={`absolute -right-1 -top-1 size-[7px] rounded-full ring-2 ${sectionActive ? 'bg-[color:var(--page-background-color,#fff)] ring-[color:var(--detail-accent,#3D8BD0)]' : 'bg-[color:var(--nav-selected-bg,#3D8BD0)] [--on-fill:var(--nav-selected-text,#fff)] ring-[color:var(--detail-border-soft,#f9fafb)]'}`} /></span>} active={sectionActive} title="Vulnerability (New)" disableTooltip />
      <div className="absolute left-full top-0 z-[9999] hidden group-hover:block pl-2">
        <div className="app-menu w-[210px] bg-[color:var(--page-background-color,#fff)] rounded-lg shadow-lg border border-[color:var(--detail-border,#DFE5ED)] py-1">
          <div className="flex items-center gap-2 px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--detail-text-muted,#7B8FA5)]">Vulnerability<span className="rounded-sm bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 py-px text-[10px] font-semibold normal-case tracking-normal text-[color:var(--detail-accent,#3D8BD0)]">New</span></div>
          {VM_NEW_ITEMS.map((item) => {
            const isActive = item.page === activePage;
            return (
              <button
                key={item.label}
                onClick={() => onNavigate?.(item.page)}
                className={`w-full px-3 py-2 text-[13px] text-left transition-colors flex items-center gap-2.5 whitespace-nowrap ${isActive ? 'bg-[color:var(--nav-selected-bg,#3D8BD0)] [--on-fill:var(--nav-selected-text,#fff)] text-[color:var(--on-fill,#fff)]' : 'hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] text-[color:var(--detail-text,#364658)]'}`}
              >
                <span className={`flex-shrink-0 ${isActive ? 'text-[color:var(--on-fill,#fff)]' : 'text-[color:var(--detail-text-secondary,#6B7280)]'}`}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Patch sub-modules surfaced in the hover flyout. Patches + Patch Deployment navigate; the
// rest are prototype placeholders (no navigation yet).
const PATCH_ITEMS: { icon: React.ReactNode; label: string; page?: string }[] = [
  { icon: <IconPatch size={16} />, label: 'Patches', page: 'patches' },
  { icon: <Rocket size={16} />, label: 'Patch Deployment', page: 'patch-deployments' },
  { icon: <Monitor size={16} />, label: 'Endpoint', page: 'endpoints' },
  { icon: <ClipboardCheck size={16} />, label: 'Automatic Patch Test', page: 'automatic-patch-tests' },
  { icon: <Settings size={16} />, label: 'Automatic Patch Deployment', page: 'automatic-patch-deployments' },
];

/** Patch nav item with a hover flyout listing the patch sub-modules (mirrors AssetsNavItem). */
function PatchNavItem({ activePage, onNavigate }: { activePage?: string; onNavigate?: (page: string) => void }) {
  const sectionActive = activePage === 'patches' || activePage === 'patch-deployments' || activePage === 'endpoints';
  return (
    <div className="relative group">
      <NavItem icon={<IconPatch size={20} />} active={sectionActive} title="Patch" disableTooltip />
      {/* Flyout — pl-2 keeps a visual gap while bridging the hover area */}
      <div className="absolute left-full top-0 z-[9999] hidden group-hover:block pl-2">
        <div className="app-menu w-[250px] bg-[color:var(--page-background-color,#fff)] rounded-lg shadow-lg border border-[color:var(--detail-border,#DFE5ED)] py-1">
          {PATCH_ITEMS.map((item) => {
            const isActive = !!item.page && item.page === activePage;
            return (
              <button
                key={item.label}
                onClick={() => item.page && onNavigate?.(item.page)}
                className={`w-full px-3 py-2 text-[13px] text-left transition-colors flex items-center gap-2.5 whitespace-nowrap ${
                  isActive ? 'bg-[color:var(--nav-selected-bg,#3D8BD0)] [--on-fill:var(--nav-selected-text,#fff)] text-[color:var(--on-fill,#fff)]' : 'hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] text-[color:var(--detail-text,#364658)]'
                }`}
              >
                <span className={`flex-shrink-0 ${isActive ? 'text-[color:var(--on-fill,#fff)]' : 'text-[color:var(--detail-text-secondary,#6B7280)]'}`}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Package sub-modules surfaced in the hover flyout. Endpoint reuses the shared Endpoints
// listing (same as the Patch / Vulnerability flyouts); the two deployment items are
// prototype placeholders until those pages exist.
const PACKAGE_ITEMS: { icon: React.ReactNode; label: string; page?: string }[] = [
  { icon: <IconPackage size={16} />, label: 'Package Deployments', page: 'package-deployments' },
  { icon: <ClipboardCheck size={16} />, label: 'Registry Deployments', page: 'registry-deployments' },
  { icon: <Monitor size={16} />, label: 'Endpoint', page: 'endpoints' },
];

/** Package nav item with a hover flyout listing its sub-modules (mirrors PatchNavItem). */
function PackageNavItem({ activePage, onNavigate }: { activePage?: string; onNavigate?: (page: string) => void }) {
  const sectionActive = activePage === 'package-deployments' || activePage === 'registry-deployments';
  return (
    <div className="relative group">
      <NavItem icon={<IconPackage size={20} />} active={sectionActive} title="Package" disableTooltip />
      {/* Flyout — pl-2 keeps a visual gap while bridging the hover area */}
      <div className="absolute left-full top-0 z-[9999] hidden group-hover:block pl-2">
        <div className="app-menu w-[250px] bg-[color:var(--page-background-color,#fff)] rounded-lg shadow-lg border border-[color:var(--detail-border,#DFE5ED)] py-1">
          {PACKAGE_ITEMS.map((item) => {
            const isActive = !!item.page && item.page === activePage;
            return (
              <button
                key={item.label}
                onClick={() => item.page && onNavigate?.(item.page)}
                className={`w-full px-3 py-2 text-[13px] text-left transition-colors flex items-center gap-2.5 whitespace-nowrap ${
                  isActive ? 'bg-[color:var(--nav-selected-bg,#3D8BD0)] [--on-fill:var(--nav-selected-text,#fff)] text-[color:var(--on-fill,#fff)]' : 'hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] text-[color:var(--detail-text,#364658)]'
                }`}
              >
                <span className={`flex-shrink-0 ${isActive ? 'text-[color:var(--on-fill,#fff)]' : 'text-[color:var(--detail-text-secondary,#6B7280)]'}`}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Compliance sub-modules surfaced in the hover flyout, in the order the flow reads: see the
// estate (Dashboard), the checklists (Benchmark), the policies that run them, the machines.
// The three read-only pages were the old Compliance Visualization page's tabs (23 Oct 2026).
const COMPLIANCE_ITEMS: { icon: React.ReactNode; label: string; page: string; disabled?: boolean }[] = [
  /* Dashboard first (switched back on and moved to the top, 2 Dec 2026 — Zeni). */
  /* The Dashboard became a VIEW of the Compliance Audit listing (Zeni, 10 Dec 2026) — no page of its own. */
  { icon: <ScrollText size={16} />, label: 'Rules', page: 'compliance-rules' },
  /* Benchmark is HIDDEN on the technician side for now (Zeni, 28 Oct 2026): benchmarks are made by
     admins and only picked in the Create Policy form. The page still works at #/compliance-benchmarks. */
  // { icon: <ListChecks size={16} />, label: 'Benchmark', page: 'compliance-benchmarks' },
  { icon: <ShieldCheck size={16} />, label: 'Compliance Audit', page: 'compliance-policies' },
  { icon: <Monitor size={16} />, label: 'Endpoints', page: 'compliance-endpoints' },
];

/** Compliance nav item with a hover flyout listing its sub-modules (mirrors PackageNavItem). */
function ComplianceNavItem({ activePage, onNavigate }: { activePage?: string; onNavigate?: (page: string) => void }) {
  const sectionActive = COMPLIANCE_ITEMS.some((i) => i.page === activePage);
  return (
    <div className="relative group">
      <NavItem icon={<ShieldCheck size={20} />} active={sectionActive} title="Compliance" disableTooltip />
      <div className="absolute left-full top-0 z-[9999] hidden group-hover:block pl-2">
        <div className="app-menu w-[250px] bg-[color:var(--page-background-color,#fff)] rounded-lg shadow-lg border border-[color:var(--detail-border,#DFE5ED)] py-1">
          {COMPLIANCE_ITEMS.map((item) => {
            const isActive = item.page === activePage;
            return (
              <button
                key={item.label}
                disabled={item.disabled}
                title={item.disabled ? 'Not available yet' : undefined}
                onClick={() => !item.disabled && onNavigate?.(item.page)}
                className={`w-full px-3 py-2 text-[13px] text-left transition-colors flex items-center gap-2.5 whitespace-nowrap ${
                  item.disabled ? 'cursor-not-allowed text-[color:var(--detail-text-faint,#A0AEC0)] opacity-60' : isActive ? 'bg-[color:var(--nav-selected-bg,#3D8BD0)] [--on-fill:var(--nav-selected-text,#fff)] text-[color:var(--on-fill,#fff)]' : 'hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] text-[color:var(--detail-text,#364658)]'
                }`}
              >
                <span className={`flex-shrink-0 ${isActive ? 'text-[color:var(--on-fill,#fff)]' : 'text-[color:var(--detail-text-secondary,#6B7280)]'}`}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* BOM — the per-application module (Dec 2026). The menu follows the BOM project's own: BOM Inventory is a HEADING
 * (no page of its own) over its three catalogues, drawn as a branch. Crypto & Quantum Assets is the reference's newest
 * page and is not built yet, so it shows but cannot be opened. */
type BomNav = { icon?: React.ReactNode; label: string; page?: string; child?: boolean; disabled?: boolean };
const BOM_ITEMS: BomNav[] = [
  { icon: <LayoutDashboard size={16} />, label: 'Dashboard', page: 'bom-dashboard' },
  { icon: <Boxes size={16} />, label: 'BOM Inventory' },
  { label: 'Software components', page: 'bom-software', child: true },
  { label: 'AI Components', page: 'bom-ai', child: true },
  /* Hidden in this release (BOM KPI & Columns decision, 23 Dec 2026: CBOM / QBOM out of scope). */
  // { label: 'Crypto & Quantum Assets', child: true, disabled: true },
  { icon: <ShieldAlert size={16} />, label: 'Vulnerabilities', page: 'bom-vulnerabilities' },
  { icon: <Layers size={16} />, label: 'Applications', page: 'bom-applications' },
];

/** BOM nav item with the same hover flyout. */
function BomNavItem({ activePage, onNavigate }: { activePage?: string; onNavigate?: (page: string) => void }) {
  const sectionActive = BOM_ITEMS.some((i) => i.page && i.page === activePage);
  const row = 'w-full px-3 py-2 text-[13px] text-left transition-colors flex items-center gap-2.5 whitespace-nowrap';
  const on = 'bg-[color:var(--nav-selected-bg,#3D8BD0)] [--on-fill:var(--nav-selected-text,#fff)] text-[color:var(--on-fill,#fff)]';
  const idle = 'hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] text-[color:var(--detail-text,#364658)]';
  const off = 'cursor-not-allowed text-[color:var(--detail-text-faint,#A0AEC0)]';
  const children = BOM_ITEMS.filter((i) => i.child);
  return (
    <div className="relative group">
      <NavItem icon={<IconBom size={20} />} active={sectionActive} title="BOM" disableTooltip />
      <div className="absolute left-full top-0 z-[9999] hidden group-hover:block pl-2">
        <div className="app-menu w-[250px] bg-[color:var(--page-background-color,#fff)] rounded-lg shadow-lg border border-[color:var(--detail-border,#DFE5ED)] py-1">
          {BOM_ITEMS.filter((i) => !i.child).map((item) => {
            const isActive = !!item.page && item.page === activePage;
            if (!item.page) return (
              <div key={item.label}>
                {/* A heading: not a link. */}
                <div className={`${row} cursor-default text-[color:var(--detail-text,#364658)]`}>
                  <span className="flex-shrink-0 text-[color:var(--detail-text-secondary,#6B7280)]">{item.icon}</span><span>{item.label}</span>
                </div>
                {/* Its pages hang off a line that drops from the middle of the heading's icon. */}
                <div className="relative ml-[19px] pb-1">
                  {children.map((c, i) => {
                    const act = c.page === activePage, last = i === children.length - 1;
                    return (
                      <div key={c.label} className="relative pl-[13px] pr-1.5">
                        <span aria-hidden className={`absolute left-0 top-0 w-px bg-[color:var(--border-color-hover,#CBD5E1)] ${last ? 'h-1/2' : 'h-full'}`} />
                        <span aria-hidden className="absolute left-0 top-1/2 h-px w-[9px] bg-[color:var(--border-color-hover,#CBD5E1)]" />
                        <button type="button" disabled={c.disabled} title={c.disabled ? 'Not available yet' : undefined}
                          onClick={() => !c.disabled && c.page && onNavigate?.(c.page)}
                          className={`w-full rounded px-2 py-1.5 text-left text-[13px] whitespace-nowrap transition-colors ${c.disabled ? off : act ? on : idle}`}>{c.label}</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
            return (
              <button key={item.label} type="button" onClick={() => onNavigate?.(item.page!)} className={`${row} ${isActive ? on : idle}`}>
                <span className={`flex-shrink-0 ${isActive ? 'text-[color:var(--on-fill,#fff)]' : 'text-[color:var(--detail-text-secondary,#6B7280)]'}`}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface NavItemProps {
  icon: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  title?: string;
  // The Assets item shows its own hover flyout, so it opts out of the tooltip.
  disableTooltip?: boolean;
}

function NavItem({ icon, active, onClick, title, disableTooltip }: NavItemProps) {
  const button = (
    <button
      onClick={onClick}
      data-active={active ? 'true' : 'false'}
      className={`nav-rail-item flex h-[40px] w-full items-center justify-center transition-colors relative ${
        active
          ? 'bg-[color:var(--nav-selected-bg,#3D8BD0)] [--on-fill:var(--nav-selected-text,#fff)]'
          : 'bg-transparent hover:bg-[color:var(--detail-segment-active-bg,#e9ebef)]'
      }`}
    >
      {active && <div className="nav-rail-stripe absolute left-0 top-0 bottom-0 w-[3px] bg-[color:var(--primary-button-bg,#2d6ca0)] [--on-fill:var(--primary-button-text,#fff)]" />}
      {/* The pill behind the icon: only the Black Final theme paints it (theme.css, .nav-rail-pill). */}
      <span className="nav-rail-pill flex h-8 w-9 items-center justify-center rounded-md transition-colors">
        <div className={`nav-rail-icon flex items-center justify-center size-[20px] ${active ? 'text-[color:var(--on-fill,#fff)]' : 'text-[color:var(--nav-icon-color,var(--detail-text,#364658))]'}`}>
          {icon}
        </div>
      </span>
    </button>
  );

  if (!title || disableTooltip) return button;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right">{title}</TooltipContent>
    </Tooltip>
  );
}

interface SidebarProps {
  activePage?: string;
  onNavigate?: (page: string) => void;
}

export function Sidebar({ activePage, onNavigate }: SidebarProps) {
  const railMoved = useRef(false);
  const aiPlace = useAiPlacement();
  const railDock = useAiRailDock() && aiPlace === 'v1';
  return (
    <aside data-nav-rail="" data-ai-docked={railDock ? '' : undefined} className="flex h-full w-[54px] flex-col border-r border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--nav-panel-bg,#f9fafb)]">
      {/* Ask AI — the Iris AI chat from the Dashboard v2 prototype (components/iris). Its star is
          painted into the empty svg by Iris once its script loads (data-aispark). */}
      {aiPlace === 'v5' && <Tooltip>
        <TooltipTrigger asChild>
          <button
            id="sbAI"
            className="iris-rail"
            aria-label="Ask AI"
            onClick={() => import('./iris/AiLauncher').then((m) => m.openForPlacement('v5'))}
          >
            <svg className="ic aisprk" data-aispark="" viewBox="0 0 48 48" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">Ask AI</TooltipContent>
      </Tooltip>}
      <div className="flex flex-col">
        <NavItem
          icon={<IconDashboard size={20} />}
          active={activePage === 'dashboard' || activePage === 'dashboards'}
          title="Dashboard"
          onClick={() => onNavigate?.('dashboard')}
        />
        <NavItem
          icon={<IconRequest size={20} />}
          active={activePage === 'request'}
          title="Request"
          onClick={() => onNavigate?.('request')}
        />
        <NavItem
          icon={<IconProblem size={20} />}
          active={activePage === 'problem'}
          title="Problem"
          onClick={() => onNavigate?.('problem')}
        />
        <NavItem
          icon={<IconChange size={20} />}
          active={activePage === 'change'}
          title="Change"
          onClick={() => onNavigate?.('change')}
        />
        <NavItem
          icon={<IconRelease size={20} />}
          active={activePage === 'release'}
          title="Release"
          onClick={() => onNavigate?.('release')}
        />
        <AssetsNavItem activePage={activePage} onNavigate={onNavigate} />
        <NavItem
          icon={<IconCMDB size={20} />}
          active={activePage === 'cmdb'}
          title="CMDB"
          onClick={() => onNavigate?.('cmdb')}
        />
        <VulnerabilityNavItem activePage={activePage} onNavigate={onNavigate} />
        <VulnerabilityNewNavItem activePage={activePage} onNavigate={onNavigate} />
        {/* BOM — sits directly under Vulnerability; its flyout lists the BOM pages. */}
        <BomNavItem activePage={activePage} onNavigate={onNavigate} />
        <PatchNavItem activePage={activePage} onNavigate={onNavigate} />
        <PackageNavItem activePage={activePage} onNavigate={onNavigate} />
        {/* Compliance — sits directly below Package: Dashboard · Benchmark · Compliance Policy · Endpoints. */}
        <ComplianceNavItem activePage={activePage} onNavigate={onNavigate} />
        <NavItem icon={<IconProject size={20} />} title="Project" active={activePage === 'projects'} onClick={() => onNavigate?.('projects')} />
        <NavItem icon={<IconKnowledge size={20} />} title="Knowledge" active={activePage === 'knowledge'} onClick={() => onNavigate('knowledge')} />
        <NavItem icon={<IconReport size={20} />} title="Report" active={activePage === 'reports'} onClick={() => onNavigate?.('reports')} />
        <NavItem icon={<IconMyApproval size={20} />} title="My Approval" active={activePage === 'my-approvals'} onClick={() => onNavigate?.('my-approvals')} />
        <NavItem icon={<IconTask size={20} />} title="Task" active={activePage === 'tasks'} onClick={() => onNavigate?.('tasks')} />
        <NavItem icon={<IconMyTeam size={20} />} title="My Team" active={activePage === 'my-team'} onClick={() => onNavigate?.('my-team')} />
      </div>

      {/* Pinned to the BOTTOM — the team's two reference pages: the listing-view bench
          and the icon library. Neither is a product module, hence the divider. */}
      <div className="mt-auto flex flex-col border-t border-[color:var(--detail-border,#e5e7eb)] py-1">
        {/* V1's AI pill docked into the menu (Zeni, 21 Dec 2026): a tile at the top of the bottom group. While it is
            here every menu row is 2px shorter (theme.css), so the menu still fits a short screen. */}
        {railDock && <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex h-[40px] w-full items-center justify-center">
              <button
                type="button"
                data-ai-rail-tile=""
                aria-label="Ask AI"
                className="ai-rail-tile flex size-9 items-center justify-center rounded-[10px]"
                onClick={() => { if (railMoved.current) return; import('./iris/AiLauncher').then((m) => m.openForPlacement('v1')); }}
                onPointerDown={railDock ? (e) => { // V1 docked here: drag it out of the menu to undock it
                  const sx = e.clientX, sy = e.clientY; railMoved.current = false;
                  const move = (ev: PointerEvent) => { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) railMoved.current = true; };
                  const up = (ev: PointerEvent) => {
                    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
                    if (railMoved.current && ev.clientX > 60) window.dispatchEvent(new CustomEvent('ai-pill-undock', { detail: { x: ev.clientX, y: ev.clientY } }));
                    window.setTimeout(() => { railMoved.current = false; }, 0);
                  };
                  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
                } : undefined}
              >
                <AiSparkle size={17} />
              </button>
            </div>
          </TooltipTrigger>
          <TooltipContent side="right">Ask AI · drag out of the menu to undock</TooltipContent>
        </Tooltip>}
        <NavItem
          icon={<LayoutTemplate size={20} />}
          title="Views Lab"
          active={activePage === 'views-lab'}
          onClick={() => onNavigate?.('views-lab')}
        />
        <NavItem
          icon={<Shapes size={20} />}
          title="Icon Library"
          active={activePage === 'icons'}
          onClick={() => onNavigate?.('icons')}
        />
      </div>
    </aside>
  );
}
