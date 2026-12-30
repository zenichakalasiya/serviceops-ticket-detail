/* Vulnerability (New) — filter attributes, quick filters and saved views for its three listings
 * (Endpoints · Detected CVEs · Vulnerabilities).
 *
 * ⚠️ This file must NOT import vmData: the shared grid (TicketTable) and the views rail read these
 * catalogues, and vmData pulls the whole scan data file in with it. */
import { AlignLeft, Boxes, Bug, CalendarDays, Cpu, Flag, Gauge, Hash, Layers, Monitor, Network, ShieldAlert, ShieldCheck, Wrench } from 'lucide-react';
import type { Attr, QuickFilterDef } from '../TicketFilterBar';
import type { TicketView } from '../TicketViewsPanel';

const o = (labels: string[]) => labels.map((label) => ({ label }));
/* Priority reads as the code alone (Zeni, 24 Nov 2026): P1 always means exploited, so the word
   beside it repeated the code. What each code means is the hover text. */
export const VM_PRIO_OPTIONS = [
  { label: 'P0', color: 'var(--detail-tag-danger-text,#912018)', hint: 'Zero-day: exploited, and no fix exists yet' },
  { label: 'P1', color: 'var(--red-60,#EF4444)', hint: 'Exploited in the wild (CISA KEV, Microsoft)' },
  { label: 'P2', color: 'var(--orange-65,#F97316)', hint: 'Likely exploited: EPSS 10% or more' },
  { label: 'P3', color: 'var(--yellow-60,#F59E0B)', hint: 'Serious: CVSS 7.0 or more' },
  { label: 'P4', color: 'var(--detail-text-faint,#94A3B8)', hint: 'Other: lower severity or not applicable here' },
];
export const VM_SEVERITY_OPTIONS = [
  { label: 'Critical', color: 'var(--lvl-4,var(--red-60,#D92D20))' }, { label: 'High', color: 'var(--lvl-3,var(--orange-65,#EA580C))' }, { label: 'Medium', color: 'var(--lvl-2,var(--yellow-60,#EAB308))' }, { label: 'Low', color: 'var(--lvl-1,var(--green-60,#16A34A))' },
];
export const VM_PATCH_SEVERITY_OPTIONS = [
  { label: 'Critical', color: 'var(--lvl-4,var(--red-60,#DC2626))' }, { label: 'Important', color: 'var(--lvl-3,var(--orange-65,#F97316))' }, { label: 'Moderate', color: 'var(--lvl-2,var(--yellow-60,#F59E0B))' }, { label: 'Low', color: 'var(--lvl-1,var(--green-50,#22C55E))' }, { label: 'Unspecified', color: 'var(--detail-text-faint,#94A3B8)' },
];
/* The same words vmData's EPSS_BANDS use (this file must not import vmData). */
export const VM_EPSS_OPTIONS = [
  { label: 'Very high (50% or more)', color: 'var(--detail-tag-danger-text,#B42318)' }, { label: 'High (10% to 50%)', color: 'var(--lvl-3,var(--red-60,#DC2626))' }, { label: 'Elevated (1% to 10%)', color: 'var(--orange-65,#F97316)' },
  { label: 'Low (under 1%)', color: 'var(--detail-text-faint,#94A3B8)' }, { label: 'Not scored', color: 'var(--border-color-hover,#CBD5E1)' },
];
const YES_BAD = [{ label: 'Yes', color: 'var(--red-60,#DC2626)' }, { label: 'No', color: 'var(--detail-text-faint,#94A3B8)' }];
const YES_GOOD = [{ label: 'Yes', color: 'var(--green-50,#22C55E)' }, { label: 'No', color: 'var(--red-60,#DC2626)' }];
const FIX_WORD = [{ label: 'Yes', color: 'var(--green-50,#22C55E)' }, { label: 'Partly', color: 'var(--orange-50,#F59E0B)' }, { label: 'No', color: 'var(--red-60,#DC2626)' }];
export const VM_CATEGORY_OPTIONS = o(['Security Updates', 'Software Upgrade', 'No Fix Yet', 'Restart', 'Configuration']);
export const VM_OS_OPTIONS = o(['Windows', 'Linux', 'macOS']);
export const VM_TYPE_OPTIONS = o(['OS', 'Software', 'OS and software']);
/* A CVE's Status = its NVD analysis status (Zeni, 30 Nov 2026 — the product's own list). */
export const VM_CVE_STATUSES = ['Unknown', 'Analyzed', 'Awaiting Analysis', 'Undergoing Analysis', 'Rejected', 'Modified', 'Deferred', 'Received'] as const;
export const VM_CVE_STATUS_OPTIONS = o([...VM_CVE_STATUSES]);
/* Approval Status: Approved or Declined only, with the product's dots (Zeni, 30 Nov 2026). */
export const VM_APPROVAL_OPTIONS = [{ label: 'Approved', color: 'var(--green-50,#22C55E)' }, { label: 'Declined', color: 'var(--red-60,#DC2626)' }];
const hidden = (key: string, label: string, options = YES_BAD): Attr => ({ key, label, icon: Flag, type: 'select', hidden: true, options });

