import { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, Settings, Columns3, Download, Layers, Check, Search, X, CalendarDays, Info, ShieldAlert, CirclePlus, CircleMinus, RefreshCw, ScanLine, ArrowRight, Trash2 } from 'lucide-react';
import { Tooltip, TooltipTrigger, TooltipContent } from './ui/tooltip';
import { toast } from 'sonner';
import { BomComponentsPanel } from './BomComponentsPanel';
import { BomCompareVersionsPanel } from './BomCompareVersionsPanel';
import { BomScanPathsPanel } from './BomScanPathsPanel';
import { BomScanRunsPanel } from './BomScanRunsPanel';
import { bomForEndpoint, bomVersions, componentCount, bomRetention, bomCiId, OS_PRODUCT_KEY } from './bomData';
import type { BomType, BomVersion, BomScanRun } from './bomData';
import type { ChangeTab } from './BomComponentsPanel';

/* BOM tab of the ENDPOINT detail page.
 *
 * Reading order top to bottom: which KIND of BOM (SBOM / CBOM / AI BOM) → which PRODUCT scope on
 * this host → the version history for that scope. A version only exists where a scan found a
 * change, so the connector between two cards accounts for the scans that found nothing. */

const BOM_TYPES: BomType[] = ['SBOM', 'CBOM', 'AI BOM'];

/** "View components" / "View crypto assets" / "View models" — the noun follows the BOM type. */
const viewLabel = (t: BomType) => (t === 'SBOM' ? 'View components' : t === 'CBOM' ? 'View crypto assets' : 'View models');

interface DownloadPopoverProps {
  version: BomVersion;
  type: BomType;
  productLabel: string;
  count: number;
  onClose: () => void;
}

