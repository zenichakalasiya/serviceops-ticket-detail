/**
 * The AI buddy (Zeni, 18 Dec 2026). One professional-but-cute character family built from Moti,
 * the robot she liked, that a USER can make their own, the way a game lets you pick a character:
 *   - 5 characters (robot · cat · bear · bunny · owl) — the ears / antenna on top,
 *   - 4 head shapes (rounded square · circle · capsule · tall),
 *   - 7 calm colours (muted on purpose, so the buddy never competes with a listing).
 * It sits BEHIND the V1 chat bar and plays one 12-second loop: pops up and waves hi, sinks behind
 * the bar to sleep (eyes shut, z z z), pops up and dances. SVG + CSS only, nothing downloaded,
 * all motion off under prefers-reduced-motion. Chosen in BuddyPicker, opened from the bar.
 */
import { useEffect, useId, useState } from 'react';
import { X } from 'lucide-react';

export type BuddyChar = 'robot' | 'cat' | 'bear' | 'bunny' | 'owl';
export type BuddyShape = 'squircle' | 'circle' | 'capsule' | 'tall';
export type BuddyColor = 'mono' | 'sky' | 'brand' | 'slate' | 'mint' | 'lavender' | 'peach' | 'graphite';
export type BuddyCfg = { on: boolean; char: BuddyChar; shape: BuddyShape; color: BuddyColor };

export const BUDDY_CHARS: { id: BuddyChar; name: string }[] = [
  { id: 'robot', name: 'Moti' }, { id: 'cat', name: 'Kit' }, { id: 'bear', name: 'Bo' }, { id: 'bunny', name: 'Hop' }, { id: 'owl', name: 'Ollie' },
];
export const BUDDY_SHAPES: { id: BuddyShape; name: string }[] = [
  { id: 'squircle', name: 'Rounded' }, { id: 'circle', name: 'Round' }, { id: 'capsule', name: 'Wide' }, { id: 'tall', name: 'Tall' },
];
/* Muted fills, a dark visor, soft glowing eyes. `acc` paints the antenna tip and inner ears. */
const PAL: Record<BuddyColor, { name: string; top: string; bot: string; visor: string; eye: string; acc: string; line?: string }> = {
  /* Mono (Zeni, 18 Dec 2026): the brand neutrals — one step darker than the dark-mode button
     (#ECF1F9 → #E3E8F2), a near-black visor, white eyes; a faint outline keeps it on a white page. */
  mono:     { name: 'Mono',     top: '#e3e8f2', bot: '#c4ccda', visor: '#0b1628', eye: '#ffffff', acc: '#1d2b3e', line: '#a9b4c6' },
  sky:      { name: 'Sky',      top: '#9cc9ea', bot: '#6a9fc8', visor: '#13243a', eye: '#cfefff', acc: '#e6f4ff' },
  brand:    { name: 'Motadata', top: '#5e98c6', bot: '#346e9c', visor: '#0f1f33', eye: '#86dcec', acc: '#31BADA' },
  slate:    { name: 'Slate',    top: '#9aa8ba', bot: '#6c7b8f', visor: '#1b2433', eye: '#a8e6f2', acc: '#cfd6e0' },
  mint:     { name: 'Mint',     top: '#8fcdb8', bot: '#5ea592', visor: '#12302a', eye: '#c4f6e6', acc: '#7fcf8a' },
  lavender: { name: 'Lavender', top: '#b7abe3', bot: '#8a7ccb', visor: '#221a3d', eye: '#e6e0ff', acc: '#d4caff' },
  peach:    { name: 'Peach',    top: '#efbca0', bot: '#d4957a', visor: '#3a2219', eye: '#ffe7d6', acc: '#ffd3b8' },
  graphite: { name: 'Graphite', top: '#7d8492', bot: '#525866', visor: '#111418', eye: '#a6ecff', acc: '#aab2bf' },
};
export const BUDDY_COLORS = (Object.keys(PAL) as BuddyColor[]).map((id) => ({ id, name: PAL[id].name, swatch: PAL[id].top }));

