/* Vulnerability (New) — its names and colours, apart from the scan data. The shared detail shell (VmShared) needs only
 * these, so a page that uses the shell without the scan (BOM) does not download the data file. vmData re-exports them. */
export type Prio = 'P0' | 'P1' | 'P2' | 'P3' | 'P4';
export const PRIOS: Prio[] = ['P0', 'P1', 'P2', 'P3', 'P4'];
export const PRIO_ORDER: Record<string, number> = { P0: 0, P1: 1, P2: 2, P3: 3, P4: 4 };
export const PRIO_NAME: Record<Prio, string> = { P0: 'Zero-day', P1: 'Exploited', P2: 'Likely exploited', P3: 'Serious', P4: 'Other' };
export const PRIO_HINT: Record<Prio, string> = {
  P0: 'Exploited, and no fix exists yet',
  P1: 'Exploited in the wild (CISA KEV, Microsoft)',
  P2: 'EPSS 10% or more',
  P3: 'CVSS 7.0 or more',
  P4: 'Lower severity or not applicable here',
};
export const PRIO_COLOR: Record<Prio, string> = { P0: 'var(--detail-tag-danger-text,#912018)', P1: 'var(--red-50,#EF4444)', P2: 'var(--orange-60,#F97316)', P3: 'var(--yellow-60,#F59E0B)', P4: 'var(--detail-text-faint,#94A3B8)' };
export const PRIO_TONE: Record<Prio, { bg: string; text: string }> = {
  P0: { bg: 'var(--detail-tag-danger-bg,#FEE4E2)', text: 'var(--detail-tag-danger-text,#912018)' },
  P1: { bg: 'var(--detail-tag-danger-bg,#FEF3F2)', text: 'var(--detail-tag-danger-text,#B42318)' },
  P2: { bg: 'var(--detail-tag-warning-bg,#FFF4ED)', text: 'var(--detail-tag-danger-text,#C4320A)' },
  P3: { bg: 'var(--detail-tag-warning-bg,#FFFAEB)', text: 'var(--detail-tag-warning-text,#B54708)' },
  P4: { bg: 'var(--detail-segment-active-bg,#F2F4F7)', text: 'var(--detail-text-secondary,#475467)' },
};
export const prioLabel = (p: Prio) => `${p} · ${PRIO_NAME[p]}`;
export const PRIO_OPTIONS = PRIOS.map((p) => ({ label: prioLabel(p), color: PRIO_COLOR[p] }));
export const SEVERITY_COLOR: Record<string, string> = { Critical: 'var(--lvl-4,var(--red-60,#D92D20))', High: 'var(--lvl-3,var(--orange-65,#EA580C))', Medium: 'var(--lvl-2,var(--yellow-60,#EAB308))', Low: 'var(--lvl-1,var(--green-60,#16A34A))' }; /* red · orange · yellow · green (Zeni) */
export const sevLabel = (s: string) => (s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : '');
