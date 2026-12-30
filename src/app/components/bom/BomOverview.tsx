/* BOM — an application's Overview tab. Three layouts are up for review (tfTweaks `bomov`, the V1 | V2 | V3 switch at the
 * right of the tab row). Same facts in each; what changes is how much of them is on screen at once:
 *   V1 Even      KPI cards without icons, then four cards of the same width and the same number of rows
 *   V2 Open      one KPI strip, then the same four lists with no boxes round them
 *   V3 Act first one list of what needs attention, licences as a single line */
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Boxes, Wrench, CheckCircle2, ChevronRight, FileBadge, FileText, KeyRound, Package, Scale, ScanLine, ShieldAlert, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ViewPills } from '../vm/VmShared';
import { setTweak, useTweaks } from '../tfTweaks';
import { aiComponents, aiModels, AI_KIND_LABEL, bomTypesOf, bomVersions, cryptoRows, endpointCode, inventoryAt, licenseNeedsReview, sbomRows, scopeKey, severityOf, softwareComponents, versionStats } from './bomStore';
import { appCves, providerName } from './bomKpis';
import { LICENCE_GROUPS, licenceGroup, licencePillStyle } from './bomFilterAttrs';
import type { LicenceGroup } from './bomFilterAttrs';
import type { BomApp, BomType } from './bomStore';
import { body, linkBtn, muted, ToneTag } from './BomUi';
import type { Tone } from './BomUi';
import { CountTile } from './RefId';
import { PageKpi, PageWidget } from '../dashboard/PageWidget';
import { useAppPalette, useAppTheme } from '../appTheme';
import { SeverityShield } from '../columnLooks';
import { BOM_SEVERITY_OPTIONS } from './bomFilterAttrs';
/* Zeni, 26 Dec 2026: icon and word in ONE colour, the same as the BOM grids' Severity column. */
const SeverityCell = ({ label }: { label: string }) => <SeverityShield label={label} color={BOM_SEVERITY_OPTIONS.find((o) => o.label === label)?.color ?? 'var(--neutral-light,#94A3B8)'} />;

const ROWS = 5;
const RANK: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
const SEV_TONE: Record<string, Tone> = { Critical: 'danger', High: 'danger', Medium: 'warning', Low: 'neutral' };
const RED = 'var(--detail-tag-danger-text,#DC2626)';
const daysTo = (d: string) => Math.round((Date.parse(d) - Date.now()) / 864e5);