/* ── stored choice ─────────────────────────────────────────────────────────────────────── */
const KEY = 'aiBuddy', EVT = 'ai-buddy';
const DEFAULT: BuddyCfg = { on: true, char: 'robot', shape: 'squircle', color: 'mono' };
export function readBuddy(): BuddyCfg {
  try { return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return DEFAULT; }
}
export function setBuddy(p: Partial<BuddyCfg>) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...readBuddy(), ...p })); } catch { /* private mode */ }
  window.dispatchEvent(new Event(EVT));
}
export function useBuddy(): BuddyCfg {
  const [v, setV] = useState(readBuddy);
  useEffect(() => { const on = () => setV(readBuddy()); window.addEventListener(EVT, on); return () => window.removeEventListener(EVT, on); }, []);
  return v;
}

/* ── geometry per head shape (64 × 64 box) ─────────────────────────────────────────────── */
type Geo = { head: JSX.Element | null; l: number; r: number; t: number; b: number; vx: number; vy: number; vw: number; vh: number };
function geo(shape: BuddyShape, fill: string, line?: string): Geo {
  const st = line ? { stroke: line, strokeWidth: 1 } : {};
  if (shape === 'circle') return { head: <circle cx="32" cy="32" r="19" fill={fill} {...st} />, l: 13, r: 51, t: 13, b: 51, vx: 19, vy: 23, vw: 26, vh: 15 };
  if (shape === 'capsule') return { head: <rect x="9" y="18" width="46" height="29" rx="14.5" fill={fill} {...st} />, l: 9, r: 55, t: 18, b: 47, vx: 16, vy: 23, vw: 32, vh: 15 };
  if (shape === 'tall') return { head: <rect x="15" y="11" width="34" height="39" rx="11" fill={fill} {...st} />, l: 15, r: 49, t: 11, b: 50, vx: 19, vy: 20, vw: 26, vh: 16 };
  return { head: <rect x="13" y="14" width="38" height="34" rx="14" fill={fill} {...st} />, l: 13, r: 51, t: 14, b: 48, vx: 17, vy: 21, vw: 30, vh: 16 };
}

/* What sits on top of the head: this is what makes each character. */
function Topper({ char, g, c }: { char: BuddyChar; g: Geo; c: typeof PAL.sky }) {
  const cx = 32, t = g.t, el = g.l + 6, er = g.r - 6;
  if (char === 'robot') return (<><line x1={cx} y1={t} x2={cx} y2={t - 7} stroke={c.bot} strokeWidth="2" strokeLinecap="round" /><circle cx={cx} cy={t - 8} r="3" fill={c.acc} /></>);
  if (char === 'cat') return (<>
    <path d={`M${el - 4} ${t + 6} L${el} ${t - 7} L${el + 8} ${t + 2} Z`} fill={c.bot} /><path d={`M${el - 1} ${t + 3} L${el + 1} ${t - 3} L${el + 4} ${t + 2} Z`} fill={c.acc} />
    <path d={`M${er + 4} ${t + 6} L${er} ${t - 7} L${er - 8} ${t + 2} Z`} fill={c.bot} /><path d={`M${er + 1} ${t + 3} L${er - 1} ${t - 3} L${er - 4} ${t + 2} Z`} fill={c.acc} /></>);
  if (char === 'bear') return (<>
    <circle cx={el} cy={t + 1} r="6" fill={c.bot} /><circle cx={el} cy={t + 1} r="3" fill={c.acc} />
    <circle cx={er} cy={t + 1} r="6" fill={c.bot} /><circle cx={er} cy={t + 1} r="3" fill={c.acc} /></>);
  if (char === 'bunny') return (<>
    <ellipse cx={cx - 7} cy={t - 7} rx="4" ry="10" fill={c.bot} transform={`rotate(-12 ${cx - 7} ${t - 7})`} /><ellipse cx={cx - 7} cy={t - 6} rx="1.8" ry="6.5" fill={c.acc} transform={`rotate(-12 ${cx - 7} ${t - 6})`} />
    <ellipse cx={cx + 7} cy={t - 7} rx="4" ry="10" fill={c.bot} transform={`rotate(12 ${cx + 7} ${t - 7})`} /><ellipse cx={cx + 7} cy={t - 6} rx="1.8" ry="6.5" fill={c.acc} transform={`rotate(12 ${cx + 7} ${t - 6})`} /></>);
  return (<>{/* owl: two feather tufts */}
    <path d={`M${el - 3} ${t + 5} Q${el - 2} ${t - 6} ${el + 7} ${t - 1} Q${el + 2} ${t + 2} ${el - 3} ${t + 5} Z`} fill={c.bot} />
    <path d={`M${er + 3} ${t + 5} Q${er + 2} ${t - 6} ${er - 7} ${t - 1} Q${er - 2} ${t + 2} ${er + 3} ${t + 5} Z`} fill={c.bot} /></>);
}

