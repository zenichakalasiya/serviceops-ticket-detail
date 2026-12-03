import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConflictArt, RuleCheckArt } from './FormRuleRelatedView';
import { PLAY_ICON_COLOR, PLAY_ICON_PATH, PlayIcon, NoFieldRulesArt, ReverseActionArt, SimilarRuleArt } from './FormRuleArt';
import { GUIDE_CHAPTERS } from './FormRuleGuide';
import { NO_FIELD_RULES_LAYERS, type ArtLayer } from './noFieldRulesArt';
import { animatedSvg, slideGif, slideLength } from './formRuleGuideExport';
import { useAppPalette, useAppTheme } from './appTheme';

/**
 * Form Rule illustrations — #/admin/request-form-rules/illustrations (Zeni, 19 Oct 2026).
 * The four pictures the rule check popups and the Form Rules Guide draw, for handing to developers:
 * download SVG, download PNG at 2x, or copy the SVG code. Opened from the icon beside Cancel in the
 * rule editor's header.
 *
 * Every preview IS the live component, and every file is built from the rendered <svg>, so a download
 * can never differ from the screen. Each file carries the background the picture sits on in the
 * product (Zeni: "as shown on screen"). Captions are not part of the drawings.
 */

type Item = {
  id: string;
  name: string;
  usedIn: string;
  bg: string;
  /** Room around the drawing, as the guide's example block gives it (px). */
  pad: number;
  /** The file's size in px, padding included. */
  size: string;
  art: React.ReactNode;
  /** A flattened drawing: one path per colour, each with its own Copy path (dev handoff). */
  layers?: ArtLayer[];
};

const ITEMS: Item[] = [
  { id: 'similar-rules-popup', name: 'Similar rules', usedIn: 'Similar rules popup (summary card)', bg: '#F4F6FA', pad: 0, size: '320 × 112', art: <RuleCheckArt conflicts={false} similar /> },
  { id: 'conflict', name: 'Conflict', usedIn: 'Conflicts popup and the guide’s Conflict example', bg: '#F4F6FA', pad: 0, size: '300 × 112', art: <ConflictArt /> },
  { id: 'similar-rule-example', name: 'Similar rule example', usedIn: 'Form Rules Guide › Similar Rule', bg: '#FFFFFF', pad: 12, size: '464 × 102', art: <SimilarRuleArt /> },
  { id: 'reverse-action-example', name: 'Reverse action example', usedIn: 'Form Rules Guide › Reverse Action', bg: '#FFFFFF', pad: 12, size: '464 × 102', art: <ReverseActionArt /> },
  { id: 'no-field-rules', name: 'No rules on a field (empty state)', usedIn: 'Form Builder › Show Rules sidebar', bg: '#FFFFFF', pad: 0, size: '220 × 132', art: <NoFieldRulesArt className="block h-auto w-full" />, layers: NO_FIELD_RULES_LAYERS },
];

const FONT = "Inter, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

/** A standalone SVG file from the rendered drawing: real size, the product font named, its background. */
function buildSvg(svg: SVGSVGElement, bg: string, pad = 0) {
  const c = svg.cloneNode(true) as SVGSVGElement;
  const [, , vw, vh] = (svg.getAttribute('viewBox') ?? '0 0 0 0').split(/\s+/).map(Number);
  const w = vw + pad * 2, h = vh + pad * 2;
  c.setAttribute('viewBox', `${-pad} ${-pad} ${w} ${h}`);
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  c.setAttribute('width', String(w));
  c.setAttribute('height', String(h));
  c.setAttribute('font-family', FONT);
  c.removeAttribute('class');
  c.removeAttribute('aria-hidden');
  const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  rect.setAttribute('x', String(-pad));
  rect.setAttribute('y', String(-pad));
  rect.setAttribute('width', String(w));
  rect.setAttribute('height', String(h));
  rect.setAttribute('fill', bg);
  const defs = c.querySelector('defs');
  c.insertBefore(rect, defs ? defs.nextSibling : c.firstChild);
  return { node: c, w, h, markup: new XMLSerializer().serializeToString(c) };
}

/* An <img> cannot reach the page's web fonts, so the PNG would fall back to Arial and the text would
   spill out of its boxes. The PNG copy embeds Inter, cut down to just the characters drawn. */
