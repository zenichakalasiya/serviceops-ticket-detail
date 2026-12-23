/* BOM — the typed door to the BOM data (bomEngine.ts). Pages import from HERE, never from the engine.
 *
 * One application = one BOM: an application is scanned on an endpoint (source 'Agent', shown "Endpoint") or its files are
 * uploaded (source 'Ingest'). Admin › BOM Management decides which applications get a BOM; the technician pages read them. */
import { useSyncExternalStore } from 'react';
import * as E from './bomEngine';

export type BomType = 'SBOM' | 'CBOM' | 'AI BOM';
export type BomSource = 'Agent' | 'Ingest';
export interface BomAgent { id: string; hostName: string; ipAddress: string; os: string; deviceType: string; agentOnline: boolean; endpointId: string | null; cmdbId: string | null }
export interface CiRef { id: string; name: string; serviceType: string; status: string; createdFrom?: { on: string } }
export interface IngestedFile { file: string; format: string; count?: number; rows?: unknown[]; tool?: string }
export interface BomApp {
  id: string; name: string; version: string; publisher: string; manufacturer: string; description: string;
  source: BomSource; agent: BomAgent | null; scanPath: string | null;
  sbomFile: string | null; sbomFormat: string | null; ingested?: Partial<Record<BomType, IngestedFile>>;
  linkedCi: CiRef | null; addedBy: string; addedOn: string; createdAt?: string; updatedAt?: string; scanState: 'Scanned' | 'Queued';
}
export interface BomSummary { status: 'Success' | 'In Progress' | 'Failed' | null; components: number; vulnerabilities: number; cryptoAssets: number; aiComponents: number; lastGenerated: string | null }
export interface BomRun { timestamp: string; trigger: string; duration: string; result: 'Success' | 'Failed'; outcome: string }
export interface BomVersion { v: number; generatedAt: string; state: string; added: number; removed: number; updated: number; cves: number; runs: BomRun[]; gapLabel: string; format: string }
export interface VersionStats { bySeverity: Record<'Critical' | 'High' | 'Medium' | 'Low', number>; cves: number; vulnerablePackages: number; totalPackages: number; blockedLicenses: number }
export interface SbomRow { name: string; version: string; type: string; ecosystem: string; purl: string; license: string; cves: string[] }
export interface CryptoRow { name: string; primitive: string; algorithm: string; keyLength: string; signature?: string; issuer?: string; validFrom?: string; expiry?: string | null; location: string; line?: number; posture: string; oid?: string }
export interface AiRow { ref?: string; name: string; provider: string; version: string; kind?: string; source: string; eol?: string | null }
export interface DiffEntry { kind: 'Added' | 'Updated' | 'Removed' | 'Unchanged'; name: string; ecosystem: string; version: string; fromVersion?: string; bump?: string; cves?: string[]; purl?: string; license?: string; componentType?: string; origin?: string; crypto?: CryptoRow }
export interface DepNode { key: string; name: string; version: string; purl: string; uses: number; cves: number; repeat?: boolean; children: DepNode[] }
export interface DepGraph { edges: number; total: number; standalone: DepNode[]; tree: DepNode[] }
export interface HistoryEntry { at: string; by: string; action: string; detail?: string; changes?: { field: string; from: string; to: string }[] }
/** One upload slot: empty → reading → ok | error. An error carrying `result` is a readable file of another BOM type. */
export interface FileSlot { status: 'empty' | 'reading' | 'ok' | 'error'; file?: string; format?: string; count?: number; unit?: string; rows?: unknown[]; tool?: string; message?: string; result?: { kind: BomType } }

const X = E as any;

/** Re-render on every change to the store. */
export const useBom = (): number => useSyncExternalStore(X.subscribe, X.getStoreVersion);

/* ── applications ─────────────────────────────────────────────────────────── */
export const listApplications: () => BomApp[] = X.listApplications;
export const applicationById: (id: string) => BomApp | undefined = X.applicationById;
export const addApplication: (a: Omit<BomApp, 'id' | 'addedBy' | 'addedOn' | 'scanState'>) => BomApp | null = X.addApplication;
export const updateApplication: (id: string, patch: Partial<BomApp>) => void = X.updateApplication;
export const removeApplication: (id: string) => void = X.removeApplication;
export const ingestBoms: (id: string, files: Partial<Record<BomType, IngestedFile>>) => Record<string, number> = X.ingestBoms;
export const historyOf: (id: string) => HistoryEntry[] = X.historyOf;
export const logHistory: (id: string, e: HistoryEntry) => void = X.logHistory;
export const bomSummary: (a: BomApp) => BomSummary = X.bomSummary;
export const bomTypesOf: (a: BomApp) => BomType[] = X.bomTypesOf;
export const scopeKey: (a: BomApp) => string = X.scopeKey;
export const sourceLabel = (s: BomSource) => (s === 'Agent' ? 'Endpoint' : 'Ingest');

