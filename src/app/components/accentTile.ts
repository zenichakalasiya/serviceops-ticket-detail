/* Accent colours for the asset-type Overview KPI cards: the icon tile and icon are the product's accent PILL colours
   (`--tf-tile-*` / `--tf-ink-*`), and the number has its own shade (`--kpi-ink-*`) so a theme can calm it without touching
   the pills. With none of them set, every part falls back to the card's own colour, as before. */
const FAMS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'indigo', 'teal', 'magenta', 'cyan', 'lime'];
const fam = (color: string) => { const m = /^var\(--([a-z]+)-\d+/.exec(color)?.[1]; return m && FAMS.includes(m) ? m : null; };
const pick = (name: string, color: string, own: string) => { const f = fam(color); return f ? `var(--${name}-${f}, ${own})` : own; };
export const kpiTile = (color: string) => pick('tf-tile', color, `color-mix(in srgb, ${color} 10%, transparent)`);
export const kpiIcon = (color: string) => pick('tf-ink', color, color);
export const kpiInk = (color: string) => pick('kpi-ink', color, color);
