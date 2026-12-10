/* Compliance Policy (technician side) — the record, the endpoint fleet it points at, the
 * scan results it produces, and ONE live store every surface reads.
 *
 *   Rule  →  Benchmark (Admin)  →  Compliance Policy (here)
 *
 * A policy = ONE benchmark + the endpoints it assesses + its metadata (config file type,
 * schedule, notify team). Content follows the ObserveOps compliance-settings prototype; the
 * device axis is mapped onto ServiceOps endpoints (Endpoint / Remote Office / Tag).
 *
 * The store is module-level (useSyncExternalStore) rather than page state because THREE
 * surfaces show a policy at once — the listing, its detail drawer (hosted by DrawerStack,
 * outside the listing) and the full-screen editor — and an edit, a scan or an enable toggle
 * must land in all three. Nothing persists across a reload. */
import { useSyncExternalStore } from 'react';
import { mockEndpoints } from './EndpointsListPage';
import { BENCHMARKS_SEED, benchmarkRuleIds, ruleById } from './complianceData';
import type { Benchmark, ComplianceType } from './complianceData';

/* ── Types ─────────────────────────────────────────────────────────────────────────────── */

export type DeviceAxis = 'endpoint' | 'office' | 'tag';
export type ConfigFileType = 'startup' | 'running';
/* Schedule Type, as the product's Automatic Patch Deployment form offers it (read on .185, 17 Nov 2026):
   Once · Daily · Weekly · Monthly · Interval. 'none' = no schedule (the form's switch is off). */
export type Frequency = 'none' | 'once' | 'daily' | 'weekly' | 'monthly' | 'interval';
export type MonthMode = 'date' | 'day';
export const OCCURRENCES = ['First', 'Second', 'Third', 'Fourth', 'Last'] as const;
export type Occurrence = (typeof OCCURRENCES)[number];

export interface PolicySchedule {
  frequency: Frequency;
  /** yyyy-mm-dd */
  startDate?: string;
  /** HH:mm, 24h */
  time?: string;
  /** 0 = Sunday … 6 = Saturday (monthly "On Specific Day"; weekly before it took several days) */
  weekday?: number;
  /** Weekly: the days it runs on — several can be picked (Zeni, 17 Nov 2026). 0 = Sunday … 6 = Saturday. */
  weekdays?: number[];
  /** 1–31 (monthly "On Specific Date") */
  monthday?: number;
  /** Monthly: "When should this scheduler run?" — On Specific Date or On Specific Day. */
  monthMode?: MonthMode;
  /** Monthly, On Specific Day: First … Last. */
  occurrence?: Occurrence;
  /** Monthly: the months it runs in, 0 = January … 11 = December. */
  months?: number[];
  /** Interval: every N hours or days. */
  interval?: number;
  intervalUnit?: 'Hours' | 'Days';
}

export interface ScanResult {
  /** ISO timestamp the scan finished. */
  at: string;
  compliant: number;
  nonCompliant: number;
  /** Endpoints the agent could not reach — counted, never scored. */
  notScanned: number;
  passed: number;
  failed: number;
}

export interface CompliancePolicy {
  id: string;
  name: string;
  description: string;
  /** ONE benchmark per policy. */
  benchmarkId: string;
  /** Only for Router / Switch / Firewall benchmarks — read from a config file. */
  configType: ConfigFileType | null;
  axis: DeviceAxis;
  endpointIds: string[];
  offices: string[];
  deviceTags: string[];
  schedule: PolicySchedule;
  /** Technicians / groups told when a scan finishes. */
  notify: string[];
  enabled: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  /** Who changed it last. Unset = its creator. */
  updatedBy?: string;
  /** The policy's own labels (Zeni, 3 Nov 2026) — added and removed from its properties panel. */
  tags?: string[];
  /** Archived policies never run and live only in the listing's Archived view. There is no delete. */
  archived?: boolean;
  lastScan: ScanResult | null;
  scanning?: boolean;
  /** The last scan was stopped before it finished (Cancel scan). Cleared by the next scan. */
  cancelled?: boolean;
  /** Saved with Save as Draft — kept, not published; it does not scan until it is published. */
  draft?: boolean;
  /** When on each endpoint the scan may run — the Automatic Patch Deployment form's list (Zeni, 12 Nov 2026). */
  deploymentPolicy?: string;
  /** How the last scan was started. Unset = the schedule (or Run Now when it has none). */
  lastTrigger?: RunTrigger;
  /** Scans run during this session, newest first (each Run Now pushes the previous one here). */
  history?: (ScanResult & { trigger: RunTrigger })[];
}

export type RunTrigger = 'Schedule' | 'Run Now';

export interface ComplianceEndpoint {
  id: string;
  hostName: string;
  ip: string;
  osName: string;
  /** The OS version label benchmarks are written for ("Debian Linux 11"). */
  osVersion: string;
  type: ComplianceType;
  office: string;
  tags: string[];
  agentOnline: boolean;
  /** true for endpoints that exist in the Endpoints module (so their row can open it). */
  real: boolean;
}

/* ── The fleet a policy can point at ───────────────────────────────────────────────────── */

/** The Endpoints module's machines that a benchmark is written for, mapped to its OS label. */
function osVersionOfEndpoint(os: string): { label: string; type: ComplianceType } | null {
  if (/ubuntu.*22\.04/i.test(os)) return { label: 'Ubuntu Linux 22.04 LTS', type: 'Linux' };
  if (/red hat.*9/i.test(os)) return { label: 'Red Hat Enterprise Linux 9', type: 'Linux' };
  if (/debian.*11/i.test(os)) return { label: 'Debian Linux 11', type: 'Linux' };
  if (/windows server 2019/i.test(os)) return { label: 'Windows Server 2019', type: 'Windows' };
  if (/windows server 2022/i.test(os)) return { label: 'Windows Server 2022', type: 'Windows' };
  return null;
}

/* Read lazily: this module and the Endpoints list page sit in one import cycle (via DrawerStack),
   so touching mockEndpoints at load time could meet it uninitialised. */
const realEndpoints = (): ComplianceEndpoint[] => mockEndpoints.flatMap((e) => {
  const v = osVersionOfEndpoint(e.osName);
  if (!v) return [];
  return [{
    id: e.id, hostName: e.hostName, ip: e.ipAddress, osName: e.osName, osVersion: v.label, type: v.type,
    office: e.remoteOffice ?? 'Ahmedabad HQ', tags: e.tags, agentOnline: e.agentOnline, real: true,
  }];
});

/* Servers and network devices the desktop-heavy Endpoints list does not carry, so every
   benchmark has a realistic set to point at. Hand-written — no generated names. */
const E = (id: string, hostName: string, ip: string, osName: string, osVersion: string, type: ComplianceType, office: string, tags: string[], agentOnline = true): ComplianceEndpoint =>
  ({ id, hostName, ip, osName, osVersion, type, office, tags, agentOnline, real: false });

