/* BOM — uploading files: one row per BOM type (SBOM, CBOM, AI BOM), each reading its file in the browser. Used by Add
 * Application (Ingest) and by the application page's Ingest drawer. */
import { useRef, useState } from 'react';
import { AlertCircle, Check, Layers, Loader2, Lock, Sparkles, X } from 'lucide-react';
import { BOM_TYPES, checkBomFile, itemNoun, readBomFile } from './bomStore';
import type { BomType, FileSlot } from './bomStore';
import { body, linkBtn, muted } from './BomUi';

export const TYPE_ICON = { SBOM: Layers, CBOM: Lock, 'AI BOM': Sparkles } as const;
type Slots = Record<BomType, FileSlot>;
const empty = (): Slots => ({ SBOM: { status: 'empty' }, CBOM: { status: 'empty' }, 'AI BOM': { status: 'empty' } });

/** The three upload slots and what they add up to. `check` is the host's extra test on a readable file. */
export function useBomFiles(check: (t: BomType, s: FileSlot) => FileSlot = (_t, s) => s) {
  const [slots, setSlots] = useState<Slots>(empty);
  const turn = useRef<Record<BomType, number>>({ SBOM: 0, CBOM: 0, 'AI BOM': 0 });
  const put = (t: BomType, s: FileSlot) => setSlots((v) => ({ ...v, [t]: s }));
  const pick = async (t: BomType, f?: File) => {
    if (!f) return;
    const mine = ++turn.current[t];
    put(t, { status: 'reading', file: f.name });
    const s = check(t, await readBomFile(t, f));
    /* A slow file must not overwrite the one chosen after it. */
    if (turn.current[t] === mine) put(t, s);
  };
  const remove = (t: BomType) => { turn.current[t]++; put(t, { status: 'empty' }); };
  /** A CBOM dropped on the SBOM row moves to its own row instead of being refused. */
  const move = (t: BomType) => {
    const s = slots[t];
    if (s.status !== 'error' || !s.result) return;
    const to = s.result.kind;
    turn.current[t]++; turn.current[to]++;
    setSlots((v) => ({ ...v, [t]: { status: 'empty' }, [to]: check(to, checkBomFile(to, s.result, s.file!)) }));
  };
  const of = (status: FileSlot['status']) => BOM_TYPES.map((b) => b.type).filter((t) => slots[t].status === status);
  return { slots, pick, remove, move, ok: of('ok'), bad: of('error'), reading: of('reading'), reset: () => setSlots(empty()) };
}
export type BomFiles = ReturnType<typeof useBomFiles>;

export function BomFileRows({ files, locked, note, pickLabel, focus }: {
  files: BomFiles; locked?: boolean;
  /** A line above a row (its current version). */ note?: (t: BomType) => React.ReactNode;
  pickLabel?: (t: BomType) => string; /** the row the drawer was opened for */ focus?: BomType | null;
}) {
  const input = useRef<HTMLInputElement>(null);
  const target = useRef<BomType | null>(null);
  const [drag, setDrag] = useState<BomType | null>(null);
  const browse = (t: BomType) => { target.current = t; input.current?.click(); };
  return (
    <>
      <div className="space-y-3">
        {BOM_TYPES.map(({ type, what, fmt }) => {
          const s = files.slots[type];
          const Icon = TYPE_ICON[type];
          const moveTo = s.status === 'error' && s.result && files.slots[s.result.kind].status !== 'ok' ? s.result.kind : null;
          const look = drag === type ? 'border-dashed border-[color:var(--focus-color,#3D8BD0)] bg-[color:var(--detail-surface,#F5FAFF)]'
            : s.status === 'error' ? 'border-solid border-[color:var(--red-50,#F25C4E)]'
            : s.status === 'empty' ? `border-dashed ${focus === type ? 'border-[color:var(--focus-color,#3D8BD0)]' : 'border-[color:var(--border-color-hover,#CBD5E1)]'}`
            : 'border-solid border-[color:var(--detail-border,#DFE5ED)]';
          return (
            <div key={type}>
              {note && <div className="mb-1.5">{note(type)}</div>}
              <div data-slot={type}
                onDragOver={(e) => { if (locked) return; e.preventDefault(); setDrag(type); }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrag(null); }}
                onDrop={(e) => { if (locked) return; e.preventDefault(); setDrag(null); void files.pick(type, e.dataTransfer.files?.[0]); }}
                className={`flex items-center gap-3 rounded-lg border px-3.5 py-3 transition-colors ${look}`}>
                <Icon size={18} className={`flex-shrink-0 ${muted}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[13px] font-semibold ${body}`}>{type}</span>
                    {s.status === 'reading' && <span className={`inline-flex items-center gap-1 text-[12px] ${muted}`}><Loader2 size={12} className="animate-spin" />Reading…</span>}
                    {s.status === 'ok' && <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[color:var(--detail-tag-success-text,#22A06B)]"><Check size={12} />{s.format} · {s.count!.toLocaleString()} {s.unit ?? itemNoun(type, s.count!)}</span>}
                    {s.status === 'error' && <span className="text-[12px] font-medium text-[color:var(--detail-tag-danger-text,#DC2626)]">Can’t use this file</span>}
                  </div>
                  {s.status === 'empty'
                    ? <p className={`mt-0.5 text-[12px] ${muted}`}>{what} · {fmt}</p>
                    : <p className={`mt-0.5 truncate text-[12px] ${body}`} title={s.file}>{s.file}</p>}
                  {s.status === 'error' && <p role="alert" className="mt-1 flex items-start gap-1.5 text-[12px] text-[color:var(--detail-tag-danger-text,#B42318)]"><AlertCircle size={13} className="mt-px flex-shrink-0" />{s.message}</p>}
                </div>
                {!locked && s.status !== 'reading' && (
                  <div className="flex flex-shrink-0 items-center gap-3">
                    {moveTo && <button type="button" onClick={() => files.move(type)} className={linkBtn}>Move to {moveTo}</button>}
                    <button type="button" onClick={() => browse(type)} className={linkBtn}>
                      {s.status === 'ok' ? 'Replace' : s.status === 'error' ? 'Choose another' : pickLabel?.(type) ?? 'Choose file'}
                    </button>
                    {s.status !== 'empty' && <button type="button" aria-label={`Remove ${type} file`} title="Remove" onClick={() => files.remove(type)} className={`flex size-7 items-center justify-center rounded hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] ${muted}`}><X size={15} /></button>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <input ref={input} type="file" accept=".json,.xml,.spdx,.cdx,application/json,text/xml" className="hidden"
        onChange={(e) => { const t = target.current, f = e.target.files?.[0]; e.target.value = ''; if (t) void files.pick(t, f); }} />
    </>
  );
}
