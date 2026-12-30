/* Theme Final tweak panel (Zeni, 14 Dec 2026): a slim tab beside the left menu at mid-height that opens a bottom-left panel (moved from the bottom right on 21 Dec 2026, so the AI pill can take that corner on records), shown only on Theme Final, to compare looks
 * that are still open. The choices live in tfTweaks.ts. Avatar, left-panel and SLA looks are attributes on <html>
 * that src/styles/theme-final.css answers (rules in scripts/theme-final/gen.cjs); the column looks are read by
 * columnLooks.tsx. Remove this file and the store once the looks are decided. */
import { useEffect, useState } from 'react';
import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useAppPalette, useAppTheme } from './appTheme';
import { TWEAKS, resetTweaks, setTweak, useTweaks } from './tfTweaks';

export function ThemeFinalTweaks() {
  const palette = useAppPalette(); const theme = useAppTheme(); const t = useTweaks();
  const [open, setOpen] = useState(false);
  /* Only when Theme Final is the CHOSEN theme — not on the BOM pages, which wear it by force (Zeni, 21 Dec 2026). */
  const on = palette === 'theme-final';
  useEffect(() => {
    const el = document.documentElement;
    for (const k of ['aituck', 'ptrack', 'seg', 'segl', 'akpi', 'noteact', 'noteactl', 'canvasd', 'canvasl', 'cnode', 'dswitch', 'lscore', 'pbar', 'switchbg', 'base', 'accent', 'avatar', 'rail', 'sla', 'head', 'row', 'idpill', 'pages', 'adminov', 'ctrl', 'tip', 'layer', 'toast', 'nbpop', 'topbar', 'props', 'aicard', 'aibanner', 'ghead', 'wcard', 'toolbar', 'tabcard', 'lightpill', 'lightav', 'lghead', 'veil', 'lvlhover', 'aibtn', 'lfield', 'ddim', 'lwhead'] as const) { if (on) el.setAttribute('data-tf-' + k, t[k]); else el.removeAttribute('data-tf-' + k); }
  }, [on, t]);
  if (!on) return null;
  const chip = 'h-7 rounded border px-2 text-[12px] transition-colors';
  const row = (x: (typeof TWEAKS)[number]) => (
    <div key={x.key}>
      <div className="mb-1.5 text-[12px] font-medium text-[color:var(--detail-text,#364658)]">{x.label}</div>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={x.label}>
        {x.options.map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={t[x.key] === v} onClick={() => setTweak(x.key, v)}
            className={`${chip} ${t[x.key] === v
              ? 'border-[color:var(--primary-button-bg,#3D8BD0)] bg-[color:var(--primary-button-bg,#3D8BD0)] text-[color:var(--primary-button-text,#fff)]'
              : 'border-[color:var(--default-button-border,#DFE5ED)] text-[color:var(--detail-text-secondary,#6B7280)] hover:bg-[color:var(--dropdown-hover-background,#F3F4F6)]'}`}>{l}</button>
        ))}
      </div>
      {x.note && <div className="mt-1 text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">{x.note}</div>}
    </div>
  );
  const head = (s: string) => <div className="text-[11px] font-semibold uppercase tracking-wider text-[color:var(--detail-text-muted,#7B8FA5)]">{s}</div>;
  const general = TWEAKS.filter((x) => x.options.length > 1 && ['aidock', 'refid', 'base', 'accent', 'avatar', 'rail'].includes(x.key) && (!x.darkOnly || theme === 'dark'));
  /* A decided look has one option left, so there is nothing to choose. */
  const columns = TWEAKS.filter((x) => x.options.length > 1 && !['aidock', 'refid', 'base', 'accent', 'avatar', 'rail'].includes(x.key));
  return (
    <div className={`fixed z-[10300] text-[13px] ${open ? "bottom-4 left-[66px]" : "left-[54px] top-1/2 -translate-y-1/2"}`} style={{ color: "var(--detail-text,#364658)" }}>
      {open ? (
        <div className="flex max-h-[min(76vh,720px)] w-[360px] flex-col rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] shadow-xl">
          <div className="flex items-center justify-between px-4 pb-2 pt-3">
            <span className="text-[13px] font-semibold">Theme Final tweaks</span>
            <span className="flex items-center gap-1">
              <button type="button" title="Reset all" aria-label="Reset all tweaks" onClick={resetTweaks} className="flex size-7 items-center justify-center rounded hover:bg-[color:var(--dropdown-hover-background,#F3F4F6)]"><RotateCcw size={13} /></button>
              <button type="button" aria-label="Close tweaks" onClick={() => setOpen(false)} className="flex size-7 items-center justify-center rounded hover:bg-[color:var(--dropdown-hover-background,#F3F4F6)]"><X size={14} /></button>
            </span>
          </div>
          <div className="flex flex-col gap-3.5 overflow-y-auto px-4 pb-4">
            {head('Colour, people and layout')}
            {general.map(row)}
            {head('Listing columns')}
            {columns.map(row)}
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setOpen(true)} title="Theme Final tweaks" aria-label="Open Theme Final tweaks" className="flex h-11 w-6 items-center justify-center rounded-r-md border border-l-0 border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] shadow-md hover:bg-[color:var(--dropdown-hover-background,#F3F4F6)]">
          <SlidersHorizontal size={13} />
        </button>
      )}
    </div>
  );
}