/** What the Overview shows, from the application's current versions. null = nothing scanned yet. */
function factsOf(app: BomApp) {
  if (app.scanState === 'Queued') return null;
  const key = scopeKey(app);
  const types = bomTypesOf(app);
  const has = (t: BomType) => types.includes(t);
  const versions = has('SBOM') ? bomVersions(app.id, key, 'SBOM') : [];
  const current = versions.find((v) => v.state === 'Current') ?? versions[0];
  const present = current ? inventoryAt(app.id, key, 'SBOM', current.v) : [];
  const detail = has('SBOM') ? sbomRows(app.id, key) : [];
  const byBuild = new Map(detail.map((r) => [`${r.name}@${r.version}`, r]));
  const byName = new Map(detail.map((r) => [r.name, r]));
  const fixOf = new Map(softwareComponents().map((c) => [`${c.name}@${c.version}`, c.fixVersion]));
  const vulnerable = present.map((p) => ({ name: p.name, version: p.version, cves: byBuild.get(`${p.name}@${p.version}`)?.cves ?? [], fix: fixOf.get(`${p.name}@${p.version}`) ?? null })).filter((p) => p.cves.length)
    .map((p) => ({ ...p, worst: p.cves.map(severityOf).filter(Boolean).sort((x, y) => RANK[x!] - RANK[y!])[0] ?? null }))
    .sort((x, y) => (x.worst ? RANK[x.worst] : 9) - (y.worst ? RANK[y.worst] : 9) || y.cves.length - x.cves.length || x.name.localeCompare(y.name));
  const tally = new Map<string, number>();
  present.forEach((p) => { const l = p.license ?? byName.get(p.name)?.license ?? 'Unknown'; tally.set(l, (tally.get(l) ?? 0) + 1); });
  const licences = [...tally].map(([name, n]) => ({ name, n, review: licenseNeedsReview(name) })).sort((x, y) => y.n - x.n);
  /* Licences in Zeni's five risk groups (23 Dec 2026), a count each. */
  const licGroups: Record<LicenceGroup, number> = { strong: 0, weak: 0, commercial: 0, unknown: 0, permissive: 0 };
  present.forEach((p) => { licGroups[licenceGroup(p.license ?? byName.get(p.name)?.license ?? '')] += 1; });
  const assets = has('CBOM') ? cryptoRows(app.id, key) : [];
  /* Exposed secrets first, then certificates by how soon they expire. */
  const crypto = [
    ...assets.filter((c) => ['Secret', 'Token', 'Private key'].includes(c.primitive)).map((c) => ({ name: c.name, type: c.primitive, rank: -1e9, status: 'Secret found', tone: 'danger' as Tone })),
    ...[...new Map(assets.filter((c) => c.expiry).map((c) => [c.name, c])).values()].map((c) => { const d = daysTo(c.expiry!); return { name: c.name, type: 'Certificate', rank: d, status: d < 0 ? `Expired ${-d}d ago` : `${d}d left`, tone: (d < 0 ? 'danger' : d <= 30 ? 'warning' : 'neutral') as Tone }; }),
  ].sort((x, y) => x.rank - y.rank);
  const models = (has('AI BOM') ? aiModels(app.id, key) : []).map((m) => ({ ...m, shutdown: m.eol, eol: m.eol ? daysTo(m.eol) : null })).sort((x, y) => (x.eol ?? Infinity) - (y.eol ?? Infinity));
  const ai = has('AI BOM') ? aiComponents(app.id, key) : [];
  return { has, stats: current ? versionStats(app.id, key, 'SBOM', current.v) : null, vulnerable, licences, licGroups, crypto, cryptoCount: assets.length, models, aiCount: ai.length,
    aiDeprecated: ai.filter((m) => !!m.eol).length, aiHosted: ai.filter((m) => m.source === 'Hosted API').length, cves: appCves(app) };
}
type Facts = NonNullable<ReturnType<typeof factsOf>>;

export function OverviewSwitch() {
  const ui = useTweaks().bomov;
  if (ui === 'even') return null; // V1 is FINAL (Zeni, 18 Dec 2026): no switch. V2/V3 stay built.
  return (
    <div className="pill-track" role="group" aria-label="Overview layout">
      {([['even', 'V1'], ['open', 'V2'], ['act', 'V3']] as const).map(([v, l]) => <button key={v} type="button" aria-pressed={ui === v} onClick={() => setTweak('bomov', v)}>{l}</button>)}
    </div>
  );
}

/* ── one row: a name, a quiet second part, and what to know about it ──────── */
interface Line { key: string; name: string; sub?: string; right: ReactNode; /** draw the name as a licence-group pill */ pill?: LicenceGroup }
interface Section { id: string; title: string; tab: string; link?: string; total: number; lines: Line[]; clean: string; /** show every line (the five licence groups) */ all?: boolean }

const lifecycle = (m: Facts['models'][number]) => (m.eol === null ? null : m.eol < 0 ? `Shut down ${-m.eol}d ago` : `Shuts down in ${m.eol}d`);

