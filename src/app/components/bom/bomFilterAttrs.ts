/* BOM › Applications listing — filter catalogue, quick filters, views. ⚠️ No imports from bomStore or bomEngine:
   TicketTable and TicketViewsPanel read this file, and the BOM data must not ride in the main bundle. */
import { AlignLeft, Boxes, CalendarDays, Factory, Folder, Gauge, Hash, KeyRound, Layers, LoaderCircle, Monitor, Package, ShieldAlert, ShieldCheck, Sparkles, Tag } from 'lucide-react';
import type { Attr, QuickFilterDef } from '../TicketFilterBar';
import type { TicketView } from '../TicketViewsPanel';

export const BOM_SOURCE_OPTIONS = [{ label: 'Endpoint' }, { label: 'Ingest' }];
export const BOM_STATUS_OPTIONS = [
  { label: 'Success', color: 'var(--green-50,#22C55E)' },
  { label: 'In Progress', color: 'var(--info-color,#3B82F6)' }, /* the Request listing's In Progress (Zeni, 21 Dec 2026) */
  { label: 'Failed', color: 'var(--red-60,#DC2626)' },
];
export const BOM_APP_FILTER_ATTRS: Attr[] = [
  { key: 'id', label: 'ID', icon: Hash, type: 'text' },
  { key: 'subject', label: 'Application', icon: AlignLeft, type: 'text' },
  { key: 'x_bomSource', label: 'BOM Source', icon: Layers, type: 'select', options: BOM_SOURCE_OPTIONS },
  { key: 'x_scanPath', label: 'Scan Path', icon: Folder, type: 'text' },
  { key: 'x_bomEndpoint', label: 'Endpoint', icon: Monitor, type: 'text' },
  { key: 'x_bomCi', label: 'CI', icon: Hash, type: 'text' },
  { key: 'x_manufacturer', label: 'Manufacturer', icon: Factory, type: 'text' },
  { key: 'x_bomStatus', label: 'BOM Status', icon: LoaderCircle, type: 'select', options: BOM_STATUS_OPTIONS },
  /* No column of its own: the Vulnerable applications card filters on it. */
  { key: 'x_bomVulnerable', label: 'Vulnerable', icon: ShieldAlert, type: 'select', options: [{ label: 'Yes' }, { label: 'No' }], hidden: true },
  { key: 'x_bomCritApp', label: 'Has critical CVEs', icon: ShieldAlert, type: 'select', options: [{ label: 'Yes' }, { label: 'No' }], hidden: true },
  { key: 'x_bomUsesAi', label: 'Uses AI', icon: Sparkles, type: 'select', options: [{ label: 'Yes' }, { label: 'No' }], hidden: true },
];
export const BOM_APP_QUICK_FILTERS: QuickFilterDef[] = [
  { field: 'x_bomSource', icon: Layers, tip: 'Filter by BOM source', title: 'BOM Source is', width: 200, row: 'plain', options: BOM_SOURCE_OPTIONS },
  { field: 'x_bomStatus', icon: LoaderCircle, tip: 'Filter by BOM status', title: 'BOM Status is', width: 200, row: 'dot', options: BOM_STATUS_OPTIONS },
];
export const BOM_APP_VIEWS: TicketView[] = [
  { name: 'All Applications', rules: [] },
  { name: 'Endpoint', rules: [{ field: 'x_bomSource', condition: 'is', values: ['Endpoint'] }] },
  { name: 'Ingest', rules: [{ field: 'x_bomSource', condition: 'is', values: ['Ingest'] }] },
];

