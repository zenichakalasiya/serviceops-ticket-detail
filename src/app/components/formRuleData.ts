/* Request Form Management — the request form's fields and the rules that act on them.
 *
 * ONE field list feeds both tabs: the Form Builder edits it and the rule editor picks from it, so a
 * field added in the builder is immediately something a rule can test or change. Two lists would
 * drift the first time somebody renamed a field. */

export type FieldKind =
  | 'text' | 'textarea' | 'dropdown' | 'multiselect' | 'user' | 'number' | 'date' | 'checkbox' | 'attachment'
  /* Added with the Form Builder redesign (21 Oct 2026). Section and Label hold no value, so rules never offer them. */
  | 'richtext' | 'radio' | 'section' | 'label' | 'dependent'
  /* The rest of the product's palette (16 Nov 2026): URL and Currency are special inputs, API and Dynamic fill their list from outside. */
  | 'url' | 'currency' | 'api' | 'dynamic';

/** One option of a Dependent field — options nest, a child is only offered once its parent is picked. */
export interface OptionNode { id: string; label: string; children: OptionNode[] }

export interface FormField {
  id: string;
  label: string;
  kind: FieldKind;
  /** System fields ship with the product: they can be moved and relabelled, never deleted. */
  system?: boolean;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  width: 'half' | 'full';
  options?: string[];
  /** Dependent fields only: the option tree. `options` is kept as its flattened labels so rules can test it. */
  optionTree?: OptionNode[];
  /** Dependent fields only. */
  leafOnly?: boolean;
  fullHierarchy?: boolean;
  /** What a requester may do with the field. Technician "Required" is `required`. */
  requesterView?: boolean;
  requesterEdit?: boolean;
  requesterRequired?: boolean;
  aiAccessible?: boolean;
  /* The rest of the product's field settings (read from the product's builder, 16 Nov 2026). */
  defaultValue?: string;
  /** Text: characters. Number / Currency: value. */
  min?: string;
  max?: string;
  allowDecimal?: boolean;
  /** Datetime: also ask for a time. */
  allowTime?: boolean;
  /** Attachment: the words on the upload button. */
  buttonText?: string;
  /** Only the system fills it (automation, integration); people cannot edit it. */
  systemManaged?: boolean;
  /** Holds personal data. */
  pii?: boolean;
  /** Text: a pattern the answer must match. */
  validation?: string;
  /* Section fields only (Form Studio, 2 Nov 2026) — a section carries the layout and logic of the fields under it. */
  /** How many columns the section lays its fields in. Default 2. */
  cols?: 1 | 2 | 3;
  /** The whole section is hidden from requesters. */
  techOnly?: boolean;
  /** Show the section only while this field holds this value. */
  showWhen?: { fieldId: string; value: string };
}

/** Fields that hold a value — the only ones a rule can test or change. */
export const holdsValue = (f: FormField) => f.kind !== 'section' && f.kind !== 'label';

export const FIELD_KINDS: { kind: FieldKind; label: string; icon: string }[] = [
  { kind: 'text', label: 'Text Input', icon: 'Type' },
  { kind: 'textarea', label: 'Text Area', icon: 'AlignLeft' },
  { kind: 'richtext', label: 'Rich Text Area', icon: 'PenLine' },
  { kind: 'dropdown', label: 'Dropdown', icon: 'ChevronDownSquare' },
  { kind: 'multiselect', label: 'Multi-Select Dropdown', icon: 'ListChecks' },
  { kind: 'date', label: 'Datetime', icon: 'Calendar' },
  { kind: 'number', label: 'Number', icon: 'Hash' },
  { kind: 'checkbox', label: 'Checkbox', icon: 'CheckSquare' },
  { kind: 'radio', label: 'Radio', icon: 'CircleDot' },
  { kind: 'attachment', label: 'Attachment', icon: 'Paperclip' },
  { kind: 'section', label: 'Section', icon: 'SquareDashed' },
  { kind: 'label', label: 'Label', icon: 'Heading' },
  { kind: 'url', label: 'URL', icon: 'Globe' },
  { kind: 'currency', label: 'Currency', icon: 'Banknote' },
  { kind: 'dependent', label: 'Dependent', icon: 'Network' },
  { kind: 'api', label: 'API', icon: 'Plug' },
  { kind: 'dynamic', label: 'Dynamic', icon: 'SquareTerminal' },
  { kind: 'user', label: 'People', icon: 'User' },
];