const EXTRA: ComplianceEndpoint[] = [
  E('EP-512', 'AHM-WEB-01', '10.20.50.11', 'Debian GNU/Linux 11 (bullseye)', 'Debian Linux 11', 'Linux', 'Ahmedabad HQ', ['server', 'production', 'web']),
  E('EP-513', 'AHM-WEB-02', '10.20.50.12', 'Debian GNU/Linux 11 (bullseye)', 'Debian Linux 11', 'Linux', 'Ahmedabad HQ', ['server', 'production', 'web']),
  E('EP-514', 'AHM-API-01', '10.20.50.21', 'Debian GNU/Linux 11 (bullseye)', 'Debian Linux 11', 'Linux', 'Ahmedabad HQ', ['server', 'production']),
  E('EP-515', 'MUM-APP-03', '10.30.50.13', 'Debian GNU/Linux 11 (bullseye)', 'Debian Linux 11', 'Linux', 'Mumbai Office', ['server', 'production']),
  E('EP-516', 'MUM-BATCH-01', '10.30.50.40', 'Debian GNU/Linux 11 (bullseye)', 'Debian Linux 11', 'Linux', 'Mumbai Office', ['server', 'batch'], false),
  E('EP-517', 'PUN-BUILD-01', '10.40.50.10', 'Debian GNU/Linux 11 (bullseye)', 'Debian Linux 11', 'Linux', 'Pune Development Center', ['server', 'staging']),
  E('EP-518', 'PUN-BUILD-02', '10.40.50.11', 'Debian GNU/Linux 11 (bullseye)', 'Debian Linux 11', 'Linux', 'Pune Development Center', ['server', 'staging']),
  E('EP-521', 'AHM-DB-PG-01', '10.20.51.10', 'Red Hat Enterprise Linux 9.4', 'Red Hat Enterprise Linux 9', 'Linux', 'Ahmedabad HQ', ['server', 'production', 'database']),
  E('EP-522', 'AHM-DB-PG-02', '10.20.51.11', 'Red Hat Enterprise Linux 9.4', 'Red Hat Enterprise Linux 9', 'Linux', 'Ahmedabad HQ', ['server', 'production', 'database']),
  E('EP-523', 'BLR-K8S-NODE-01', '10.50.51.21', 'Red Hat Enterprise Linux 9.4', 'Red Hat Enterprise Linux 9', 'Linux', 'Bengaluru Campus', ['server', 'kubernetes']),
  E('EP-524', 'BLR-K8S-NODE-02', '10.50.51.22', 'Red Hat Enterprise Linux 9.4', 'Red Hat Enterprise Linux 9', 'Linux', 'Bengaluru Campus', ['server', 'kubernetes']),
  E('EP-525', 'BLR-K8S-NODE-03', '10.50.51.23', 'Red Hat Enterprise Linux 9.4', 'Red Hat Enterprise Linux 9', 'Linux', 'Bengaluru Campus', ['server', 'kubernetes'], false),
  E('EP-531', 'HYD-ML-GPU-01', '10.60.52.10', 'Ubuntu 22.04.4 LTS', 'Ubuntu Linux 22.04 LTS', 'Linux', 'Hyderabad Office', ['server', 'research']),
  E('EP-532', 'HYD-ML-GPU-02', '10.60.52.11', 'Ubuntu 22.04.4 LTS', 'Ubuntu Linux 22.04 LTS', 'Linux', 'Hyderabad Office', ['server', 'research']),
  E('EP-533', 'DEL-PROXY-01', '10.70.52.20', 'Ubuntu 22.04.4 LTS', 'Ubuntu Linux 22.04 LTS', 'Linux', 'Delhi NCR Office', ['server', 'dmz']),
  E('EP-541', 'AHM-DC-01', '10.20.53.10', 'Microsoft Windows Server 2019 Standard', 'Windows Server 2019', 'Windows', 'Ahmedabad HQ', ['server', 'domain controller']),
  E('EP-542', 'MUM-FS-01', '10.30.53.20', 'Microsoft Windows Server 2019 Standard', 'Windows Server 2019', 'Windows', 'Mumbai Office', ['server', 'file server']),
  E('EP-543', 'DXB-DC-01', '10.80.53.10', 'Microsoft Windows Server 2019 Standard', 'Windows Server 2019', 'Windows', 'Dubai Office', ['server', 'domain controller'], false),
  E('EP-551', 'AHM-PAY-APP-01', '10.20.54.10', 'Microsoft Windows Server 2022 Datacenter', 'Windows Server 2022', 'Windows', 'Ahmedabad HQ', ['server', 'pci', 'production']),
  E('EP-552', 'AHM-PAY-APP-02', '10.20.54.11', 'Microsoft Windows Server 2022 Datacenter', 'Windows Server 2022', 'Windows', 'Ahmedabad HQ', ['server', 'pci', 'production']),
  E('EP-553', 'MUM-PAY-DB-01', '10.30.54.20', 'Microsoft Windows Server 2022 Datacenter', 'Windows Server 2022', 'Windows', 'Mumbai Office', ['server', 'pci', 'database']),
  E('EP-554', 'BLR-RDS-01', '10.50.54.30', 'Microsoft Windows Server 2022 Standard', 'Windows Server 2022', 'Windows', 'Bengaluru Campus', ['server']),
  E('EP-561', 'AHM-BR-RTR-01', '10.20.1.1', 'Cisco IOS XE 17.9.4a', 'Cisco IOS XE 17.x', 'Router', 'Ahmedabad HQ', ['network', 'branch']),
  E('EP-562', 'MUM-BR-RTR-01', '10.30.1.1', 'Cisco IOS XE 17.9.4a', 'Cisco IOS XE 17.x', 'Router', 'Mumbai Office', ['network', 'branch']),
  E('EP-563', 'BLR-BR-RTR-01', '10.50.1.1', 'Cisco IOS XE 17.6.5', 'Cisco IOS XE 17.x', 'Router', 'Bengaluru Campus', ['network', 'branch']),
  E('EP-564', 'DXB-BR-RTR-01', '10.80.1.1', 'Cisco IOS XE 17.6.5', 'Cisco IOS XE 17.x', 'Router', 'Dubai Office', ['network', 'branch'], false),
  E('EP-566', 'AHM-EDGE-MX-01', '10.20.1.2', 'Junos OS 21.4R3', 'Junos OS 21.x', 'Router', 'Ahmedabad HQ', ['network', 'edge']),
  E('EP-571', 'AHM-CORE-SW-01', '10.20.2.1', 'Cisco IOS XE 17.9.4a', 'Cisco IOS XE 17.x', 'Switch', 'Ahmedabad HQ', ['network', 'core']),
  E('EP-572', 'AHM-CORE-SW-02', '10.20.2.2', 'Cisco IOS XE 17.9.4a', 'Cisco IOS XE 17.x', 'Switch', 'Ahmedabad HQ', ['network', 'core']),
  E('EP-573', 'AHM-DC-NX-01', '10.20.2.10', 'Cisco NX-OS 10.3(4a)', 'Cisco NX-OS 10.x', 'Switch', 'Ahmedabad HQ', ['network', 'datacenter']),
  E('EP-581', 'AHM-FW-01', '10.20.0.1', 'FortiOS 7.4.3', 'FortiOS 7.4', 'Firewall', 'Ahmedabad HQ', ['network', 'perimeter', 'pci']),
  E('EP-582', 'MUM-FW-01', '10.30.0.1', 'FortiOS 7.4.3', 'FortiOS 7.4', 'Firewall', 'Mumbai Office', ['network', 'perimeter']),
  E('EP-583', 'DXB-FW-01', '10.80.0.1', 'FortiOS 7.4.1', 'FortiOS 7.4', 'Firewall', 'Dubai Office', ['network', 'perimeter']),
  E('EP-586', 'AHM-PA-01', '10.20.0.5', 'PAN-OS 11.1.2', 'PAN-OS 11.x', 'Firewall', 'Ahmedabad HQ', ['network', 'perimeter']),
];

