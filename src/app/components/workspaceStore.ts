import { useEffect, useState } from 'react';

/* ESM workspaces — the ONE list every workspace screen reads (Admin › Organization › Workspaces).
 * Rules from the PMG meeting (Dec 2026): a workspace is only Setup or Live; Live never goes back to Setup and
 * there is no Inactive. IT is the default workspace: always Live, never deleted. */

export type WorkspaceType = 'IT' | 'HR' | 'Facilities' | 'Finance' | 'Legal' | 'General';
export type WorkspaceStatus = 'Setup' | 'Live';

export interface Workspace {
  id: string;
  name: string;
  type: WorkspaceType;
  description: string;
  status: WorkspaceStatus;
  isDefault?: boolean;
  /** At least one, always. */
  admins: string[];
  /** Everyone working here, the admins included. */
  technicians: number;
}

const SEED: Workspace[] = [
  { id: 'WS-1', name: 'IT', type: 'IT', isDefault: true, status: 'Live', admins: ['Amit Kulkarni', 'Farah Qureshi'], technicians: 24, description: 'Hardware, software, access and everything the IT team runs.' },
  { id: 'WS-2', name: 'Human Resources', type: 'HR', status: 'Live', admins: ['Meera Joshi'], technicians: 6, description: 'Onboarding, payroll, leave and employee relations.' },
  { id: 'WS-3', name: 'Facilities', type: 'Facilities', status: 'Live', admins: ['Kavita Bhatt', 'Daniel Fernandes'], technicians: 9, description: 'Buildings, rooms, seating, access cards and site services.' },
  { id: 'WS-4', name: 'Finance', type: 'Finance', status: 'Setup', admins: ['Sneha Rao'], technicians: 3, description: 'Expenses, invoices, purchase approvals and reimbursements.' },
  { id: 'WS-5', name: 'Legal', type: 'Legal', status: 'Setup', admins: ['Rahul Menon'], technicians: 1, description: 'Contract reviews, NDAs and compliance questions.' },
];

const KEY = 'esmWorkspaces';
const EVENT = 'esm-workspaces';

/* On globalThis: a hot reload can serve this module twice, and two copies would disagree. */
const g = globalThis as unknown as { __esmWorkspaces?: Workspace[] };
const read = (): Workspace[] => {
  if (!g.__esmWorkspaces) {
    try { g.__esmWorkspaces = JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? SEED; } catch { g.__esmWorkspaces = SEED; }
  }
  return g.__esmWorkspaces!;
};
const write = (list: Workspace[]) => {
  g.__esmWorkspaces = list;
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage off: this visit only */ }
  window.dispatchEvent(new Event(EVENT));
};

/** Why a workspace cannot be deleted, or null when it can. */
export const deleteBlocked = (w: Workspace): string | null =>
  w.isDefault ? 'The default workspace can’t be deleted'
    : w.status === 'Live' ? 'A live workspace can’t be deleted' : null;

export const workspaceStore = {
  /** A new workspace always starts in Setup; its admins are its first technicians. */
  add: (n: Pick<Workspace, 'name' | 'type' | 'description' | 'admins'>) => {
    const next = Math.max(0, ...read().map((w) => Number(w.id.slice(3)))) + 1;
    write([...read(), { ...n, id: `WS-${next}`, status: 'Setup', technicians: n.admins.length }]);
  },
  goLive: (id: string) => write(read().map((w) => (w.id === id ? { ...w, status: 'Live' } : w))),
  remove: (id: string) => write(read().filter((w) => w.id !== id || !!deleteBlocked(w))),
};

export function useWorkspaces(): Workspace[] {
  const [list, setList] = useState(read);
  useEffect(() => {
    const sync = () => setList(read());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return list;
}