async function embedInter(node: SVGSVGElement) {
  const chars = Array.from(new Set(node.textContent ?? '')).join('');
  if (!chars.trim()) return;
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&text=${encodeURIComponent(chars)}`)).text();
  const faces = await Promise.all(css.split('@font-face').slice(1).map(async (block) => {
    const url = /url\(([^)]+)\)/.exec(block)?.[1];
    const weight = /font-weight:\s*(\d+)/.exec(block)?.[1] ?? '400';
    if (!url) return '';
    const blob = await (await fetch(url)).blob();
    const data = await new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(blob); });
    return `@font-face{font-family:'Inter';font-weight:${weight};src:url(${data});}`;
  }));
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = faces.join('');
  node.insertBefore(style, node.firstChild);
}

function save(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function downloadPng(svg: SVGSVGElement, bg: string, pad: number, name: string, scale = 2) {
  const { node, w, h } = buildSvg(svg, bg, pad);
  try { await embedInter(node); } catch { /* offline: falls back to a system font */ }
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(node)], { type: 'image/svg+xml' }));
  const img = new Image();
  await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(); img.src = url; });
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(url);
  canvas.toBlob((b) => b && save(b, name), 'image/png');
}

const BTN = 'inline-flex h-8 items-center gap-1.5 rounded border border-[#DFE5ED] bg-white px-3 text-[12px] font-medium text-[#364658] transition-colors hover:border-[#CBD5E1] hover:bg-[#F9FAFB]';

function IllustrationCard({ item }: { item: Item }) {
  const box = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const svg = () => box.current?.querySelector('svg') as SVGSVGElement | null;
  const file = `form-rule-${item.id}`;

  const onSvg = () => { const s = svg(); if (s) save(new Blob([buildSvg(s, item.bg, item.pad).markup], { type: 'image/svg+xml' }), `${file}.svg`); };
  const onPng = (scale: number) => { const s = svg(); if (s) downloadPng(s, item.bg, item.pad, scale === 1 ? `${file}.png` : `${file}@2x.png`, scale).catch(() => toast.error('Could not make the PNG')); };
  const onCopy = async () => {
    const s = svg(); if (!s) return;
    try {
      await navigator.clipboard.writeText(buildSvg(s, item.bg, item.pad).markup);
      setCopied(true); toast.success('SVG code copied');
      setTimeout(() => setCopied(false), 1600);
    } catch { toast.error('Could not copy — your browser blocked the clipboard'); }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-[#E5E9F0] bg-white">
      <div className="flex min-h-[200px] items-center justify-center border-b border-[#E5E9F0] p-6" style={{ background: item.bg === '#FFFFFF' ? '#F9FAFB' : '#FFFFFF' }}>
        <div ref={box} className="w-full max-w-[460px] overflow-hidden rounded-lg border border-[#E5E9F0]" style={{ background: item.bg }}>
          <div style={{ padding: item.pad }}>{item.art}</div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold text-[#1D2A3E]">{item.name}</div>
          <div className="mt-0.5 text-[12px] text-[#64748B]">{item.usedIn}</div>
          <div className="mt-0.5 text-[11px] text-[#94A3B8]">{item.size} px · background {item.bg}</div>
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          <button type="button" onClick={onSvg} className={BTN}><Download size={14} /> SVG</button>
          {item.layers && <button type="button" onClick={() => onPng(1)} className={BTN}><Download size={14} /> PNG</button>}
          <button type="button" onClick={() => onPng(2)} className={BTN}><Download size={14} /> PNG @2x</button>
          <button type="button" onClick={onCopy} className={BTN}>{copied ? <Check size={14} className="text-[#16A34A]" /> : <Copy size={14} />} Copy SVG</button>
        </div>
      </div>
      {item.layers && <LayerList layers={item.layers} />}
    </div>
  );
}

/** A flattened drawing's layers: one path per colour, each copyable on its own (Zeni, 2 Dec 2026). */
function LayerList({ layers }: { layers: ArtLayer[] }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (l: ArtLayer) => {
    try { await navigator.clipboard.writeText(l.d); setCopied(l.id); toast.success(`${l.name}: path copied`); setTimeout(() => setCopied((c) => (c === l.id ? null : c)), 1600); }
    catch { toast.error('Could not copy — your browser blocked the clipboard'); }
  };
  return (
    <div className="border-t border-[#E5E9F0] px-4 pb-4 pt-3">
      <div className="mb-2 text-[12px] text-[#64748B]">Flattened: {layers.length} paths, one per colour, outlines only (no strokes, no text). Paint them in this order.</div>
      <div className="divide-y divide-[#EEF2F6] rounded border border-[#E5E9F0]">
        {layers.map((l, i) => (
          <div key={l.id} className="flex items-center gap-3 px-3 py-2">
            <span className="w-4 text-[11px] tabular-nums text-[#94A3B8]">{i + 1}</span>
            <span className="size-4 flex-shrink-0 rounded border border-[#DFE5ED]" style={{ background: l.color }} />
            <span className="min-w-0 flex-1 truncate text-[13px] text-[#364658]">{l.name}</span>
            <span className="font-mono text-[11px] text-[#7B8FA5]">{l.color}</span>
            <button type="button" onClick={() => copy(l)} className={`${BTN} h-7 px-2.5`}>{copied === l.id ? <Check size={13} className="text-[#16A34A]" /> : <Copy size={13} />} Copy path</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── the play icon, as files ───────────────────────────────────────────────────────────────── */

const ICON_SIZES = [16, 24, 48] as const;
/** One filled path, transparent background, scaled from its 24×24 box to the size asked for. */
const iconSvg = (size: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"><path d="${PLAY_ICON_PATH}" fill="${PLAY_ICON_COLOR}" fill-rule="evenodd"/></svg>`;

async function iconPng(size: number, scale: number, name: string) {
  const url = URL.createObjectURL(new Blob([iconSvg(size)], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(); img.src = url; });
    const canvas = document.createElement('canvas');
    canvas.width = size * scale;
    canvas.height = size * scale;
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((b) => b && save(b, name), 'image/png');
  } finally { URL.revokeObjectURL(url); }
}