/** The builder's palette, grouped the way the product groups it. People is system-only. */
export const PALETTE_GROUPS: { title: string; kinds: FieldKind[] }[] = [
  { title: 'Text Fields', kinds: ['text', 'textarea', 'richtext'] },
  { title: 'Selection Fields', kinds: ['dropdown', 'multiselect', 'date'] },
  { title: 'Input Fields', kinds: ['number', 'checkbox', 'radio'] },
  { title: 'Special Fields', kinds: ['attachment', 'section', 'label', 'url', 'currency'] },
  { title: 'Advanced Fields', kinds: ['dependent', 'api', 'dynamic'] },
];

export const kindLabel = (k: FieldKind) => FIELD_KINDS.find((f) => f.kind === k)?.label ?? k;

export const PEOPLE = [
  { name: 'Alex Rivera', initials: 'AR', color: 'var(--dual-blue-50-40,#3D8BD0)' },
  { name: 'Priya Shah', initials: 'PS', color: 'var(--pal-purple-60,#8B5CF6)' },
  { name: 'Marcus Chen', initials: 'MC', color: 'var(--dual-green-80-60,#10B981)' },
  { name: 'Sara Lindqvist', initials: 'SL', color: 'var(--dual-orange-70-50,#F58518)' },
  { name: 'Daniel Okafor', initials: 'DO', color: 'var(--pal-red-50,#EF4444)' },
  { name: 'Hannah Weber', initials: 'HW', color: 'var(--dual-cyan-80-50,#0EA5E9)' },
];

export const personOf = (name: string) => PEOPLE.find((p) => p.name === name);

export const DEFAULT_FORM_FIELDS: FormField[] = [
  { id: 'fill-template', label: 'Fill From Template', kind: 'dropdown', system: true, width: 'full', options: ['Laptop Request', 'New Joiner Onboarding', 'Password Reset', 'VPN Access', 'Software Install'] },
  { id: 'transition-model', label: 'Transition Model', kind: 'dropdown', system: true, width: 'full', options: ['Default Model', 'Incident Model', 'Service Request Model', 'Major Incident Model'] },
  { id: 'requester', label: 'Requester', kind: 'user', system: true, required: true, width: 'full' },
  { id: 'cc-emails', label: 'Cc Emails', kind: 'text', width: 'full', placeholder: 'name@company.com' },
  { id: 'subject', label: 'Subject', kind: 'text', system: true, required: true, width: 'full', placeholder: 'Briefly describe the issue' },
  { id: 'description', label: 'Description', kind: 'textarea', system: true, width: 'full', placeholder: 'Add the details a technician needs' },
  { id: 'status', label: 'Status', kind: 'dropdown', system: true, width: 'full', options: ['Open', 'In Progress', 'Pending', 'Resolved', 'Closed'] },
  { id: 'priority', label: 'Priority', kind: 'dropdown', system: true, width: 'full', options: ['Low', 'Medium', 'High', 'Urgent'] },
  { id: 'urgency', label: 'Urgency', kind: 'dropdown', system: true, width: 'full', options: ['Low', 'Medium', 'High', 'Urgent'] },
  { id: 'impact', label: 'Impact', kind: 'dropdown', system: true, width: 'full', options: ['Low', 'On Users', 'On Department', 'On Business'] },
  { id: 'category', label: 'Category', kind: 'dropdown', system: true, width: 'full', options: ['Hardware', 'Software', 'Network', 'Access', 'Email', 'Facilities'] },
  { id: 'technician-group', label: 'Technician Group', kind: 'dropdown', system: true, width: 'full', options: ['Service Desk', 'Network Team', 'Infrastructure', 'Applications', 'Security'] },
  { id: 'assignee', label: 'Assignee', kind: 'user', system: true, width: 'full' },
  { id: 'tags', label: 'Tags', kind: 'multiselect', system: true, width: 'full', options: ['Internal', 'VIP', 'Outage', 'Onboarding', 'Hardware', 'Compliance'] },
  { id: 'department', label: 'Department', kind: 'dropdown', system: true, width: 'full', options: ['Finance', 'HR', 'IT', 'Sales', 'Operations', 'Legal'] },
  { id: 'location', label: 'Location', kind: 'dropdown', system: true, width: 'full', options: ['Ahmedabad HQ', 'Pune', 'Bengaluru', 'London', 'Remote'] },
  { id: 'vendor', label: 'Vendor', kind: 'dropdown', width: 'full', options: ['Dell', 'Microsoft', 'Cisco', 'Lenovo', 'Zoho'] },
  { id: 'due-by', label: 'Due By', kind: 'date', width: 'full' },
  { id: 'affected-users', label: 'Affected Users', kind: 'number', width: 'full' },
  { id: 'attachments', label: 'Attachments', kind: 'attachment', width: 'full' },
];

