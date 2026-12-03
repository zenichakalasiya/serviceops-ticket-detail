/**
 * The help guide's example pictures, drawn as REAL SVG (Zeni, 19 Oct 2026). They used to be HTML
 * boxes; they were redrawn so the Form Rule illustrations page can hand developers a true vector.
 * ONE source: the guide (FormRuleHelpCard) and the illustrations page both render these, so a
 * download always matches the screen. Captions are NOT part of the drawing — the guide prints them
 * as text under it, and the downloads leave them out (Zeni's pick).
 *
 * Text widths are fixed numbers, sized for Inter (the product font). Change a label → re-check its
 * box width on the illustrations page.
 */

const LABEL = '#94A3B8';

/**
 * "No rules on this field" — the Form Builder's rules sidebar empty state (Zeni, 2 Dec 2026).
 * A form field with two dashed lines branching to EMPTY rule slots (If / Then): the field is ready,
 * nothing checks or changes it yet. Thin 1px lines, product greys, one blue joint.
 * `themed` paints through the product's colour variables (the sidebar, so Dark mode reads); without it
 * every colour is a plain hex, which is what the illustrations page downloads.
 */
export function NoFieldRulesArt({ className = 'block h-auto w-[220px]', themed = false }: { className?: string; themed?: boolean }) {
  const c = (v: string, hex: string) => (themed ? `var(${v},${hex})` : hex);
  const card = c('--page-background-color', '#FFFFFF');
  const line = c('--detail-border', '#DFE5ED');
  const soft = themed ? 'color-mix(in srgb, var(--detail-text-muted,#7B8FA5) 45%, transparent)' : '#CBD5E1';
  const fill = c('--detail-surface', '#F8FAFC');
  const bar = c('--detail-pill-bg', '#E2E8F0');
  const word = c('--detail-text-muted', '#7B8FA5');
  const blue = c('--detail-accent', '#3D8BD0');
  return (
    <svg viewBox="0 0 220 132" className={className} fill="none" aria-hidden="true">
      <ellipse cx="110" cy="122" rx="92" ry="6" style={{ fill: c('--detail-surface', '#F1F4F8') }} />
      {/* the field */}
      <rect x="12.5" y="40.5" width="98" height="54" rx="6" style={{ fill: card, stroke: line }} />
      <rect x="24" y="52" width="38" height="5" rx="2.5" style={{ fill: soft }} />
      <rect x="66" y="52" width="4" height="5" rx="2" fill="#F5A3A3" />
      <rect x="24.5" y="63.5" width="74" height="19" rx="3" style={{ fill, stroke: soft }} />
      <rect x="30" y="71" width="30" height="4" rx="2" style={{ fill: bar }} />
      <path d="M87 71l3 3 3-3" style={{ stroke: word }} strokeLinecap="round" strokeLinejoin="round" />
      {/* the two dashed branches */}
      <path d="M111 67.5C126 67.5 124 39.5 140 39.5" style={{ stroke: soft }} strokeDasharray="3 3" />
      <path d="M111 67.5C126 67.5 124 95.5 140 95.5" style={{ stroke: soft }} strokeDasharray="3 3" />
      <circle cx="111" cy="67.5" r="3.5" style={{ fill: card, stroke: blue }} strokeWidth="1.5" />
      {/* empty rule slots */}
      <rect x="140.5" y="22.5" width="68" height="34" rx="6" style={{ fill, stroke: soft }} strokeDasharray="4 3" />
      <rect x="149" y="33" width="15" height="12" rx="3" style={{ fill: bar }} />
      <text x="156.5" y="42" textAnchor="middle" fontSize="8" fontWeight="600" style={{ fill: word }} fontFamily="Inter, sans-serif">If</text>
      <rect x="169" y="37" width="30" height="4" rx="2" style={{ fill: bar }} />
      <rect x="140.5" y="78.5" width="68" height="34" rx="6" style={{ fill, stroke: soft }} strokeDasharray="4 3" />
      <rect x="149" y="89" width="25" height="12" rx="3" style={{ fill: bar }} />
      <text x="161.5" y="98" textAnchor="middle" fontSize="8" fontWeight="600" style={{ fill: word }} fontFamily="Inter, sans-serif">Then</text>
      <rect x="178" y="93" width="21" height="4" rx="2" style={{ fill: bar }} />
    </svg>
  );
}