/** The play icon the guide's Watch video card uses (Zeni, 27 Oct 2026): ONE flattened path, at 16 / 24 / 48 px. */
function PlayIconCard() {
  const [copied, setCopied] = useState(false);
  const copyPath = async () => {
    try { await navigator.clipboard.writeText(PLAY_ICON_PATH); setCopied(true); toast.success('Path copied'); setTimeout(() => setCopied(false), 1600); }
    catch { toast.error('Could not copy — your browser blocked the clipboard'); }
  };
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-[#E5E9F0] bg-white" data-icon-card>
      <div className="grid grid-cols-3 divide-x divide-[#E5E9F0] border-b border-[#E5E9F0]">
        {ICON_SIZES.map((s) => (
          <div key={s} className="flex flex-col items-center gap-3 p-5" data-icon-size={s}>
            <div className="flex h-[72px] items-center justify-center"><PlayIcon size={s} color={PLAY_ICON_COLOR} /></div>
            <div className="text-[12px] font-medium text-[#364658]">{s} × {s} px</div>
            <div className="flex flex-wrap justify-center gap-1.5">
              <button type="button" onClick={() => save(new Blob([iconSvg(s)], { type: 'image/svg+xml' }), `play-icon-${s}.svg`)} className={BTN}><Download size={14} /> SVG</button>
              <button type="button" onClick={() => iconPng(s, 1, `play-icon-${s}.png`).catch(() => toast.error('Could not make the PNG'))} className={BTN}><Download size={14} /> PNG</button>
              <button type="button" onClick={() => iconPng(s, 2, `play-icon-${s}@2x.png`).catch(() => toast.error('Could not make the PNG'))} className={BTN}><Download size={14} /> PNG @2x</button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold text-[#1D2A3E]">Play icon</div>
          <div className="mt-0.5 text-[12px] text-[#64748B]">Form Rules Guide › Watch video card · lucide CirclePlay, flattened to one path</div>
          <div className="mt-0.5 text-[11px] text-[#94A3B8]">24 × 24 viewBox · fill {PLAY_ICON_COLOR} · even-odd · transparent background</div>
        </div>
        <button type="button" onClick={copyPath} className={BTN}>{copied ? <Check size={14} className="text-[#16A34A]" /> : <Copy size={14} />} Copy path</button>
      </div>
    </div>
  );
}

const kb = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** One slide of the guide video (Zeni, 26 Oct 2026): the animated SVG playing in a plain <img> — exactly
 *  how a developer would use it — with SVG / GIF downloads and Copy SVG. Animation only: the title, text
 *  and buttons stay real UI in the product. */
function SlideCard({ ch }: { ch: number }) {
  const c = GUIDE_CHAPTERS[ch];
  const file = `form-rule-guide-${ch + 1}-${slug(c.title)}`;
  const [svg, setSvg] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [gif, setGif] = useState<Blob | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  /* The slide follows the product theme, so it is rebuilt (and any GIF made for the old theme dropped) when it changes. */
  const palette = useAppPalette();
  const theme = useAppTheme();
  useEffect(() => {
    let live = true; let u = '';
    setGif(null);
    /* next frame: <html> takes the new theme's variables before the slide reads them */
    const raf = requestAnimationFrame(() => {
      animatedSvg(ch).then((m) => { if (!live) return; u = URL.createObjectURL(new Blob([m], { type: 'image/svg+xml' })); setSvg(m); setUrl(u); });
    });
    return () => { live = false; cancelAnimationFrame(raf); if (u) URL.revokeObjectURL(u); };
  }, [ch, palette, theme]);
  const onSvg = () => { if (svg) save(new Blob([svg], { type: 'image/svg+xml' }), `${file}.svg`); };
  const onGif = async () => {
    if (gif) { save(gif, `${file}.gif`); return; }
    setBusy(0);
    try { const blob = await slideGif(ch, (p) => setBusy(p)); setGif(blob); save(blob, `${file}.gif`); }
    catch { toast.error('Could not make the GIF'); }
    finally { setBusy(null); }
  };
  const onCopy = async () => {
    if (!svg) return;
    try { await navigator.clipboard.writeText(svg); setCopied(true); toast.success('SVG code copied'); setTimeout(() => setCopied(false), 1600); }
    catch { toast.error('Could not copy — your browser blocked the clipboard'); }
  };
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-[#E5E9F0] bg-white" data-slide={ch + 1}>
      <div className="flex items-center justify-center border-b border-[#E5E9F0] bg-[#F9FAFB] p-6">
        <div className="aspect-[16/9] w-full max-w-[460px] overflow-hidden rounded-lg border border-[#E5E9F0] bg-white">
          {url ? <img src={url} alt={c.title} className="h-full w-full" />
            : <div className="flex h-full items-center justify-center text-[12px] text-[#94A3B8]"><Loader2 size={16} className="mr-2 animate-spin" /> Preparing…</div>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold text-[#1D2A3E]">{ch + 1}. {c.title}</div>
          <div className="mt-0.5 text-[12px] text-[#64748B]">Guide video · slide {ch + 1} of {GUIDE_CHAPTERS.length} · loops every {(slideLength(ch) / 1000).toFixed(1)} s</div>
          <div className="mt-0.5 text-[11px] text-[#94A3B8]">SVG {svg ? kb(new Blob([svg]).size) : '…'} · GIF 640 × 360{gif ? ` · ${kb(gif.size)}` : ''}</div>
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          <button type="button" onClick={onSvg} disabled={!svg} className={`${BTN} disabled:opacity-50`}><Download size={14} /> SVG</button>
          <button type="button" onClick={onGif} disabled={busy !== null} className={`${BTN} disabled:cursor-wait disabled:opacity-70`}>
            {busy !== null ? <><Loader2 size={14} className="animate-spin" /> {Math.round(busy * 100)}%</> : <><Download size={14} /> GIF</>}
          </button>
          <button type="button" onClick={onCopy} disabled={!svg} className={`${BTN} disabled:opacity-50`}>{copied ? <Check size={14} className="text-[#16A34A]" /> : <Copy size={14} />} Copy SVG</button>
        </div>
      </div>
    </div>
  );
}

export function FormRuleIllustrations({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className="flex items-start gap-2 px-4 pb-4 pt-4">
        <button type="button" onClick={onBack} title="Back" className="-ml-1.5 flex size-[30px] flex-shrink-0 items-center justify-center rounded text-[#7B8FA5] transition-colors hover:bg-[#EEF2F6] hover:text-[#364658]">
          <ArrowLeft size={18} />
        </button>
        <div className="min-w-0">
          <h1 className="text-[16px] font-semibold text-[#1D2A3E]">Request Form vectors &amp; icons</h1>
          <p className="mt-0.5 text-[12px] text-[#64748B]">The pictures in the rule check popups, the Form Rules Guide and the Form Builder. Download them as SVG or PNG, or copy the SVG code.</p>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {ITEMS.map((it) => <IllustrationCard key={it.id} item={it} />)}
        </div>

        <div className="mb-3 mt-8">
          <h2 className="text-[15px] font-semibold text-[#1D2A3E]">Icons</h2>
          <p className="mt-0.5 text-[12px] text-[#64748B]">One flattened path per icon — copy the path, or download SVG / PNG at the size you need.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2"><PlayIconCard /></div>

        {/* The guide video, one file per slide (Zeni, 26 Oct 2026). */}
        <div className="mb-3 mt-8">
          <h2 className="text-[15px] font-semibold text-[#1D2A3E]">Guide video slides</h2>
          <p className="mt-0.5 text-[12px] text-[#64748B]">One file per slide, animation only — show the title, text and buttons as real UI. Use the animated SVG in an &lt;img&gt; (small, sharp, loops forever); the GIF is the fallback.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {GUIDE_CHAPTERS.map((c, i) => <SlideCard key={c.name} ch={i} />)}
        </div>
      </div>
    </div>
  );
}