/* ── one application's BOM ────────────────────────────────────────────────── */
export const bomCount: (id: string, key: string, t: BomType) => number = X.bomCount;
export const bomVersions: (id: string, key: string, t: BomType) => BomVersion[] = X.bomVersions;
export const retentionOf: (id: string, key: string, t: BomType) => { deleted: number; keepVersions: number } = X.retentionOf;
export const versionStats: (id: string, key: string, t: BomType, v: number) => VersionStats = X.versionStats;
export const versionDiff: (id: string, key: string, t: BomType, lo: number, hi: number) => { added: DiffEntry[]; updated: DiffEntry[]; removed: DiffEntry[]; unchangedEntries: DiffEntry[]; unchanged: number } = X.versionDiff;
export const inventoryAt: (id: string, key: string, t: BomType, v: number) => { name: string; version: string; license?: string; purl?: string }[] = X.inventoryAt;
export const sbomRows: (id: string, key: string) => SbomRow[] = X.sbomRows;
export const cryptoRows: (id: string, key: string) => CryptoRow[] = X.cryptoRows;
export const aiComponents: (id: string, key: string) => AiRow[] = X.aiComponents;
export const aiModels: (id: string, key: string) => AiRow[] = X.aiModels;
export const dependencyGraph: (id: string, key: string) => DepGraph = X.dependencyGraph;
export const bomDocument: (id: string, key: string, t: BomType, v: number) => string = X.bomDocument;
export const cryptoLocation: (c: CryptoRow) => string = X.cryptoLocation;
export const severityOf: (cve: string) => 'Critical' | 'High' | 'Medium' | 'Low' | null = X.severityOf;
export const ratingOf: (cve: string) => any = X.ratingOf;
export const licenseNeedsReview: (l: string) => boolean = X.licenseNeedsReview;
export const licenceClass: (l: string | null | undefined) => 'undeclared' | 'denied' | 'restricted' | 'allowed' = X.licenceClass;

/* ── the catalogues behind the component IDs ─────────────────────────────── */
export const softwareComponent: (name: string, version: string) => SoftComponent | null = X.softwareComponent;
export const aiCatalog: () => AiComponent[] = X.aiCatalog;
export const aiByRef: (ref: string) => any = X.aiByRef;
export const aiByName: (n: string) => any = X.aiByName;
export const AI_KIND_LABEL: Record<string, string> = X.AI_KIND_LABEL;
export const hasProvider: (c: any) => boolean = (c) => X.hasProvider(c.kind);
export const hasModelOrVersion: (c: any) => boolean = (c) => X.hasModelOrVersion(c.kind);
export const modelOrVersion: (c: any) => string | undefined = X.modelOrVersion;

/* ── BOM files ────────────────────────────────────────────────────────────── */
export const BOM_TYPES: { type: BomType; what: string; fmt: string }[] = X.BOM_TYPES;
export const BOM_FORMATS: Record<BomType, string> = X.BOM_FORMATS;
export const itemNoun: (t: BomType, n: number) => string = X.itemNoun;
export const readBomFile: (t: BomType, f: File) => Promise<FileSlot> = X.readBomFile;
export const checkBomFile: (t: BomType, result: unknown, file: string) => FileSlot = X.checkBomFile;
export const fileFingerprint: (t: BomType, rows: unknown[]) => string = X.fileFingerprint;
export const currentFingerprint: (id: string, key: string, t: BomType) => string = X.currentFingerprint;

/* ── endpoints, CIs, manufacturers ───────────────────────────────────────── */
export const endpointPool: () => BomAgent[] = X.endpointPool;
export const endpointCode: (a: BomAgent) => string = X.endpointCode;
export const endpointOffice: (a: BomAgent) => string = X.endpointOffice;
export const agentVersionOf: (a: BomAgent) => string = X.agentVersionOf;
export const lastSyncOf: (a: BomAgent) => string = X.lastSyncOf;
export const osFamily: (os: string) => 'Windows' | 'Linux' | 'macOS' = X.osFamily;
export const PATH_RULES: Record<string, { example: string; hint: string; ok: (p: string) => boolean }> = X.PATH_RULES;
export const isRootPath: (p: string | null) => boolean = X.isRootPath;
export const applicationServices: () => CiRef[] = X.applicationServices;
export const createService: (s: { name: string; serviceType: string; status: string }, product: string) => CiRef = X.createService;
export const applicationsOfCi: (ci: string) => BomApp[] = X.applicationsOfCi;
export const applicationsOnEndpoint: (ep: string) => BomApp[] = X.applicationsOnEndpoint;
export const manufacturers: () => { id: string; name: string; description: string }[] = X.manufacturers;
export const manufacturerByName: (n: string) => { id: string; name: string } | null = X.manufacturerByName;
export const addManufacturer: (n: string, d: string) => { id: string; name: string } = X.addManufacturer;

