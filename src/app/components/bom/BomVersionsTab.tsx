/* BOM — the SBOM / CBOM / AI BOM tab of an application: its versions, newest first, and the scans between them. A version
 * appears only when a scan (or an upload) changed something. */
import { useState } from 'react';
import { ChevronRight, CircleMinus, CirclePlus, Columns3, Download, Info, RefreshCw, ScanLine, ShieldAlert, Trash2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { bomTypesOf, bomVersions, inventoryAt, itemNoun, plural, retentionOf, scopeKey, versionStats } from './bomStore';
import type { BomApp, BomRun, BomType, BomVersion } from './bomStore';
import { BomCompareVersionsPanel } from './BomCompare';
import { BomComponentsDrawer } from './BomComponentsDrawer';
import { DownloadPopover, VersionDateSearch, versionsIn } from './VersionDateSearch';
import type { DateFilter } from './VersionDateSearch';
import { TYPE_ICON } from './BomFiles';
import { body, btnSecondary, iconBtn, muted, SideDrawer, ToneTag } from './BomUi';

const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'] as const;
const SEV_COLOR = { Critical: 'var(--lvl-4,var(--red-60,#B42318))', High: 'var(--lvl-3,var(--orange-65,#C4320A))', Medium: 'var(--lvl-2,var(--yellow-70,#B54708))', Low: 'var(--detail-text-secondary,#475467)' };
const VIEW = { SBOM: 'View components', CBOM: 'View crypto assets', 'AI BOM': 'View AI components' };
type ChangeTab = 'Added' | 'Updated' | 'Removed';
const CHANGES: [typeof CirclePlus, string, 'added' | 'updated' | 'removed', ChangeTab][] = [
  [CirclePlus, 'var(--detail-tag-success-text,#22A06B)', 'added', 'Added'],
  [RefreshCw, 'var(--detail-tag-warning-text,#D97706)', 'updated', 'Updated'],
  [CircleMinus, 'var(--detail-tag-danger-text,#DC2626)', 'removed', 'Removed'],
];
const faint = 'text-[color:var(--detail-text-faint,#9CA3AF)]';

/* The rail between versions (Zeni, 21 Dec 2026): the "N scans between v2 and v3" line is gone (the product cannot know it),
   so three ways to keep the versions apart without it, on a switch until she picks (R1 timeline dots and R4 arrows were
   dropped): R2 the current version tinted, older ones quieter · R3 version circles joined by a line · R5 the circles alone. */
type RailUi = 'r2' | 'r3' | 'r5';
const RAIL_KEY = 'bomVersionRailUi';
const RAIL_LABEL: Record<RailUi, string> = { r2: 'R2 · Current tinted, older quieter', r3: 'R3 · Version circles with a line', r5: 'R5 · Version circles, no line' };
export function useRailUi(): [RailUi, (v: RailUi) => void] {
  const [v, setV] = useState<RailUi>(() => { try { const x = localStorage.getItem(RAIL_KEY); return (x && x in RAIL_LABEL ? x : 'r2') as RailUi; } catch { return 'r2'; } });
  return [v, (n) => { setV(n); try { localStorage.setItem(RAIL_KEY, n); } catch { /* private mode */ } }];
}

/** A count that opens what it counts; 0 is a quiet read-out. The reason or the action is on hover. */
function Count({ n, color, tip, onClick, children }: { n: number; color: string; tip: string; onClick: () => void; children: React.ReactNode }) {
  const cls = 'inline-flex items-center gap-1.5 text-[13px] font-semibold tabular-nums';
  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        {n > 0 ? <button type="button" onClick={onClick} className={`${cls} rounded hover:underline`} style={{ color }}>{children}</button> : <span className={`${cls} ${faint}`}>{children}</span>}
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-[320px] text-wrap">{tip}</TooltipContent>
    </Tooltip>
  );
}
const Block = ({ title, children, split }: { title: string; children: React.ReactNode; /** a divider before it (Zeni, 23 Dec 2026) */ split?: boolean }) => (
  <div className={`min-w-0 ${split ? '@3xl:border-l @3xl:border-[color:var(--detail-border,#E5E7EB)] @3xl:pl-10' : ''}`}><p className={`mb-1.5 text-[12px] ${muted}`}>{title}</p><div className="flex min-h-6 flex-wrap items-center gap-x-4 gap-y-1">{children}</div></div>
);

