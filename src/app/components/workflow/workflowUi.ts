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
