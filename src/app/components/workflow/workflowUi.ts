import { useEffect, useState } from 'react';

/**
 * V1 / V2 of Admin › Automation › Workflow (Zeni, 10 Dec 2026), picked from the pill beside the logo
 * (`WorkflowUiSwitch` in Header, shown on #/admin/workflow).
 *  - V1 = the first port: our own editor bar over the ported Linear builder (Node view not built).
 *  - V2 = the whole Linear + Node builder from D:\Motadata\Workflow_Sidebar_scroll, run unchanged from
 *    public/workflow-v2/ with this product's font and theme colours laid over it
 *    (scripts/sync-workflow-v2.mjs).
 * Opens on V2; the choice is remembered in this browser.
 */
export type WorkflowUi = 'v1' | 'v2';
const KEY = 'workflowUi';
const EVENT = 'workflow-ui';

export function readWorkflowUi(): WorkflowUi {
  try { return localStorage.getItem(KEY) === 'v1' ? 'v1' : 'v2'; } catch { return 'v2'; }
}

export function setWorkflowUi(v: WorkflowUi) {
  try { localStorage.setItem(KEY, v); } catch { /* private mode */ }
  window.dispatchEvent(new Event(EVENT));
}

export function useWorkflowUi(): WorkflowUi {
  const [v, setV] = useState(readWorkflowUi);
  useEffect(() => {
    const on = () => setV(readWorkflowUi());
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return v;
}

/**
 * Version history V1 / V2 (Zeni, 22 Dec 2026), picked from a "History V1 | V2" pill beside the logo,
 * shown while a workflow is open (#/admin/workflow/<id>).
 *  - V1 = a side drawer with the stored version as a card (Version v1 · Published · who · when ·
 *    View / Restore), the dev build's layout in our components.
 *  - V2 = the full-page history (WorkflowVersionHistory).
 * Opens on V1; remembered in this browser.
 */
export type WorkflowHistoryUi = 'v1' | 'v2';
const HKEY = 'workflowHistoryUi';
const HEVENT = 'workflow-history-ui';
export function readWorkflowHistoryUi(): WorkflowHistoryUi {
  try { return localStorage.getItem(HKEY) === 'v2' ? 'v2' : 'v1'; } catch { return 'v1'; }
}
export function setWorkflowHistoryUi(v: WorkflowHistoryUi) {
  try { localStorage.setItem(HKEY, v); } catch { /* private mode */ }
  window.dispatchEvent(new Event(HEVENT));
}
export function useWorkflowHistoryUi(): WorkflowHistoryUi {
  const [v, setV] = useState(readWorkflowHistoryUi);
  useEffect(() => {
    const on = () => setV(readWorkflowHistoryUi());
    window.addEventListener(HEVENT, on);
    return () => window.removeEventListener(HEVENT, on);
  }, []);
  return v;
}