/* The rest of each server estate (Zeni, 27 Oct 2026: "show so many endpoints"): more of the same
   kinds of machine in the same offices, carrying the same tags — so the office- and tag-chosen
   policies grow with them and every Compliance page counts the bigger fleet the same way.
   Names continue each family's own numbering; every ninth one has its agent offline. */
const FAMILIES: [prefix: string, from: number, count: number, net: string, osName: string, osVersion: string, type: ComplianceType, office: string, tags: string[]][] = [
  ['AHM-WEB', 3, 22, '10.20.50', 'Debian GNU/Linux 11 (bullseye)', 'Debian Linux 11', 'Linux', 'Ahmedabad HQ', ['server', 'production', 'web']],
  ['MUM-APP', 4, 16, '10.30.50', 'Debian GNU/Linux 11 (bullseye)', 'Debian Linux 11', 'Linux', 'Mumbai Office', ['server', 'production']],
  ['AHM-DB-PG', 3, 10, '10.20.51', 'Red Hat Enterprise Linux 9.4', 'Red Hat Enterprise Linux 9', 'Linux', 'Ahmedabad HQ', ['server', 'production', 'database']],
  ['BLR-K8S-NODE', 4, 24, '10.50.51', 'Red Hat Enterprise Linux 9.4', 'Red Hat Enterprise Linux 9', 'Linux', 'Bengaluru Campus', ['server', 'kubernetes']],
  ['HYD-ML-GPU', 3, 16, '10.60.52', 'Ubuntu 22.04.4 LTS', 'Ubuntu Linux 22.04 LTS', 'Linux', 'Hyderabad Office', ['server', 'research']],
  ['DEL-PROXY', 2, 8, '10.70.52', 'Ubuntu 22.04.4 LTS', 'Ubuntu Linux 22.04 LTS', 'Linux', 'Delhi NCR Office', ['server', 'dmz']],
  ['AHM-DC', 2, 2, '10.20.53', 'Microsoft Windows Server 2019 Standard', 'Windows Server 2019', 'Windows', 'Ahmedabad HQ', ['server', 'domain controller']],
  ['MUM-FS', 2, 8, '10.30.53', 'Microsoft Windows Server 2019 Standard', 'Windows Server 2019', 'Windows', 'Mumbai Office', ['server', 'file server']],
  ['BLR-FS', 1, 6, '10.50.53', 'Microsoft Windows Server 2019 Standard', 'Windows Server 2019', 'Windows', 'Bengaluru Campus', ['server', 'file server']],
  ['AHM-PAY-APP', 3, 10, '10.20.54', 'Microsoft Windows Server 2022 Datacenter', 'Windows Server 2022', 'Windows', 'Ahmedabad HQ', ['server', 'pci', 'production']],
  ['MUM-PAY-DB', 2, 6, '10.30.54', 'Microsoft Windows Server 2022 Datacenter', 'Windows Server 2022', 'Windows', 'Mumbai Office', ['server', 'pci', 'database']],
  ['BLR-RDS', 2, 14, '10.50.54', 'Microsoft Windows Server 2022 Standard', 'Windows Server 2022', 'Windows', 'Bengaluru Campus', ['server']],
  ['BR-RTR', 0, 4, '10.90.1', 'Cisco IOS XE 17.9.4a', 'Cisco IOS XE 17.x', 'Router', '', ['network', 'branch']],
  ['FW', 0, 3, '10.90.0', 'FortiOS 7.4.3', 'FortiOS 7.4', 'Firewall', '', ['network', 'perimeter']],
  /* Machines for the OS versions added on 17 Nov 2026, so every benchmark has endpoints to pick
     (Zeni: Add Endpoints / Add Remote Offices were disabled on Amazon Linux 2023). Appended LAST so
     every existing endpoint keeps its EP number. */
  ['AHM-CTR', 1, 8, '10.20.55', 'Debian GNU/Linux 12 (bookworm)', 'Debian Linux 12', 'Linux', 'Ahmedabad HQ', ['server', 'containers']],
  ['MUM-ERP', 1, 6, '10.30.55', 'Red Hat Enterprise Linux 8.9', 'Red Hat Enterprise Linux 8', 'Linux', 'Mumbai Office', ['server', 'erp']],
  ['PUN-CI', 1, 6, '10.40.55', 'Ubuntu 20.04.6 LTS', 'Ubuntu Linux 20.04 LTS', 'Linux', 'Pune Development Center', ['server', 'build']],
  ['BLR-DEV', 1, 10, '10.50.55', 'Ubuntu 24.04.1 LTS', 'Ubuntu Linux 24.04 LTS', 'Linux', 'Bengaluru Campus', ['workstation', 'developer']],
  ['HYD-SAP', 1, 4, '10.60.55', 'SUSE Linux Enterprise Server 15 SP5', 'SUSE Linux Enterprise 15', 'Linux', 'Hyderabad Office', ['server', 'sap']],
  ['AHM-ORA', 1, 4, '10.20.56', 'Oracle Linux Server 9.3', 'Oracle Linux 9', 'Linux', 'Ahmedabad HQ', ['server', 'database']],
  ['CHN-WEB', 1, 6, '10.75.55', 'AlmaLinux 9.4 (Seafoam Ocelot)', 'AlmaLinux OS 9', 'Linux', 'Chennai Office', ['server', 'web']],
  ['BLR-APP', 1, 8, '10.50.56', 'Rocky Linux 9.4 (Blue Onyx)', 'Rocky Linux 9', 'Linux', 'Bengaluru Campus', ['server', 'production']],
  ['AWS-EC2', 1, 10, '10.100.10', 'Amazon Linux 2023.5', 'Amazon Linux 2023', 'Linux', 'Mumbai Office', ['server', 'cloud']],
  ['DEL-LEG', 1, 4, '10.70.56', 'Microsoft Windows Server 2016 Standard', 'Windows Server 2016', 'Windows', 'Delhi NCR Office', ['server', 'legacy']],
  ['AHM-HV', 1, 4, '10.20.57', 'Microsoft Windows Server 2025 Datacenter', 'Windows Server 2025', 'Windows', 'Ahmedabad HQ', ['server', 'hyper-v']],
  ['MUM-KSK', 1, 6, '10.30.57', 'Microsoft Windows 10 Enterprise 22H2', 'Windows 10 Enterprise', 'Windows', 'Mumbai Office', ['workstation', 'kiosk']],
  ['AHM-LT', 1, 12, '10.20.58', 'Microsoft Windows 11 Enterprise 23H2', 'Windows 11 Enterprise', 'Windows', 'Ahmedabad HQ', ['workstation', 'laptop']],
];
/* Network devices go to offices that had none yet. */
const NET_OFFICES = { 'BR-RTR': ['Pune Development Center', 'Hyderabad Office', 'Delhi NCR Office', 'Chennai Office'], FW: ['Bengaluru Campus', 'Hyderabad Office', 'Pune Development Center'] } as Record<string, string[]>;
const NET_PREFIX: Record<string, string> = { 'Pune Development Center': 'PUN', 'Hyderabad Office': 'HYD', 'Delhi NCR Office': 'DEL', 'Chennai Office': 'CHN', 'Bengaluru Campus': 'BLR' };
const GROWN: ComplianceEndpoint[] = (() => {
  let seq = 600, k = 0;
  return FAMILIES.flatMap(([prefix, from, count, net, osName, osVersion, type, office, tags]) =>
    Array.from({ length: count }, (_, i) => {
      const n = from + i;
      const off = office || NET_OFFICES[prefix][i];
      const host = office ? `${prefix}-${String(n).padStart(2, '0')}` : `${NET_PREFIX[off]}-${prefix}-01`;
      k++;
      return E(`EP-${++seq}`, host, `${net}.${office ? 20 + n : 1 + i}`, osName, osVersion, type, off, tags, k % 9 !== 0);
    }));
})();

