# Theme Final — colour system context (for another product's codebase)

This file is a complete, self-contained record of the **Theme Final** colour system: every colour decision that
was reviewed and approved, component by component, for Light and Dark. It was built and approved on the
Motadata ServiceOps prototype (14–17 Dec 2026). Use it to define the same colours in another product.

**Who decides:** Zeni (Product Designer) approved every value h lere. Nothing in this file is a suggestion; it is final.
**How to use it:** read sections 1–3 first (the rules and the palette), then apply sections 4–13 component by component.
Values are written as a palette shade name **and** its hex, so they work in any codebase (CSS variables, Tailwind,
SCSS, a token JSON). Where a colour is a blend, the **solid hex** of the blend is given, so the product never needs opacity.

---

## 1. The rules behind every decision (read first)

1. **Palette = shadcn / Tailwind v4 colours** (ui.shadcn.com/colors).
   - **Light mode uses the `slate` neutrals.** **Dark mode uses the `zinc` neutrals.**
   - Accent colours come from the same palette (red, orange, amber, yellow, emerald, blue, violet, …).
2. **Palette shades only, no opacity in the product.** When a design needs "X at 12%", compute the solid colour of X
   blended over the surface it sits on, and ship that hex. (Every such value below already gives the solid hex.)
3. **Dark background = Near-black.** Page `zinc-950`. One step up for cards and panels (`zinc-900`), two steps up for
   popups and fills (`zinc-800`). A softer "charcoal" dark (page `zinc-900`) was tried and **retired**.
4. **Dark text never goes brighter than `zinc-200`** (`zinc-50` / `zinc-100` glare on near-black). Brightest = titles.
5. **Accessibility:** important data (values, status, priority, IDs) and **people avatars** must meet **WCAG AA (4.5:1)**.
   Minor decorative elements (placeholders, dividers, captions) may be below AA.
6. **One colour = one meaning, everywhere.** A status, priority or role reads in the same colour on a grid, a detail
   page, a card, a menu and a form. Keep ONE shared map (status → colour family) and reuse it on every surface.
7. **Accent pill rule (Dark):** tile = the colour's **500 shade at 12%** on the page (solid hex below); text = a **solid**
   shade between 300 and 500 that passes 4.5:1 on that tile. Never faded text.
   **Accent pill rule (Light):** tile = the colour's **50 shade** (grey uses `slate-100`); text = the lightest shade that
   passes 4.5:1 on its tile (**600** for blue, violet, indigo, grey; **700** for red, orange, yellow, green, teal, cyan, pink, lime).
8. **Accents go into pills, grid columns and avatars only — never into charts.** Charts have their own colour
   foundation (section 13), not taken from the brand palette.
9. **Hover and selected are always different colours.** Hover is the softer one.
10. **Neutral main colour.** The primary button, checkbox, radio, switch, picked date and selected tab all use the
    neutral main colour (Light `slate-900`, Dark `zinc-300`), not blue. **Blue is kept for links only.**
11. **Before changing any colour on any page: ask the designer first.** Applying an already-approved component colour
    to make a page match is fine.

---

## 2. Palette reference (hex)

Tailwind v4 / shadcn values, converted from OKLCH to sRGB.

| Family | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| slate | #f8fafc | #f1f5f9 | #e2e8f0 | #cad5e2 | #90a1b9 | #62748e | #45556c | #314158 | #1d293d | #0f172b | #020618 |
| zinc | #fafafa | #f4f4f5 | #e4e4e7 | #d4d4d8 | #9f9fa9 | #71717b | #52525c | #3f3f46 | #27272a | #18181b | #09090b |
| red | #fef2f2 | #ffe2e2 | #ffc9c9 | #ffa2a2 | #ff6467 | #fb2c36 | #e7000b | #c10007 | #9f0712 | #82181a | #460809 |
| orange | #fff7ed | #ffedd4 | #ffd6a7 | #ffb86a | #ff8904 | #ff6900 | #f54900 | #ca3500 | #9f2d00 | #7e2a0c | #441306 |
| amber | #fffbeb | #fef3c6 | #fee685 | #ffd230 | #ffb900 | #fe9a00 | #e17100 | #bb4d00 | #973c00 | #7b3306 | #461901 |
| yellow | #fefce8 | #fef9c2 | #fff085 | #ffdf20 | #fdc700 | #f0b100 | #d08700 | #a65f00 | #894b00 | #733e0a | #432004 |
| lime | #f7fee7 | #ecfcca | #d8f999 | #bbf451 | #9ae600 | #7ccf00 | #5ea500 | #497d00 | #3c6300 | #35530e | #192e03 |
| emerald | #ecfdf5 | #d0fae5 | #a4f4cf | #5ee9b5 | #00d492 | #00bc7d | #009966 | #007a55 | #006045 | #004f3b | #002c22 |
| green | #f0fdf4 | #dcfce7 | #b9f8cf | #7bf1a8 | #05df72 | #00c950 | #00a63e | #008236 | #016630 | #0d542b | #032e15 |
| teal | #f0fdfa | #cbfbf1 | #96f7e4 | #46ecd5 | #00d5be | #00bba7 | #009689 | #00786f | #005f5a | #0b4f4a | #022f2e |
| cyan | #ecfeff | #cefafe | #a2f4fd | #53eafd | #00d3f2 | #00b8db | #0092b8 | #007595 | #005f78 | #104e64 | #053345 |
| sky | #f0f9ff | #dff2fe | #b8e6fe | #74d4ff | #00bcff | #00a6f4 | #0084d1 | #0069a8 | #00598a | #024a70 | #052f4a |
| blue | #eff6ff | #dbeafe | #bedbff | #8ec5ff | #51a2ff | #2b7fff | #155dfc | #1447e6 | #193cb8 | #1c398e | #162456 |
| indigo | #eef2ff | #e0e7ff | #c6d2ff | #a3b3ff | #7c86ff | #615fff | #4f39f6 | #432dd7 | #372aac | #312c85 | #1e1a4d |
| violet | #f5f3ff | #ede9fe | #ddd6ff | #c4b4ff | #a684ff | #8e51ff | #7f22fe | #7008e7 | #5d0ec0 | #4d179a | #2f0d68 |
| purple | #faf5ff | #f3e8ff | #e9d4ff | #dab2ff | #c27aff | #ad46ff | #9810fa | #8200db | #6e11b0 | #59168b | #3c0366 |
| fuchsia | #fdf4ff | #fae8ff | #f6cfff | #f4a8ff | #ed6aff | #e12afb | #c800de | #a800b7 | #8a0194 | #721378 | #4b004f |
| pink | #fdf2f8 | #fce7f3 | #fccee8 | #fda5d5 | #fb64b6 | #f6339a | #e60076 | #c6005c | #a3004c | #861043 | #510424 |
| rose | #fff1f2 | #ffe4e6 | #ffccd3 | #ffa1ad | #ff637e | #ff2056 | #ec003f | #c70036 | #a50036 | #8b0836 | #4d0218 |