/** The character itself. `still` draws one calm pose with no motion (used in the picker tiles). */
export function Buddy({ cfg, size = 64, still = false }: { cfg: Omit<BuddyCfg, 'on'>; size?: number; still?: boolean }) {
  const id = 'bd' + useId().replace(/:/g, '');
  const c = PAL[cfg.color] || PAL.mono;
  const g = geo(cfg.shape, `url(#${id}h)`, c.line);
  const fy = g.vy + g.vh / 2, gap = Math.min(7, g.vw / 4);
  const armY = g.b - 14;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={still ? 'aim-still' : undefined} style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.top} /><stop offset="1" stopColor={c.bot} /></linearGradient>
      </defs>
      <g className="b"><g className="t">
        <Topper char={cfg.char} g={g} c={c} />
        <rect className="armL" x={g.l - 6} y={armY} width="8" height="5" rx="2.5" fill={c.bot} />
        {/* the resting right arm hides while the waving one is up — never two right hands */}
        <g className="armRw"><rect className="armR" x={g.r - 2} y={armY} width="8" height="5" rx="2.5" fill={c.bot} /></g>
        {g.head}
        {/* the waving arm sits beside the head and in front of it, so the wave reads */}
        <g className="wave"><rect x={g.r + 1} y={armY - 11} width="5" height="14" rx="2.5" fill={c.bot} /><circle cx={g.r + 3.5} cy={armY - 12} r="3.6" fill={c.top} stroke={c.bot} strokeWidth="1" /></g>
        <ellipse cx="25" cy={g.t + 4} rx="6" ry="2.2" fill="#fff" opacity=".22" />
        <rect x={g.vx} y={g.vy} width={g.vw} height={g.vh} rx={g.vh / 2} fill={c.visor} />
        <g className="open"><g className="blink">
          <ellipse cx={32 - gap} cy={fy} rx="2.8" ry="3.3" fill={c.eye} /><ellipse cx={32 + gap} cy={fy} rx="2.8" ry="3.3" fill={c.eye} />
          <circle cx={33 - gap} cy={fy - 1.2} r=".9" fill="#fff" /><circle cx={33 + gap} cy={fy - 1.2} r=".9" fill="#fff" />
        </g></g>
        <g className="shut" stroke={c.eye} strokeWidth="1.7" strokeLinecap="round" fill="none">
          <path d={`M${29 - gap} ${fy} q3 2.4 6 0`} /><path d={`M${29 + gap} ${fy} q3 2.4 6 0`} />
        </g>
        {cfg.char === 'owl'
          ? <path d={`M30 ${g.vy + g.vh + 1} L34 ${g.vy + g.vh + 1} L32 ${g.vy + g.vh + 4} Z`} fill={c.acc} />
          : <path d={`M28.5 ${g.vy + g.vh + 3.5} q3.5 2.6 7 0`} stroke={c.visor} strokeWidth="1.6" strokeLinecap="round" fill="none" opacity=".75" />}
        <ellipse cx={g.l + 6} cy={g.vy + g.vh + 3} rx="2.6" ry="1.4" fill="#f4a3b5" opacity=".45" />
        <ellipse cx={g.r - 6} cy={g.vy + g.vh + 3} rx="2.6" ry="1.4" fill="#f4a3b5" opacity=".45" />
        <g className="zz" style={{ font: '800 11px Inter, sans-serif' }}>
          <text className="z" x={g.r - 1} y={g.t + 3} style={{ fontSize: 9 }}>z</text><text className="z z2" x={g.r + 7} y={g.t - 5} style={{ fontSize: 11 }}>z</text><text className="z z3" x={g.r + 15} y={g.t - 14} style={{ fontSize: 14 }}>Z</text>
        </g>
      </g></g>
    </svg>
  );
}