/** Format picker — a BOM is generated as CycloneDX and converted on export. */
function DownloadPopover({ version, type, productLabel, count, onClose }: DownloadPopoverProps) {
  const [format, setFormat] = useState<'CycloneDX 1.6' | 'SPDX 2.3'>('CycloneDX 1.6');
  const OPTIONS = [
    { id: 'CycloneDX 1.6' as const, note: 'OWASP standard · what this BOM was generated as' },
    { id: 'SPDX 2.3' as const, note: 'Linux Foundation standard · converted on export' },
  ];
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute right-0 top-full z-50 mt-1 w-[380px] rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] p-4 shadow-lg">
        <h4 className="text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Download {type} v{version.v} — {productLabel}</h4>
        <p className="mt-1 text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">
          {count} component{count === 1 ? '' : 's'} · generated {version.generatedAt} · {version.state === 'Current' ? 'current version' : 'superseded version'}
        </p>
        <div className="mt-3 space-y-2">
          {OPTIONS.map((o) => (
            <button
              key={o.id}
              onClick={() => setFormat(o.id)}
              className={`flex w-full items-start gap-2.5 rounded border p-3 text-left transition-colors ${
                format === o.id ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-surface,#F5FAFF)]' : 'border-[color:var(--default-button-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]'
              }`}
            >
              <span className={`mt-0.5 flex size-4 flex-shrink-0 items-center justify-center rounded-full border-2 ${format === o.id ? 'border-[color:var(--detail-accent,#3D8BD0)]' : 'border-[color:var(--detail-border,#CBD5E1)]'}`}>
                {format === o.id && <span className="size-2 rounded-full bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)]" />}
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-medium text-[color:var(--detail-text,#364658)]">{o.id}</span>
                <span className="mt-0.5 block text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{o.note}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-end gap-2">
          <button onClick={onClose} className="inline-flex h-8 items-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">
            Cancel
          </button>
          <button
            onClick={() => { toast.success(`${type} v${version.v} downloaded as ${format}`); onClose(); }}
            className="inline-flex h-8 items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3479b5)] hover:[--on-fill:var(--primary-button-text,#fff)]"
          >
            <Download size={15} /> Download
          </button>
        </div>
      </div>
    </>
  );
}

/* Version search — the only thing worth searching a short version rail by is WHEN it was
 * generated, so the box builds a date condition: field → operator → value, the same three-step
 * shape the components drawer uses. */
export type DateFilter =
  | { kind: 'all' }
  | { kind: 'within'; label: string; days: number }
  | { kind: 'before'; date: string }
  | { kind: 'after'; date: string }
  | { kind: 'between'; from: string; to: string };

type DateOperator = 'is within' | 'is before' | 'is after' | 'is between';
const DATE_OPERATORS: DateOperator[] = ['is within', 'is before', 'is after', 'is between'];

const DATE_PRESETS: { label: string; days: number }[] = [
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 30 days', days: 30 },
  { label: 'This quarter', days: 90 },
  { label: 'Last 6 months', days: 182 },
  { label: 'This year', days: 365 },
];

const dateFilterOp = (f: DateFilter): string =>
  f.kind === 'all' ? '' : f.kind === 'within' ? 'is within' : f.kind === 'between' ? 'is between' : `is ${f.kind}`;

const dateFilterValue = (f: DateFilter): string => {
  switch (f.kind) {
    case 'all': return '';
    case 'within': return f.label;
    case 'before': case 'after': return f.date;
    case 'between': return `${f.from || '…'} → ${f.to || '…'}`;
  }
};

/** Parse the module's "Jun 16, 2026 08:33 AM" stamps — resolves to LOCAL midnight of that day. */
const parseStamp = (s: string) => new Date(s.split(' ').slice(0, 3).join(' ').replace(',', ''));

/** A yyyy-mm-dd picker value as LOCAL midnight. `new Date('2026-06-12')` would parse as UTC,
 *  which lands mid-morning in +05:30 and lets same-day versions slip past "is before". */
const localDay = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, day ?? 1).getTime();
};

function VersionDateSearch({ value, onChange }: { value: DateFilter; onChange: (f: DateFilter) => void }) {
  // null = closed. {} = picking the field. {field} = picking the operator. {field, op} = value.
  const [step, setStep] = useState<{ field?: 'Date'; op?: DateOperator } | null>(null);
  const [d1, setD1] = useState('');
  const [d2, setD2] = useState('');
  const active = value.kind !== 'all';

  const close = () => { setStep(null); setD1(''); setD2(''); };
  const apply = (f: DateFilter) => { onChange(f); close(); };

  const dateInput = 'h-8 w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] px-2 text-[12px] text-[color:var(--detail-text,#364658)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]';

  return (
    <div className="flex items-center gap-2">
      {/* Applied condition stays visible next to the trigger, so the icon is never a mystery */}
      {active && !step && (
        <span className="inline-flex items-center gap-1 rounded-sm bg-[color:var(--detail-pill-bg,#EBF5FF)] px-1.5 py-0.5 text-[12px] text-[color:var(--detail-accent,#3D8BD0)]">
          <CalendarDays size={12} />
          <span className="font-medium">Date</span>
          <span className="text-[color:var(--detail-text-muted,#7B8FA5)]">{dateFilterOp(value)}</span>
          <span className="font-medium">{dateFilterValue(value)}</span>
          <button onClick={() => onChange({ kind: 'all' })} className="text-[color:var(--page-link-color,#3D8BD0)]/70 hover:text-[color:var(--detail-tag-danger-text,#DC2626)]"><X size={12} /></button>
        </span>
      )}
      {step && (
        <span className="inline-flex items-center gap-1 text-[13px] text-[color:var(--detail-text,#364658)]">
          {step.field && <span className="font-medium">{step.field}</span>}
          {step.field && <ChevronRight size={13} className="text-[color:var(--detail-text-faint,#9CA3AF)]" />}
          {step.op && <span className="text-[color:var(--detail-text-muted,#7B8FA5)]">{step.op}</span>}
          {step.op && <ChevronRight size={13} className="text-[color:var(--detail-text-faint,#9CA3AF)]" />}
        </span>
      )}

      <div className="relative">
        {/* Collapsed it is just an icon; clicking expands it into a field and opens the builder. */}
        <button
          onClick={() => setStep((s) => (s ? null : {}))}
          title="Search versions by date"
          className={`flex h-8 items-center gap-2 rounded border transition-all ${
            step
              ? 'w-[220px] justify-between border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--page-background-color,#fff)] px-2.5 text-[color:var(--detail-text-muted,#7B8FA5)]'
              : active
                ? 'size-8 justify-center border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]'
                : 'size-8 justify-center border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-muted,#7B8FA5)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-text,#364658)]'
          }`}
        >
          {step && <span className="truncate text-[13px] text-[color:var(--detail-text-faint,#9ca3af)]">Search versions by date...</span>}
          <Search size={16} className="flex-shrink-0" />
        </button>

      {step && (
        <>
          <div className="fixed inset-0 z-40" onClick={close} />
          <div className="absolute right-0 top-full z-50 mt-1 w-[320px] rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-lg">
            {/* Step 1 — field */}
            {!step.field && (
              <>
                <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">Filter by field</div>
                <button
                  onClick={() => setStep({ field: 'Date' })}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]"
                >
                  <span className="inline-flex items-center gap-2"><CalendarDays size={14} className="text-[color:var(--detail-text-muted,#7B8FA5)]" />Date</span>
                  <ChevronRight size={14} className="text-[color:var(--detail-text-faint,#9CA3AF)]" />
                </button>
              </>
            )}

            {/* Step 2 — operator */}
            {step.field && !step.op && (
              <>
                <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">Operator</div>
                {DATE_OPERATORS.map((op) => (
                  <button
                    key={op}
                    onClick={() => { setStep({ ...step, op }); setD1(''); setD2(''); }}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]"
                  >
                    {op}<ChevronRight size={14} className="text-[color:var(--detail-text-faint,#9CA3AF)]" />
                  </button>
                ))}
              </>
            )}

            {/* Step 3 — value; quick presets for "is within", a date picker otherwise */}
            {step.field && step.op === 'is within' && (
              <>
                <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">Quick ranges</div>
                {DATE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => apply({ kind: 'within', label: p.label, days: p.days })}
                    className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] transition-colors ${
                      value.kind === 'within' && value.label === p.label ? 'bg-[color:var(--detail-surface,#F5FAFF)] font-medium text-[color:var(--detail-accent,#3D8BD0)]' : 'text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]'
                    }`}
                  >
                    {p.label}
                    {value.kind === 'within' && value.label === p.label && <Check size={15} className="text-[color:var(--detail-accent,#3D8BD0)]" />}
                  </button>
                ))}
                <div className="my-1 border-t border-[color:var(--detail-border-soft,#F0F2F5)]" />
                <button
                  onClick={() => setStep({ ...step, op: 'is between' })}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]"
                >
                  Custom range…<ChevronRight size={14} className="text-[color:var(--detail-text-faint,#9CA3AF)]" />
                </button>
              </>
            )}

            {step.field && (step.op === 'is before' || step.op === 'is after') && (
              <div className="px-3 pb-2 pt-2">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">Date</div>
                <input type="date" value={d1} onChange={(e) => setD1(e.target.value)} className={dateInput} />
                <div className="mt-2 flex items-center justify-end gap-2">
                  <button onClick={close} className="inline-flex h-7 items-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-2.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">Cancel</button>
                  <button
                    onClick={() => d1 && apply(step.op === 'is before' ? { kind: 'before', date: d1 } : { kind: 'after', date: d1 })}
                    disabled={!d1}
                    className="inline-flex h-7 items-center rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-2.5 text-[12px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3479b5)] hover:[--on-fill:var(--primary-button-text,#fff)] disabled:cursor-not-allowed disabled:bg-[color:var(--border-color-hover,#CBD5E1)]"
                  >Apply</button>
                </div>
              </div>
            )}

            {step.field && step.op === 'is between' && (
              <div className="px-3 pb-2 pt-2">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">Custom range</div>
                <div className="flex items-center gap-2">
                  <input type="date" value={d1} onChange={(e) => setD1(e.target.value)} className={dateInput} />
                  <span className="text-[12px] text-[color:var(--detail-text-faint,#9CA3AF)]">to</span>
                  <input type="date" value={d2} onChange={(e) => setD2(e.target.value)} className={dateInput} />
                </div>
                <div className="mt-2 flex items-center justify-end gap-2">
                  <button onClick={close} className="inline-flex h-7 items-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-2.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]">Cancel</button>
                  <button
                    onClick={() => (d1 || d2) && apply({ kind: 'between', from: d1, to: d2 })}
                    disabled={!d1 && !d2}
                    className="inline-flex h-7 items-center rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-2.5 text-[12px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3479b5)] hover:[--on-fill:var(--primary-button-text,#fff)] disabled:cursor-not-allowed disabled:bg-[color:var(--border-color-hover,#CBD5E1)]"
                  >Apply</button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
      </div>
    </div>
  );
}

/** Reference text that belongs on the screen but not in the reading path — an info icon whose
 *  hover carries the explanation, so the layout stays clean. */
function InfoHint({ text }: { text: string }) {
  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <span className="inline-flex cursor-help items-center text-[color:var(--detail-text-faint,#9CA3AF)] transition-colors hover:text-[color:var(--detail-accent,#3D8BD0)]">
          <Info size={14} />
        </span>
      </TooltipTrigger>
      <TooltipContent side="right" className="max-w-[320px] text-wrap">{text}</TooltipContent>
    </Tooltip>
  );
}

interface EndpointBomTabProps {
  endpointId: string;
  hostName: string;
}

export function EndpointBomTab({ endpointId, hostName }: EndpointBomTabProps) {
  const record = bomForEndpoint(endpointId);
  // Products are editable in Manage scan paths, so they live in state rather than being read
  // straight from the record on every render.
  const [products, setProducts] = useState(record.products);
  const defaultKey = (ps: typeof products) => (ps.find((p) => p.isDefault) ?? ps.find((p) => p.key === OS_PRODUCT_KEY) ?? ps[0])?.key ?? OS_PRODUCT_KEY;
  const [type, setType] = useState<BomType>('SBOM');
  const [productKey, setProductKey] = useState<string>(() => defaultKey(record.products));
  const [showProducts, setShowProducts] = useState(false);
  const [showTypes, setShowTypes] = useState(false);
  const [showPaths, setShowPaths] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [downloadFor, setDownloadFor] = useState<number | null>(null);
  const [runsPanel, setRunsPanel] = useState<{ title: string; subtitle: string; runs: BomScanRun[] } | null>(null);
  // Version whose component listing is open in the side drawer (null = drawer closed).
  const [componentsFor, setComponentsFor] = useState<number | null>(null);
  // Set when the listing was opened from the CVE metric — that entry point leads with the
  // vulnerable components rather than the changed ones.
  const [componentsCveFirst, setComponentsCveFirst] = useState(false);
  // Which change tab the listing opens on — set by whichever count was clicked, so the number
  // you press is the list you get.
  const [componentsTab, setComponentsTab] = useState<ChangeTab>('All');
  const [dateFilter, setDateFilter] = useState<DateFilter>({ kind: 'all' });

  // A different endpoint means a different set of products — reset the whole tab.
  useEffect(() => {
    const ps = bomForEndpoint(endpointId).products;
    setProducts(ps);
    setProductKey(defaultKey(ps));
    setType('SBOM'); setComponentsFor(null); setShowProducts(false); setDateFilter({ kind: 'all' });
  }, [endpointId]);

  const product = products.find((p) => p.key === productKey) ?? products[0];
  const productLabel = product ? (product.version ? `${product.name} ${product.version}` : product.name) : 'OS / base platform';
  const versions = product ? bomVersions(endpointId, product.key, type) : [];
  const count = product ? componentCount(endpointId, product.key, type) : 0;
  const retention = bomRetention(endpointId, product?.key ?? OS_PRODUCT_KEY, type);

  // Date filter over the rail. Presets are relative to the newest version, so the demo data
  // stays inside the window instead of ageing out of it.
  const shownVersions = (() => {
    if (dateFilter.kind === 'all' || versions.length === 0) return versions;
    const at = (v: BomVersion) => parseStamp(v.generatedAt).getTime();
    const dayEnd = (d: string) => localDay(d) + 86399999;
    switch (dateFilter.kind) {
      case 'within': {
        // Relative to the NEWEST version, so demo data never ages out of its own filter.
        const cutoff = at(versions[0]) - dateFilter.days * 86400000;
        return versions.filter((v) => at(v) >= cutoff);
      }
      // "before"/"after" exclude the named day itself — a version dated Jun 12 is neither
      // before nor after Jun 12.
      case 'before': return versions.filter((v) => at(v) < localDay(dateFilter.date));
      case 'after': return versions.filter((v) => at(v) > dayEnd(dateFilter.date));
      case 'between': {
        const from = dateFilter.from ? localDay(dateFilter.from) : -Infinity;
        const to = dateFilter.to ? dayEnd(dateFilter.to) : Infinity;
        return versions.filter((v) => at(v) >= from && at(v) <= to);
      }
    }
  })();

  // No BOM at all on this host — nothing below the header applies.
  if (!products.length) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
        <div className="mb-3 inline-flex size-14 items-center justify-center rounded-full bg-[color:var(--detail-surface,#F5F7FA)]">
          <Layers className="size-6 text-[color:var(--detail-text-faint,#9CA3AF)]" />
        </div>
        <p className="text-[14px] font-medium text-[color:var(--detail-text,#364658)]">No BOM generated for this endpoint</p>
        <p className="mt-1 max-w-[440px] text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">
          The agent has not completed a Bill of Materials scan on this host yet. Run
          <span className="font-medium text-[color:var(--detail-text,#364658)]"> Scan Now </span>
          to generate the first SBOM.
        </p>
      </div>
    );
  }

  return (
    <div className="px-6 py-4">
      {/* Control bar — BOM type and scope are both selects now, with the scan config and the
          scan action bracketing them. One row, so the versions start higher up the page. */}
      <div className="mb-6 flex items-end gap-2">
        <div className="flex-shrink-0">
          <label className="mb-1.5 block text-[12px] font-medium text-[color:var(--detail-text-muted,#7B8FA5)]">BOM type</label>
          <div className="relative">
          <button
            onClick={() => setShowTypes((v) => !v)}
            className="inline-flex h-9 w-[260px] items-center justify-between gap-2 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)]"
          >
            {type}
            <ChevronDown size={15} className={`flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)] transition-transform ${showTypes ? 'rotate-180' : ''}`} />
          </button>
          {showTypes && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowTypes(false)} />
              <div className="absolute left-0 top-full z-50 mt-1 w-[260px] rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-lg">
                {BOM_TYPES.map((t) => (
                  <button
                    key={t}
                    onClick={() => { setType(t); setShowTypes(false); setComponentsFor(null); }}
                    className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] transition-colors ${
                      t === type ? 'bg-[color:var(--detail-surface,#F5FAFF)] font-medium text-[color:var(--detail-accent,#3D8BD0)]' : 'text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]'
                    }`}
                  >
                    {t}
                    {t === type && <Check size={15} className="text-[color:var(--detail-accent,#3D8BD0)]" />}
                  </button>
                ))}
              </div>
            </>
          )}
          </div>
        </div>

        <div className="flex-shrink-0">
          {/* The scope hint belongs to this field, so it sits on its label */}
          <label className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[color:var(--detail-text-muted,#7B8FA5)]">
            Scanned paths
            <InfoHint
              text={product?.key === OS_PRODUCT_KEY
                ? 'Everything not claimed by another product on this host rolls up here.'
                : `Scanned at ${product?.path} on this host · ${count} component${count === 1 ? '' : 's'}.`}
            />
          </label>
          <div className="relative">
            <button
              onClick={() => setShowProducts((v) => !v)}
              className="inline-flex h-9 w-[260px] items-center justify-between gap-2 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] text-[color:var(--default-button-text,#364658)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)]"
            >
              <span className="truncate">
                {product?.name}
                {product?.version && <span className="ml-1.5 text-[color:var(--detail-text-muted,#7B8FA5)]">{product.version}</span>}
              </span>
              <ChevronDown size={15} className={`flex-shrink-0 text-[color:var(--detail-text-muted,#7B8FA5)] transition-transform ${showProducts ? 'rotate-180' : ''}`} />
            </button>
            {showProducts && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowProducts(false)} />
                <div className="absolute left-0 top-full z-50 mt-1 w-[300px] rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] py-1 shadow-lg">
                  <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--detail-text-muted,#7B8FA5)]">Products on this host</div>
                  {products.map((p) => (
                    <button
                      key={p.key}
                      onClick={() => { setProductKey(p.key); setShowProducts(false); setComponentsFor(null); }}
                      className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] transition-colors ${
                        p.key === productKey ? 'bg-[color:var(--detail-surface,#F5FAFF)] font-medium text-[color:var(--detail-accent,#3D8BD0)]' : 'text-[color:var(--detail-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]'
                      }`}
                    >
                      <span className="truncate">
                        {p.name}
                        {p.version && <span className={`ml-1.5 ${p.key === productKey ? 'text-[color:var(--detail-accent,#3D8BD0)]/70' : 'text-[color:var(--detail-text-muted,#7B8FA5)]'}`}>{p.version}</span>}
                      </span>
                      {/* findings on that scope — the reason to look at it */}
                      <span
                        className={`inline-flex h-[18px] min-w-[18px] flex-shrink-0 items-center justify-center rounded-full px-1 text-[11px] font-semibold ${
                          p.findings > 0 ? 'bg-[color:var(--detail-tag-warning-bg,#FEF7E6)] text-[color:var(--detail-tag-warning-text,#D97706)]' : 'bg-[color:var(--detail-segment-active-bg,#EEF2F6)] text-[color:var(--detail-text-faint,#94A3B8)]'
                        }`}
                      >{p.findings}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <button
          onClick={() => setShowPaths(true)}
          title="Manage scan paths"
          className="flex size-9 flex-shrink-0 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-accent,#3D8BD0)]"
        >
          <Settings size={16} />
        </button>

        <button
          onClick={() => toast.success(`BOM scan queued for ${hostName}`)}
          /* self-start: the row is bottom-aligned for the labelled selects, but the CTA has no
             label above it, so it sits at the top of the row instead of floating down. */
          className="ml-auto inline-flex h-9 flex-shrink-0 self-start items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3479b5)] hover:[--on-fill:var(--primary-button-text,#fff)]"
        >
          <ScanLine size={15} /> Scan BOM
        </button>
      </div>

      {/* Versions heading + rail controls */}
      <div className="mb-3 flex items-center gap-2">
        <h3 className="text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">Versions</h3>
        <span className="inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)] px-1.5 text-[12px] font-semibold text-[color:var(--detail-text-secondary,#64748B)]">
          {versions.length}
        </span>
        <InfoHint text="A version appears only when a scan finds a change — the line between two versions shows how many scans ran in that gap." />

        <div className="ml-auto flex items-center gap-2">
          <VersionDateSearch value={dateFilter} onChange={setDateFilter} />
          <button
            onClick={() => setShowCompare(true)}
            disabled={versions.length < 2}
            className="inline-flex h-8 flex-shrink-0 items-center gap-1.5 rounded border border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] font-medium text-[color:var(--detail-accent,#3D8BD0)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5FAFF)] disabled:cursor-not-allowed disabled:border-[color:var(--default-button-border,#DFE5ED)] disabled:text-[color:var(--detail-text-faint,#9CA3AF)] disabled:hover:bg-[color:var(--page-background-color,#fff)]"
            title={versions.length < 2 ? 'Needs at least two versions to compare' : undefined}
          >
            <Columns3 size={15} /> Compare versions
          </button>
        </div>
      </div>

      {/* Version timeline */}
      {versions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-3 inline-flex size-14 items-center justify-center rounded-full bg-[color:var(--detail-surface,#F5F7FA)]">
            <Layers className="size-6 text-[color:var(--detail-text-faint,#9CA3AF)]" />
          </div>
          <p className="text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">
            No {type} for {productLabel}. Selection is kept — pick another product to compare.
          </p>
        </div>
      ) : (
        <>
          {shownVersions.length === 0 && (
            <div className="rounded-lg border border-dashed border-[color:var(--detail-border,#E5E7EB)] py-10 text-center text-[13px] text-[color:var(--detail-text-faint,#9CA3AF)]">
              No versions generated in this period.
            </div>
          )}

          {shownVersions.map((v, i) => (
            <div key={v.v}>
              {/* Version card — the current one is tinted so the head of the chain is obvious */}
              {/* Left block (identity + change dots) and right block (actions) are siblings on one
                  centred row, so the actions sit against the middle of both lines, not the first. */}
              <div className={`group/card flex items-center gap-3 rounded-lg border px-4 py-2.5 ${v.state === 'Current' ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-surface,#F8FBFF)]' : 'border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)]'}`}>
                <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">v{v.v}</span>
                  <span className="text-[14px] text-[color:var(--detail-text,#364658)]">{v.generatedAt}</span>
                  {/* Only the head of the chain is called out — "Superseded" on every older card
                      is noise, since being older already says it. */}
                  {v.state === 'Current' && (
                    <span className="rounded-sm bg-[color:var(--detail-pill-bg,#E8F4FD)] px-2 py-0.5 text-[12px] font-medium text-[color:var(--detail-accent,#3D8BD0)]">{v.state}</span>
                  )}
                  {/* How long a superseded version has left before retention deletes it. The
                      current version never expires, so it carries no chip. */}
                  {v.expiresInDays !== null && (
                    <Tooltip delayDuration={0}>
                      <TooltipTrigger asChild>
                        <span
                          className={`cursor-help text-[12px] ${v.expiresInDays <= 14 ? 'font-medium text-[color:var(--orange-65,#EA580C)]' : 'text-[color:var(--detail-text-muted,#7B8FA5)]'}`}
                        >
                          Expiry: {v.expiresInDays} day{v.expiresInDays === 1 ? '' : 's'}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        Retention deletes versions older than {retention.deleteAfterDays} days.
                        Change it in Admin › BOM Management › Retention.
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
                  {/* What this version changed. CVEs lead (they are the reason to care), then
                      added / updated / removed as icon + count — the labels are carried by the
                      icons and the tooltips, so the row stays scannable. */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-6 gap-y-1.5">
                    {/* With CVEs present the metric is a way in: hovering the card turns the
                        shield into an arrow, and clicking opens this version's components with
                        the vulnerable ones first. With none, it stays a plain read-out. */}
                    <Tooltip delayDuration={0}>
                      <TooltipTrigger asChild>
                        {v.cves > 0 ? (
                          <button
                            onClick={() => { setComponentsCveFirst(true); setComponentsTab('CVEs'); setComponentsFor(v.v); }}
                            className="inline-flex items-center gap-1.5 rounded text-[color:var(--detail-tag-danger-text,#DC2626)] transition-colors hover:underline"
                          >
                            <ShieldAlert size={15} className="group-hover/card:hidden" />
                            <ArrowRight size={15} className="hidden group-hover/card:block" />
                            <span className="text-[12px] font-semibold">{v.cves}</span>
                            <span className="text-[12px]">CVE</span>
                          </button>
                        ) : (
                          <span className="inline-flex cursor-help items-center gap-1.5 text-[color:var(--detail-text-faint,#9CA3AF)]">
                            <ShieldAlert size={15} />
                            <span className="text-[12px] font-semibold">{v.cves}</span>
                            <span className="text-[12px]">CVE</span>
                          </span>
                        )}
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        {/* The metric counts CVEs that arrived WITH this version; the tab it
                            opens lists every vulnerable component on the host. Say both, or the
                            two numbers look like they disagree. */}
                        {v.cves > 0
                          ? `${v.cves} CVE${v.cves === 1 ? '' : 's'} arrived with this version — opens every component carrying a CVE`
                          : 'No CVEs arrived with this version'}
                      </TooltipContent>
                    </Tooltip>

                    {/* Each count is a way in: clicking opens this version's components already
                        on the matching tab, so the number you clicked is the list you get. */}
                    {([
                      [CirclePlus, 'var(--green-50,#22C55E)', v.added, 'added', 'Added'],
                      [RefreshCw, 'var(--yellow-60,#F59E0B)', v.updated, 'updated', 'Updated'],
                      [CircleMinus, 'var(--red-60,#EF4444)', v.removed, 'removed', 'Removed'],
                    ] as const).map(([Icon, color, n, label, tab]) => (
                      <Tooltip key={label} delayDuration={0}>
                        <TooltipTrigger asChild>
                          {n > 0 ? (
                            <button
                              onClick={() => { setComponentsCveFirst(false); setComponentsTab(tab); setComponentsFor(v.v); }}
                              className="inline-flex items-center gap-1.5 rounded transition-colors hover:underline"
                              style={{ color }}
                            >
                              <Icon size={15} />
                              <span className="text-[12px] font-semibold">{n}</span>
                            </button>
                          ) : (
                            <span className="inline-flex cursor-help items-center gap-1.5 text-[color:var(--detail-text-faint,#9CA3AF)]">
                              <Icon size={15} />
                              <span className="text-[12px] font-semibold">{n}</span>
                            </span>
                          )}
                        </TooltipTrigger>
                        <TooltipContent side="top">
                          {n > 0 ? `View the ${n} component${n === 1 ? '' : 's'} ${label}` : `No components ${label}`}
                        </TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                </div>

                <div className="flex flex-shrink-0 items-center gap-2">
                  <div className="relative">
                    <button
                      onClick={() => setDownloadFor(downloadFor === v.v ? null : v.v)}
                      className="flex size-8 items-center justify-center rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] hover:text-[color:var(--detail-text,#364658)]"
                      title={`Download v${v.v}`}
                    ><Download size={15} /></button>
                    {downloadFor === v.v && (
                      <DownloadPopover
                        version={v}
                        type={type}
                        productLabel={productLabel}
                        count={count}
                        onClose={() => setDownloadFor(null)}
                      />
                    )}
                  </div>
                  <button
                    onClick={() => { setComponentsCveFirst(false); setComponentsTab('All'); setComponentsFor(v.v); }}
                    className="inline-flex h-8 items-center gap-1 rounded px-2 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5FAFF)]"
                  >
                    {viewLabel(type)} · {count}
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>

              {/* Connector — the scans that ran in this gap (including the ones that changed
                  nothing). The dotted rule carries the eye from one card to the next. */}
              <div className="relative">
                {/* The rule joins one card to the next, so the last connector has none to draw. */}
                {i < shownVersions.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute bottom-0 left-[7px] top-0 border-l border-dashed border-[color:var(--detail-border,#CBD5E1)]"
                  />
                )}
                <button
                  onClick={() => setRunsPanel({
                    title: v.v === 1 ? 'Scans before v1' : `Scans between v${v.v - 1} and v${v.v}`,
                    subtitle: `${v.runs.length} run${v.runs.length === 1 ? '' : 's'} · the last one produced v${v.v}`,
                    runs: v.runs,
                  })}
                  className="group relative flex w-full items-center gap-2 py-5 pl-6 text-left"
                >
                  {/* White fill breaks the dotted rule so the dot reads as a node on it */}
                  <span className="absolute left-[3px] size-2 flex-shrink-0 rounded-full border border-[color:var(--detail-border,#CBD5E1)] bg-[color:var(--page-background-color,#fff)]" />
                  <span className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">
                    <span className="text-[color:var(--detail-text,#364658)]">{v.gapLabel.split(' ').slice(0, 2).join(' ')}</span>
                    {' '}{v.gapLabel.split(' ').slice(2).join(' ')}
                  </span>
                  <span className="text-[12px] font-medium text-[color:var(--detail-accent,#3D8BD0)] opacity-0 transition-opacity group-hover:opacity-100">View</span>
                </button>
              </div>
              {i === shownVersions.length - 1 && <div className="h-2" />}
            </div>
          ))}

          {/* Retention already removed the versions older than v1 — they sat before it in time,
              so the note closes the rail rather than opening it. */}
          {retention.deleted > 0 && shownVersions.length > 0 && (
            <div className="flex items-center gap-2 border-t border-dashed border-[color:var(--detail-border,#E5E7EB)] pt-3 text-[12px] text-[color:var(--detail-text-faint,#9CA3AF)]">
              <Trash2 size={13} className="flex-shrink-0" />
              <span>
                <span className="font-medium text-[color:var(--detail-text-muted,#7B8FA5)]">{retention.deleted} older version{retention.deleted === 1 ? '' : 's'}</span>
                {' '}deleted by retention — the policy keeps the latest {retention.keepVersions} and removes anything older than {retention.deleteAfterDays} days.
              </span>
            </div>
          )}
        </>
      )}

      {/* Sub-screens */}
      <BomComponentsPanel
        isOpen={componentsFor !== null}
        onClose={() => setComponentsFor(null)}
        endpointId={endpointId}
        hostName={hostName}
        productKey={product?.key ?? OS_PRODUCT_KEY}
        productLabel={productLabel}
        type={type}
        version={componentsFor ?? 0}
        format="CycloneDX 1.6"
        cveFirst={componentsCveFirst}
        initialTab={componentsTab}
      />
      <BomScanPathsPanel
        isOpen={showPaths}
        onClose={() => setShowPaths(false)}
        endpointId={endpointId}
        hostName={hostName}
        products={products}
        onProductsChange={(next) => {
          setProducts(next);
          // Follow the default scope if it moved, or if the selected product was deleted.
          if (!next.some((p) => p.key === productKey)) setProductKey(defaultKey(next));
          else {
            const movedDefault = next.find((p) => p.isDefault);
            if (movedDefault && !record.products.find((p) => p.key === movedDefault.key)?.isDefault) setProductKey(movedDefault.key);
          }
        }}
      />
      <BomCompareVersionsPanel
        isOpen={showCompare}
        onClose={() => setShowCompare(false)}
        endpointId={endpointId}
        hostName={hostName}
        products={products}
        productKey={product?.key ?? OS_PRODUCT_KEY}
        type={type}
      />
      <BomScanRunsPanel
        isOpen={!!runsPanel}
        onClose={() => setRunsPanel(null)}
        title={runsPanel?.title ?? ''}
        subtitle={runsPanel?.subtitle ?? ''}
        runs={runsPanel?.runs ?? []}
      />
    </div>
  );
}

/** BOM Info group for the endpoint's right-hand properties rail — the facts a compliance
 *  reviewer asks for (format, freshness, signature, CMDB linkage). */
export function BomInfoPanel({ endpointId }: { endpointId: string }) {
  const record = bomForEndpoint(endpointId);
  const product = record.products[0];
  if (!product) return null;
  const versions = bomVersions(endpointId, product.key, 'SBOM');
  const current = versions.find((v) => v.state === 'Current');
  const rows: [string, React.ReactNode][] = [
    ['Format', 'CycloneDX 1.6'],
    ['Generated', record.lastGenerated ?? '—'],
    ['BOM version', current ? `v${current.v} · living SBOM` : '—'],
    ['Components', String(componentCount(endpointId, product.key, 'SBOM'))],
    ['Signed', <span className="inline-flex items-center gap-1 text-[color:var(--green-60,#22A06B)]">cosign <Check size={13} /></span>],
  ];
  return (
    <div className="rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] p-4">
      <div className="flex items-center gap-2">
        <Layers size={16} className="text-[color:var(--detail-text-muted,#7B8FA5)]" />
        <h4 className="text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">BOM Info</h4>
      </div>
      <p className="mt-1 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{product.name}{product.version ? ` ${product.version}` : ''} · SBOM</p>
      <div className="mt-3 space-y-2.5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-start justify-between gap-3">
            <span className="text-[13px] text-[color:var(--detail-text-muted,#7B8FA5)]">{k}</span>
            <span className="text-right text-[13px] font-medium text-[color:var(--detail-text,#364658)]">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
