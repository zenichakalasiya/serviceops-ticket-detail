/* BOM — the version rail's date search (field → operator → value) and a version's download popover. */
import { useState } from 'react';
import { CalendarDays, Check, ChevronRight, Download, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { DateField } from '../DateField';
import { BOM_FORMATS } from './bomStore';
import type { BomType, BomVersion } from './bomStore';

interface DownloadPopoverProps {
  version: BomVersion;
  type: BomType;
  productLabel: string;
  count: number;
  onClose: () => void;
}

/** Format picker — a BOM is generated as CycloneDX; an SBOM can be converted to SPDX on export. */
export function DownloadPopover({ version, type, productLabel, count, onClose }: DownloadPopoverProps) {
  const [format, setFormat] = useState(BOM_FORMATS[type]);
  const OPTIONS = [
    { id: BOM_FORMATS[type], note: 'OWASP standard · what this BOM was generated as' },
    ...(type === 'SBOM' ? [{ id: 'SPDX 2.3', note: 'Linux Foundation standard · converted on export' }] : []),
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
                {format === o.id && <span className="size-2 rounded-full bg-[color:var(--avatar-technician-bg,#3D8BD0)]" />}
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

export function VersionDateSearch({ value, onChange }: { value: DateFilter; onChange: (f: DateFilter) => void }) {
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
                <DateField value={d1} onChange={setD1} className={dateInput} />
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
                  <DateField value={d1} onChange={setD1} className={dateInput} />
                  <span className="text-[12px] text-[color:var(--detail-text-faint,#9CA3AF)]">to</span>
                  <DateField value={d2} onChange={setD2} className={dateInput} />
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

/** The versions a date filter leaves. "is within" counts back from the NEWEST version, so demo data never ages out of its
 *  own filter; "before" and "after" leave the named day itself out. */
export function versionsIn(versions: BomVersion[], f: DateFilter): BomVersion[] {
  if (f.kind === 'all' || !versions.length) return versions;
  const at = (v: BomVersion) => parseStamp(v.generatedAt).getTime();
  const dayEnd = (d: string) => localDay(d) + 86399999;
  switch (f.kind) {
    case 'within': { const from = at(versions[0]) - f.days * 864e5; return versions.filter((v) => at(v) >= from); }
    case 'before': return versions.filter((v) => at(v) < localDay(f.date));
    case 'after': return versions.filter((v) => at(v) > dayEnd(f.date));
    case 'between': { const from = f.from ? localDay(f.from) : -Infinity, to = f.to ? dayEnd(f.to) : Infinity; return versions.filter((v) => at(v) >= from && at(v) <= to); }
  }
}