/* ── the three catalogues and the dashboard ──────────────────────────────── */
export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';
export interface SoftComponent { id: string; name: string; version: string; ecosystem: string; purl: string; cis: number; cves: string[]; vulnerabilities: number; topSeverity: Severity | 'None'; kev: boolean; fixVersion: string | null; license: string; licenseFlag: boolean }
export interface AiFinding { id: string; severity: string; score?: number; fixedVersion?: string; description: string; evidence?: string; symbol?: string }
export interface AiComponent {
  id: string; ref: string; name: string; type: string; kind: string; provider: string; version?: string; modelId?: string; purl?: string; hosted: boolean; excluded: boolean;
  apps: number; endpoints: number; cves: AiFinding[]; risks: AiFinding[]; worst: string | null; eolState: string | null; eolDays: number | null; lifecycleLabel: string; eol?: { replacement?: string };
  evidence?: { file: string; line?: number }[]; file?: { format: string; sha256: string }; dataset?: { type: string; size: number }; uses?: string[];
}
/** One application a component was found in, and where. */
export interface Where { product: BomApp; foundIn: string; version?: string }
export interface VulnComponent { componentId: string | null; aiId?: string; aiKind?: string; provider?: string; name: string; version: string; ecosystem: string; purl: string; license: string; vulnType: string; fixedIn: string | null; apps: BomApp[] }
export interface BomVuln {
  id: string; severity: Severity | null; components: VulnComponent[]; affected: { product: BomApp; component: VulnComponent; foundIn: string }[]; apps: BomApp[]; endpoints: BomAgent[]; vulnTypes: string[]; fixAvailable: boolean;
  adv: { title: string; description: string; severity: Severity; ratedBy: string; cvss: number | null; cwe: string | null; published: string; recommendation: string | null; kev: boolean } | null;
}
export interface ComponentCve { id: string; title: string; description: string; severity: Severity | null; ratedBy: string | null; cvss: number | null; cwe: string | null; published: string | null; exploited: boolean; vulnType: string; fixedIn: string | null }
export interface BomDashboard {
  productTotal: number; bomProducts: number; unique: number; cveIds: string[]; modelsPastEol: number; eolChip: { urgent: boolean }; components: SoftComponent[];
  affected: { key: string; name: string; version: string; versions: number; reach: number; cves: string[]; severity: Severity | null }[];
  licences: { licence: string; count: number }[]; sources: { kind: string; products: number }[]; certBands: { key: string; label: string; count: number }[];
  certs: { key: string; name: string; productId: string; productName: string; days: number }[]; allModels: { name: string; productId: string; productName: string; provider: string; hosted: boolean; days: number | null }[];
}
export const softwareComponents: () => SoftComponent[] = X.softwareComponents;
export const whereComponent: (c: { name: string; version: string; ecosystem: string }) => Where[] = X.whereComponent;
export const whereAiComponent: (ref: string, name: string) => Where[] = X.whereAiComponent;
export const componentCves: (c: SoftComponent) => ComponentCve[] = X.componentCves;
export const ECOSYSTEM_LANG: Record<string, string> = X.ECOSYSTEM_LANG;
export const AI_SCAN: { tool: string; format: string } = X.AI_SCAN;
export const isRetired: (c: AiComponent) => boolean = X.isRetired;
export const isDeprecated: (c: AiComponent) => boolean = X.isDeprecated;
export const latestFix: (c: AiFinding[]) => string | null = X.latestFix;
export const bomVulnerabilities: () => BomVuln[] = X.bomVulnerabilities;
export const bomVulnerability: (id: string) => BomVuln | null = X.bomVulnerability;
export const isAiComponent: (c: VulnComponent) => boolean = X.isAiComponent;
export const advisoryUrl: (id: string) => string = X.advisoryUrl;
export const bomDashboard: () => BomDashboard = X.bomDashboard;
export const subscribeBom: (f: () => void) => () => void = X.subscribe;

export const CURRENT_ADMIN: string = X.CURRENT_ADMIN;
export const stamp: (d: Date) => string = X.stamp;
export const plural = (n: number) => (n === 1 ? '' : 's');
