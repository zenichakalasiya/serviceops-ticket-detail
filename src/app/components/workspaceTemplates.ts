import { Building2, LayoutGrid, Monitor, Scale, Users, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { WorkspaceType } from './workspaceStore';

/* What a new workspace starts with. Counts and names are PMG's own template contents (base UI, Dec 2026). */
export const TYPE_ICON: Record<WorkspaceType, LucideIcon> = {
  IT: Monitor, HR: Users, Facilities: Building2, Finance: Wallet, Legal: Scale, General: LayoutGrid,
};

export interface WorkspaceTemplate {
  type: WorkspaceType;
  title: string;
  desc: string;
  /** Prefilled workspace name; '' = the admin names it. */
  name: string;
  services: number;
  categories: string[];
  groups: string[];
  articles: number;
}

export const WORKSPACE_TEMPLATES: WorkspaceTemplate[] = [
  { type: 'IT', title: 'IT', name: '', desc: 'Another IT team, such as a region or a business unit', services: 7, categories: [], groups: ['Service Desk', 'Network', 'Applications'], articles: 3 },
  { type: 'HR', title: 'HR', name: 'Human Resources', desc: 'Onboarding, payroll, leave and policies', services: 20, categories: ['Hiring', 'Onboarding & Exit', 'Time Off & Attendance', 'Letters & Documents', 'Benefits & Wellbeing', 'Learning & Development', 'Employee Relations'], groups: ['HR Operations', 'Talent Acquisition', 'Benefits & Leave', 'Learning & Development', 'Employee Relations'], articles: 5 },
  { type: 'Facilities', title: 'Facilities', name: 'Facilities', desc: 'Buildings, maintenance, seating and travel', services: 21, categories: ['Workplace Services', 'Workplace Maintenance', 'Workplace Access and Security', 'Travel Desk'], groups: ['Workplace Services Team', 'Workplace Maintenance Team', 'Workplace Security Team', 'Travel Desk Team'], articles: 5 },
  { type: 'Finance', title: 'Finance', name: 'Finance', desc: 'Expenses, invoices and reimbursements', services: 21, categories: ['Expenses & Reimbursements', 'Payroll', 'Procurement', 'Payables', 'Billing & Receivables', 'Budget & Accounts'], groups: ['Accounts Payable', 'Expenses', 'Payroll', 'Procurement', 'Accounts & Billing'], articles: 5 },
  { type: 'Legal', title: 'Legal', name: 'Legal', desc: 'Contracts, NDAs and compliance questions', services: 12, categories: ['Contracts', 'Advice & Compliance', 'Corporate', 'Disputes & IP'], groups: ['Contracts', 'Compliance', 'Corporate & Litigation'], articles: 4 },
  { type: 'General', title: 'Start from scratch', name: '', desc: 'For any other team. You set up everything yourself', services: 0, categories: [], groups: [], articles: 0 },
];

/** Technician accounts that can be made a Workspace Admin (existing accounts only, for now). */
export const WORKSPACE_PEOPLE = [
  'Amit Kulkarni', 'Daniel Fernandes', 'Farah Qureshi', 'Kavita Bhatt', 'Meera Joshi', 'Neha Iyer',
  'Omar Siddiqui', 'Priya Shah', 'Rahul Menon', 'Sneha Rao', 'Vikram Desai',
];
