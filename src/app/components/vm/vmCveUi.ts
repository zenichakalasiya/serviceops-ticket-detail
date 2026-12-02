import { useEffect, useState } from 'react';

/**
 * Vulnerability (New) › Detected CVEs — the landing DASHBOARD has three options to compare
 * (Zeni, 25 Nov 2026), picked from the V1 | V2 | V3 pill beside the logo while on #/vm-cves
 * (`VmCveUiSwitch` in Header). Each answers "what do I do next?" with a different logic:
 *   V1 = Overview            the CVEs and the endpoints to look at first.
 *   V2 = Risk matrix         priority × fix availability, and EPSS × fix availability.
 *   V3 = Fix path            how the exploited CVEs get fixed (the risk funnel was removed: it repeated the KPI cards).
 *   V4 = Final               ⚠️ FINAL (Zeni, 26 Nov 2026): B1 KPI strip, the fix-arrived banner, then six equal
 *                            cards, two per row — Priority × fix, EPSS × fix, no fix yet (all, scrolls), fix path,
 *                            CVEs to look at first and endpoints most at risk (both scroll both ways). No footer note.
 *                            V1–V3 are kept as they were.
 * Opens on V4; the choice is remembered in this browser (new key, so an old V1–V3 pick doesn't hide the final).
 * The listing behind them is the same.
 */
export type VmCveUi = 'v1' | 'v2' | 'v3' | 'v4';
export const VM_CVE_UIS: { id: VmCveUi; name: string; tip: string }[] = [
  { id: 'v1', name: 'Overview', tip: 'The CVEs and the endpoints to look at first' },
  { id: 'v2', name: 'Risk matrix', tip: 'Priority and EPSS against fix availability' },
  { id: 'v3', name: 'Fix path', tip: 'How the exploited CVEs get fixed' },
  { id: 'v4', name: 'Final', tip: 'The final dashboard: B1 KPIs, then six equal cards' },
];
const KEY = 'vmCveUi2';
const EVENT = 'vm-cve-ui';