/* ── Software Components · AI Components · Vulnerabilities ─────────────────── */
const YN = [{ label: 'Yes' }, { label: 'No' }];
export const BOM_SEVERITY_OPTIONS = [
  /* The Vulnerability (New) severity colours: shield and word in ONE colour (Zeni, 21 Dec 2026). */
  { label: 'Critical', color: 'var(--vm-p0,var(--sev-critical,#D92D20))' }, { label: 'High', color: 'var(--vm-p1,var(--sev-high,#EA580C))' },
  { label: 'Medium', color: 'var(--vm-p2,var(--sev-medium,#EAB308))' }, { label: 'Low', color: 'var(--vm-p3,var(--sev-low,#16A34A))' },
];
const CRIT = [...BOM_SEVERITY_OPTIONS.slice(0, 3), { label: 'No known vulnerabilities', color: 'var(--green-50,#22C55E)' }];
const hidden = (key: string, label: string): Attr => ({ key, label, icon: ShieldAlert, type: 'select', options: YN, hidden: true });
export const BOM_SOFT_FILTER_ATTRS: Attr[] = [
  { key: 'id', label: 'ID', icon: Hash, type: 'text' }, { key: 'subject', label: 'Component', icon: AlignLeft, type: 'text' }, { key: 'x_bomVersion', label: 'Version', icon: Tag, type: 'text' },
  { key: 'x_ecosystem', label: 'Ecosystem', icon: Package, type: 'select', options: ['Deb', 'Generic', 'Golang', 'Maven', 'Npm', 'NuGet', 'PyPI', 'RPM'].map((label) => ({ label })) },
  { key: 'x_purl', label: 'PURL', icon: Package, type: 'text' }, { key: 'x_bomCritFilter', label: 'Severity', icon: ShieldAlert, type: 'select', options: CRIT },
  { key: 'x_fixVersion', label: 'Fix Version', icon: ShieldCheck, type: 'text' }, { key: 'x_license', label: 'Licence', icon: KeyRound, type: 'text' },
  hidden('x_bomVulnerable', 'Vulnerable'), hidden('x_bomFixable', 'Fix available'), { ...hidden('x_bomCrit', 'Severity'), options: BOM_SEVERITY_OPTIONS }, hidden('x_licFlag', 'Licence risk'),
];
export const BOM_SOFT_QUICK_FILTERS: QuickFilterDef[] = [{ field: 'x_bomCritFilter', icon: ShieldAlert, tip: 'Filter by severity', title: 'Severity is', width: 230, row: 'dot', options: CRIT }];
const AI_KINDS = ['Hosted LLM', 'Embedding model', 'Model file', 'AI service', 'RAG pipeline', 'Prompt', 'Vector DB', 'Framework', 'SDK / library', 'Dataset', 'AI config', 'Infra'].map((label) => ({ label }));
export const BOM_AI_FILTER_ATTRS: Attr[] = [
  { key: 'id', label: 'ID', icon: Hash, type: 'text' }, { key: 'subject', label: 'Component', icon: AlignLeft, type: 'text' }, { key: 'x_aiKind', label: 'Type', icon: Boxes, type: 'select', options: AI_KINDS },
  { key: 'x_aiModel', label: 'Version', icon: Sparkles, type: 'text' }, { key: 'x_aiProvider', label: 'Provider', icon: Factory, type: 'text' },
  hidden('x_aiDeprecated', 'Deprecated'), hidden('x_aiExternal', 'Hosted AI model'), hidden('x_bomVulnerable', 'Vulnerable'),
];
export const BOM_AI_QUICK_FILTERS: QuickFilterDef[] = [{ field: 'x_aiKind', icon: Boxes, tip: 'Filter by type', title: 'Type is', width: 220, row: 'plain', options: AI_KINDS }];
export const BOM_VULN_FILTER_ATTRS: Attr[] = [
  { key: 'id', label: 'ID', icon: Hash, type: 'text' }, { key: 'subject', label: 'Description', icon: AlignLeft, type: 'text' }, { key: 'x_severity', label: 'Severity', icon: ShieldAlert, type: 'select', options: BOM_SEVERITY_OPTIONS },
  { key: 'x_cwe', label: 'CWE ID', icon: Hash, type: 'text' }, { key: 'x_bomComps', label: 'Components', icon: Package, type: 'text' }, { key: 'x_bomPatch', label: 'Fix Available', icon: ShieldCheck, type: 'select', options: YN },
  { key: 'x_bomCvss', label: 'CVSS Score', icon: Gauge, type: 'number' },
  { key: 'x_vulnTypes', label: 'Vulnerability Type', icon: Layers, type: 'text' }, { key: 'x_bomPublished', label: 'Published Date', icon: CalendarDays, type: 'date' }, hidden('x_bomPrio', 'Critical & high'),
];
export const BOM_VULN_QUICK_FILTERS: QuickFilterDef[] = [
  { field: 'x_severity', icon: ShieldAlert, tip: 'Filter by severity', title: 'Severity is', width: 190, row: 'dot', options: BOM_SEVERITY_OPTIONS },
  { field: 'x_bomPatch', icon: ShieldCheck, tip: 'Filter by fix available', title: 'Fix Available is', width: 210, row: 'plain', options: YN },
];
const yes = (field: string) => [{ field, condition: 'is' as const, values: ['Yes'] }];
export const BOM_SOFT_VIEWS: TicketView[] = [{ name: 'All Software Components', rules: [] }, { name: 'Vulnerable Components', rules: yes('x_bomVulnerable') }, { name: 'Fix Available', rules: yes('x_bomFixable') }];
export const BOM_AI_VIEWS: TicketView[] = [{ name: 'All AI Components', rules: [] }, { name: 'Deprecated AI Models', rules: yes('x_aiDeprecated') }, { name: 'Hosted AI Models', rules: yes('x_aiExternal') }, { name: 'Vulnerable AI Components', rules: yes('x_bomVulnerable') }];
export const BOM_VULN_VIEWS: TicketView[] = [{ name: 'All Vulnerabilities', rules: [] }, { name: 'Critical & High CVEs', rules: yes('x_bomPrio') }, { name: 'Fix Available', rules: yes('x_bomPatch') }];