/* ── Endpoints ─────────────────────────────────────────────────────────────── */
export const VM_ENDPOINT_FILTER_ATTRS: Attr[] = [
  { key: 'id', label: 'ID', icon: Hash, type: 'text', hidden: true },
  { key: 'subject', label: 'Host Name', icon: Monitor, type: 'text' },
  { key: 'x_ip', label: 'IP Address', icon: Network, type: 'text' },
  { key: 'x_os', label: 'OS Platform', icon: Layers, type: 'select', options: VM_OS_OPTIONS },
  { key: 'x_osName', label: 'OS Name', icon: Layers, type: 'text' },
  { key: 'x_osVersion', label: 'OS Version', icon: Layers, type: 'text' },
  { key: 'x_arch', label: 'Architecture', icon: Cpu, type: 'text' },
  { key: 'x_scanDate', label: 'Last Scan', icon: CalendarDays, type: 'date' },
  hidden('x_hasUrgent', 'Has High-Risk CVEs'), hidden('x_hasKev', 'Has Exploited CVEs'), hidden('x_hasZd', 'Has Zero-days'),
  hidden('x_hasFixes', 'Has Fixes Available', YES_GOOD), hidden('x_stale', 'Not Scanned in 7 Days'),
];
export const VM_ENDPOINT_QUICK_FILTERS: QuickFilterDef[] = [
  { field: 'x_os', icon: Layers, tip: 'Filter by OS platform', title: 'OS Platform is', width: 190, row: 'plain', options: VM_OS_OPTIONS },
];
export const VM_ENDPOINT_VIEWS: TicketView[] = [
  { name: 'All Endpoints', rules: [] },
  { name: 'With High-Risk CVEs', rules: [{ field: 'x_hasUrgent', condition: 'is', values: ['Yes'] }] },
  { name: 'With Exploited CVEs', rules: [{ field: 'x_hasKev', condition: 'is', values: ['Yes'] }] },
  { name: 'With Zero-days', rules: [{ field: 'x_hasZd', condition: 'is', values: ['Yes'] }] },
  { name: 'With Fixes Available', rules: [{ field: 'x_hasFixes', condition: 'is', values: ['Yes'] }] },
  { name: 'Not Scanned in 7 Days', rules: [{ field: 'x_stale', condition: 'is', values: ['Yes'] }] },
  { name: 'Windows', rules: [{ field: 'x_os', condition: 'is', values: ['Windows'] }] },
  { name: 'Linux', rules: [{ field: 'x_os', condition: 'is', values: ['Linux'] }] },
  { name: 'macOS', rules: [{ field: 'x_os', condition: 'is', values: ['macOS'] }] },
];