// ── Rules ──────────────────────────────────────────────────────────────────

export type RuleApplies = 'Requesters' | 'Technicians' | 'All Users';
export type RuleEvent = 'On Field Change' | 'On Form Load' | 'On Form Submit';
export type RuleExecution = 'On Create' | 'On Edit' | 'On Create and Edit';

/** The editor shows the PRODUCT's own values (Zeni, 27 Oct 2026) — the same words the listing prints. */
/** A hover tip on a dropdown option: what it means, and one example of a rule using it. */
export interface OptionTip { desc: string; example: string }
export const APPLIES_OPTIONS: { value: RuleApplies; label: string; tip: OptionTip }[] = [
  { value: 'Requesters', label: 'Requesters', tip: { desc: 'Runs only for people raising requests from the self-service portal.', example: 'Hide Technician Group from requesters.' } },
  { value: 'Technicians', label: 'Technicians', tip: { desc: 'Runs only for technicians working on requests in the technician portal.', example: 'Make Assignee mandatory for technicians.' } },
  { value: 'All Users', label: 'All Users', tip: { desc: 'Runs for anyone who opens the form, no matter who they are.', example: 'Require Priority for everyone who opens the form.' } },
];
export const EVENT_OPTIONS: { value: RuleEvent; label: string; tip: OptionTip }[] = [
  { value: 'On Field Change', label: 'On Field Change', tip: { desc: 'Runs every time a field the rule watches changes, while the form is open.', example: 'Show Vendor the moment Category is set to Hardware.' } },
  { value: 'On Form Load', label: 'On Form Load', tip: { desc: 'Runs once, as the form is first shown.', example: 'Hide Department on every new request until it is needed.' } },
  { value: 'On Form Submit', label: 'On Form Submit', tip: { desc: 'Runs as the requester or technician saves the form.', example: 'Make Description mandatory when Priority is Urgent.' } },
];
export const EXECUTION_OPTIONS: { value: RuleExecution; label: string; tip: OptionTip }[] = [
  { value: 'On Create', label: 'On Create', tip: { desc: 'Runs only while a new request is being raised.', example: 'Set Priority to Medium on every new request.' } },
  { value: 'On Edit', label: 'On Edit', tip: { desc: 'Runs only when an existing request is opened and changed.', example: 'Lock Category once the request has been raised.' } },
  { value: 'On Create and Edit', label: 'On Create and Edit', tip: { desc: 'Runs when a request is raised and every time it is edited.', example: 'Keep Urgency mandatory on new and existing requests.' } },
];

export type Operator =
  | 'is' | 'is not' | 'contains' | 'does not contain' | 'starts with' | 'is empty' | 'is not empty'
  | 'greater than' | 'less than' | 'before' | 'after' | 'is checked' | 'is not checked';

export const operatorsFor = (k: FieldKind): Operator[] => {
  switch (k) {
    case 'text': case 'textarea': case 'richtext': case 'url': return ['contains', 'does not contain', 'is', 'is not', 'starts with', 'is empty', 'is not empty'];
    case 'dropdown': case 'multiselect': case 'user': case 'radio': case 'dependent': case 'api': case 'dynamic': return ['is', 'is not', 'is empty', 'is not empty'];
    case 'number': case 'currency': return ['is', 'is not', 'greater than', 'less than', 'is empty', 'is not empty'];
    case 'date': return ['is', 'before', 'after', 'is empty', 'is not empty'];
    case 'checkbox': return ['is checked', 'is not checked'];
    case 'attachment': return ['is empty', 'is not empty'];
    case 'section': case 'label': return [];
  }
};