let fleet: ComplianceEndpoint[] | null = null;
export const complianceEndpoints = () => (fleet ??= [...realEndpoints(), ...EXTRA, ...GROWN]);
export const complianceEndpoint = (id: string) => complianceEndpoints().find((e) => e.id === id);

/** Read from a config file — the only benchmarks where Startup vs Running means anything. */
export const CONFIG_TYPES: ComplianceType[] = ['Router', 'Switch', 'Firewall'];
export const needsConfigType = (b?: Benchmark) => !!b && CONFIG_TYPES.includes(b.type);

/** The endpoints a benchmark can assess: same Type AND same OS version. */
export const endpointsForBenchmark = (b?: Benchmark) =>
  b ? complianceEndpoints().filter((e) => e.type === b.type && e.osVersion === b.osVersion) : [];

export const benchmarkOf = (id: string) => BENCHMARKS_SEED.find((b) => b.id === id);

/** What the policy actually assesses: every endpoint in its remote offices AND every endpoint added
 *  one by one (Zeni, 27 Oct 2026 — the two are used together, not as alternatives). */
export function resolvedEndpoints(p: Pick<CompliancePolicy, 'benchmarkId' | 'axis' | 'endpointIds' | 'offices' | 'deviceTags'>) {
  const pool = endpointsForBenchmark(benchmarkOf(p.benchmarkId));
  if (p.axis === 'tag') return pool.filter((e) => e.tags.some((t) => p.deviceTags.includes(t)));
  return pool.filter((e) => p.offices.includes(e.office) || p.endpointIds.includes(e.id));
}

/* ── Results ──────────────────────────────────────────────────────────────────────────── */

const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

export type EndpointOutcome = 'Compliant' | 'Non-Compliant' | 'Not Scanned';
export interface EndpointResult { endpoint: ComplianceEndpoint; outcome: EndpointOutcome; passed: number; failed: number; score: number | null }

/** One endpoint's result for this policy's last scan — derived from (policy, endpoint, scan time),
 *  so the drawer, the listing and the KPI cards always agree. An unreachable agent is Not Scanned. */
export function endpointResults(p: CompliancePolicy): EndpointResult[] {
  const rules = benchmarkRuleIds(benchmarkOf(p.benchmarkId) ?? ({ groups: [] } as unknown as Benchmark)).length;
  return resolvedEndpoints(p).map((e) => {
    if (!p.lastScan || !e.agentOnline) return { endpoint: e, outcome: 'Not Scanned', passed: 0, failed: 0, score: null };
    const h = hash(`${p.id}|${e.id}|${p.lastScan.at}`);
    const failed = rules === 0 ? 0 : (h % 3 === 0 ? 0 : 1 + (h >>> 3) % Math.max(1, Math.ceil(rules / 3)));
    const passed = Math.max(0, rules - failed);
    return { endpoint: e, outcome: failed ? 'Non-Compliant' : 'Compliant', passed, failed, score: rules ? Math.round((passed / rules) * 100) : 100 };
  });
}

/* ── Findings: ONE result per (policy, endpoint, rule) ───────────────────────────────── */

/** One rule's result on one endpoint in a policy's last scan, and in the scan before it
 *  (null = the endpoint was not assessed then). Everything that counts passes and fails —
 *  the drawer, the listing, the visualisation's charts and the Explorer — reads these, so a
 *  rule's failing endpoints always add up to the endpoints' failed checks. */
export interface Finding { policyId: string; endpointId: string; ruleId: string; passed: boolean; prevPassed: boolean | null }

/** A finding's result, four values that never overlap — so counts of them add up to the total.
 *  Manual = a rule a person checks (its assessment says so). Error = the agent could not evaluate
 *  the check — SAMPLE: about 1 in 25 automated checks, fixed by the seed (the scan data has no
 *  error state). Otherwise Passed / Failed. */
export type FindingResult = 'Passed' | 'Failed' | 'Error' | 'Manual';
export function findingResult(f: Finding): FindingResult {
  if (ruleById(f.ruleId)?.assessment === 'Manual') return 'Manual';
  if (hash(`err|${f.policyId}|${f.endpointId}|${f.ruleId}`) % 25 === 0) return 'Error';
  return f.passed ? 'Passed' : 'Failed';
}

const findingCache = new Map<string, Finding[]>();
/** Picks n of the rules, in an order fixed by the seed — which rules an endpoint fails. */
const pick = (ids: string[], n: number, seed: string) =>
  new Set([...ids].sort((x, y) => hash(`${seed}|${x}`) - hash(`${seed}|${y}`)).slice(0, Math.max(0, n)));

export function findingsOf(p: CompliancePolicy): Finding[] {
  if (!p.lastScan) return [];
  const key = `${p.id}|${p.lastScan.at}|${p.benchmarkId}|${p.axis}|${[...p.endpointIds, ...p.offices, ...p.deviceTags].join(',')}`;
  const hit = findingCache.get(key);
  if (hit) return hit;
  const b = benchmarkOf(p.benchmarkId);
  const ids = b ? benchmarkRuleIds(b) : [];
  const out: Finding[] = [];
  for (const r of endpointResults(p)) {
    if (r.outcome === 'Not Scanned') continue;
    const now = pick(ids, r.failed, `${p.id}|${r.endpoint.id}`);
    // The previous scan: only pass → pass, pass → fail (a new failure) and fail → pass (fixed) —
    // never fail → fail (Zeni, 27 Oct 2026). So the rules failing now all PASSED last time, and
    // last time's failures come only from the rules passing now.
    const h = hash(`prev|${p.id}|${r.endpoint.id}`);
    const passingNow = ids.filter((id) => !now.has(id));
    const prevCount = Math.min(passingNow.length, h % 3);
    const prev = h % 7 === 0 ? null : pick(passingNow, prevCount, `prev|${p.id}|${r.endpoint.id}`);
    for (const id of ids) out.push({ policyId: p.id, endpointId: r.endpoint.id, ruleId: id, passed: !now.has(id), prevPassed: prev ? !prev.has(id) : null });
  }
  findingCache.set(key, out);
  return out;
}