/** Similar Rule: an existing rule and yours share the SAME If line; only the Then differs. */
export function SimilarRuleArt({ className = 'block h-auto w-full' }: { className?: string }) {
  const card = (x: number, name: string, then: string, thenW: number, yours: boolean) => (
    <g>
      <rect x={x + 0.5} y="0.5" width="215" height="77" rx="6" fill="#FFFFFF" stroke="#E5E9F0" />
      <text x={x + 9} y="18" fontSize="10" fontWeight="600" fill="#7B8FA5">{name}</text>
      <text x={x + 9} y="40.5" fontSize="10" fill={LABEL}>If</text>
      <rect x={x + 37.5} y="28.5" width="93" height="18" rx="4" fill="#FFF9E8" stroke="#F2D58A" />
      <text x={x + 43} y="41" fontSize="10.5" fontWeight="500" fill="#B45309">Priority is High</text>
      <text x={x + 9} y="63.5" fontSize="10" fill={LABEL}>Then</text>
      <rect x={x + 37.5} y="51.5" width={thenW} height="18" rx="4"
        fill={yours ? '#FFFFFF' : '#F7F9FC'} stroke={yours ? '#94A3B8' : '#E5E9F0'} strokeDasharray={yours ? '3 2' : undefined} />
      <text x={x + 43} y="64" fontSize="10.5" fontWeight="500" fill="#475569">{then}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 440 78" className={className} aria-hidden="true" fontFamily="inherit">
      {card(0, 'Existing rule', 'Mandate Impact', 94, false)}
      {card(224, 'Your rule', 'Hide Category', 80, true)}
    </svg>
  );
}

/** Reverse Action: the same form in two states — conditions met, then no longer met. */
export function ReverseActionArt({ className = 'block h-auto w-full' }: { className?: string }) {
  const field = (x: number, y: number, label: string, value?: string) => (
    <g>
      <text x={x + 9} y={y + 12.5} fontSize="10" fill="#64748B">{label}</text>
      <rect x={x + 80.5} y={y + 0.5} width="115" height="17" rx="4" fill={value ? '#FFFFFF' : '#F7F9FC'} stroke="#E5E9F0" />
      {value && <text x={x + 87} y={y + 12.5} fontSize="10.5" fontWeight="500" fill="#1D2A3E">{value}</text>}
    </g>
  );
  const hidden = (x: number, y: number) => (
    <g>
      <rect x={x + 8.5} y={y + 0.5} width="187" height="17" rx="4" fill="none" stroke="#CBD5E1" strokeDasharray="3 2" />
      {/* lucide eye-off, 10px */}
      <g transform={`translate(${x + 82} ${y + 4}) scale(0.4167)`} fill="none" stroke={LABEL} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
        <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
        <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
        <path d="m2 2 20 20" />
      </g>
      <text x={x + 96} y={y + 12.5} fontSize="10" fill={LABEL}>Hidden</text>
    </g>
  );
  const form = (x: number, dept: string, shown: boolean) => (
    <g>
      <rect x={x + 0.5} y="0.5" width="204" height="77" rx="6" fill="#FFFFFF" stroke="#E5E9F0" />
      {field(x, 9, 'Department', dept)}
      {shown ? field(x, 31, 'Employee ID') : hidden(x, 31)}
      {shown ? field(x, 53, 'Joining date') : hidden(x, 53)}
    </g>
  );
  return (
    <svg viewBox="0 0 440 78" className={className} aria-hidden="true" fontFamily="inherit">
      {form(0, 'HR', true)}
      {/* lucide arrow-right, 13px */}
      <g transform="translate(213.5 26) scale(0.5417)" fill="none" stroke={LABEL} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
      </g>
      {form(235, 'Sales', false)}
    </svg>
  );
}

/**
 * The play icon (lucide `CirclePlay`, v0.487) FLATTENED to ONE filled path (Zeni, 27 Oct 2026), so a
 * developer can copy one `d`, or download an SVG / PNG with no strokes to expand. Lucide draws it as a
 * 2px stroke (round joins) round `circle r=10` and `polygon 10 8 16 12 10 16`; here every stroke is
 * outlined — the ring is r 11 minus r 9, the triangle is its 1px-out outline (rounded corners) minus its
 * 1px-in outline — and the four rings sit in ONE path filled even-odd. Same 24×24 box, same look.
 */
export const PLAY_ICON_PATH =
  'M12 1a11 11 0 1 0 0 22a11 11 0 1 0 0-22Z' +
  'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18Z' +
  'M10.555 7.168L16.555 11.168A1 1 0 0 1 16.555 12.832L10.555 16.832A1 1 0 0 1 9 16V8A1 1 0 0 1 10.555 7.168Z' +
  'M11 9.869V14.131L14.197 12Z';
export const PLAY_ICON_COLOR = '#3D8BD0';

export function PlayIcon({ size = 24, color = 'currentColor', className }: { size?: number; color?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d={PLAY_ICON_PATH} fill={color} fillRule="evenodd" />
    </svg>
  );
}