/** The product's words for an operator (Zeni, 10 Dec 2026, from the dev build): on a field you pick
 *  options from, "is" / "is not" read "In" / "Not In". The stored value stays 'is' / 'is not', so
 *  nothing that compares operators changes; only what is printed. */
const CHOICE_KINDS: FieldKind[] = ['dropdown', 'multiselect', 'user', 'radio', 'dependent', 'api', 'dynamic'];
export const opLabel = (op: string, kind?: FieldKind) =>
  kind && CHOICE_KINDS.includes(kind) ? (op === 'is' ? 'In' : op === 'is not' ? 'Not In' : op) : op;

/** Operators that stand on their own — no value to compare against. */
export const NO_VALUE: Operator[] = ['is empty', 'is not empty', 'is checked', 'is not checked'];

export interface Condition {
  id: string;
  /** How this row joins the one above it. The first row of a group has none ("Where"). */
  join: 'And' | 'Or';
  fieldId: string;
  op: Operator | '';
  /** Text/number/date keep one entry; choice fields keep every picked option. */
  value: string[];
}

export interface ConditionGroup {
  id: string;
  /** How this group joins the one above it. */
  join: 'And' | 'Or';
  conditions: Condition[];
}

export type ActionType = 'Mandate' | 'Make optional' | 'Hide' | 'Show' | 'Disable' | 'Enable' | 'Set value' | 'Clear value'
  /* The rest of the dev build's action list (Zeni, 10 Dec 2026). */
  | 'Show options' | 'Hide options' | 'Run custom script' | 'Filter data';

/* The dev build's twelve actions, in its order and with its words (Zeni, 10 Dec 2026). `label` is what is
   printed; `value` stays the stored word, so the seeds and the conflict engine are untouched. */
export const ACTION_TYPES: { value: ActionType; label: string; hint: string }[] = [
  { value: 'Show', label: 'Show', hint: 'Bring a hidden field back' },
  { value: 'Hide', label: 'Hide', hint: 'Remove the field from the form' },
  { value: 'Mandate', label: 'Mandate', hint: 'The field must be filled before saving' },
  { value: 'Make optional', label: 'Non-Mandate', hint: 'Lift a required rule' },
  { value: 'Enable', label: 'Enable', hint: 'Make a read-only field editable' },
  { value: 'Disable', label: 'Disable', hint: 'Show the field read-only' },
  { value: 'Set value', label: 'Set Value', hint: 'Fill the field with a value' },
  { value: 'Clear value', label: 'Clear Value', hint: 'Empty the field' },
  { value: 'Show options', label: 'Show Options', hint: 'Offer only these options in a dropdown' },
  { value: 'Hide options', label: 'Hide Options', hint: 'Take these options out of a dropdown' },
  { value: 'Run custom script', label: 'Run Custom Script', hint: 'Run your own script on the form' },
  { value: 'Filter data', label: 'Filter Data', hint: 'Narrow the records a lookup field offers' },
];
/** The word printed for an action type. */
export const actionLabel = (t: string) => ACTION_TYPES.find((x) => x.value === t)?.label ?? t;
/** Actions that act on ONE field and need a value: Set Value, Show / Hide Options, Filter Data. */
export const SINGLE_FIELD_ACTIONS: string[] = ['Set value', 'Show options', 'Hide options', 'Filter data'];

export interface RuleAction {
  id: string;
  type: ActionType | '';
  fieldIds: string[];
  /** Only for Set value — and then only one field can be set at a time. */
  value: string[];
}

export interface FormRule {
  id: string;
  name: string;
  description: string;
  applies: RuleApplies;
  event: RuleEvent;
  execution: RuleExecution;
  tags: string[];
  groups: ConditionGroup[];
  actions: RuleAction[];
  reverse: boolean;
  enabled: boolean;
  createdAt: string;
  conflicts: number;
}

let seq = 0;
export const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

