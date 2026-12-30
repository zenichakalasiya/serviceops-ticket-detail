import { StatusPill } from './columnLooks';
import { useRef, useState } from 'react';
import type { DragEvent } from 'react';
import {
  X, Paperclip, Trash2, UploadCloud, Pause, Play, Square, CheckCircle2, AlertCircle, RotateCcw,
} from 'lucide-react';
import { formatBytes, formatEta, UPLOAD_GUIDELINES, validateIso } from './osUpgradeData';
import type { OsImage, OsUploadStatus } from './osUpgradeData';

/* The ISO uploader popup — used by the LISTING, where a row has nowhere inline to put a picker.
 *
 * A 5 GB ISO takes minutes, so the transfer must survive the popup being dismissed. Minimising or
 * closing simply CLOSES it: the listing row then carries the upload (progress in its Status cell,
 * pause/stop in its actions), rather than a panel floating over the page. The popup is just a
 * bigger view of one job, never the source of truth. */

export type JobStatus = 'uploading' | 'paused' | 'done' | 'failed';

export interface UploadJob {
  jobId: string;
  imageId: string;
  /** Shown under the file name in the dock, so a minimised upload still says what it is for. */
  imageName: string;
  file: File;
  fileName: string;
  fileSize: number;
  loaded: number;
  status: JobStatus;
  error?: string;
  /** Simulated bytes per second. */
  rate: number;
  /** Fraction at which this transfer is scripted to fail — see startJob(). */
  failAt?: number;
}

export const jobPct = (j: UploadJob) => (j.fileSize ? Math.min(100, (j.loaded / j.fileSize) * 100) : 0);

/** One colour per upload state, shared by the listing column, the detail header and the activity
 *  panel — so the same state never renders two different ways. */
export const UPLOAD_TONE: Record<OsUploadStatus, { fg: string; bg: string; dot: string }> = {
  'Uploaded': { fg: 'var(--detail-tag-success-text,#22A06B)', bg: 'var(--detail-tag-success-bg,#ECFDF3)', dot: 'var(--detail-tag-success-text,#22C55E)' },
  'In Progress': { fg: 'var(--detail-accent,#3D8BD0)', bg: 'var(--detail-pill-bg,#EBF5FF)', dot: 'var(--blue-40,#3D8BD0)' },
  'Paused': { fg: 'var(--detail-tag-warning-text,#B45309)', bg: 'var(--detail-tag-warning-bg,#FFFAEB)', dot: 'var(--detail-tag-warning-text,#F59E0B)' },
  'Failed': { fg: 'var(--detail-tag-danger-text,#DC2626)', bg: 'var(--detail-tag-danger-bg,#FEF3F2)', dot: 'var(--detail-tag-danger-text,#EF4444)' },
  'Cancelled': { fg: 'var(--detail-text-secondary,#64748B)', bg: 'var(--detail-segment-active-bg,#F1F5F9)', dot: '#94A3B8' },
  'Not Uploaded': { fg: 'var(--detail-text-secondary,#64748B)', bg: 'var(--detail-segment-active-bg,#F1F5F9)', dot: '#CBD5E1' },
};

const PILL_TONE: Record<OsUploadStatus, string> = {
  'Uploaded': 'var(--green-50,#10B981)', 'In Progress': 'var(--status-progress,var(--blue-50,#3D8BD0))', 'Paused': 'var(--orange-50,#F97316)',
  'Failed': 'var(--red-60,#EF4444)', 'Cancelled': 'var(--pal-neutral-80,#6B7280)', 'Not Uploaded': 'var(--pal-neutral-80,#6B7280)',
};

export function UploadStatusPill({ status }: { status: OsUploadStatus }) {
  const t = UPLOAD_TONE[status];
  return (
    <>
      <span data-tf-hide="" className="inline-block whitespace-nowrap rounded-sm px-2 py-0.5 text-[12px] font-medium" style={{ color: t.fg, backgroundColor: t.bg }}>
        {status}
      </span>
      {/* Theme Final: the approved status pill, tinted tile + dot (Zeni, 28 Dec 2026). */}
      <span data-tf-only=""><StatusPill label={status} color={PILL_TONE[status]} /></span>
    </>
  );
}

const btnSecondary = 'inline-flex h-8 items-center gap-1.5 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] font-medium text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]';
const btnPrimary = 'inline-flex h-8 items-center gap-1.5 rounded bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] px-3 text-[13px] font-medium text-[color:var(--on-fill,#fff)] transition-colors hover:bg-[color:var(--primary-button-hover-bg,#3479b5)] hover:[--on-fill:var(--primary-button-text,#fff)] disabled:cursor-not-allowed disabled:bg-[color:var(--border-color-hover,#CBD5E1)]';
const iconBtn = 'flex size-8 items-center justify-center rounded text-[color:var(--detail-text-muted,#7B8FA5)] transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] hover:text-[color:var(--detail-text,#364658)]';