/** One rule's outcome across the scanned endpoints. */
export function ruleResults(p: CompliancePolicy) {
  const b = benchmarkOf(p.benchmarkId);
  if (!b) return [];
  const f = findingsOf(p);
  return benchmarkRuleIds(b).map((id) => {
    const mine = f.filter((x) => x.ruleId === id);
    const failed = mine.filter((x) => !x.passed).length;
    return { rule: ruleById(id)!, passed: mine.length - failed, failed };
  });
}

function summarise(p: CompliancePolicy, at: string): ScanResult {
  const res = endpointResults({ ...p, lastScan: { at, compliant: 0, nonCompliant: 0, notScanned: 0, passed: 0, failed: 0 } });
  return {
    at,
    compliant: res.filter((r) => r.outcome === 'Compliant').length,
    nonCompliant: res.filter((r) => r.outcome === 'Non-Compliant').length,
    notScanned: res.filter((r) => r.outcome === 'Not Scanned').length,
    passed: res.reduce((a, r) => a + r.passed, 0),
    failed: res.reduce((a, r) => a + r.failed, 0),
  };
}

/** Compliance score = checks passed ÷ checks run, across every scanned endpoint. */
export const scoreOf = (s: ScanResult | null) => (!s || s.passed + s.failed === 0 ? null : Math.round((s.passed / (s.passed + s.failed)) * 100));

/** What the listing's Status column says. */
export type PolicyStatus = 'Scanning' | 'Compliant' | 'Non-Compliant' | 'Not Scanned';
/** The listing's Status — where the policy's scan RUN stands (Zeni, 12 Nov 2026): Draft until it
 *  has run once, In Progress while scanning, Cancelled when the last scan was stopped, else
 *  Completed. Whether that scan passed is the separate Compliance Result. */
export type PolicyRunStatus = 'Draft' | 'In Progress' | 'Completed' | 'Cancelled';
export const runStatusOf = (p: CompliancePolicy): PolicyRunStatus =>
  p.scanning ? 'In Progress' : p.draft ? 'Draft' : p.cancelled ? 'Cancelled' : p.lastScan ? 'Completed' : 'Draft';
/** Compliant / Non-Compliant from the last scan; null before any scan. */
export const resultOf = (p: CompliancePolicy): 'Compliant' | 'Non-Compliant' | null =>
  !p.lastScan ? null : p.lastScan.nonCompliant > 0 ? 'Non-Compliant' : 'Compliant';

export const statusOf = (p: CompliancePolicy): PolicyStatus =>
  p.scanning ? 'Scanning' : !p.lastScan ? 'Not Scanned' : p.lastScan.nonCompliant > 0 ? 'Non-Compliant' : 'Compliant';
export { POLICY_STATUS_OPTIONS } from './complianceFilterAttrs';