export const blankCondition = (join: 'And' | 'Or' = 'And'): Condition => ({ id: uid('c'), join, fieldId: '', op: '', value: [] });
export const blankGroup = (join: 'And' | 'Or' = 'And'): ConditionGroup => ({ id: uid('g'), join, conditions: [blankCondition()] });
export const blankAction = (): RuleAction => ({ id: uid('a'), type: '', fieldIds: [], value: [] });

const g = (conditions: Omit<Condition, 'id'>[], join: 'And' | 'Or' = 'And'): ConditionGroup =>
  ({ id: uid('g'), join, conditions: conditions.map((c) => ({ ...c, id: uid('c') })) });
const a = (type: ActionType, fieldIds: string[], value: string[] = []): RuleAction => ({ id: uid('a'), type, fieldIds, value });

const r = (
  name: string, execution: RuleExecution, applies: RuleApplies, event: RuleEvent, createdAt: string,
  extra: Partial<FormRule> = {},
): FormRule => ({
  /* STABLE id from the name, not uid(): a rule is opened in a new tab by its id, and the new tab
     builds its seeds again — a clock-based id would never match across tabs. */
  id: 'rule-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name, description: '', applies, event, execution, tags: [], reverse: false, enabled: true,
  createdAt, conflicts: 0,
  groups: [g([{ join: 'And', fieldId: 'priority', op: 'is', value: ['High', 'Urgent'] }])],
  actions: [a('Mandate', ['assignee'])],
  ...extra,
});