function sectionsOf(app: BomApp, f: Facts): Section[] {
  const out: Section[] = [];
  if (f.stats) {
    const noLicences = f.licences.every((l) => l.name === 'Unknown' || l.name === 'Not declared');
    out.push({
      id: 'vuln', title: 'Vulnerable components', tab: 'sbom', link: 'Open SBOM', total: f.vulnerable.length, clean: 'No component in the current SBOM carries a known CVE.',
      /* Component · Version · Severity · CVEs · Fix Version (decision md 4.2). */
      lines: f.vulnerable.map((c) => ({ key: `${c.name}@${c.version}`, name: c.name, sub: c.version, right: <>{c.worst ? <span className="inline-flex"><SeverityCell label={c.worst} /></span> : <span className={muted}>Not rated</span>}<span className="flex w-[64px] justify-end"><span className="whitespace-nowrap rounded-sm bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] px-1.5 py-0.5 text-[12px] font-medium tabular-nums text-[color:var(--detail-tag-danger-text,#B42318)]" title={c.cves.join(', ')}>{c.cves.length} CVE{c.cves.length === 1 ? '' : 's'}</span></span><span className={`w-[84px] truncate whitespace-nowrap text-right tabular-nums ${c.fix ? body : muted}`} title={c.fix ? `Fix version ${c.fix}` : 'No fix version'}>{c.fix ? `Fix ${c.fix}` : '—'}</span></> })),
    });
    out.push({
      id: 'lic', title: 'Licences', tab: 'sbom', all: true, total: noLicences ? 0 : LICENCE_GROUPS.length, clean: 'No licence data in this SBOM.',
      lines: noLicences ? [] : LICENCE_GROUPS.map((g) => ({ key: g.id, name: g.label, pill: g.id, right: <span className={`w-[40px] text-right tabular-nums ${body}`}>{f.licGroups[g.id].toLocaleString('en-US')}</span> })),
    });
  }
  /* Crypto assets panel hidden in this release (decision md 4.2: CBOM / QBOM out of scope). */
  if (false && (app.agent || f.has('CBOM'))) out.push({
    id: 'crypto', title: 'Crypto assets', tab: 'cbom', link: 'Open CBOM', total: f.crypto.length, clean: f.cryptoCount ? 'No certificates or secrets in this CBOM.' : 'The scan found no cryptographic assets.',
    lines: f.crypto.map((c, i) => ({ key: `${c.name}${i}`, name: c.name, sub: c.type, right: <ToneTag tone={c.tone}>{c.status}</ToneTag> })),
  });
  if (app.agent || f.has('AI BOM')) out.push({
    id: 'ai', title: 'AI models', tab: 'aibom', link: f.models.length ? 'Open AI BOM' : undefined, total: f.models.length, clean: 'No AI models found in this scan.',
    /* Model · Provider · Type · Lifecycle (decision md 4.2); "Hosted AI model", never "Hosted API". */
    lines: f.models.map((m) => ({ key: m.name, name: m.name, sub: `${providerName(m.provider) || '—'} · ${m.kind ? AI_KIND_LABEL[m.kind] ?? m.kind : m.source === 'Hosted API' ? 'Hosted AI model' : 'Local model'}`, right: m.eol === null ? null : <span title={`Shutdown date ${m.shutdown}`}><ToneTag tone={m.eol < 0 ? 'danger' : 'warning'}>{lifecycle(m)}</ToneTag></span> })),
  });
  return out;
}

function Lines({ lines, inset }: { lines: Line[]; inset: boolean }) {
  return (
    <ul data-bom-lines="" className="divide-y divide-[color:var(--detail-border-soft,#EEF2F6)]">
      {lines.map((l) => (
        <li key={l.key} className={`flex h-[41px] items-center gap-3 text-[13px] ${inset ? 'px-4' : ''}`}>
          <span className="flex min-w-0 flex-1 items-baseline gap-2"><span className={`truncate ${body}`} title={l.name}>{l.name}</span>{l.sub && <span className={`flex-shrink-0 text-[12px] ${muted}`}>{l.sub}</span>}</span>
          <span className="flex flex-shrink-0 items-center gap-2">{l.right}</span>
        </li>
      ))}
    </ul>
  );
}
const Clean = ({ children, inset }: { children: string; inset: boolean }) => <p className={`flex items-center gap-2 py-4 text-[13px] ${inset ? 'px-4' : ''} ${muted}`}><CheckCircle2 size={15} className="flex-shrink-0 text-[color:var(--detail-tag-success-text,#22A06B)]" />{children}</p>;
const OpenLink = ({ label, onClick, className = '' }: { label: string; onClick: () => void; className?: string }) => <button type="button" onClick={onClick} className={`inline-flex flex-shrink-0 items-center gap-0.5 ${linkBtn} ${className}`}>{label}<ChevronRight size={13} /></button>;

interface Figure { label: string; /** null = not ingested */ value: number | null; color?: string; tab: string; sub?: string; /** what to print when value is null */ empty?: string }
const Num = ({ f }: { f: Figure }) => (<>
  {f.value === null
    ? (f.empty ? <span className={`mt-1 block text-[20px] font-semibold leading-7 ${muted}`}>{f.empty}</span> : <span className={`mt-1 block text-[13px] leading-7 ${muted}`}>Not ingested</span>)
    : <span className={`mt-1 block text-[20px] font-semibold leading-7 tabular-nums ${body}`} style={f.color ? { color: f.color } : undefined}>{f.value.toLocaleString('en-US')}</span>}
  {f.sub && <span className={`mt-0.5 block text-[12px] ${muted}`}>{f.sub}</span>}
</>);