const CSS = `
.aim { position: fixed; z-index: 9479; width: 64px; height: 64px; pointer-events: none; }
.aim .b { animation: aim-body 12s ease-in-out infinite; transform-origin: 32px 60px; transform-box: view-box; }
.aim .t { animation: aim-tilt 12s ease-in-out infinite; transform-origin: 32px 56px; transform-box: view-box; }
.aim .wave { animation: aim-wave 12s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
.aim .armRw { animation: aim-armr 12s step-end infinite; }
.aim .armL, .aim .armR { animation: aim-dancearm 12s ease-in-out infinite; transform-box: fill-box; }
.aim .armL { transform-origin: 90% 50%; } .aim .armR { transform-origin: 10% 50%; }
.aim .open { animation: aim-open 12s step-end infinite; }
.aim .shut { animation: aim-shut 12s step-end infinite; opacity: 0; }
.aim .blink { animation: aim-blink 4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.aim .z { animation: aim-z 12s ease-in-out infinite; opacity: 0; }
/* z z z: dark ink on a light page, light on a dark one, so they always show whatever the buddy colour */
.aim .zz { fill: #e3e8f2; } html[data-iris-theme="light"] .aim .zz { fill: #1d2b3e; }
.aim .z2 { animation-delay: .6s; } .aim .z3 { animation-delay: 1.2s; }
.aim-still .wave, .aim-still .shut, .aim-still .z { display: none; }
@keyframes aim-body {
  0% { transform: translateY(40px); } 6% { transform: translateY(0); } 28% { transform: translateY(0); }
  34% { transform: translateY(11px); } 58% { transform: translateY(11px); } 63% { transform: translateY(-4px); }
  66% { transform: translateY(0); } 70% { transform: translateY(-6px); } 74% { transform: translateY(0); }
  78% { transform: translateY(-6px); } 82% { transform: translateY(0); } 86% { transform: translateY(-6px); }
  90% { transform: translateY(0); } 96% { transform: translateY(0); } 100% { transform: translateY(40px); } }
@keyframes aim-tilt { 0%,64% { transform: rotate(0); } 68% { transform: rotate(-8deg); } 72% { transform: rotate(8deg); }
  76% { transform: rotate(-8deg); } 80% { transform: rotate(8deg); } 84% { transform: rotate(-8deg); } 88% { transform: rotate(8deg); } 92%,100% { transform: rotate(0); } }
@keyframes aim-wave { 0%,7% { transform: rotate(8deg); opacity: 1; } 10% { transform: rotate(30deg); } 13% { transform: rotate(2deg); }
  16% { transform: rotate(30deg); } 19% { transform: rotate(2deg); } 22% { transform: rotate(30deg); } 25% { transform: rotate(6deg); }
  28% { transform: rotate(0); opacity: 1; } 29%,100% { opacity: 0; } }
@keyframes aim-armr { 0% { opacity: 0; } 29% { opacity: 1; } }
@keyframes aim-dancearm { 0%,64% { transform: rotate(0); } 68% { transform: rotate(-35deg); } 72% { transform: rotate(10deg); }
  76% { transform: rotate(-35deg); } 80% { transform: rotate(10deg); } 84% { transform: rotate(-35deg); } 88% { transform: rotate(10deg); } 92%,100% { transform: rotate(0); } }
@keyframes aim-open { 0% { opacity: 1; } 33% { opacity: 0; } 60% { opacity: 1; } }
@keyframes aim-shut { 0% { opacity: 0; } 33% { opacity: 1; } 60% { opacity: 0; } }
@keyframes aim-blink { 0%,92%,100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
@keyframes aim-z { 0%,34% { opacity: 0; transform: translate(0,4px); } 38% { opacity: .95; } 47% { opacity: .95; transform: translate(4px,-6px); } 55% { opacity: 0; transform: translate(9px,-14px); } 100% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .aim .b, .aim .t, .aim .wave, .aim .armRw, .aim .armL, .aim .armR, .aim .open, .aim .shut, .aim .blink, .aim .z { animation: none; }
  .aim .wave, .aim .z, .aim .shut { opacity: 0; } }
`;

/** The buddy, feet tucked behind the bar's top edge at (x, y). */
export function AiMascot({ cfg, x, y }: { cfg: BuddyCfg; x: number; y: number }) {
  return (
    <>
      <style>{CSS}</style>
      <div className="aim" style={{ left: x, top: y - 46 }} aria-hidden="true"><Buddy cfg={cfg} /></div>
    </>
  );
}