export const SEED_RULES: FormRule[] = [
  r('High Priority / Urgent Mandate Request – Assignee', 'On Create and Edit', 'Technicians', 'On Field Change', 'Fri, Jul 03, 2026 05:24 PM', {
    conflicts: 8, tags: ['Priority'],
    description: 'Every high or urgent request has to have an owner before it can be saved.',
    groups: [
      g([
        { join: 'And', fieldId: 'subject', op: 'contains', value: ['Network and the server down'] },
        { join: 'And', fieldId: 'tags', op: 'is', value: ['Internal', 'VIP', 'Outage', 'Hardware', 'Compliance'] },
        { join: 'And', fieldId: 'assignee', op: 'is not', value: ['Alex Rivera', 'Priya Shah', 'Marcus Chen', 'Sara Lindqvist'] },
      ]),
      g([{ join: 'And', fieldId: 'subject', op: 'contains', value: ['Network and the server down'] }], 'And'),
    ],
    actions: [a('Mandate', ['category', 'urgency', 'impact', 'technician-group', 'department']), a('Hide', ['assignee', 'vendor', 'due-by', 'location'])],
    reverse: true,
  }),
  r('hide request cc emails', 'On Create', 'All Users', 'On Form Load', 'Fri, Jul 03, 2026 05:14 PM', {
    groups: [], actions: [a('Hide', ['cc-emails'])],
  }),
  r('Subject Line Needed', 'On Create', 'Requesters', 'On Form Submit', 'Fri, Jul 03, 2026 04:38 PM', {
    groups: [], actions: [a('Mandate', ['subject'])],
  }),
  r('Optional Assignee for Urgent Requests', 'On Edit', 'Technicians', 'On Form Load', 'Fri, Jul 03, 2026 02:45 PM', {
    conflicts: 6,
    groups: [g([{ join: 'And', fieldId: 'priority', op: 'is', value: ['Urgent'] }])],
    actions: [a('Make optional', ['assignee'])],
  }),
  r('Optional Assignee for High Priority Requests', 'On Create', 'All Users', 'On Field Change', 'Thu, Jul 02, 2026 06:19 PM', {
    actions: [a('Make optional', ['assignee'])],
  }),
  r('Copy of High Priority Request for VIP Clients', 'On Create and Edit', 'Technicians', 'On Field Change', 'Thu, Jul 02, 2026 04:05 PM', {
    groups: [g([{ join: 'And', fieldId: 'tags', op: 'is', value: ['VIP'] }])],
    actions: [a('Set value', ['priority'], ['High'])],
  }),
  r('Copy of Auto Close for Resolved Incidents', 'On Create', 'Technicians', 'On Form Load', 'Thu, Jul 02, 2026 03:19 PM', {
    enabled: false,
    groups: [g([{ join: 'And', fieldId: 'status', op: 'is', value: ['Resolved'] }])],
    actions: [a('Disable', ['category', 'impact'])],
  }),
  r('Vendor Change Notification', 'On Create', 'Technicians', 'On Form Submit', 'Tue, Jun 23, 2026 12:24 PM', {
    groups: [g([{ join: 'And', fieldId: 'category', op: 'is', value: ['Hardware'] }])],
    actions: [a('Show', ['vendor']), a('Mandate', ['vendor'])],
  }),
  r('Contract Renewal Alert', 'On Create', 'All Users', 'On Form Submit', 'Mon, Jul 15, 2026 08:00 AM', {
    conflicts: 7,
    groups: [g([{ join: 'And', fieldId: 'category', op: 'is', value: ['Software'] }])],
    actions: [a('Mandate', ['due-by'])],
  }),
  r('Quality Assurance Review', 'On Edit', 'All Users', 'On Field Change', 'Wed, Aug 10, 2026 02:30 PM', {
    groups: [g([{ join: 'And', fieldId: 'status', op: 'is', value: ['Resolved'] }])],
    actions: [a('Mandate', ['description'])],
  }),
  r('Hardware Requests Need a Location', 'On Create and Edit', 'Requesters', 'On Field Change', 'Tue, Jun 23, 2026 12:24 PM', {
    groups: [g([{ join: 'And', fieldId: 'category', op: 'is', value: ['Hardware'] }])],
    actions: [a('Mandate', ['location'])],
  }),
  r('Assignment Policy', 'On Create and Edit', 'All Users', 'On Field Change', 'Mon, Aug 24, 2026 10:12 AM', {
    groups: [g([{ join: 'And', fieldId: 'priority', op: 'is', value: ['High'] }])],
    actions: [a('Mandate', ['assignee', 'status']), a('Set value', ['technician-group'], ['Service Desk'])],
  }),
  r('Portal Cleanup Rule', 'On Create', 'All Users', 'On Field Change', 'Tue, Aug 25, 2026 04:40 PM', {
    groups: [g([{ join: 'And', fieldId: 'priority', op: 'is', value: ['High'] }])],
    actions: [a('Show', ['category']), a('Hide', ['assignee'])],
  }),
  /* Broad rules (no condition, or a common one) touching the fields admins most often act on —
     so a typical new rule demonstrates conflicts with several rules at once. */
  r('Status Always Visible', 'On Create and Edit', 'All Users', 'On Form Load', 'Wed, Aug 26, 2026 09:10 AM', {
    groups: [], actions: [a('Show', ['status']), a('Enable', ['status'])],
  }),
  r('Lock Status for Requesters', 'On Create and Edit', 'Requesters', 'On Form Load', 'Wed, Aug 26, 2026 11:42 AM', {
    groups: [], actions: [a('Disable', ['status'])],
  }),
  r('Category Required Policy', 'On Create and Edit', 'All Users', 'On Form Submit', 'Thu, Aug 27, 2026 03:05 PM', {
    groups: [], actions: [a('Mandate', ['category', 'status'])],
  }),
  r('Priority Defaults to Medium', 'On Create', 'All Users', 'On Form Load', 'Fri, Aug 28, 2026 10:20 AM', {
    groups: [], actions: [a('Set value', ['priority'], ['Medium']), a('Show', ['urgency', 'impact'])],
  }),
  r('Requester Simplified Form', 'On Create', 'Requesters', 'On Form Load', 'Mon, Aug 31, 2026 01:15 PM', {
    groups: [], actions: [a('Hide', ['urgency', 'impact']), a('Make optional', ['category'])],
  }),
  r('Service Desk Default Assignment', 'On Create and Edit', 'All Users', 'On Field Change', 'Tue, Sep 01, 2026 05:48 PM', {
    groups: [g([{ join: 'And', fieldId: 'priority', op: 'is', value: ['High', 'Urgent'] }])],
    actions: [a('Set value', ['technician-group'], ['Service Desk']), a('Show', ['assignee'])],
  }),
  r('Request priority high shows request subject', 'On Create', 'Requesters', 'On Form Submit', 'Fri, Sep 05, 2026 11:15 AM', {
    actions: [a('Show', ['subject'])],
  }),
];