/* A filter handed from the dashboard to the listing it opens. Kept a moment after it is read: a page can mount twice. */
type Drill = { field: string; condition: 'is'; values: string[] }[];
const drills: Record<string, Drill> = {};
export const setBomDrill = (page: string, rules: Drill) => { drills[page] = rules; };
export function takeBomDrill(page: string): Drill | undefined { const r = drills[page]; if (r) setTimeout(() => { if (drills[page] === r) delete drills[page]; }, 1500); return r; }

/* Licence groups (Zeni, 23 Dec 2026): five risk groups, each with its own pill colour. Pure text rules, no store import,
   so TicketTable can paint the Licence cell. Colours are CSS variables (theme.css): her hex in Light, tag tints in Dark. */
export type LicenceGroup = 'strong' | 'weak' | 'commercial' | 'unknown' | 'permissive';
export const LICENCE_GROUPS: { id: LicenceGroup; label: string; hint: string }[] = [
  { id: 'strong', label: 'Strong copyleft', hint: 'If you ship it, you may have to publish your own code. Needs legal approval.' },
  { id: 'weak', label: 'Weak copyleft', hint: 'Usable under conditions, such as sharing changes to that library. Needs review.' },
  { id: 'commercial', label: 'Commercial / proprietary', hint: 'Paid or contract terms. Check you have the licence.' },
  { id: 'unknown', label: 'Unknown', hint: "We don't know the terms, so it's a hidden risk. Ask the vendor." },
  { id: 'permissive', label: 'Permissive', hint: 'Free to use. Just keep the copyright notice.' },
];
export function licenceGroup(l?: string | null): LicenceGroup {
  const s = (l ?? '').trim();
  if (/^(unknown|undeclared|noassertion|not declared|none|—|-)?$/i.test(s)) return 'unknown';
  if (/^(AGPL|SSPL)|^GPL-?3/i.test(s)) return 'strong';
  if (/^(LGPL|MPL|EPL|CDDL|CPL)|^GPL-?2/i.test(s)) return 'weak';
  if (/commercial|proprietary|eula/i.test(s)) return 'commercial';
  return 'permissive';
}
/** Copyleft = strong + weak: what the Licence risk KPI counts (decision md 5.1). */
export const isCopyleftLicence = (l?: string | null) => { const g = licenceGroup(l); return g === 'strong' || g === 'weak'; };
export const licencePillStyle = (g: LicenceGroup) => ({ backgroundColor: `var(--lic-${g}-bg)`, color: `var(--lic-${g}-text)` });