/* ── Detected CVEs ─────────────────────────────────────────────────────────── */
export const VM_CVE_FILTER_ATTRS: Attr[] = [
  { key: 'id', label: 'CVE ID', icon: Hash, type: 'text' },
  { key: 'subject', label: 'Title', icon: AlignLeft, type: 'text' },
  { key: 'x_prio', label: 'Priority', icon: Flag, type: 'select', options: VM_PRIO_OPTIONS },
  { key: 'x_epssBand', label: 'EPSS Score', icon: Gauge, type: 'select', options: VM_EPSS_OPTIONS },
  { key: 'x_severity', label: 'Severity', icon: ShieldAlert, type: 'select', options: VM_SEVERITY_OPTIONS },
  { key: 'x_newFix', label: 'Fix Just Arrived', icon: ShieldCheck, type: 'select', options: YES_GOOD },
  { key: 'x_fixArrived', label: 'Fix Arrived On', icon: CalendarDays, type: 'date' },
  { key: 'x_exploit', label: 'Exploited (KEV)', icon: Bug, type: 'select', options: YES_BAD },
  { key: 'x_fixAvail', label: 'Fix Available', icon: ShieldCheck, type: 'select', options: FIX_WORD },
  /* the Yes / No flag the dashboard and KPI cards drill on (Yes = any fix) — not offered in the picker */
  { key: 'x_patchAvail', label: 'Any Fix', icon: ShieldCheck, type: 'select', hidden: true, options: YES_GOOD },
  { key: 'x_vulnType', label: 'Vulnerability Type', icon: Boxes, type: 'select', options: VM_TYPE_OPTIONS },
  { key: 'x_software', label: 'Affected Software', icon: Boxes, type: 'text' },
  { key: 'x_pubDate', label: 'Publish Date', icon: CalendarDays, type: 'date' },
  { key: 'x_updatedDate', label: 'Updated Date', icon: CalendarDays, type: 'date' },
  { key: 'x_cveStatus', label: 'Status', icon: Flag, type: 'select', options: VM_CVE_STATUS_OPTIONS },
  { key: 'x_approval', label: 'Approval Status', icon: ShieldCheck, type: 'select', options: VM_APPROVAL_OPTIONS },
  hidden('x_urgentYN', 'Urgent (P0–P2)'), hidden('x_hasExploits', 'Has Known Exploits'), hidden('x_zd', 'Zero-day'), hidden('x_wild', 'Exploited in the Wild'), hidden('x_wasZd', 'Was a Zero-day'),
  { key: 'x_fixWeek', label: 'Patch Arrived', icon: ShieldCheck, type: 'select', hidden: true, options: o(['This week', 'Last week', '2 weeks ago', '3 weeks ago']) },
  { key: 'x_fixPath', label: 'Fixed By', icon: Wrench, type: 'select', hidden: true, options: o(['Deployable update', 'Manual patch', 'No fix yet']) },
  { key: 'x_pubAge', label: 'Public For', icon: CalendarDays, type: 'select', hidden: true, options: o(['Over 90 days', '60 to 90 days', '30 to 60 days', 'Under 30 days', 'Unknown']) },
];
/* What a security manager triages by, one click each: priority, whether a fix exists, how likely
   exploitation is, and severity. There is deliberately NO "next action" filter (Zeni, 25 Nov 2026). */
export const VM_CVE_QUICK_FILTERS: QuickFilterDef[] = [
  { field: 'x_prio', icon: Flag, tip: 'Filter by priority', title: 'Priority is', width: 170, row: 'dot', options: VM_PRIO_OPTIONS },
  { field: 'x_fixAvail', icon: ShieldCheck, tip: 'Filter by fix availability', title: 'Fix Available is', width: 180, row: 'dot', options: FIX_WORD },
  { field: 'x_epssBand', icon: Gauge, tip: 'Filter by EPSS score', title: 'EPSS Score is', width: 240, row: 'dot', options: VM_EPSS_OPTIONS },
  { field: 'x_severity', icon: ShieldAlert, tip: 'Filter by severity', title: 'Severity is', width: 190, row: 'dot', options: VM_SEVERITY_OPTIONS },
];
export const VM_CVE_VIEWS: TicketView[] = [
  { name: 'Vulnerabilities', rules: [] },
  { name: 'Zero-day Vulnerabilities', rules: [{ field: 'x_zd', condition: 'is', values: ['Yes'] }] },
  { name: 'Fixes That Just Arrived', rules: [{ field: 'x_newFix', condition: 'is', values: ['Yes'] }] },
  { name: 'Urgent (P1–P2)', rules: [{ field: 'x_prio', condition: 'is', values: ['P1', 'P2'] }] },
  { name: 'Exploited in the Wild', rules: [{ field: 'x_wild', condition: 'is', values: ['Yes'] }] },
  { name: 'Exploited (CISA KEV)', rules: [{ field: 'x_exploit', condition: 'is', values: ['Yes'] }] },
  { name: 'With Known Exploits', rules: [{ field: 'x_hasExploits', condition: 'is', values: ['Yes'] }] },
  { name: 'Fix Available', rules: [{ field: 'x_patchAvail', condition: 'is', values: ['Yes'] }] },
  { name: 'No Fix Yet', rules: [{ field: 'x_patchAvail', condition: 'is', values: ['No'] }] },
  { name: 'Operating System', rules: [{ field: 'x_vulnType', condition: 'is', values: ['OS', 'OS and software'] }] },
  { name: 'Software', rules: [{ field: 'x_vulnType', condition: 'is', values: ['Software', 'OS and software'] }] },
];