### Dark accent tiles: the 500 shade at 12%, as a solid colour

| Family | on page (zinc-950) | on a popup / toast (zinc-800) |
|---|---|---|
| red | #260d10 | #40282b |
| orange | #27150a | #412f25 |
| amber | #261a0a | #413525 |
| yellow | #251d0a | #3f3825 |
| lime | #17210a | #313b25 |
| emerald | #081e19 | #223934 |
| teal | #081e1e | #223939 |
| cyan | #081e24 | #22383f |
| sky | #081c27 | #223642 |
| blue | #0d1728 | #273244 |
| indigo | #141328 | #2e2e44 |
| violet | #191228 | #332c44 |
| purple | #1d1028 | #372b44 |
| fuchsia | #230d28 | #3d2743 |
| pink | #250e1c | #402837 |
| rose | #270c14 | #41262f |
| grey (zinc-500) | #151518 | #303034 |

### Light avatar tiles: the 400 shade at 12% on white, as a solid colour
red #ffeced · orange #fff1e1 · amber #fff7e0 · yellow #fff8e0 · lime #f3fce0 · emerald #e0faf2 · teal #e0faf7 ·
cyan #e0fafd · sky #e0f7ff · blue #eaf4ff · indigo #eff0ff · violet #f4f0ff · purple #f8efff · fuchsia #fdedff ·
pink #ffecf6 · rose #ffecf0

---

## 3. Recommended token structure (three tiers)

How it was built (adapt the names to the target codebase):

1. **Primitives** — the raw palette (`slate-50 … zinc-950 …`, section 2).
2. **Semantic tokens** — meaning, not place (`surface-canvas`, `text-primary`, `border-control`, `status-danger-bg` …). Section 4.
3. **Component tokens** — the product's own variables (page background, grid row hover, button border …) pointed at
   a semantic token or a primitive. Sections 5–13.

A component should only ever read tier 2 or tier 3, never a raw hex.

---

## 4. Semantic tokens — final values

| Token | Light | Dark |
|---|---|---|
| surface-canvas (page) | white #ffffff | zinc-950 #09090b |
| surface-raised (card, panel) | white #ffffff | zinc-900 #18181b |
| surface-subtle | slate-50 #f8fafc | zinc-900 #18181b |
| surface-fill (pills, fills, ID pill) | slate-100 #f1f5f9 | zinc-800 #27272a |
| surface-overlay (popups, menus, dropdowns, date pickers) | white #ffffff | zinc-800 #27272a |
| surface-overlay-hover (row inside a popup) | slate-100 #f1f5f9 | zinc-700 40% on zinc-800 = **#313135** |
| surface-overlay-selected | slate-200 #e2e8f0 | zinc-700 #3f3f46 |
| surface-tooltip | slate-900 #0f172b | zinc-700 #3f3f46 |
| text-strong (page titles, card titles, field values) | slate-900 #0f172b | zinc-200 #e4e4e7 |
| text-primary (headings, values) | slate-800 #1d293d | zinc-300 #d4d4d8 |
| text-value (body values in Dark) | slate-800 #1d293d | zinc-300 75% = **#a1a1a5** |
| text-secondary (labels, secondary text) | slate-600 #45556c | zinc-400 90% = **#909099** |
| text-muted / faint (captions, help) | slate-500 #62748e | zinc-400 #9f9fa9 / zinc-500 #71717b |
| text-on-tooltip | white | zinc-200 #e4e4e7 |
| text-link | blue-600 #155dfc | blue-400 #51a2ff |
| border-subtle (panels, lines, dividers) | slate-200 #e2e8f0 | zinc-800 70% = **#1e1e21** |
| border-control (secondary buttons, icon buttons) | slate-200 #e2e8f0 | zinc-700 60% = **#29292e** |
| border-strong (hover lines) | slate-400 #90a1b9 | zinc-500 #71717b |
| action-primary (main button) | slate-900 #0f172b | zinc-300 #d4d4d8 |
| action-primary-hover | slate-800 #1d293d | zinc-400 #9f9fa9 |
| action-primary-text | white | zinc-900 #18181b |
| status-danger text / tile | red-700 #c10007 / red-50 #fef2f2 | red-400 #ff6467 / #260d10 |
| status-warning text / tile | orange-700 #ca3500 / orange-50 #fff7ed | orange-400 #ff8904 / #27150a |
| status-success text / tile | emerald-700 #007a55 / emerald-50 #ecfdf5 | emerald-500 #00bc7d / #081e19 |
| status-info text / tile | blue-700 #1447e6 (pills: blue-600) / blue-50 #eff6ff | blue-400 #51a2ff / #0d1728 |
| status-neutral text / tile | slate-600 #45556c / slate-100 #f1f5f9 | zinc-400 #9f9fa9 / #151518 |
| scrim behind dialogs | slate-950 at 50% | black at 90% |