/* ── Schedule wording ─────────────────────────────────────────────────────────────────── */

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** A weekly schedule's days, Monday first — read from `weekdays`, or the single `weekday` older ones carry. */
export const weekDays = (s: PolicySchedule): number[] => {
  const days = s.weekdays && s.weekdays.length ? s.weekdays : [s.weekday ?? 1];
  return [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
};
const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th'}`;
const t12 = (t = '00:00') => { const [h, m] = t.split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };

export function scheduleLabel(s: PolicySchedule): string {
  switch (s.frequency) {
    case 'once': return `Once on ${fmtDay(s.startDate)} at ${t12(s.time)}`;
    case 'daily': return `Daily at ${t12(s.time)}`;
    case 'weekly': return `Every ${weekDays(s).map((d) => WEEKDAYS[d]).join(', ')} at ${t12(s.time)}`;
    case 'monthly': {
      const months = s.months && s.months.length && s.months.length < 12 ? ` in ${s.months.map((m) => MONTHS[m]).join(', ')}` : '';
      return s.monthMode === 'day'
        ? `${s.occurrence ?? 'First'} ${WEEKDAYS[s.weekday ?? 1]} of the month${months} at ${t12(s.time)}`
        : `Monthly on the ${ordinal(s.monthday ?? 1)}${months} at ${t12(s.time)}`;
    }
    case 'interval': { const n = s.interval ?? 1; const u = (s.intervalUnit ?? 'Hours').toLowerCase(); return `Every ${n} ${n === 1 ? u.slice(0, -1) : u}`; }
    default: return 'Not scheduled';
  }
}

/** The next time a schedule fires after `from` (a fixed demo clock keeps it stable). */
export function nextRun(s: PolicySchedule, from = NOW): Date | null {
  if (s.frequency === 'none') return null;
  const [h, m] = (s.time ?? '00:00').split(':').map(Number);
  const start = s.startDate ? new Date(`${s.startDate}T00:00`) : from;
  const d = new Date(Math.max(from.getTime(), start.getTime()));
  d.setHours(h, m, 0, 0);
  if (s.frequency === 'once') { const once = new Date(`${s.startDate}T${s.time ?? '00:00'}`); return once > from ? once : null; }
  if (s.frequency === 'interval') {
    const step = Math.max(1, s.interval ?? 1) * (s.intervalUnit === 'Days' ? 864e5 : 36e5);
    const first = new Date(`${s.startDate ?? from.toISOString().slice(0, 10)}T${s.time ?? '00:00'}`);
    if (first > from) return first;
    return new Date(first.getTime() + Math.ceil((from.getTime() - first.getTime() + 1) / step) * step);
  }
  const monthOk = (c: Date) => !s.months || !s.months.length || s.months.includes(c.getMonth());
  /* "First Monday", "Last Friday" … of the candidate's month. */
  const nthOk = (c: Date) => {
    if (c.getDay() !== (s.weekday ?? 1)) return false;
    const occ = s.occurrence ?? 'First';
    if (occ === 'Last') return new Date(c.getTime() + 7 * 864e5).getMonth() !== c.getMonth();
    return Math.ceil(c.getDate() / 7) === OCCURRENCES.indexOf(occ) + 1;
  };
  for (let i = 0; i < 400; i++) {
    const c = new Date(d.getTime() + i * 864e5);
    if (c <= from) continue;
    if (s.frequency === 'daily') return c;
    if (s.frequency === 'weekly' && weekDays(s).includes(c.getDay())) return c;
    if (s.frequency === 'monthly' && monthOk(c) && (s.monthMode === 'day' ? nthOk(c) : c.getDate() === (s.monthday ?? 1))) return c;
  }
  return null;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtDay = (iso?: string) => { if (!iso) return '—'; const d = new Date(`${iso.slice(0, 10)}T00:00`); return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
export const fmtStamp = (d: Date | string | null | undefined) => {
  if (!d) return '—';
  const x = typeof d === 'string' ? new Date(d) : d;
  const h = x.getHours();
  return `${String(x.getDate()).padStart(2, '0')} ${MONTHS[x.getMonth()]} ${x.getFullYear()}, ${String(((h + 11) % 12) + 1).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

/** A fixed "now" so next-run times and relative stamps do not drift with the real clock. */
export const NOW = new Date('2026-10-19T11:00:00');

/* ── Seed ─────────────────────────────────────────────────────────────────────────────── */

type Seed = Omit<CompliancePolicy, 'lastScan' | 'createdAt' | 'updatedAt' | 'configType' | 'notify' | 'enabled' | 'endpointIds' | 'offices' | 'deviceTags'> &
  Partial<Pick<CompliancePolicy, 'configType' | 'notify' | 'enabled' | 'endpointIds' | 'offices' | 'deviceTags'>> & { created: string; scanned?: string };

const SEED: Seed[] = [
  { id: 'CA-101', name: 'Production Debian Web Tier', description: 'CIS Level 1 hardening for every customer-facing Debian web and API server.', benchmarkId: 'BM-1', axis: 'tag', deviceTags: ['production'], schedule: { frequency: 'daily', startDate: '2026-09-01', time: '02:00' }, notify: ['IT Support Group', 'Sarah Johnson'], createdBy: 'Kavit Gohel', created: '2026-09-01T10:15', scanned: '2026-10-19T02:04' },
  { id: 'CA-102', name: 'Corporate Linux Baseline — Debian', description: 'The minimum hardening every Debian server must pass before it joins production.', benchmarkId: 'BM-10', axis: 'office', offices: ['Ahmedabad HQ', 'Mumbai Office'], schedule: { frequency: 'weekly', startDate: '2026-09-07', weekday: 0, time: '01:00' }, notify: ['IT Support Group'], createdBy: 'Kavit Gohel', created: '2026-09-07T09:40', scanned: '2026-10-19T01:06' },
  { id: 'CA-103', name: 'Build Servers — Staging Check', description: 'Pune build agents, checked against the corporate Debian baseline.', benchmarkId: 'BM-10', axis: 'endpoint', endpointIds: ['EP-517', 'EP-518'], schedule: { frequency: 'none' }, notify: [], createdBy: 'Vasu Hirpara', created: '2026-10-02T15:20' },
  { id: 'CA-104', name: 'RHEL Database Cluster', description: 'PostgreSQL hosts on Red Hat 9 — CIS Level 1 Server.', benchmarkId: 'BM-2', axis: 'tag', deviceTags: ['database'], schedule: { frequency: 'daily', startDate: '2026-08-20', time: '03:30' }, notify: ['Software Support Team', 'Priya Raut'], createdBy: 'Neha Shah', created: '2026-08-20T11:00', scanned: '2026-10-19T03:41' },
  { id: 'CA-105', name: 'Kubernetes Nodes — RHEL 9', description: 'Worker nodes in the Bengaluru cluster.', benchmarkId: 'BM-2', axis: 'office', offices: ['Bengaluru Campus'], schedule: { frequency: 'weekly', startDate: '2026-09-01', weekday: 3, time: '22:00' }, notify: ['Software Support Team'], createdBy: 'Dharti Patel', created: '2026-09-01T14:05', scanned: '2026-10-15T22:12' },
  { id: 'CA-106', name: 'Research GPU Hosts', description: 'Ubuntu 22.04 hosts used by the ML team.', benchmarkId: 'BM-3', axis: 'office', offices: ['Hyderabad Office'], schedule: { frequency: 'monthly', startDate: '2026-08-01', monthday: 1, time: '01:00' }, notify: ['Daniel Okafor'], createdBy: 'Kavit Gohel', created: '2026-08-01T12:30', scanned: '2026-10-01T01:18' },
  { id: 'CA-107', name: 'DMZ Proxy Hardening', description: '', benchmarkId: 'BM-3', axis: 'tag', deviceTags: ['dmz'], schedule: { frequency: 'none' }, notify: [], enabled: false, createdBy: 'Sarah Johnson', created: '2026-10-10T16:45' },
  { id: 'CA-108', name: 'Domain Controllers — Windows 2019', description: 'CIS Level 1 Member Server for every domain controller and file server.', benchmarkId: 'BM-4', axis: 'tag', deviceTags: ['domain controller', 'file server'], schedule: { frequency: 'weekly', startDate: '2026-09-01', weekday: 6, time: '23:00' }, notify: ['IT Support Group', 'Marcus Bell'], createdBy: 'Neha Shah', created: '2026-09-01T09:00', scanned: '2026-10-18T23:20' },
  { id: 'CA-109', name: 'PCI DSS Cardholder Servers', description: 'Password and service controls for servers in the cardholder data environment.', benchmarkId: 'BM-12', axis: 'tag', deviceTags: ['pci'], schedule: { frequency: 'daily', startDate: '2026-09-27', time: '04:00' }, notify: ['IT Support Group', 'Sneha Kulkarni'], createdBy: 'Neha Shah', created: '2026-09-27T10:00', scanned: '2026-10-19T04:09' },
  { id: 'CA-110', name: 'Windows Server 2022 — Full CIS', description: '', benchmarkId: 'BM-5', axis: 'office', offices: ['Ahmedabad HQ', 'Bengaluru Campus', 'Mumbai Office'], schedule: { frequency: 'monthly', startDate: '2026-09-01', monthday: 15, time: '02:00' }, notify: [], createdBy: 'Sarah Johnson', created: '2026-09-01T17:10', scanned: '2026-10-15T02:27' },
  { id: 'CA-111', name: 'Branch Routers — Startup Config', description: 'The configuration each branch router boots with.', benchmarkId: 'BM-11', configType: 'startup', axis: 'tag', deviceTags: ['branch'], schedule: { frequency: 'weekly', startDate: '2026-10-02', weekday: 1, time: '05:00' }, notify: ['Network Operations'], createdBy: 'Dharti Patel', created: '2026-10-02T11:30', scanned: '2026-10-13T05:08' },
  { id: 'CA-112', name: 'Branch Routers — Running Config', description: 'What each branch router is actually running right now.', benchmarkId: 'BM-6', configType: 'running', axis: 'tag', deviceTags: ['branch'], schedule: { frequency: 'daily', startDate: '2026-10-02', time: '06:00' }, notify: ['Network Operations'], createdBy: 'Dharti Patel', created: '2026-10-02T11:45', scanned: '2026-10-19T06:03' },
  { id: 'CA-113', name: 'Core Switching', description: '', benchmarkId: 'BM-8', configType: 'running', axis: 'endpoint', endpointIds: ['EP-571', 'EP-572'], schedule: { frequency: 'none' }, notify: [], createdBy: 'Vasu Hirpara', created: '2026-10-14T13:05' },
  { id: 'CA-114', name: 'Perimeter Firewalls', description: 'FortiGate perimeter firewalls at every office.', benchmarkId: 'BM-9', configType: 'running', axis: 'tag', deviceTags: ['perimeter'], schedule: { frequency: 'daily', startDate: '2026-09-18', time: '01:30' }, notify: ['Network Operations', 'Ivan Petrov'], createdBy: 'Vasu Hirpara', created: '2026-09-18T17:12', scanned: '2026-10-19T01:36' },
  { id: 'CA-115', name: 'Firewall Policy Review (quarterly)', description: 'The custom firewall review for the external audit.', benchmarkId: 'BM-13', configType: 'startup', axis: 'endpoint', endpointIds: ['EP-581'], schedule: { frequency: 'once', startDate: '2026-10-31', time: '10:00' }, notify: ['Sneha Kulkarni'], enabled: true, createdBy: 'Sarah Johnson', created: '2026-10-16T10:00' },
];

/* About 20 audits on every Linux / Windows endpoint (Zeni, 18 Nov 2026: "so I can have a big count").
   For each OS version that has endpoints, 18 more audits cover all of its offices, each on one of that
   version's benchmarks. Built lazily (the fleet is read lazily). Sample data. */
const MORE_THEMES = ['Weekly Hardening', 'Production Baseline', 'PCI Scope', 'SOC 2 Evidence', 'ISO 27001 Controls', 'Pre-Prod Gate',
  'Quarterly Audit', 'Patch Window Check', 'Remote Access Review', 'Logging & Auditing', 'Access Control Review', 'Golden Image Check',
  'DR Site Check', 'Branch Servers', 'Internet-Facing Hosts', 'Change Freeze Verification', 'New Builds Onboarding', 'Monthly Executive Report'];
const MORE_OWNERS = ['Kavit Gohel', 'Neha Shah', 'Dharti Patel', 'Vasu Hirpara', 'Sarah Johnson'];
const moreSeeds = (): Seed[] => {
  const versions = [...new Set(complianceEndpoints().filter((e) => e.type === 'Linux' || e.type === 'Windows').map((e) => e.osVersion))].sort();
  const out: Seed[] = [];
  let n = 116;
  versions.forEach((ver, vi) => {
    const benches = BENCHMARKS_SEED.filter((b) => b.osVersion === ver);
    if (!benches.length) return;
    const offices = [...new Set(complianceEndpoints().filter((e) => e.osVersion === ver).map((e) => e.office))];
    MORE_THEMES.forEach((theme, ti) => {
      const k = vi * 31 + ti;
      const day = String(1 + (k % 18)).padStart(2, '0');
      const created = `2026-09-${day}T${String(9 + (k % 8)).padStart(2, '0')}:${String((k * 7) % 60).padStart(2, '0')}`;
      const scanned = k % 7 === 6 ? undefined : `2026-10-${String(10 + (k % 9)).padStart(2, '0')}T${String(1 + (k % 5)).padStart(2, '0')}:${String((k * 13) % 60).padStart(2, '0')}`;
      const freq = (['daily', 'weekly', 'monthly', 'none'] as const)[k % 4];
      out.push({
        id: `CA-${n++}`, name: `${ver} — ${theme}`, description: '', benchmarkId: benches[ti % benches.length].id,
        axis: 'office', offices,
        schedule: freq === 'none' ? { frequency: 'none' } : { frequency: freq, startDate: '2026-09-01', time: '02:00', weekday: 1, monthday: 1 },
        notify: [], createdBy: MORE_OWNERS[k % MORE_OWNERS.length], created, scanned,
      });
    });
  });
  return out;
};

const seedPolicies = (): CompliancePolicy[] => [...SEED, ...moreSeeds()].map(({ created, scanned, ...s }) => {
  const p: CompliancePolicy = {
    configType: null, notify: [], enabled: true, endpointIds: [], offices: [], deviceTags: [],
    ...s, createdAt: created, updatedAt: scanned ?? created, lastScan: null,
  };
  /* The seeds' old device tags read as what each policy is about, so they become its own tags. */
  p.tags = [...(s.deviceTags ?? [])];
  // Tag is no longer a way to choose endpoints (Zeni, 27 Oct 2026): a seed written by tag keeps
  // exactly the machines it matched, picked one by one.
  if (p.axis === 'tag') {
    p.endpointIds = resolvedEndpoints(p).map((e) => e.id);
    p.axis = 'endpoint';
    p.deviceTags = [];
  }
  if (scanned) p.lastScan = summarise(p, scanned);
  return p;
});

/* ── Store ────────────────────────────────────────────────────────────────────────────── */

/* The state sits on ONE global slot, not in module variables: Vite's hot reload can serve this
   module twice (one importer on the old URL, one on the new), and two copies of a store are two
   stores — the listing would open an editor the host never hears about. */
interface StoreState { policies: CompliancePolicy[] | null; subs: Set<() => void>; editor: EditorState; editorSubs: Set<() => void>; seq: number }
const S: StoreState = ((globalThis as any).__compliancePolicyStore ??= { policies: null, subs: new Set(), editor: null, editorSubs: new Set(), seq: 115 });
const all = () => {
  if (!S.policies) { S.policies = seedPolicies(); S.seq = Math.max(S.seq, ...S.policies.map((p) => Number(p.id.replace(/\D/g, '')) || 0)); }
  return S.policies;
};
const emit = () => S.subs.forEach((f) => f());
const set = (next: CompliancePolicy[]) => { S.policies = next; emit(); };
const subscribe = (f: () => void) => { S.subs.add(f); return () => S.subs.delete(f); };

export const usePolicies = () => useSyncExternalStore(subscribe, all);
export const getPolicy = (id: string) => all().find((p) => p.id === id);

/** LOCAL yyyy-mm-ddTHH:mm — the seed's stamps are local too, and toISOString would shift by the UTC offset. */
const stamp = () => { const d = new Date(); const p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

export const policyStore = {
  save(p: Omit<CompliancePolicy, 'id' | 'createdAt' | 'updatedAt' | 'lastScan' | 'createdBy'> & { id?: string }) {
    if (p.id && all().some((x) => x.id === p.id)) {
      set(all().map((x) => (x.id === p.id ? { ...x, ...p, id: x.id, updatedAt: stamp(), updatedBy: 'Sarah Johnson' } : x)));
      return p.id;
    }
    const id = `CA-${++S.seq}`;
    set([{ ...p, id, createdBy: 'Sarah Johnson', createdAt: stamp(), updatedAt: stamp(), lastScan: null }, ...all()]);
    return id;
  },
  remove(id: string) { set(all().filter((p) => p.id !== id)); },
  toggle(id: string, enabled?: boolean) { set(all().map((p) => (p.id === id ? { ...p, enabled: enabled ?? !p.enabled, updatedAt: stamp(), updatedBy: 'Sarah Johnson' } : p))); },
  setTags(id: string, tags: string[]) { set(all().map((p) => (p.id === id ? { ...p, tags, updatedAt: stamp(), updatedBy: 'Sarah Johnson' } : p))); },
  /** Archive replaces delete: the policy stops running and moves to the Archived view. */
  archive(id: string, archived = true) { set(all().map((p) => (p.id === id ? { ...p, archived, scanning: false, updatedAt: stamp(), updatedBy: 'Sarah Johnson' } : p))); },
  /** Stops a scan that is running; the last finished result stays. */
  cancel(id: string) { set(all().map((p) => (p.id === id ? { ...p, scanning: false, cancelled: true } : p))); },
  setSchedule(id: string, schedule: PolicySchedule) { set(all().map((p) => (p.id === id ? { ...p, schedule, updatedAt: stamp() } : p))); },
  /** Runs a scan now: Scanning for a moment, then a fresh result. */
  run(id: string, onDone?: (p: CompliancePolicy) => void) {
    set(all().map((p) => (p.id === id ? { ...p, scanning: true, cancelled: false } : p)));
    window.setTimeout(() => {
      if (!getPolicy(id)?.scanning) return; // cancelled meanwhile
      const at = stamp();
      set(all().map((p) => (p.id === id ? {
        ...p, scanning: false, lastScan: summarise(p, at), updatedAt: at, lastTrigger: 'Run Now',
        history: p.lastScan ? [{ ...p.lastScan, trigger: defaultTrigger(p, p.lastTrigger) }, ...(p.history ?? [])] : p.history,
      } : p)));
      const done = getPolicy(id);
      if (done) onDone?.(done);
    }, 2400);
  },
};

/* ── Editor (create / edit / clone) — one full-screen form, opened from anywhere ─────── */

export type EditorState = { mode: 'create' } | { mode: 'edit'; id: string } | { mode: 'clone'; id: string } | null;
export const openPolicyEditor = (e: EditorState) => { S.editor = e; S.editorSubs.forEach((f) => f()); };
const subscribeEditor = (f: () => void) => { S.editorSubs.add(f); return () => S.editorSubs.delete(f); };
export const usePolicyEditor = () => useSyncExternalStore(subscribeEditor, () => S.editor);
/* ── Exceptions ────────────────────────────────────────────────────────────────────────────
 * A request to accept ONE failing rule on ONE endpoint, within one policy, until a date. The
 * raw result stays Fail; the request sits beside it for the security admin to decide (that
 * approval screen is not built yet, so a request stays 'Requested'). Live like the policies,
 * on globalThis so a hot reload cannot split it. Reasons are the four the research found. */
export const EXCEPTION_REASONS = ['Risk accepted', 'Awaiting maintenance window', 'Fix unavailable', 'Mitigating control in place'] as const;
export type ExceptionReason = (typeof EXCEPTION_REASONS)[number];
export interface ComplianceException {
  policyId: string; endpointId: string; ruleId: string;
  reason: ExceptionReason; expiresOn: string; justification: string;
  status: 'Requested'; requestedBy: string; requestedAt: string;
}
const X: { list: ComplianceException[]; subs: Set<() => void> } = ((globalThis as any).__complianceExceptions ??= { list: [], subs: new Set() });
const xKey = (p: string, e: string, r: string) => `${p}|${e}|${r}`;
export const exceptionStore = {
  request(x: Omit<ComplianceException, 'status' | 'requestedAt'>) {
    X.list = [...X.list.filter((o) => xKey(o.policyId, o.endpointId, o.ruleId) !== xKey(x.policyId, x.endpointId, x.ruleId)), { ...x, status: 'Requested', requestedAt: stamp() }];
    X.subs.forEach((f) => f());
  },
};
export const useExceptions = () => useSyncExternalStore((f) => { X.subs.add(f); return () => X.subs.delete(f); }, () => X.list);
export const exceptionFor = (list: ComplianceException[], policyId: string, endpointId: string, ruleId: string) =>
  list.find((o) => o.policyId === policyId && o.endpointId === endpointId && o.ruleId === ruleId);

/** All the offices / tags the fleet carries (for the form's pickers). */
export const officesOf = (pool: ComplianceEndpoint[]) => [...new Set(pool.map((e) => e.office))].sort();
export const deviceTagsOf = (pool: ComplianceEndpoint[]) => [...new Set(pool.flatMap((e) => e.tags))].sort();

/* ── Run History ───────────────────────────────────────────────────────────────────────────
 * Every scan run of a policy, newest first. The newest is the REAL last scan; runs started with
 * Run Now during this session follow it; earlier runs are generated (deterministic, from the
 * policy id) one schedule interval apart, so the history reads like the schedule. A scan in
 * progress shows on top as Running. */
export interface PolicyRun {
  id: string;
  /** When the scan finished (or started, while Running). */
  at: string;
  trigger: RunTrigger;
  status: 'Completed' | 'Running';
  /** Seconds the scan took. */
  duration: number | null;
  endpoints: number;
  notScanned: number;
  passed: number;
  failed: number;
  score: number | null;
}
const defaultTrigger = (p: CompliancePolicy, t?: RunTrigger): RunTrigger =>
  t ?? (p.schedule.frequency === 'none' ? 'Run Now' : 'Schedule');
const INTERVAL_DAYS: Record<Frequency, number> = { none: 3, once: 3, daily: 1, weekly: 7, monthly: 30 };
const GENERATED_RUNS = 6;

export function runHistory(p: CompliancePolicy): PolicyRun[] {
  const total = resolvedEndpoints(p).length;
  const toRun = (s: ScanResult, trigger: RunTrigger, n: number): PolicyRun => {
    const checks = s.passed + s.failed;
    return {
      id: `${p.id}-R${n}`, at: s.at, trigger, status: 'Completed',
      duration: 60 + (hash(`${p.id}|${s.at}`) % 300),
      endpoints: s.compliant + s.nonCompliant + s.notScanned, notScanned: s.notScanned,
      passed: s.passed, failed: s.failed, score: checks ? Math.round((s.passed / checks) * 100) : null,
    };
  };
  const real: { s: ScanResult; t: RunTrigger }[] = [
    ...(p.lastScan ? [{ s: p.lastScan, t: defaultTrigger(p, p.lastTrigger) }] : []),
    ...(p.history ?? []).map((h) => ({ s: h, t: h.trigger })),
  ];
  const runs: PolicyRun[] = [];
  /* Generated earlier runs, older than the oldest real one. */
  const oldest = real.length ? new Date(real[real.length - 1].s.at) : null;
  const gen: PolicyRun[] = [];
  if (oldest && p.lastScan) {
    const checks = p.lastScan.passed + p.lastScan.failed;
    const last = checks ? p.lastScan.passed / checks : 1;
    const day = 86400000 * INTERVAL_DAYS[p.schedule.frequency];
    for (let i = 1; i <= GENERATED_RUNS; i++) {
      const at = new Date(oldest.getTime() - day * i);
      const h = hash(`${p.id}|gen|${i}`);
      /* A little worse the further back, so the history shows the policy improving. */
      const rate = Math.max(0.3, Math.min(1, last - (i * 0.02) + ((h % 7) - 3) / 100));
      const passed = Math.round(checks * rate);
      const ns = total > 2 && h % 4 === 0 ? 1 : 0;
      const pad = (n: number) => String(n).padStart(2, '0');
      const iso = `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}T${pad(at.getHours())}:${pad(at.getMinutes())}`;
      gen.push({
        id: '', at: iso, trigger: p.schedule.frequency === 'none' ? 'Run Now' : 'Schedule', status: 'Completed',
        duration: 60 + (h % 300), endpoints: total, notScanned: ns, passed, failed: checks - passed,
        score: checks ? Math.round((passed / checks) * 100) : null,
      });
    }
  }
  const completed = [...real.map((r) => ({ s: r.s, t: r.t })), ...gen.map((g) => ({ g }))];
  const n = completed.length;
  completed.forEach((x, i) => {
    const num = n - i;
    runs.push('g' in x ? { ...x.g, id: `${p.id}-R${num}` } : toRun(x.s, x.t, num));
  });
  if (p.scanning) {
    runs.unshift({ id: `${p.id}-R${n + 1}`, at: stamp(), trigger: 'Run Now', status: 'Running', duration: null, endpoints: total, notScanned: 0, passed: 0, failed: 0, score: null });
  }
  return runs;
}