/* ── Vulnerabilities (fix actions) ─────────────────────────────────────────── */
export const VM_FIX_FILTER_ATTRS: Attr[] = [
  { key: 'id', label: 'ID', icon: Hash, type: 'text', hidden: true },
  { key: 'subject', label: 'Title', icon: AlignLeft, type: 'text' },
  { key: 'x_severity', label: 'Severity', icon: ShieldAlert, type: 'select', options: VM_PATCH_SEVERITY_OPTIONS },
  { key: 'x_prio', label: 'Priority', icon: Flag, type: 'select', options: VM_PRIO_OPTIONS },
  { key: 'x_category', label: 'Patch Category', icon: Wrench, type: 'select', options: VM_CATEGORY_OPTIONS },
  { key: 'x_kb', label: 'KB Number', icon: Hash, type: 'text' },
  { key: 'x_software', label: 'Software', icon: Boxes, type: 'text' },
  { key: 'x_cveList', label: 'CVEs', icon: Bug, type: 'text', hidden: true },
  { key: 'x_pubDate', label: 'Release Date', icon: CalendarDays, type: 'date' },
  hidden('x_urgentYN', 'Urgent (P0–P2)'), hidden('x_hasKev', 'Fixes Exploited CVEs'), hidden('x_hasExploits', 'Fixes CVEs With Known Exploits'),
  { key: 'x_cvssBand', label: 'CVSS 3.1 Score', icon: Gauge, type: 'select', hidden: true, options: o(['Critical (9.0+)', 'High (7.0–8.9)', 'Medium (4.0–6.9)', 'Low (0.1–3.9)', 'Not scored']) },
];
export const VM_FIX_QUICK_FILTERS: QuickFilterDef[] = [
  { field: 'x_severity', icon: ShieldAlert, tip: 'Filter by severity', title: 'Severity is', width: 190, row: 'dot', options: VM_PATCH_SEVERITY_OPTIONS },
  { field: 'x_category', icon: Wrench, tip: 'Filter by patch category', title: 'Patch Category is', width: 200, row: 'plain', options: VM_CATEGORY_OPTIONS },
];
export const VM_FIX_VIEWS: TicketView[] = [
  { name: 'Remediation', rules: [] },
  { name: 'Urgent (P0–P2)', rules: [{ field: 'x_urgentYN', condition: 'is', values: ['Yes'] }] },
  { name: 'With Exploited CVEs', rules: [{ field: 'x_hasKev', condition: 'is', values: ['Yes'] }] },
  { name: 'With Known Exploits', rules: [{ field: 'x_hasExploits', condition: 'is', values: ['Yes'] }] },
  { name: 'Microsoft Updates (KB)', rules: [{ field: 'x_category', condition: 'is', values: ['Security Updates'] }] },
  { name: 'Software Upgrades', rules: [{ field: 'x_category', condition: 'is', values: ['Software Upgrade'] }] },
];

/* A dashboard click lands on a listing already filtered — handed over once, read on arrival. */
type Rule = { field: string; condition: 'is' | 'is not'; values: string[] };
let pending: { page: string; rules: Rule[] } | null = null;
export const setVmDrill = (page: string, rules: Rule[]) => { pending = { page, rules }; };
export const takeVmDrill = (page: string) => { if (pending?.page !== page) return undefined; const r = pending.rules; pending = null; return r; };

/* Exceptions (Zeni, 1 Dec 2026) */
export const VM_EXC_TYPE_OPTIONS = [{ label: 'False positive', color: 'var(--purple-80,#7C3AED)' }, { label: 'Accepted risk', color: 'var(--dual-orange-80-65,#D97706)' }];
export const VM_EXC_VALIDITY_OPTIONS = [{ label: 'Permanent', color: 'var(--detail-text-muted,#64748B)' }, { label: 'Temporary', color: 'var(--info-color,#3D8BD0)' }, { label: 'Expired', color: 'var(--dual-indigo-60-30,#B6C0CC)' }];
export const VM_EXC_FILTER_ATTRS: Attr[] = [
  { key: 'subject', label: 'Exception', icon: Bug, type: 'text' },
  { key: 'x_excType', label: 'Type', icon: ShieldCheck, type: 'select', options: VM_EXC_TYPE_OPTIONS },
  { key: 'x_validity', label: 'Validity', icon: CalendarDays, type: 'select', options: VM_EXC_VALIDITY_OPTIONS },
  { key: 'x_excEndpoint', label: 'Endpoint', icon: Monitor, type: 'text' },
  { key: 'x_excGroup', label: 'Endpoint Group', icon: Network, type: 'text' },
  { key: 'x_reason', label: 'Reason', icon: AlignLeft, type: 'text' },
];
export const VM_EXC_QUICK_FILTERS: QuickFilterDef[] = [
  { field: 'x_excType', icon: ShieldCheck, tip: 'Filter by type', title: 'Type is', width: 200, row: 'dot', options: VM_EXC_TYPE_OPTIONS },
  { field: 'x_validity', icon: CalendarDays, tip: 'Filter by validity', title: 'Validity is', width: 190, row: 'dot', options: VM_EXC_VALIDITY_OPTIONS },
];