export function readVmCveUi(): VmCveUi {
  try { const v = localStorage.getItem(KEY); return v === 'v1' || v === 'v2' || v === 'v3' ? v : 'v4'; } catch { return 'v4'; }
}
export function setVmCveUi(v: VmCveUi) {
  try { localStorage.setItem(KEY, v); } catch { /* private mode */ }
  window.dispatchEvent(new Event(EVENT));
}
export function useVmCveUi(): VmCveUi {
  const [v, setV] = useState(readVmCveUi);
  useEffect(() => {
    const on = () => setV(readVmCveUi());
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return v;
}

/**
 * The KPI strip's LOOK — five treatments of the same five cards (Zeni, 25 Nov 2026: the blocks read
 * as ManageEngine's, so PMG gets options). Same data, same click-to-filter; only the drawing changes.
 * Picked from the "KPI" pill beside the logo on #/vm-cves. Opens on B.
 * ⚠️ FINAL SET (Zeni, 25 Nov 2026): A, B and D. C (bar rows) and E (one strip) are REJECTED — they stay
 * built (`VM_KPI_REJECTED`) but are not offered, and a stored 'c' / 'e' falls back to B.
 */
/** Detected CVEs listing › Impacted Endpoints: three ways to say the count is clickable (Zeni, 27 Nov 2026).
 *  E1 = tag + arrow    the blue count tag; hovering the ROW slides a right arrow into the tag
 *  E2 = link on hover  a plain number that turns into a blue underlined link with an arrow on row hover
 *  E3 = fill on hover  the light tag fills solid blue (white text, arrow) on row hover */
export type VmEpColUi = 'e1' | 'e2' | 'e3' | 'e4';
export const VM_EPCOL_UIS: { id: VmEpColUi; name: string }[] = [{ id: 'e1', name: 'Tag + arrow on hover' }, { id: 'e2', name: 'Link on hover' }, { id: 'e3', name: 'Tag fills on hover' }, { id: 'e4', name: 'Tag tints on hover, no arrow' }];
const EPCOL_KEY = 'vmEpColUi', EPCOL_EVENT = 'vm-epcol-ui';
export const readVmEpColUi = (): VmEpColUi => { try { const v = localStorage.getItem(EPCOL_KEY); return v === 'e2' || v === 'e3' || v === 'e4' ? v : 'e1'; } catch { return 'e1'; } };
export function setVmEpColUi(v: VmEpColUi) { try { localStorage.setItem(EPCOL_KEY, v); } catch { /* private mode */ } window.dispatchEvent(new Event(EPCOL_EVENT)); }
export function useVmEpColUi(): VmEpColUi {
  const [v, setV] = useState(readVmEpColUi);
  useEffect(() => { const on = () => setV(readVmEpColUi()); window.addEventListener(EPCOL_EVENT, on); return () => window.removeEventListener(EPCOL_EVENT, on); }, []);
  return v;
}

export type VmKpiUi = 'a' | 'b' | 'b1' | 'b2' | 'b3' | 'b4' | 'b5' | 'b6' | 'b7' | 'b8' | 'b9' | 'b10' | 'b11' | 'b12' | 'b13' | 'c' | 'd' | 'e';
/* ⚠️ OFFERED (Zeni, 30 Nov 2026): B2, B3, B4 and B9 stay; B10–B13 are new chart looks to compare beside them.
   A, B, B1, B5–B8 and D stay BUILT (`VM_KPI_ALL`) but leave the pill; a stored pick of one falls back to B9. */
const KPI_OFFERED: VmKpiUi[] = ['b2', 'b3', 'b4', 'b9', 'b10', 'b11', 'b12', 'b13'];
export const VM_KPI_ALL: { id: VmKpiUi; name: string; tip: string }[] = [
  { id: 'a', name: 'Blocks', tip: 'A total over a row of count blocks' },
  { id: 'b', name: 'Split bar', tip: 'A total over one proportional bar, with a legend' },
  /* B1 (Zeni, 26 Nov 2026): B without the counts underneath — the bar alone; a slice names itself and its count on hover. */
  { id: 'b1', name: 'Split bar, no legend', tip: 'A total over one bar; hover a slice for its name and count' },
  /* B2 (Zeni, 26 Nov 2026): B, with the fix card drawn as progress — "N of M have a fix", a bar, and how many have none. */
  { id: 'b2', name: 'Split bar + critical numbers', tip: 'A total over one bar, with only the critical slices written under it (P0 and P1, public over 90 days, EPSS 50%+)' },
  /* B3 / B4 (Zeni, 27 Nov 2026): B2's critical numbers in two other drawings. */
  { id: 'b3', name: 'Split bar + critical chips', tip: 'The bar, with the critical slices as tinted count chips under it' },
  { id: 'b4', name: 'Split bar + critical figures', tip: 'The critical slices as figures beside the total, over the bar' },
  /* B5 / B6 (Zeni, 27 Nov 2026): B4's figures as tiles. */
  { id: 'b5', name: 'Split bar + critical tiles', tip: 'The critical slices as small filled tiles beside the total, over the bar' },
  { id: 'b6', name: 'Split bar + critical boxes', tip: 'The critical slices as small outlined boxes beside the total, over the bar' },
  /* B7–B9 (Zeni, 30 Nov 2026): the CRITICAL figures lead the card (P0 · P1, exploited 30+ days, EPSS 50%+);
     the total is a small "of N", and every slice is still on show and filters the list. */
  { id: 'b7', name: 'Critical first + donut', tip: 'The critical figures lead, the total is small under them, a donut of every slice beside them' },
  { id: 'b8', name: 'Critical first + half-donut', tip: 'The critical figures lead, with a gauge arc of every slice beside them' },
  { id: 'b9', name: 'Critical first + slim bar', tip: 'The critical figures lead, with a slim bar of every slice beside them' },
  /* B10–B13 (Zeni, 30 Nov 2026): more chart types for "critical first, total quiet, every slice a door". */
  { id: 'b10', name: 'Critical first + mini columns', tip: 'The critical figures lead, with a small column per slice (log scale) beside them' },
  { id: 'b11', name: 'Critical total + share bar', tip: 'One critical number leads, its parts under it, and a bar of every slice with the critical ones in colour' },
  { id: 'b12', name: 'Critical first + waffle', tip: 'The critical figures lead, with a 40-square grid of every slice beside them' },
  { id: 'b13', name: 'Critical panel + total', tip: 'The critical figures in a tinted panel; the total and a bar of every slice beside it' },
  { id: 'd', name: 'Ring', tip: 'A ring chart beside its legend' },
];
export const VM_KPI_UIS = VM_KPI_ALL.filter((u) => KPI_OFFERED.includes(u.id));
export const VM_KPI_REJECTED: VmKpiUi[] = ['c', 'e'];
const KPI_KEY = 'vmCveKpiUi';
const KPI_EVENT = 'vm-cve-kpi-ui';
/** FINAL (Zeni, 2 Dec 2026): Doc set + B10. Set to null to bring the KPI pills back. */
export const FINAL_KPI: VmKpiUi | null = 'b10';
export function readVmKpiUi(): VmKpiUi {
  if (FINAL_KPI) return FINAL_KPI;
  try { const v = localStorage.getItem(KPI_KEY) as VmKpiUi | null; return v && KPI_OFFERED.includes(v) ? v : 'b9'; } catch { return 'b9'; }
}
export function setVmKpiUi(v: VmKpiUi) {
  try { localStorage.setItem(KPI_KEY, v); } catch { /* private mode */ }
  window.dispatchEvent(new Event(KPI_EVENT));
}
export function useVmKpiUi(): VmKpiUi {
  const [v, setV] = useState(readVmKpiUi);
  useEffect(() => {
    const on = () => setV(readVmKpiUi());
    window.addEventListener(KPI_EVENT, on);
    return () => window.removeEventListener(KPI_EVENT, on);
  }, []);
  return v;
}

/**
 * Which SET of KPI cards the Detected CVEs page shows (Zeni, 30 Nov 2026):
 *   doc   = the five cards from her Word doc — Total by priority, then four plain counts with one line each.
 *   split = her earlier cards, each split by its own filter (priority · exploited by time public · zero-days ·
 *           fixes available · EPSS), drawn in the KPI looks A, B, B1–B6, D (B2–B6 show only the critical slices).
 * Opens on doc.
 */
export type VmKpiSet = 'doc' | 'split';
const SET_KEY = 'vmCveKpiSet', SET_EVENT = 'vm-cve-kpi-set';
export const readVmKpiSet = (): VmKpiSet => { if (FINAL_KPI) return 'doc'; try { return localStorage.getItem(SET_KEY) === 'split' ? 'split' : 'doc'; } catch { return 'doc'; } };
export function setVmKpiSet(v: VmKpiSet) { try { localStorage.setItem(SET_KEY, v); } catch { /* private mode */ } window.dispatchEvent(new Event(SET_EVENT)); }
export function useVmKpiSet(): VmKpiSet {
  const [v, setV] = useState(readVmKpiSet);
  useEffect(() => { const on = () => setV(readVmKpiSet()); window.addEventListener(SET_EVENT, on); return () => window.removeEventListener(SET_EVENT, on); }, []);
  return v;
}

/**
 * V3's funnel widget, in three drawings to compare (Zeni, 25 Nov 2026). Same five layers, each still a
 * door into the list. Picked from the "Funnel" pill beside the logo, shown only while the dashboard is V3.
 *   F1 = Funnel     centred bars that narrow, one per layer.
 *   F2 = Ladder     one row per layer: its name, a fixable / no-fix bar, its count.
 *   F3 = Pipeline   the layers left to right as steps, each saying what share of the one before it remains.
 */
export type VmFunnelUi = 'f1' | 'f2' | 'f3';
export const VM_FUNNEL_UIS: { id: VmFunnelUi; name: string; tip: string }[] = [
  { id: 'f1', name: 'Funnel', tip: 'Centred bars that narrow' },
  { id: 'f2', name: 'Ladder', tip: 'One row per layer, split into fixable and no fix' },
  { id: 'f3', name: 'Pipeline', tip: 'Steps left to right, each a share of the one before' },
];
const FUNNEL_KEY = 'vmCveFunnelUi';
const FUNNEL_EVENT = 'vm-cve-funnel-ui';
export function readVmFunnelUi(): VmFunnelUi {
  try { const v = localStorage.getItem(FUNNEL_KEY); return v === 'f2' || v === 'f3' ? v : 'f1'; } catch { return 'f1'; }
}
export function setVmFunnelUi(v: VmFunnelUi) {
  try { localStorage.setItem(FUNNEL_KEY, v); } catch { /* private mode */ }
  window.dispatchEvent(new Event(FUNNEL_EVENT));
}
export function useVmFunnelUi(): VmFunnelUi {
  const [v, setV] = useState(readVmFunnelUi);
  useEffect(() => {
    const on = () => setV(readVmFunnelUi());
    window.addEventListener(FUNNEL_EVENT, on);
    return () => window.removeEventListener(FUNNEL_EVENT, on);
  }, []);
  return v;
}

/**
 * Vulnerability (New) › Endpoints — its landing DASHBOARD also has three options (Zeni, 26 Nov 2026),
 * on a V1 | V2 | V3 pill beside the logo while on #/vm-endpoints. Same listing data in each:
 *   V1 = Priority list   one ranked table, numbers drawn as bars.
 *   V2 = Charts          one chart per question.
 *   V3 = Risk board      endpoint cards in four risk columns.
 */
export type VmEpUi = 'v1' | 'v2' | 'v3';
export const VM_EP_UIS: { id: VmEpUi; name: string; tip: string }[] = [
  { id: 'v1', name: 'Priority list', tip: 'One ranked table of the endpoints to act on first' },
  { id: 'v2', name: 'Charts', tip: 'One chart per question: exploited, high-risk, fixes, OS vs software' },
  { id: 'v3', name: 'Risk board', tip: 'Endpoint cards sorted into Critical, High, Watch and Low' },
];
const EP_KEY = 'vmEndpointUi';
const EP_EVENT = 'vm-endpoint-ui';
export function readVmEpUi(): VmEpUi {
  try { const v = localStorage.getItem(EP_KEY); return v === 'v2' || v === 'v3' ? v : 'v1'; } catch { return 'v1'; }
}
export function setVmEpUi(v: VmEpUi) {
  try { localStorage.setItem(EP_KEY, v); } catch { /* private mode */ }
  window.dispatchEvent(new Event(EP_EVENT));
}
export function useVmEpUi(): VmEpUi {
  const [v, setV] = useState(readVmEpUi);
  useEffect(() => {
    const on = () => setV(readVmEpUi());
    window.addEventListener(EP_EVENT, on);
    return () => window.removeEventListener(EP_EVENT, on);
  }, []);
  return v;
}