function Description({ text }: { text: string }) {
  const [full, setFull] = useState(false);
  return (
    <div>
      <p className={`text-[13px] leading-[1.6] ${body} ${full ? '' : 'line-clamp-2'}`}>{text}</p>
      {text.length > 220 && <button type="button" onClick={() => setFull((v) => !v)} className={`mt-1 ${linkBtn}`}>{full ? 'View less' : 'View more'}</button>}
    </div>
  );
}

/* Inner row cards in the list widgets — three looks to compare (Zeni, 26 Dec 2026): Filled (today) · Outlined · Lighter. */
type CardLook = 'filled' | 'outlined' | 'lighter';
const ROW_LOOK: Record<CardLook, string> = {
  filled: 'bg-[color:var(--detail-surface,#F9FAFB)]',
  outlined: 'ov-inner border border-[color:var(--detail-border,#E5E7EB)]',
  lighter: 'bg-[color:color-mix(in_srgb,var(--detail-surface,#F9FAFB)_50%,var(--page-background-color,#fff))]',
};
export function BomOverview({ app, onGo }: { app: BomApp; onGo: (t: string) => void }) {
  /* Outlined is FINAL (Zeni, 26 Dec 2026); Filled and Lighter stay in ROW_LOOK, unused. */
  /* V2 (Zeni, 26 Dec 2026, local only, to compare): the header shows icon + title with no band colour and no line,
     and the inner cards are filled. V1 = today's final. */
  /* V1 is FINAL (Zeni, 28 Dec 2026): the V1 | V2 switch is gone; V2 (plain header, filled cards) stays built, unreached. */
  const ver = 'v1' as 'v1' | 'v2';
  const cardLook: CardLook = ver === 'v2' ? 'filled' : 'outlined';
  const plainHead = ver === 'v2';
  const palette = useAppPalette(), theme = useAppTheme();
  const ui = useTweaks().bomov;
  const facts = useMemo(() => factsOf(app), [app]);
  const boxed = (
    app.description && <section data-bom-desc="" className="rounded-lg border border-[color:var(--detail-border,#e5e7eb)] p-4"><h3 className={`mb-1.5 text-[14px] font-semibold ${body}`}>Description</h3><Description text={app.description} /></section>
  );
  if (!facts) return (
    <div className="space-y-4 px-6 py-5">
      {boxed}
      <section className="flex gap-3 rounded-lg border border-[color:var(--detail-border,#e5e7eb)] p-4">
        <ScanLine size={18} className={`mt-0.5 flex-shrink-0 ${muted}`} />
        <div><p className={`text-[14px] font-semibold ${body}`}>First scan queued</p><p className={`mt-1 text-[13px] leading-[1.6] ${muted}`}>Endpoint {app.agent ? endpointCode(app.agent) : ''} ({app.agent?.hostName}) is scanned at {app.scanPath} on its next check-in. Findings, components, crypto assets and models appear here once it reports.</p></div>
      </section>
    </div>
  );
  const ingest = app.source === 'Ingest';
  /* Decision md 3.3: four cards with a helper line; Crypto assets and PQC readiness removed. "CVEs" = distinct CVEs. */
  const fmt = (n: number) => n.toLocaleString('en-US');
  const cv = facts.cves, fixable = facts.vulnerable.filter((c) => c.fix).length, noAi = !facts.has('AI BOM');
  void ingest;
  const figures: Figure[] = [
    { label: 'Software components', value: facts.stats?.totalPackages ?? null, tab: 'sbom', sub: facts.stats ? `${fmt(facts.stats.vulnerablePackages)} have a CVE` : undefined },
    { label: 'CVEs', value: cv ? cv.ids.length : null, color: cv?.ids.length ? RED : undefined, tab: 'sbom', sub: cv ? `${fmt(cv.critical)} critical · ${fmt(cv.high)} high` : undefined },
    { label: 'Fix available', value: facts.stats ? fixable : null, tab: 'sbom', sub: facts.stats ? 'components fixed by an upgrade' : undefined },
    { label: 'AI components', value: noAi ? null : facts.aiCount, empty: '—', tab: 'aibom', sub: noAi ? 'no AI BOM for this application' : `${fmt(facts.aiDeprecated)} deprecated · ${fmt(facts.aiHosted)} hosted models` },
  ];
  const sections = sectionsOf(app, facts);

  if (ui === 'open') return (
    <div className="space-y-6 px-6 py-5">
      {app.description && <Description text={app.description} />}
      <Strip figures={figures} onGo={onGo} />
      <div className="grid grid-cols-1 gap-x-10 gap-y-8 @4xl:grid-cols-2">
        {sections.map((s) => (
          <section key={s.id} className="min-w-0">
            <div className="flex items-center justify-between gap-3 border-b border-[color:var(--detail-border,#e5e7eb)] pb-2">
              <h3 className={`text-[14px] font-semibold ${body}`}>{s.title}{s.total > 0 && <span className={`ml-1.5 font-normal ${muted}`}>{s.total}</span>}</h3>
              {s.link && <OpenLink label={s.link} onClick={() => onGo(s.tab)} />}
            </div>
            {s.total ? <Lines inset={false} lines={s.lines.slice(0, ROWS)} /> : <Clean inset={false}>{s.clean}</Clean>}
          </section>
        ))}
      </div>
    </div>
  );

  if (ui === 'act') return (
    <div className="space-y-5 px-6 py-5">
      {app.description && <Description text={app.description} />}
      <Strip figures={figures} onGo={onGo} />
      <Attention app={app} f={facts} onGo={onGo} />
      <LicenceLine f={facts} />
    </div>
  );

  /* V1 (Zeni, 21 Dec 2026): the other detail pages' Overview — KPI cards lead with a tinted icon tile, and the four
     lists are preview cards (icon tile · title · "+N more ›" top right · the first rows as grey cards), the Patch
     page's Affected Products card. */
  const KPI_ICON: Record<string, { Icon: LucideIcon; color: string }> = {
    'Software components': { Icon: Boxes, color: 'var(--blue-50,#3B82F6)' }, CVEs: { Icon: ShieldAlert, color: 'var(--red-60,#DC2626)' },
    'Fix available': { Icon: Wrench, color: 'var(--green-60,#16A34A)' }, 'AI components': { Icon: Sparkles, color: 'var(--purple-50,#8B5CF6)' },
  };
  return (
    <div className="space-y-4 px-6 py-5">
      {boxed}
      {/* Zeni, 26 Dec 2026: the dashboard's KPI and widget cards (header band, no hover actions — view only); the
          icons stay in the header, bare, with no tile. */}
      <div className="dash-root" data-theme={palette !== 'blue' && theme === 'dark' ? 'dark' : 'light'} style={{ background: 'transparent', minHeight: 0 }}>
      <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
        {figures.map((f) => { const k = KPI_ICON[f.label]; return (
          <PageWidget key={f.label} softHover plainHead={plainHead} bodyPad="0 12px 8px 12px" title={f.label} icon={<k.Icon size={15} style={{ color: k.color }} />} hint={f.value === null ? undefined : `Open ${f.label.toLowerCase()}`} onClick={f.value === null ? undefined : () => onGo(f.tab)}>
            {f.value === null
              ? <PageKpi left pad={plainHead ? '6px 0 6px' : undefined} value={f.empty ?? <span style={{ fontSize: 13, fontWeight: 400 }}>Not ingested</span>} color="var(--detail-text-muted,#7B8FA5)" sub={f.sub} />
              : <PageKpi left pad={plainHead ? '6px 0 6px' : undefined} value={f.value.toLocaleString('en-US')} color={f.color} sub={f.sub} />}
          </PageWidget>
        ); })}
      </div>
      <div className="mt-3 grid grid-cols-1 gap-3 @4xl:grid-cols-2">
        {sections.map((s) => <PreviewCard key={s.id} s={s} onGo={onGo} look={cardLook} plainHead={plainHead} />)}
      </div>
      </div>
    </div>
  );
}