function ProgressBar({ pct, tone }: { pct: number; tone: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[color:var(--detail-segment-active-bg,#EEF2F6)]">
      <div className="h-full rounded-full transition-[width] duration-300 ease-linear" style={{ width: `${pct}%`, backgroundColor: tone }} />
    </div>
  );
}

/** File name + size chip — the same row the popup and the dock both need. */
function FileChip({ name, size, onRemove }: { name: string; size: string; onRemove?: () => void }) {
  return (
    <div className="flex items-center gap-2.5 rounded border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] px-3 py-2.5">
      <span className="flex size-8 flex-shrink-0 items-center justify-center rounded bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]"><Paperclip size={15} /></span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-medium text-[color:var(--detail-text,#364658)]" title={name}>{name}</div>
        <div className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{size}</div>
      </div>
      {onRemove && (
        <button onClick={onRemove} title="Remove file" className="flex size-8 flex-shrink-0 items-center justify-center rounded text-[color:var(--detail-tag-danger-text,#EF4444)] transition-colors hover:bg-[color:var(--detail-tag-danger-bg,#FEF3F2)]">
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
}

// ── Upload ISO popup ───────────────────────────────────────────────────────

interface UploadIsoModalProps {
  image: OsImage;
  /** The transfer for this image, if one is already running. */
  job?: UploadJob;
  onClose: () => void;
  onMinimize: () => void;
  onStart: (file: File) => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onRetry: () => void;
  /** Throws the failed transfer away so the popup returns to the file picker. */
  onDiscard: () => void;
}

export function UploadIsoModal({ image, job, onClose, onMinimize, onStart, onPause, onResume, onStop, onRetry, onDiscard }: UploadIsoModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const active = job && (job.status === 'uploading' || job.status === 'paused');
  const pct = job ? jobPct(job) : 0;

  const take = (picked: File | undefined) => {
    if (!picked) return;
    const problem = validateIso(picked);
    setError(problem);
    setFile(problem ? null : picked);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    take(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-full w-[620px] max-w-full flex-col overflow-hidden rounded-lg bg-[color:var(--page-background-color,#fff)] shadow-xl">
        {/* Header — minimise then close, the same order and glyphs as the detail drawers */}
        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--detail-border,#DFE5ED)] px-5 py-3">
          <div className="min-w-0">
            <h3 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Upload ISO</h3>
            <p className="mt-0.5 truncate text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{image.id} · {image.title}</p>
          </div>
          <div className="flex flex-shrink-0 items-center">
            {job && (
              <button onClick={onMinimize} title="Minimize — track the upload from the list" className={iconBtn}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14" /></svg>
              </button>
            )}
            <button onClick={onClose} title={active ? 'Close — track the upload from the list' : 'Close'} className={iconBtn}><X size={18} /></button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <div className="mb-1.5 text-[13px] font-medium text-[color:var(--detail-text,#364658)]">Upload File <span className="text-[color:var(--detail-tag-danger-text,#DC2626)]">*</span></div>

          {/* 1 — nothing in flight: pick a file */}
          {!job && !file && (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`flex flex-col items-center justify-center gap-2 rounded border border-dashed px-4 py-7 transition-colors ${
                dragging ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-surface,#F5FAFF)]' : 'border-[color:var(--detail-border,#CBD5E1)] bg-[color:var(--detail-surface,#F9FAFB)]'
              }`}
            >
              <UploadCloud size={22} className="text-[color:var(--detail-text-faint,#9CA3AF)]" />
              <div className="text-[13px] text-[color:var(--detail-text-secondary,#64748B)]">Choose files (or) Drop here</div>
              <button onClick={() => inputRef.current?.click()} className={btnSecondary}>Browse</button>
              <input ref={inputRef} type="file" accept=".iso" className="hidden" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
            </div>
          )}

          {/* 2 — a file is chosen but not sent yet */}
          {!job && file && <FileChip name={file.name} size={formatBytes(file.size)} onRemove={() => { setFile(null); setError(null); }} />}

          {error && (
            <div className="mt-2 flex items-start gap-2 rounded border border-[color:var(--red-05,#FEE4E2)] bg-[color:var(--detail-surface,#FFFBFA)] px-3 py-2 text-[12px] text-[color:var(--detail-tag-danger-text,#DC2626)]">
              <AlertCircle size={14} className="mt-px flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 3 — in flight, paused, done or failed */}
          {job && (
            <div className="rounded border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] px-3.5 py-3">
              <div className="flex items-center gap-2.5">
                <span className={`flex size-8 flex-shrink-0 items-center justify-center rounded ${
                  job.status === 'done' ? 'bg-[color:var(--detail-tag-success-bg,#ECFDF3)] text-[color:var(--detail-tag-success-text,#22A06B)]' : job.status === 'failed' ? 'bg-[color:var(--detail-tag-danger-bg,#FEF3F2)] text-[color:var(--detail-tag-danger-text,#DC2626)]' : 'bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-accent,#3D8BD0)]'
                }`}>
                  {job.status === 'done' ? <CheckCircle2 size={16} /> : job.status === 'failed' ? <AlertCircle size={16} /> : <Paperclip size={15} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium text-[color:var(--detail-text,#364658)]" title={job.fileName}>{job.fileName}</div>
                  <div className="text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">
                    {job.status === 'done'
                      ? `${formatBytes(job.fileSize)} · upload complete`
                      : job.status === 'failed'
                        ? `${formatBytes(job.loaded)} of ${formatBytes(job.fileSize)} transferred`
                        : `${formatBytes(job.loaded)} of ${formatBytes(job.fileSize)} · ${job.status === 'paused' ? 'Paused' : formatEta((job.fileSize - job.loaded) / Math.max(job.rate, 1))}`}
                  </div>
                </div>
                <span className={`flex-shrink-0 text-[13px] font-semibold tabular-nums ${
                  job.status === 'failed' ? 'text-[color:var(--detail-tag-danger-text,#DC2626)]' : job.status === 'done' ? 'text-[color:var(--green-60,#22A06B)]' : 'text-[color:var(--detail-text,#364658)]'
                }`}>{Math.round(pct)}%</span>
              </div>

              <div className="mt-2.5">
                <ProgressBar pct={pct} tone={job.status === 'failed' ? 'var(--red-60,#EF4444)' : job.status === 'done' ? 'var(--green-50,#22C55E)' : job.status === 'paused' ? 'var(--yellow-60,#F59E0B)' : 'var(--blue-40,#3D8BD0)'} />
              </div>

              {job.status === 'failed' && job.error && (
                <div className="mt-2.5 flex items-start gap-2 rounded border border-[color:var(--red-05,#FEE4E2)] bg-[color:var(--detail-surface,#FFFBFA)] px-3 py-2 text-[12px] text-[color:var(--detail-tag-danger-text,#DC2626)]">
                  <AlertCircle size={14} className="mt-px flex-shrink-0" />
                  <span>{job.error}</span>
                </div>
              )}

              {/* Transfer controls — pause/resume and stop, the reason this popup can be left alone */}
              <div className="mt-3 flex items-center gap-2">
                {active && (
                  <>
                    <button onClick={job.status === 'paused' ? onResume : onPause} className={btnSecondary}>
                      {job.status === 'paused' ? <><Play size={14} /> Resume</> : <><Pause size={14} /> Pause</>}
                    </button>
                    <button onClick={onStop} className="inline-flex h-8 items-center gap-1.5 rounded border border-[color:var(--red-05,#FEE4E2)] bg-[color:var(--page-background-color,#fff)] px-3 text-[13px] font-medium text-[color:var(--detail-tag-danger-text,#DC2626)] transition-colors hover:bg-[color:var(--detail-tag-danger-bg,#FEF3F2)]">
                      <Square size={13} /> Stop
                    </button>
                    <span className="ml-auto text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">Close this — the list keeps showing progress</span>
                  </>
                )}
                {job.status === 'failed' && (
                  <>
                    <button onClick={onRetry} className={btnPrimary}><RotateCcw size={14} /> Retry upload</button>
                    <button onClick={onDiscard} className={btnSecondary}>Choose another file</button>
                  </>
                )}
                {job.status === 'done' && (
                  <span className="inline-flex items-center gap-1.5 text-[13px] text-[color:var(--green-60,#22A06B)]"><CheckCircle2 size={15} /> {image.id} is ready to deploy</span>
                )}
              </div>
            </div>
          )}

          {/* Primary action — only before the transfer starts; afterwards the controls above own it */}
          {!job && (
            <div className="mt-3 flex justify-end">
              <button disabled={!file} onClick={() => file && onStart(file)} className={btnPrimary}><UploadCloud size={15} /> Upload</button>
            </div>
          )}
          {job?.status === 'done' && (
            <div className="mt-3 flex justify-end">
              <button onClick={onClose} className={btnPrimary}>Done</button>
            </div>
          )}

          <div className="mt-5">
            <div className="text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Upload Guidelines</div>
            <ul className="mt-2 space-y-1.5">
              {UPLOAD_GUIDELINES.map((g) => (
                <li key={g} className="flex gap-2 text-[13px] leading-[1.5] text-[color:var(--detail-text-secondary,#64748B)]">
                  <span className="mt-[7px] size-1 flex-shrink-0 rounded-full bg-[color:var(--border-color-hover,#CBD5E1)]" />
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