export function BomVersionsTab({ app, type, onIngest }: { app: BomApp; type: BomType; onIngest: () => void }) {
  const ingest = app.source === 'Ingest';
  const [dates, setDates] = useState<DateFilter>({ kind: 'all' });
  const [compare, setCompare] = useState<{ v?: number; tab?: ChangeTab } | null>(null);
  const [items, setItems] = useState<{ v: number; cves?: boolean } | null>(null);
  const [runs, setRuns] = useState<{ title: string; sub: string; runs: BomRun[] } | null>(null);
  const [download, setDownload] = useState<number | null>(null);
  const Icon = TYPE_ICON[type];
  /* R3 is FINAL (Zeni, 23 Dec 2026): version circles joined by a line. R2 / R5 stay built; the switch is gone. */
  const rail: RailUi = 'r3';

  if (app.scanState === 'Queued') return (
    <EmptyBom icon={<ScanLine size={22} />} title="First scan queued" text={<>The agent on {app.agent?.hostName} scans {app.scanPath} on its next check-in. The first SBOM, CBOM and AI BOM appear here as version 1.</>} />
  );
  if (!bomTypesOf(app).includes(type)) return ingest
    ? <EmptyBom icon={<Icon size={22} />} title="No file ingested yet" text="Use Ingest to add one." action={<button type="button" onClick={onIngest} className={`${btnSecondary} mt-4 h-8`}>Ingest</button>} />
    : <EmptyBom icon={<Icon size={22} />} title="Nothing found in the last scan" text={`The scan of ${app.scanPath ?? 'this application'} returned no results.`} />;

  const key = scopeKey(app);
  const versions = bomVersions(app.id, key, type);
  const shown = versionsIn(versions, dates);
  const retention = retentionOf(app.id, key, type);
  const label = app.version !== '—' ? `${app.name} ${app.version}` : app.name;

  return (
    <div className="px-6 py-5">
      <div className="mb-4 flex items-center gap-2">
        <h3 className={`text-[15px] font-semibold ${body}`}>Versions</h3>
        <span className={`rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)] px-2 text-[12px] font-semibold leading-5 ${muted}`}>{versions.length}</span>
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild><button type="button" aria-label="About versions" className={faint}><Info size={14} /></button></TooltipTrigger>
          <TooltipContent side="right" className="max-w-[320px] text-wrap">A version appears only when a scan finds a change. Newest first; the current version is outlined.</TooltipContent>
        </Tooltip>
        <div className="ml-auto flex items-center gap-2">
          {false && <div className="pill-track" role="group" aria-label="Version rail layout">
            {(Object.keys(RAIL_LABEL) as RailUi[]).map((r) => (
              <Tooltip key={r} delayDuration={0}><TooltipTrigger asChild><button type="button" aria-pressed={rail === r}>{r.toUpperCase()}</button></TooltipTrigger><TooltipContent side="bottom">{RAIL_LABEL[r]}</TooltipContent></Tooltip>
            ))}
          </div>}
          <VersionDateSearch value={dates} onChange={setDates} />
          <Tooltip>
            <TooltipTrigger asChild><span className="inline-flex"><button type="button" disabled={versions.length < 2} onClick={() => setCompare({})} className={`${btnSecondary} h-8 !text-[color:var(--primary-button-bg,#1D2B3E)] disabled:pointer-events-none`}><Columns3 size={15} />Compare versions</button></span></TooltipTrigger>
            {versions.length < 2 && <TooltipContent>Needs at least two versions to compare</TooltipContent>}
          </Tooltip>
        </div>
      </div>

      {shown.length === 0 && <p className={`rounded-lg border border-dashed border-[color:var(--detail-border,#E5E7EB)] py-10 text-center text-[13px] ${muted}`}>No versions generated in this period.</p>}

      {shown.map((v, i) => {
        const current = v.state === 'Current';
        const count = inventoryAt(app.id, key, type, v.v).length;
        const changes = CHANGES.map(([CIcon, color, field, tab]) => (
          <Count key={field} n={v[field]} color={color} onClick={() => setCompare({ v: v.v, tab })}
            tip={v[field] > 0 ? `View the ${v[field]} ${itemNoun(type, v[field])} ${field}` : `No ${itemNoun(type, 2)} ${field}`}><CIcon size={15} />{v[field]}</Count>
        ));
        const last = i === shown.length - 1;
        const actions = (
              <div className="ml-auto flex flex-shrink-0 items-center gap-2">
                <div className="relative">
                  <button type="button" title={`Download v${v.v}`} aria-label={`Download v${v.v}`} onClick={() => setDownload(download === v.v ? null : v.v)} className={iconBtn}><Download size={15} /></button>
                  {download === v.v && <DownloadPopover version={v} type={type} productLabel={label} count={count} onClose={() => setDownload(null)} />}
                </div>
                <button type="button" onClick={() => setItems({ v: v.v })} className="inline-flex h-8 items-center gap-1 rounded px-2 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:underline">{VIEW[type]} · {count}<ChevronRight size={14} /></button>
              </div>
        );
        const card = (
          <div className={`rounded-lg border px-4 py-3 ${current
            /* R2: the current version on a slight tint; older ones on the page colour with a softer line, their contents quieter */
            ? `border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--page-background-color,#fff)]`
            : rail === 'r2' ? 'border-[color:var(--detail-border-soft,#EEF2F6)] bg-[color:var(--page-background-color,#fff)] opacity-70 transition-opacity hover:opacity-100' : 'border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)]'}`}>
            {/* Current version (Zeni, 23 Dec 2026): download and View components sit centred on the WHOLE card, not on its top line. */}
            <div className={current ? 'flex items-center gap-4' : ''}><div className={current ? 'min-w-0 flex-1' : 'contents'}>
            <div className="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-2">
              {rail !== 'r3' && rail !== 'r5' && <span className={`text-[15px] font-semibold ${body}`}>v{v.v}</span>}
              <span className={`text-[13px] ${body}`}>{v.generatedAt}</span>
              {current && <ToneTag tone="info">Current</ToneTag>}
              {!current && <div className="ml-3 flex items-center gap-5"><VersionCves v={v} onOpen={() => setItems({ v: v.v, cves: true })} />{changes}</div>}
              {!current && actions}
            </div>
            {current && <CurrentFacts app={app} type={type} v={v} changes={changes} onCves={() => setItems({ v: v.v, cves: true })} />}
            </div>{current && actions}</div>
          </div>
        );

        /* R3 (Zeni, 21 Dec 2026): a small, crisp 26px circle centred on the card's FIRST line (card border 1 + padding 12 +
           half the 32px row = 29px → circle top 16px). The joining line is 1px in the panel line colour — light in Light,
           dark in Dark — and runs through the gap to the next circle. */
        /* R5 (Zeni, 21 Dec 2026) = R3 with NO connecting line: only the v1 / v2 / v3 circles beside their cards. */
        if (rail === 'r3' || rail === 'r5') return (
          <div key={v.v} className={`relative grid grid-cols-[26px_minmax(0,1fr)] gap-3 ${last ? '' : 'pb-3'}`}>
            {!last && rail === 'r3' && <span aria-hidden className="absolute left-[12.5px] top-[42px] -bottom-4 w-px bg-[color:var(--detail-border,#E2E8F0)]" />}
            <span className={`relative mt-4 flex size-[26px] items-center justify-center rounded-full text-[11px] font-semibold tabular-nums ${current ? 'bg-[color:var(--primary-button-bg,#3D8BD0)] text-[color:var(--primary-button-text,#fff)]' : 'border border-[color:var(--detail-border,#E2E8F0)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-secondary,#64748B)]'}`}>v{v.v}</span>
            {card}
          </div>
        );
        return (
          <div key={v.v}>
            {card}
            {!last && <div className="h-3" />}
          </div>
        );
      })}

      {retention.deleted > 0 && shown.length > 0 && (
        <p className={`mt-4 flex items-center gap-2 border-t border-dashed border-[color:var(--detail-border,#E5E7EB)] pt-3 text-[12px] ${muted}`}><Trash2 size={13} />{retention.deleted} older version{plural(retention.deleted)} deleted by retention</p>
      )}

      {items && <BomComponentsDrawer app={app} type={type} version={items.v} cveFirst={items.cves} onClose={() => setItems(null)} />}
      {compare && <BomCompareVersionsPanel isOpen onClose={() => setCompare(null)} endpointId={app.id} label={label} productKey={key} type={type} initialVersion={compare.v} initialTab={compare.tab} />}
      {runs && <RunsDrawer {...runs} onClose={() => setRuns(null)} />}
    </div>
  );
}

const Node = () => <span className="absolute left-[3px] size-[9px] rounded-full border border-[color:var(--border-color-hover,#CBD5E1)] bg-[color:var(--page-background-color,#fff)]" />;

function VersionCves({ v, onOpen }: { v: BomVersion; onOpen: () => void }) {
  return <Count n={v.cves} color="var(--detail-tag-danger-text,#DC2626)" onClick={onOpen} tip={v.cves > 0 ? `${v.cves} CVE${plural(v.cves)} arrived with this version — opens every component carrying a CVE` : 'No CVEs arrived with this version'}><ShieldAlert size={15} />{v.cves} CVE</Count>;
}

/** The current version says what it changed and what is wrong in it now. */
function CurrentFacts({ app, type, v, changes, onCves }: { app: BomApp; type: BomType; v: BomVersion; changes: React.ReactNode; onCves: () => void }) {
  const s = versionStats(app.id, scopeKey(app), type, v.v);
  return (
    <div className="mt-[25px] grid grid-cols-1 gap-x-10 gap-y-4 @3xl:grid-cols-[auto_auto_auto] @3xl:justify-start">
      <Block title="Component changes">{changes}</Block>
      <Block title="Vulnerabilities" split>
        <Count n={s.cves} color="var(--detail-tag-danger-text,#DC2626)" onClick={onCves} tip={s.cves > 0 ? `View the ${s.cves} finding${plural(s.cves)}` : 'No findings in this version'}><span className="text-[18px] leading-6">{s.cves}</span><span className={`font-normal ${muted}`}>findings</span></Count>
        {SEVERITIES.map((k) => <Count key={k} n={s.bySeverity[k]} color={SEV_COLOR[k]} onClick={onCves} tip={s.bySeverity[k] > 0 ? `View the ${s.bySeverity[k]} ${k} CVE${plural(s.bySeverity[k])}` : `No ${k} CVEs in this version`}>{s.bySeverity[k]}<span className={`font-normal ${muted}`}>{k}</span></Count>)}
      </Block>
      <Block title="Packages with findings" split><span className={`text-[18px] font-semibold leading-6 ${body}`}>{s.vulnerablePackages}</span><span className={`-ml-2.5 text-[13px] ${muted}`}>/ {s.totalPackages} packages</span></Block>
    </div>
  );
}

function RunsDrawer({ title, sub, runs, onClose }: { title: string; sub: string; runs: BomRun[]; onClose: () => void }) {
  const cell = `whitespace-nowrap px-5 py-3 text-[13px] ${body}`;
  return (
    <SideDrawer title={title} sub={sub} width={820} flush onClose={onClose}>
      <table className="w-full">
        <thead className="border-b border-[color:var(--detail-border,#e5e7eb)]"><tr>{['Timestamp', 'Trigger', 'Duration', 'Result', 'Outcome'].map((h) => <th key={h} className={`whitespace-nowrap px-5 py-2.5 text-left text-[12px] font-semibold tracking-wider ${body}`}>{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-[color:var(--detail-border-soft,#e5e7eb)]">
          {runs.map((r) => (
            <tr key={r.timestamp}><td className={cell}>{r.timestamp}</td><td className={cell}>{r.trigger}</td><td className={cell}>{r.duration}</td><td className={cell}><ToneTag tone={r.result === 'Success' ? 'success' : 'danger'}>{r.result}</ToneTag></td><td className={cell}>{r.outcome}</td></tr>
          ))}
        </tbody>
      </table>
    </SideDrawer>
  );
}

function EmptyBom({ icon, title, text, action }: { icon: React.ReactNode; title: string; text: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-20 text-center">
      <span className={muted}>{icon}</span>
      <p className={`mt-3 text-[14px] font-semibold ${body}`}>{title}</p>
      <p className={`mt-1 max-w-[440px] text-[13px] leading-[1.6] ${muted}`}>{text}</p>
      {action}
    </div>
  );
}