const IconTile = ({ Icon, color, small }: { Icon: LucideIcon; color: string; small?: boolean }) => (
  <span className={`flex flex-shrink-0 items-center justify-center ${small ? 'size-6 rounded-sm' : 'size-7 rounded'}`} style={{ backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`, color }}><Icon size={small ? 14 : 15} /></span>
);
const SECTION_ICON: Record<string, { Icon: LucideIcon; item: LucideIcon; color: string }> = {
  vuln: { Icon: ShieldAlert, item: Package, color: 'var(--red-60,#DC2626)' }, lic: { Icon: Scale, item: FileText, color: 'var(--blue-50,#3B82F6)' },
  crypto: { Icon: KeyRound, item: FileBadge, color: 'var(--orange-50,#F97316)' }, ai: { Icon: Sparkles, item: Sparkles, color: 'var(--purple-50,#8B5CF6)' },
};
const PREVIEW = 3;
function PreviewCard({ s, onGo, look = 'filled', plainHead }: { s: Section; onGo: (t: string) => void; look?: CardLook; plainHead?: boolean }) {
  const shown = s.all ? s.lines.length : PREVIEW, ic = SECTION_ICON[s.id], rest = s.total - Math.min(s.total, shown);
  return (
    <PageWidget plainHead={plainHead} bodyPad="8px 12px 12px 12px" title={s.title} icon={<ic.Icon size={15} style={{ color: ic.color }} />} right={s.total > 0 ? <OpenLink label={rest > 0 ? `+${rest} more` : 'View more'} onClick={() => onGo(s.tab)} className="ov-more text-[13px]" /> : undefined}>
      {s.total ? (
        <div className="space-y-2">
          {s.lines.slice(0, shown).map((l) => (
            <div key={l.key} className={`flex min-w-0 items-center gap-2.5 rounded-[6px] px-2.5 py-2 ${ROW_LOOK[look]}`}>
              <span className="flex size-6 flex-shrink-0 items-center justify-center rounded-sm bg-[color:var(--detail-pill-bg,#EAF3FB)] text-[color:var(--detail-accent,#3D8BD0)]"><ic.item size={14} /></span>
              <div className="min-w-0 flex-1">
                {l.pill ? <span className="inline-block max-w-full truncate rounded-sm px-1.5 py-0.5 text-[12px] font-medium" style={licencePillStyle(l.pill)} title={LICENCE_GROUPS.find((x) => x.id === l.pill)?.hint}>{l.name}</span> : <div className={`truncate text-[12px] font-medium ${body}`} title={l.name}>{l.name}</div>}
                {l.sub && <div className={`truncate text-[11px] ${muted}`}>{l.sub}</div>}
              </div>
              <span className="flex flex-shrink-0 items-center gap-2 text-[12px]">{l.right}</span>
            </div>
          ))}
        </div>
      ) : <Clean inset={false}>{s.clean}</Clean>}
    </PageWidget>
  );
}

/** The four figures in one box, split by hairlines. */
function Strip({ figures, onGo }: { figures: Figure[]; onGo: (t: string) => void }) {
  return (
    <div data-kpi="" className="grid grid-cols-2 overflow-hidden rounded-lg border border-[color:var(--widget-border-color,#E5E7EB)] @3xl:grid-cols-4">
      {figures.map((f, i) => (
        <button key={f.label} type="button" disabled={f.value === null} onClick={() => onGo(f.tab)} className={`px-4 py-3 text-left transition-colors enabled:hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)] ${i ? 'border-l border-[color:var(--detail-border-soft,#EEF2F6)]' : ''}`}>
          <span className={`block text-[13px] ${muted}`}>{f.label}</span><Num f={f} />
        </button>
      ))}
    </div>
  );
}

/* ── V3: one list, worst first ────────────────────────────────────────────── */
type Kind = 'all' | 'vuln' | 'crypto' | 'ai' | 'lic';
interface Issue { kind: Exclude<Kind, 'all'>; rank: number; name: string; what: string; tag: string; tone: Tone; tab: string }
const KIND_LABEL: Record<Kind, string> = { all: 'All', vuln: 'Components', crypto: 'Crypto assets', ai: 'AI models', lic: 'Licences' };

function issuesOf(f: Facts): Issue[] {
  return [
    ...f.vulnerable.map((c): Issue => ({ kind: 'vuln', rank: c.worst ? [0, 2, 4, 6][RANK[c.worst]] : 7, name: `${c.name} ${c.version}`, what: c.cves.length > 2 ? `${c.cves.slice(0, 2).join(', ')} +${c.cves.length - 2}` : c.cves.join(', '), tag: c.worst ?? 'Not rated', tone: c.worst ? SEV_TONE[c.worst] : 'neutral', tab: 'sbom' })),
    ...f.crypto.filter((c) => c.tone !== 'neutral').map((c): Issue => ({ kind: 'crypto', rank: c.status === 'Secret found' ? 1 : c.tone === 'danger' ? 2 : 4, name: c.name, what: c.type, tag: c.status, tone: c.tone, tab: 'cbom' })),
    ...f.models.filter((m) => m.eol !== null).map((m): Issue => ({ kind: 'ai', rank: m.eol! < 0 ? 2 : 4, name: m.name, what: `${m.provider} model`, tag: lifecycle(m)!, tone: m.eol! < 0 ? 'danger' : 'warning', tab: 'aibom' })),
    ...f.licences.filter((l) => l.review).map((l): Issue => ({ kind: 'lic', rank: 5, name: l.name, what: `Licence on ${l.n} component${l.n === 1 ? '' : 's'}`, tag: 'Needs review', tone: 'warning', tab: 'sbom' })),
  ].sort((a, b) => a.rank - b.rank);
}

function Attention({ app, f, onGo }: { app: BomApp; f: Facts; onGo: (t: string) => void }) {
  const [kind, setKind] = useState<Kind>('all');
  const [more, setMore] = useState(false);
  const all = useMemo(() => issuesOf(f), [f]);
  const n = (k: Kind) => (k === 'all' ? all.length : all.filter((x) => x.kind === k).length);
  const list = kind === 'all' ? all : all.filter((x) => x.kind === kind);
  const shown = more ? list : list.slice(0, 8);
  return (
    <section>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <h3 className={`flex items-center gap-2 text-[14px] font-semibold ${body}`}>Needs attention <CountTile n={all.length} /></h3>
        {all.length > 0 && <ViewPills value={kind} onChange={(k) => { setKind(k); setMore(false); }} options={(Object.keys(KIND_LABEL) as Kind[]).filter((k) => n(k) > 0).map((k) => ({ value: k, label: KIND_LABEL[k], n: n(k) }))} />}
      </div>
      {all.length === 0 ? <Clean inset={false}>{`Nothing in ${app.name} needs attention right now.`}</Clean> : (
        <ul className="divide-y divide-[color:var(--detail-border-soft,#EEF2F6)] border-y border-[color:var(--detail-border-soft,#EEF2F6)]">
          {shown.map((x) => (
            <li key={`${x.kind}${x.name}${x.tag}`}>
              <button type="button" onClick={() => onGo(x.tab)} className="grid w-full grid-cols-[minmax(0,1fr)_minmax(0,1fr)_128px_16px] items-center gap-4 px-2 py-2.5 text-left text-[13px] transition-colors hover:bg-[color:var(--grid-row-hover,#FBFCFD)]">
                <span className={`truncate font-medium ${body}`} title={x.name}>{x.name}</span>
                <span className={`truncate ${muted}`} title={x.what}>{x.what}</span>
                <span className="flex justify-end text-right">{/* One severity look (SeverityCell), Zeni 22 Dec 2026 */}{x.kind === 'vuln' && x.tag !== 'Not rated' ? <SeverityCell label={x.tag} /> : <ToneTag tone={x.tone}>{x.tag}</ToneTag>}</span>
                <ChevronRight size={14} className={muted} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {list.length > 8 && <button type="button" onClick={() => setMore((v) => !v)} className={`mt-2 ${linkBtn}`}>{more ? 'Show fewer' : `Show all ${list.length}`}</button>}
    </section>
  );
}
function LicenceLine({ f }: { f: Facts }) {
  if (!f.stats || f.licences.every((l) => l.name === 'Unknown' || l.name === 'Not declared')) return null;
  const top = f.licences.slice(0, 5), rest = f.licences.length - top.length;
  return (
    <section>
      <h3 className={`mb-1.5 text-[14px] font-semibold ${body}`}>Licences</h3>
      <p className={`flex flex-wrap gap-x-4 gap-y-1 text-[13px] ${body}`}>
        {top.map((l) => <span key={l.name} className="inline-flex items-baseline gap-1.5">{l.name}<span className={`tabular-nums ${muted}`}>{l.n}</span></span>)}
        {rest > 0 && <span className={muted} title={f.licences.slice(5).map((l) => `${l.name} ${l.n}`).join('\n')}>+{rest} more</span>}
      </p>
    </section>
  );
}