---

## 5. Base layers (page, navigation, top bar)

| Surface | Light | Dark |
|---|---|---|
| Page | white | zinc-950 #09090b |
| Left navigation rail | slate-50 #f8fafc | zinc-900 #18181b (half a step above the page) |
| Rail icon | slate-500 #62748e | zinc-400 #9f9fa9 |
| Rail icon hover / selected | slate-900 #0f172b | zinc-200 #e4e4e7 |
| Rail selected pill | slate-200 #e2e8f0 | zinc-700 #3f3f46 |
| Rail hover pill | slate-200 60% on slate-50 = #ebeff5 | zinc-800 #27272a |
| Top bar | page colour (white) + 1px slate-200 line under it | page colour (zinc-950) + 1px line under it |
| Admin / settings side menu | slate-50 | zinc-900; its search box zinc-800 |
| Admin overview section block | slate-50, no outline | zinc-900, no outline |
| Admin overview module card | white, slate-200 line | zinc-800 70% on zinc-900 = #232326, no line |
| Admin overview card icon | slate-600 (neutral, not colourful) | zinc-400 |

Rejected: colour-per-section admin overview; open (unboxed) sections; a navy dark background; charcoal dark.

---

## 6. Text

| Role | Light | Dark |
|---|---|---|
| Page title (h1), card / section title (h2, h3) | slate-800–900 | zinc-200 #e4e4e7 |
| Item titles inside cards (e.g. "Planned Rollout", item card names, analysis titles) | slate-800 | zinc-200 #e4e4e7 |
| Body values | slate-800 #1d293d | zinc-300 75% = #a1a1a5 |
| Grid cell values | slate-800 | zinc-300 75% = #a1a1a5 |
| Labels / secondary text | slate-600 #45556c | zinc-400 90% = #909099 |
| **Form field labels** | slate-600 #45556c | **zinc-500 #71717b** (one step dimmer than other labels) |
| Field value (typed / chosen text) | slate-800 | zinc-200 #e4e4e7 (brighter than its label) |
| Placeholder | slate-400 #90a1b9 | zinc-500 #71717b |
| Captions, timestamps, attachment size line | slate-500 #62748e | zinc-500 #71717b |
| Links (and "View more / View less") | blue-600 #155dfc | blue-400 #51a2ff |

"View more" and "View less" are BOTH plain blue text links (tertiary), never an outlined button.

---

## 7. Actions