/* ── the picker: "Choose your AI buddy", like a game's character select ──────────────────── */
function Tile({ on, onClick, label, children }: { on: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} title={label}
      className={`flex flex-col items-center gap-1 rounded-lg border px-1 pb-1.5 pt-2 text-[11px] transition-colors ${on
        ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-text,#364658)]'
        : 'border-[color:var(--detail-border,#DFE5ED)] text-[color:var(--detail-text-secondary,#6b7280)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]'}`}>
      {children}<span className="truncate">{label}</span>
    </button>
  );
}
export function BuddyPicker({ x, y, onClose }: { x: number; y: number; onClose: () => void }) {
  const cfg = useBuddy();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const W = 360, left = Math.max(66, Math.min(innerWidth - W - 12, x - W / 2));
  return (
    <>
      <style>{CSS}</style>
      <div className="fixed inset-0 z-[9490]" onMouseDown={onClose} />
      <div data-ai-launcher="" className="fixed z-[9491] rounded-xl border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] p-4 shadow-[0_16px_40px_rgba(16,24,40,.22)]"
        style={{ left, bottom: innerHeight - y + 12, width: W }}>
        <div className="mb-3 flex items-center">
          <div className="text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">Choose your AI buddy</div>
          <button type="button" onClick={onClose} className="ml-auto flex size-7 items-center justify-center rounded hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]" title="Close (Esc)"><X size={15} /></button>
        </div>
        <div className="mb-3 flex items-center gap-3 rounded-lg bg-[color:var(--detail-surface,#F7F9FC)] px-3 py-2">
          <div className="aim-stage relative h-[74px] w-[74px] flex-shrink-0 overflow-hidden"><div className="aim absolute" style={{ position: 'absolute', left: 5, top: 6 }}><Buddy cfg={cfg} /></div></div>
          <div className="min-w-0">
            <div className="text-[15px] font-semibold text-[color:var(--detail-text,#364658)]">{BUDDY_CHARS.find((c) => c.id === cfg.char)?.name}</div>
            <div className="text-[12px] text-[color:var(--detail-text-secondary,#6b7280)]">Waves, naps behind the chat bar, then dances.</div>
            <label className="mt-1.5 flex cursor-pointer items-center gap-2 text-[12px] text-[color:var(--detail-text,#364658)]">
              <input type="checkbox" checked={cfg.on} onChange={(e) => setBuddy({ on: e.target.checked })} /> Show my buddy
            </label>
          </div>
        </div>
        <div className="mb-1.5 text-[12px] font-medium text-[color:var(--detail-text-secondary,#6b7280)]">Character</div>
        <div className="mb-3 grid grid-cols-5 gap-1.5">
          {BUDDY_CHARS.map((c) => <Tile key={c.id} on={cfg.char === c.id} label={c.name} onClick={() => setBuddy({ char: c.id, on: true })}><Buddy cfg={{ ...cfg, char: c.id }} size={38} still /></Tile>)}
        </div>
        <div className="mb-1.5 text-[12px] font-medium text-[color:var(--detail-text-secondary,#6b7280)]">Shape</div>
        <div className="mb-3 grid grid-cols-4 gap-1.5">
          {BUDDY_SHAPES.map((s) => <Tile key={s.id} on={cfg.shape === s.id} label={s.name} onClick={() => setBuddy({ shape: s.id, on: true })}><Buddy cfg={{ ...cfg, shape: s.id }} size={38} still /></Tile>)}
        </div>
        <div className="mb-1.5 text-[12px] font-medium text-[color:var(--detail-text-secondary,#6b7280)]">Colour</div>
        <div className="flex flex-wrap gap-2">
          {BUDDY_COLORS.map((c) => (
            <button key={c.id} type="button" title={c.name} aria-pressed={cfg.color === c.id} onClick={() => setBuddy({ color: c.id, on: true })}
              className={`size-7 rounded-full border-2 ${cfg.color === c.id ? 'border-[color:var(--detail-accent,#3D8BD0)]' : 'border-transparent'}`}
              style={{ background: `linear-gradient(180deg, ${c.swatch}, ${PAL[c.id].bot})`, boxShadow: '0 0 0 1px rgba(0,0,0,.08) inset' }} />
          ))}
        </div>
      </div>
    </>
  );
}