| Component | Light | Dark |
|---|---|---|
| Primary button | slate-900 bg, white text; hover slate-800 | zinc-300 bg, zinc-900 text; hover zinc-400 |
| Secondary / outline button | white bg, slate-200 outline, slate-800 text | page bg, zinc-700 60% (#29292e) outline, zinc-300 text |
| Icon button (boxed) | slate-200 outline | zinc-700 60% (#29292e) outline |
| Icon buttons above a list / tab toolbar (Dark only) | — | **filled** zinc-900, no outline, icon zinc-300, hover zinc-800 |
| Listing filters row (search, filters, refresh, interval…) | as Light buttons (Filters button uses the icon colour) | **filled** zinc-900, no outline, icon zinc-300, hover zinc-800; a grouped pair (refresh + interval) has a zinc-800 divider |
| Link / tertiary CTA | blue-600 text | blue-400 text |
| Tabs (underline) | selected slate-900 + slate-900 underline; others slate-600 | selected zinc-300; others zinc-400 85% (#898991) |
| Level / stage tab hover | slate-100 | zinc-800 |
| Stage / level number badge (selected) | same box as the others | outlined zinc-500, not filled |
| Drag grip | slate-300 (darker on hover) | zinc-700 (brighter on hover) |

---

## 8. Inputs and controls

| State | Light | Dark |
|---|---|---|
| Field background | white | page (zinc-950) |
| Field line (rest) | slate-300 #cad5e2 | zinc-700 50% = #242429 |
| Field line (hover) — outline only, no fill change | slate-400 #90a1b9 | zinc-500 #71717b |
| Field focus | slate-500 line + 3px ring slate-500 at 15% (neutral, not blue) | zinc-400 line + 3px ring zinc-400 at 20% |
| Dropdown trigger / date field | same as a text field (open = focused look) | same as a text field |
| Disabled / read-only | bg slate-50, line slate-200, text slate-400 | bg zinc-800 40% (#151517), line zinc-800, text zinc-600 |
| Error | line red-500, message red-600, ring red-500 20% | line red-700, message red-500, ring red-700 30% |
| Warning | line amber-500, message amber-700 | line amber-700, message amber-600 |
| Success | line emerald-500, message emerald-700 | line emerald-700, message emerald-600 |
| Help line | slate-500 | zinc-400 |
| Required star | red-500 | red-400 |
| Checkbox / radio ON | slate-900 fill, white tick | zinc-300 fill, zinc-900 tick |
| Switch ON (every switch, incl. grid "Enable") — no green | slate-900 | zinc-300 |
| Date picker: picked day / OK button | slate-900, white text | zinc-200 on zinc-900 text (one step brighter) |
| Date picker: weekday names, arrows | slate-500 | zinc-500 |
| Date picker: days of other months | slate-300 | zinc-600 |
| Date picker: days / month title | slate-800 / slate-900 | zinc-300 / zinc-200 |
| Date picker placement | opens 4px below its field (or 4px above, pinned by its bottom edge) — same gap as a dropdown | same |

---

## 9. Layers (popups, tooltips, dialogs, drawers, toasts)

| Component | Light | Dark |
|---|---|---|
| Popup / menu / dropdown list / date picker (ONE colour for every floating box) | white, slate-200 line | zinc-800 #27272a, inner lines zinc-700 |
| Row hover inside a popup | slate-100 | #313135 (zinc-700 40% on zinc-800) |
| Tooltip | slate-900, white text | zinc-700 #3f3f46, zinc-200 text |
| Dialog / side panel: page dim behind | slate-950 at 50% | black at **90%** |
| Dialog / side panel edge | soft shadow | thin light rim (white 6%) + 24px glow (white 4%); panel stays page colour |
| Detail drawer (a record opened over a listing) | 1px slate-200 line on its left edge; dim outside it 12% black | 1px zinc-700 line on its left edge; dim outside it **30%** black. The listing behind stays clickable. |
| Toast ("soft colour") | tile = tone-50; icon = tone-600 (outline icon); heading slate-900; message slate-700; close × slate-500; no border | tile = tone-500 12% on zinc-800 (e.g. success #223934, error #40282b, warning #412f25, info #273244); icon tone-400; heading zinc-100; message zinc-300; close zinc-400 |

Toast tones: success = emerald, error = red, warning = amber/orange, info = blue.

---

## 10. Status, priority, severity, levels, SLA, people

### Status pill — coloured text + 6px dot on a soft tile (same colour on EVERY surface)

| Status | Light tile / text | Dark tile / text |
|---|---|---|
| **Open** (own colour, VIOLET) | violet-50 #f5f3ff / violet-600 #7f22fe | #191228 / violet-400 #a684ff |
| In Progress | blue-50 #eff6ff / blue-600 #155dfc | #0d1728 / blue-400 #51a2ff |
| Pending, On Hold | orange-50 #fff7ed / orange-700 #ca3500 | #27150a / orange-400 #ff8904 |
| Approval "Pending" TAG (no dot; also Not Approved, Sent For Approval) | amber-50 #fffbeb / amber-800 #973c00 | #27150a / orange-400 #ff8904 |
| Resolved, Completed | emerald-50 #ecfdf5 / emerald-700 #007a55 | #081e19 / emerald-500 #00bc7d |
| Closed (and other neutral states) | slate-100 #f1f5f9 / slate-600 #45556c | #151518 / zinc-400 #9f9fa9 |
| Cancelled, Rejected | red-50 #fef2f2 / red-700 #c10007 | #260d10 / red-400 #ff6467 |

Dot colour = the text colour. Blue means In Progress ONLY; Open must not be blue.

### Priority — a filled FLAG icon (final), always in the level colour

| Level | Light | Dark |
|---|---|---|
| Urgent / Critical / P1 | red-600 #e7000b | red-400 #ff6467 |
| High / P2 | orange-500 #ff6900 | orange-400 #ff8904 |
| Medium / P3 | yellow-500 #f0b100 | yellow-500 #f0b100 |
| Low / P4 | emerald-500 #00bc7d | emerald-500 #00bc7d |

A second look, four signal bars filled 1–4 in the same colours, exists as an alternative. Text beside it stays neutral.
Priorities written as P1–P4 must map to these same levels (P1 = Urgent … P4 = Low).

### Severity — shield icon + the word, both in ONE colour
Critical red · High orange · Medium yellow · Low green. Dark: red-400, orange-400, yellow-500, emerald-500.
Light: the family's 700/800 shade so the word passes AA (e.g. Medium needs yellow-700/800).

### Urgency and Impact — small 6px dot in the level colour, NEUTRAL text
Same four level colours as priority (red / orange / yellow / green). No coloured word, no scope icon.

### Change / Release risk and type — 6px dot + plain word
Risk uses the level colours. Release type **Standard = blue** (Light blue-500, Dark blue-400).

### SLA pill — small hourglass icon + time
Met = green, breached / overdue = red, running low = orange, on a tone tile. In Light, the word "Met" in slate-600.

### ID pill (e.g. INC-30, CHG-993)
Light: slate-100 tile, slate-900 text. Dark: zinc-800 tile, **zinc-400** text. Same pill on grids, tabs, dashboards.

### Avatars — soft tile with coloured initials
| Who | Light tile / letters | Dark tile / letters |
|---|---|---|
| **Technician / assignee = ORANGE** | #fff1e1 (orange-400 12%) / orange-700 or 800 | #27150a / orange-400 #ff8904 |
| **Requester = BLUE** | #eaf4ff (blue-400 12%) / blue-700 #1447e6 | #0d1728 / blue-400 #51a2ff |
| Everyone else | hue picked from the person's own letters (stable: one person, one colour everywhere) from 10 families; orange, amber, blue and sky are excluded so a role colour always means a role; red and yellow excluded too | same rule, Dark tile + 400 letters |

Avatar tiles are SOLID (never see-through), so stacked avatars don't show letters through each other. In a stack,
a page-coloured ring separates them. All avatar initials must pass AA.

### Unread dots and highlighted rows
Unread dot: solid orange-500 (requester) / blue-500 (technician). Highlighted row tint: the role's 500 shade at 5%.

---

## 11. Data grid (listings)

| Part | Light | Dark |
|---|---|---|
| Header row | clean (page colour, no band); column names slate-500 | clean; column names zinc-400 90% (#909099) |
| Row line | slate-100 #f1f5f9 | zinc-900 80% on zinc-950 = #151518 |
| Row hover | slate-50 #f8fafc | zinc-900 70% on zinc-950 = #141416 |
| Row selected | slate-100 70% on white = #f5f8fb | zinc-900 #18181b |
| Cell values | slate-800 | #a1a1a5 (zinc-300 75%) |
| Pagination | grey tile for the page number | words zinc-500, numbers zinc-400, grey tile |
| Row colours must be SOLID (sticky / frozen columns sit on top of other cells). |

### KPI cards (stat cards above a listing)
| | Light | Dark |
|---|---|---|
| Card | transparent with a slate-200 line | filled zinc-900, no visible line |
| Hover | line slate-300 (fill unchanged) | line zinc-700 (fill unchanged) |
| Number | slate-800 | zinc-200 |
| Label | slate-600 | zinc-300 90% |
| Subtext | slate-500 | zinc-400 |

### Popups inside a listing (manage columns, export)
Search boxes are plain fields with one thin line; no grey block or double line behind "Select all".

---

## 12. Cards and content on detail pages

| Component | Light | Dark |
|---|---|---|
| Properties panel cards (right side) | white with slate-200 line | **filled** zinc-900, no outline (every box inside takes the card colour) |
| Conversation reply box | slate-100 | zinc-900 |
| Conversation dividers (date lines) | slate-200 | zinc-700 60% on page |
| Task cards / relation cards | white, slate-200 line; hover slate-300 line | filled zinc-900, no outline; hover line zinc-700 |
| Approval card hover border | slate-300 | zinc-700 (header hover zinc-900) |
| Item card (e.g. service request item) | as Light | header filled zinc-900, body page colour, title zinc-200 |
| Suggestion cards (right panel) | slate-50 tile, 10px radius | zinc-800 55% on zinc-900 = #202023; hover zinc-800 |
| Highlighted guidance card ("How to fix it") | keeps its approved blue highlight | same |
| Empty-state illustrations (Dark) | — | redrawn in zinc: ground zinc-900, shapes zinc-800, lines zinc-600/700, accent marks zinc-400 on a zinc-800 circle (no blue, no white) |

### AI elements
| Component | Light | Dark |
|---|---|---|
| AI summary card | as product today | **Glow:** no outline; background = a 90° gradient blue → violet at 8% over the page |
| AI card secondary text | — | zinc-500 |
| AI gradient outlines (Reply with AI, Ask AI box) | full | the AI gradient at 40% |
| AI filled action buttons | pastel blue → violet → pink gradient at 18% | neutral fill (white 5%) |
| "Investigate with AI" | stays outlined | stays outlined |
| Listing AI banner ("Clustered by AI") | as today | flat 90° linear gradient in the AI colours (blue, violet, magenta), every stop a solid colour blended into zinc-900 |

The three AI brand colours are kept as they are: #4CB1FE (blue), #731EFB (violet), #F911E3 (magenta).

---

## 13. Dashboards and charts

### Widgets and sections
| Part | Light | Dark |
|---|---|---|
| Widget card | white, **slate-200** border | page tone **zinc-950**; border = header colour |
| Widget header | **slate-100**, no line under it | zinc-600 22% on the card = #19191d |
| Table inside a widget | header row = card colour | header row = card colour |
| Section bar (group header) | section colour at 16% on white, no line under it; title = section colour 55% toward slate-900 | section colour 16% on the card; title = section colour 45% toward zinc-100; stays the same tint when it sticks on scroll; no line under it |
| Heatmap empty / low cells | seq-1 | card tone (not bright blue) |

### Chart colour foundation (`viz` tokens) — NOT from the brand palette, checked for colour blindness and contrast

| Token | Light | Dark |
|---|---|---|
| series-1 blue | #6d91d9 | #589aed |
| series-2 teal | #5dc8b2 | #009187 |
| series-3 violet | #5a4b9a | #734fb9 |
| series-4 rose | #ce7695 | #983e61 |
| series-5 olive | #6e6802 | #726400 |
| series-6 cyan | #30abc0 | #39acc1 |
| series-7 indigo | #5c6ebc | #5567b6 |
| series-8 plum | #7c3570 | #c482b7 |
| series-9 orchid | #9c72b3 | #7a4994 |
| series-10 sky | #79b9f1 | #1f8bc2 |
| series-other | #d4d4d8 | #3f3f46 |
| status-critical | #c43f3e | #dc5e59 |
| status-major | #d36b2d | #e28247 |
| status-warning | #dfa635 | #e7b551 |
| status-healthy | #2e9052 | #51af6f |
| status-info | #64748b | #94a3b8 |
| status-unknown | #71717a | #a1a1aa |
| seq-1 … seq-7 (light → strong) | #e6effc #c4daf5 #a0c0eb #7ba4d9 #5988c4 #3d6daa #26538b | #142030 #1c314c #28466c #365c8c #4a76ae #6492cb #87b1e6 |
| div-1 … div-7 (blue · grey · red) | #3464a0 #668fc2 #a9c0de #e4e4e7 #dcb2af #c87976 #aa4849 | #6795cf #446b9c #2c4462 #3f3f46 #5e3534 #9f4c4c #d27271 |

Rules: use series in order (top 5 preferred), never cycle — a 9th+ series folds into "Other". Status colours are
reserved for state (healthy / warning / major / critical). Gauges use the status colours for their bands.
Axis labels use the secondary text colour; grid lines use border-subtle.

---

## 14. Things that were tried and REJECTED (do not bring back)

- Navy / blue-tinted dark background; soft charcoal dark (page zinc-900) — Near-black is final.
- Status pills with faded (opacity) text, or a 20% tile — the 12% tile with solid text is final.
- Bright 950-shade tiles (read brown / maroon on dark).
- Outlined "View less" button.
- Blue focus rings on fields (focus is neutral).
- Green switches (switches use the main colour).
- Colour-per-section admin overview; multicolour widget headers.
- Solid (full colour) dashboard section bar.
- Extra AI card looks (soft light, halo, mist, aurora, beam).
- Chart colours mixed from the brand accents ("calm", "soft") — replaced by the viz foundation.
- A per-cell "header cell" option in tables (headers are a whole row or column only).

---

## 15. Order to apply it in a new product (suggested)

1. Add the palette (section 2) as primitives.
2. Add the semantic tokens (section 4) for Light and Dark.
3. Point the product's existing colour variables at them (page, text, borders, buttons, links).
4. Build ONE shared status → colour map and ONE level → colour map (section 10); use them on every surface.
5. Apply components in this order: base layers → text → actions → inputs → layers → pills and people → grid →
   cards → dashboards and charts.
6. Check every screen in both modes for colours left over from the old theme, and check AA on important data and avatars.
7. Ask the designer before any colour that is not in this file.

---

## 16. Putting it into `variable.less`

The target product keeps its colours in a `variable.less` file. Do it like this:

- **Use CSS custom properties** (`--name: value;`) inside the Less file, not Less `@variables`, for every colour that
  changes between Light and Dark. Less variables are fixed at build time and cannot switch theme at runtime.
  Less `@variables` are fine for the raw palette (section 2) if the team likes them, as long as the theme-dependent
  ones are custom properties that point at them.
- **Light values go on `:root`. Dark values go on the dark-theme selector** the product already uses
  (ServiceOps used `[data-theme='dark-theme']` on `<html>`). Only the values change between the two blocks, never the names.
- **Keep the product's existing variable names.** ServiceOps's names below came from the same dev `variable.less`
  family (`--page-background-color`, `--detail-text`, `--primary-button-bg` …). Where the other product has the same
  name, just change the value. Where it has a different name for the same job, change that variable's value to the
  one listed for the same job. Where it has nothing for a job (e.g. no `--status-open`), add the new variable.
- **Every value is a solid hex.** No `rgba()`, no `color-mix()`, no opacity.

### Ready-to-paste block

```less
// ============ Theme Final — Light (slate) ============
:root {
  // Surfaces
  --page-background-color: #ffffff;      // page, field background, top bar
  --nav-panel-bg: #f8fafc;               // left rail, admin menu        slate-50
  --detail-surface: #f8fafc;             // subtle panel                  slate-50
  --dropdown-background: #ffffff;        // every popup / menu / picker
  --dropdown-hover-background: #f1f5f9;  // row hover inside a popup      slate-100
  --tooltip-background-color: #0f172b;   //                               slate-900
  --tooltip-text-color: #ffffff;

  // Text
  --page-text-color: #1d293d;            // body values                   slate-800
  --detail-text: #1d293d;                //                               slate-800
  --detail-title: #0f172b;               // page / card / item titles     slate-900
  --detail-text-secondary: #45556c;      // labels, secondary             slate-600
  --detail-text-muted: #62748e;          // captions, help                slate-500
  --detail-text-faint: #62748e;          //                               slate-500
  --field-label: #45556c;                // form field labels             slate-600
  --field-value: #1d293d;                // typed / chosen value          slate-800
  --input-placeholder-color: #90a1b9;    //                               slate-400
  --page-link-color: #155dfc;            // links, View more / less       blue-600

  // Lines
  --detail-border: #e2e8f0;              // panels, dividers              slate-200
  --detail-border-soft: #f1f5f9;         // grid row lines                slate-100
  --widget-border-color: #e2e8f0;        // KPI and widget cards          slate-200
  --default-button-border: #e2e8f0;      // secondary + icon buttons      slate-200
  --border-color-hover: #90a1b9;         //                               slate-400

  // Fields and controls
  --field-border-color: #cad5e2;         // rest                          slate-300
  --field-border-hover: #90a1b9;         // hover (outline only)          slate-400
  --focus-color: #62748e;                // focus line (neutral)          slate-500
  --field-ring: #e7eaee;                 // 3px focus ring (slate-500 15% on white)
  --field-disabled-bg: #f8fafc;  --field-disabled-border: #e2e8f0;  --field-disabled-text: #90a1b9;
  --field-error: #fb2c36;  --field-error-text: #e7000b;
  --field-warning: #fe9a00; --field-warning-text: #bb4d00;
  --field-success: #00bc7d; --field-success-text: #007a55;
  --control-on: #0f172b;  --control-on-ink: #ffffff;   // checkbox, radio, picked date
  --switch-on: #0f172b;                                  // every switch, no green

  // Main colour, buttons, tabs, pills
  --primary: #0f172b;
  --detail-accent: #0f172b;
  --primary-button-bg: #0f172b;          //                               slate-900
  --primary-button-hover-bg: #1d293d;    //                               slate-800
  --primary-button-text: #ffffff;
  --default-button-text: #1d293d;
  --tab-active-color: #0f172b;
  --tab-inactive-color: #45556c;
  --detail-pill-bg: #f1f5f9;             // ID pill, neutral fills        slate-100
  --detail-pill-text: #0f172b;
  --detail-segment-active-bg: #f1f5f9;

  // Navigation rail
  --nav-icon-color: #62748e;  --nav-icon-selected: #0f172b;
  --nav-pill-selected: #e2e8f0;  --nav-pill-hover: #ebeff5;

  // Grid
  --grid-header-text: #62748e;           //                               slate-500
  --grid-row-hover: #f8fafc;             //                               slate-50
  --grid-row-selected: #f5f8fb;          // slate-100 70% on white

  // Status (tile / text) — section 10
  --status-open-bg: #f5f3ff;     --status-open-text: #7f22fe;       // violet
  --status-progress-bg: #eff6ff; --status-progress-text: #155dfc;   // blue
  --status-pending-bg: #fff7ed;  --status-pending-text: #ca3500;    // orange (Pending, On Hold)
  --status-done-bg: #ecfdf5;     --status-done-text: #007a55;       // emerald (Resolved, Completed)
  --status-closed-bg: #f1f5f9;   --status-closed-text: #45556c;     // grey
  --status-cancel-bg: #fef2f2;   --status-cancel-text: #c10007;     // red
  --detail-tag-danger-bg: #fef2f2;  --detail-tag-danger-text: #c10007;
  --detail-tag-warning-bg: #fff7ed; --detail-tag-warning-text: #ca3500;
  --detail-tag-success-bg: #ecfdf5; --detail-tag-success-text: #007a55;
  --detail-tag-info-bg: #eff6ff;    --detail-tag-info-text: #155dfc;

  // Levels: priority flag, severity, urgency / impact dots, risk
  --lvl-urgent: #e7000b; --lvl-high: #ff6900; --lvl-medium: #f0b100; --lvl-low: #00bc7d;

  // People
  --avatar-technician-bg: #fff1e1;  --avatar-technician-text: #9f2d00;   // orange
  --avatar-requester-bg: #eaf4ff;   --avatar-requester-text: #1447e6;    // blue

  // Cards and layers
  --kpi-card-bg: transparent;  --kpi-card-border: #e2e8f0;  --kpi-card-border-hover: #cad5e2;
  --conv-bubble-bg: #f1f5f9;
  --widget-header-bg: #f1f5f9;
  --scrim-color: rgba(2, 6, 24, 0.5);    // the one allowed alpha: the dim behind dialogs
  --drawer-edge: #e2e8f0;
}

// ============ Theme Final — Dark (zinc, Near-black) ============
[data-theme='dark-theme'] {
  // Surfaces
  --page-background-color: #09090b;      // page                          zinc-950
  --nav-panel-bg: #18181b;               // left rail, admin menu         zinc-900
  --detail-surface: #18181b;             //                               zinc-900
  --dropdown-background: #27272a;        // every popup / menu / picker   zinc-800
  --dropdown-hover-background: #313135;  // zinc-700 40% on zinc-800
  --tooltip-background-color: #3f3f46;   //                               zinc-700
  --tooltip-text-color: #e4e4e7;         //                               zinc-200

  // Text (never brighter than zinc-200)
  --page-text-color: #a1a1a5;            // body values (zinc-300 75%)
  --detail-text: #a1a1a5;
  --detail-title: #e4e4e7;               // titles                        zinc-200
  --detail-text-secondary: #909099;      // labels (zinc-400 90%)
  --detail-text-muted: #909099;
  --detail-text-faint: #9f9fa9;          //                               zinc-400
  --field-label: #71717b;                // form field labels             zinc-500
  --field-value: #e4e4e7;                //                               zinc-200
  --input-placeholder-color: #71717b;    //                               zinc-500
  --page-link-color: #51a2ff;            //                               blue-400

  // Lines
  --detail-border: #1e1e21;              // zinc-800 70% on zinc-950
  --detail-border-soft: #151518;         // grid row line (zinc-900 80%)
  --widget-border-color: #1e1e21;
  --default-button-border: #29292e;      // zinc-700 60% on zinc-950
  --border-color-hover: #71717b;         //                               zinc-500

  // Fields and controls
  --field-border-color: #242429;         // zinc-700 50% on zinc-950
  --field-border-hover: #71717b;         //                               zinc-500
  --focus-color: #9f9fa9;                //                               zinc-400
  --field-ring: #27272b;                 // zinc-400 20% on zinc-950
  --field-disabled-bg: #151517;  --field-disabled-border: #27272a;  --field-disabled-text: #52525c;
  --field-error: #c10007;  --field-error-text: #fb2c36;
  --field-warning: #bb4d00; --field-warning-text: #e17100;
  --field-success: #007a55; --field-success-text: #009966;
  --control-on: #d4d4d8;  --control-on-ink: #18181b;
  --switch-on: #d4d4d8;

  // Main colour, buttons, tabs, pills
  --primary: #e4e4e7;
  --detail-accent: #e4e4e7;
  --primary-button-bg: #d4d4d8;          //                               zinc-300
  --primary-button-hover-bg: #9f9fa9;    //                               zinc-400
  --primary-button-text: #18181b;        //                               zinc-900
  --default-button-text: #d4d4d8;
  --toolbar-button-bg: #18181b;          // filled list-toolbar buttons, no outline
  --toolbar-button-hover-bg: #27272a;
  --tab-active-color: #d4d4d8;
  --tab-inactive-color: #898991;         // zinc-400 85%
  --detail-pill-bg: #27272a;             // ID pill                       zinc-800
  --detail-pill-text: #9f9fa9;           // ID pill text                  zinc-400
  --detail-segment-active-bg: #27272a;

  // Navigation rail
  --nav-icon-color: #9f9fa9;  --nav-icon-selected: #e4e4e7;
  --nav-pill-selected: #3f3f46;  --nav-pill-hover: #27272a;

  // Grid
  --grid-header-text: #909099;
  --grid-row-hover: #141416;             // zinc-900 70% on zinc-950
  --grid-row-selected: #18181b;          //                               zinc-900

  // Status (tile / text): tile = 500 at 12% on the page, text solid
  --status-open-bg: #191228;     --status-open-text: #a684ff;
  --status-progress-bg: #0d1728; --status-progress-text: #51a2ff;
  --status-pending-bg: #27150a;  --status-pending-text: #ff8904;
  --status-done-bg: #081e19;     --status-done-text: #00bc7d;
  --status-closed-bg: #151518;   --status-closed-text: #9f9fa9;
  --status-cancel-bg: #260d10;   --status-cancel-text: #ff6467;
  --detail-tag-danger-bg: #260d10;  --detail-tag-danger-text: #ff6467;
  --detail-tag-warning-bg: #27150a; --detail-tag-warning-text: #ff8904;
  --detail-tag-success-bg: #081e19; --detail-tag-success-text: #00bc7d;
  --detail-tag-info-bg: #0d1728;    --detail-tag-info-text: #51a2ff;

  // Levels
  --lvl-urgent: #ff6467; --lvl-high: #ff8904; --lvl-medium: #f0b100; --lvl-low: #00bc7d;

  // People
  --avatar-technician-bg: #27150a;  --avatar-technician-text: #ff8904;
  --avatar-requester-bg: #0d1728;   --avatar-requester-text: #51a2ff;

  // Cards and layers
  --kpi-card-bg: #18181b;  --kpi-card-border: transparent;  --kpi-card-border-hover: #3f3f46;
  --props-card-bg: #18181b;            // right-panel cards, filled, no outline
  --conv-bubble-bg: #18181b;
  --widget-card-bg: #09090b;  --widget-header-bg: #19191d;
  --scrim-color: rgba(0, 0, 0, 0.9);     // dim behind dialogs and side panels
  --drawer-dim: rgba(0, 0, 0, 0.3);      // dim outside a record drawer
  --drawer-edge: #3f3f46;
}
```

The chart (`viz`) tokens in section 13 go in the same two blocks, unchanged.
Names starting `--status-*`, `--lvl-*`, `--kpi-*`, `--grid-header-text`, `--detail-title`, `--field-*`, `--control-*`,
`--switch-on`, `--toolbar-*`, `--props-card-bg`, `--widget-*`, `--scrim-color`, `--drawer-*` are suggested names for
jobs the dev file may not have yet; rename them to the product's style if needed.

---

## 17. Statuses, levels and people the product has that are not listed here

The product shares some statuses with ServiceOps and has some of its own. Map each one by its **meaning**, not its name:

| What the status means | Colour family | Examples |
|---|---|---|
| New, not yet picked up | **violet** (Open) | Open, New, Submitted, Requested, Draft-for-review |
| Someone is working on it | **blue** (In Progress) | In Progress, Running, Scanning, Deploying, Assigned |
| Waiting on something / someone | **orange** (Pending) | Pending, On Hold, Waiting, Awaiting approval, Paused, Queued |
| Finished well | **emerald** (Done) | Resolved, Completed, Success, Approved, Healthy, Compliant |
| Finished, no longer active | **grey** (Closed) | Closed, Archived, Expired, Not scanned, Unknown |
| Stopped or failed | **red** (Cancelled) | Cancelled, Rejected, Failed, Declined, Breached, Non-compliant |

- If a product genuinely needs a 7th meaning, pick from **teal, cyan, indigo or pink** using the same tile rule
  (Light 50 tile + 600/700 text; Dark 500 at 12% + solid text, section 2). Never reuse the six above for a new meaning,
  and never use orange or blue for something that is not "waiting" / "working" (they also mean the two avatar roles).
- **Levels** (priority, severity, urgency, impact, risk, any High/Medium/Low scale) always use the four level colours:
  red · orange · yellow · green. A 5-step scale adds a deeper red for the top step (Light red-800, Dark red-600).
- **People:** the person *doing the work* is orange, the person *asking* is blue, everyone else gets a stable hue from
  their name (section 10). If the product has other roles, keep them on the hashed hues rather than inventing role colours.
- Every status shows as a **pill: coloured text + 6px dot on a soft tile**, the same on every surface.

---

## 18. Dashboards in the other product

The dashboard decisions (section 13) carry over directly:

- Widget card in the page tone (Dark zinc-950 / Light white) with a slate-200 / matching-header border, header band one
  step lighter (Light slate-100, Dark #19191d), no line under the header.
- Section bars tinted at 16% of the section colour, no line under them, the same tint while sticky.
- **All charts read only the `viz` tokens.** Series in order, a 9th+ series folds into "Other", status colours only for
  state, sequential ramp for heatmaps, diverging ramp for above/below a midpoint.
- KPI tiles on a dashboard follow the KPI card rule (section 11): Light line only, Dark filled zinc-900.
- Widget types that ServiceOps does not have: use the same card + header; tables inside a widget use the card colour
  for their header row; anything that colours by category uses `viz-series`, by state uses `viz-status`.

---

## 19. Visual reference (optional)

The approved screens can be seen live in Light and Dark in the review artifact (Screens and Components tabs):
https://claude.ai/artifact/DTrBzhqWQxyd61QWLeh2KY
This file is complete without it; use the link only to see how a value looks in place.
