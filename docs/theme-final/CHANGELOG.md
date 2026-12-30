# Theme Final — change log

A plain record of colour changes made in the Theme Final theme (shadcn palette: slate in Light, zinc in Dark).
Every change below was decided by Zeni. Detailed values live in the review artifact's **Components** tab.

## 16 Dec 2026

### Vulnerability dashboard charts (Light and Dark)
- **Why:** the chart colours were too bright and hard on the eyes.
- **What changed:** every chart colour on the Vulnerability (New) dashboard is softened. It keeps its meaning (red is still
  red, green is still green) but is mixed 25% into the card it sits on, so nothing glares.
- **Applies to:** Vulnerabilities Over Time, Fixes Arrived, the risk bars, the scatter, and every donut on that dashboard,
  in both Light and Dark. Other themes (Blue, Black Final) are unchanged.

### Compliance
- **Compliance Audit listing, Status column:** now uses the approved status pill (coloured text and dot on a soft tile),
  the same as every other listing. It was a dot with plain grey text.
- **Compliance Score and Rule Score bars (Dark):** softened 25% into the page, so they no longer glow.
- **Rules page (technician):** fixed a layout bug. The OS Name and Benchmark cells were missing their table cell, so
  every column after them shifted one place left and Rule Score appeared to be missing. Each rule now shows one OS name
  and one benchmark, and the rest behind a "+N" pill.

### Listing grids (Soft charcoal, Dark)
- Grid values are one step brighter (zinc-300, was zinc-300 at 80%). Near-black and Light are unchanged.

### AI summary cards (Dark)
- The Knowledge article page and the asset Overview pages now use the same AI summary look as the Request page
  (no outline, soft AI colour, quieter secondary text).
- The Project page and the pages opened from My Approvals were also brought onto the same look.

### Support Portal editor (Dark)
- Widgets panel: a widget already on the page is now shown quietly (no fill, soft line, dimmed name, soft green tick)
  instead of a filled grey card with a bright green circle.

### Leftover sweep (all screens, Light and Dark)
- Every screen was checked for colours left over from the old themes. Fixed: chart axis labels on the Patch, Endpoint
  and Vulnerability pages; the grey dot in Closed and In Stock status pills; the "Modified by" avatar on the Workflow
  listing; the AI suggestion cards in the right panel of the newer modules.

### Dashboard module (Dark)
- Chart colours: Soft palette (approved).
- Hovering a legend keeps the hovered colour visible (it used to turn black).
- Widget card in the page tone (zinc-900 on Soft charcoal, zinc-950 on Near-black), header one step lighter.
- A table inside a widget uses the card colour for its header row.
- Section bar: Tinted and Solid are both kept as a switch until approved.
- Manage dashboards page uses the same colours as the other listings.

### Later on 16 Dec 2026
- **Vulnerability dashboard donuts** (Vulnerability Type, Endpoints by OS and the others): now use the same approved chart
  palette as the Dashboard module, picked by colour family so meaning holds. The white ring around each slice in Dark is
  gone (the chart read its colours before the page was ready).
- **Vulnerability dashboard tables** (Top CVEs to Fix, Top Patches to Deploy): IDs use the standard ID pill.
  The same ID pill was applied to ID buttons on Compliance, Patch and Endpoint tabs that still used blue link text.
- **Properties panel, filled cards:** every box inside a card now takes the card colour (the Additional Fields header
  showed the page colour). The Vulnerability (CVE, Endpoint) and Compliance (Audit, Endpoint, Benchmark) pages, which
  have their own properties panel, now use the same filled cards. "How to fix it" keeps its approved blue highlight.

### Evening, 16 Dec 2026
- **AI card action buttons** (Find similar requests, Suggest KB): in Dark they sit on a neutral see-through fill that
  reads on the AI card's gradient.
- **AI card glow:** three calmer variants are in Review (Soft light, Halo, Mist); Glow stays the approved default.
- **Conversation dividers** (date lines, "12 activities"): calmer lines in Dark.
- **Avatars in Dark are solid tiles:** stacked avatars no longer show letters through each other; a stack uses a
  slightly stronger tile so the border between them shows.
- **Right-rail unread dot:** the same blue as the dot in the listing's status pill (it was almost invisible in Dark).
- **Listing row tints** (orange and blue highlighted rows, e.g. INC-30, INC-37): the 500 shade at 8%, in Light and Dark.

### Dashboard, late 16 Dec 2026
- **Section header (Dark):** Tinted is final. The header keeps the same tinted colour while it sticks to the top on
  scroll (it used to switch to the full bright colour). The Solid option was removed.
- **Chart colours (Dark):** made calmer. New default "Calm" (the 400 shades pushed 38% into the card); "Calmer" and the
  earlier "Soft" are kept in Review to compare. The Vulnerability dashboard follows the same choice.
- **Heatmap (Dark):** empty and low cells take the card tone instead of a bright light-blue block.

### Final calls, 16 Dec 2026
- **Dark background = Near-black (final).** Soft charcoal is retired (its code stays). Everything now opens on
  Near-black and uses Near-black's values: page zinc-950, widget card zinc-950, panel cards zinc-900, etc.
  Chart colours are now mixed into the Near-black card.
- **AI Summary card on detail pages:** stays on the approved Glow (the extra variants were withdrawn).
- **Listing AI banner (Clustered by AI):** glow built from the gradient's own colours. New default "Aurora" (soft blue,
  violet and magenta lights); "Gradient edge" and "Top beam" are in Review to compare.

### Dashboard and listings, last pass 16 Dec 2026 (Dark)
- **Dashboard section header:** no line under it.
- **Dashboard widgets:** the widget's outline is the same colour as its header band.
- **Listing AI banner:** the glow now blends cleanly to the edges (a bright line used to show along the bottom and left
  edge) and sits on a lighter base (zinc-900, not the near-black page), so it is subtle even while glowing.
- **Listing filters row:** options in Review to separate it from the grid; default "Filled buttons" (soft filled tiles,
  no outline, brighter icons). "Own band" and "Brighter outlines" are there to compare.
- **Listing filters row = Filled buttons (approved).** Also covers the Refresh + auto-refresh (5m) group.
- **Listing row tints** (orange and blue rows): 5% (was 8%), Light and Dark.
- **Listing AI banner:** now a flat linear gradient in its own colours (blue, violet, magenta) on zinc-900, no rounded
  "volume" glow. Default "Linear"; "Diagonal", "Fade from left" and "Centre glow" are in Review. Aurora, Gradient edge,
  Top beam and Glow were removed.
- **Chart colours: palette shades only.** No opacity and no mixing. Each chart colour is now a real palette shade from
  the same family. "Calm" = the shade closest to the earlier calm look (blue-800, emerald-700, amber-700, red-800,
  violet-800, cyan-700, pink-800, slate-500, lime-600, orange-800); "Calmer" = one shade darker. Soft was removed.
- **Chart colours:** the earlier "Calmer" (greyed) look is back as a third option, "Calmer (earlier)". Its colours are
  stored as solid colours, so nothing uses opacity on screen.
- **Listing AI banner:** the earlier looks (Aurora, Gradient edge, Top beam, Glow) are back beside the four linear ones,
  to compare. Default stays "Linear".
- **Chart colours:** "Calmer (earlier)" removed; the earlier **Calm (400 at 62%)** tone is back as "Calm 62% (earlier)",
  stored as solid colours.
- **Listing AI banner, Linear in five tones** (softest · softer · current · stronger · strongest), same colours and
  direction. Every gradient stop is now a solid colour (blended into zinc-900), so the banner uses no opacity on screen.

### Chart colour library (proposal), 16 Dec 2026
A separate data-visualisation colour set for ServiceOps and ObserveOps, not taken from the brand palette:
8 series colours + Other, 6 status colours, a 7-step sequential ramp and a 7-step diverging ramp, light and dark.
Checked for colour blindness and contrast. Page: docs/theme-final/chart-colours.html. Not applied to the product yet.

### Chart colour foundation APPLIED, 16 Dec 2026 (Zeni)
- Theme Final now defines the `--viz-*` tokens (light and dark): `--viz-series-1…10`, `--viz-series-other`,
  `--viz-status-critical/major/warning/healthy/info/unknown`, `--viz-seq-1…7`, `--viz-div-1…7`.
- Dashboard charts read them directly: series colours, the Other grey, the heatmap (seq-1 → seq-7) and the gauge
  bands (healthy / warning / critical). Other themes keep their old chart colours as fallbacks.
- The chart-colour option in Tweaks (Calm / Calmer / Calm 62%) is removed: the foundation replaces it.
- Listing AI banner: only the four Linear tones stay (softest, softer, current, stronger); the rest were removed.

### Page check 1: Requests listing, 16 Dec 2026 (Zeni)
- Dark orange row tint: kept as it is.
- Light grid lines one step lighter (slate-100); Light row hover one step darker (slate-50); Light selected row slate-100 at 70%.
- Light filters row: the Filters button now has the same colour as the icon buttons.
- Both modes: search boxes inside popups (Manage columns, Export) are plain fields with one thin line; the grey block
  and double line behind "Select all fields" are gone.
- Both modes: the unread dots at the row's left edge are solid (orange-500 requester, blue-500 technician).
- Light field states: rest line slate-200, hover slate-300, focus slate-400 with a softer ring, placeholder slate-400,
  disabled and read-only slate-50.
- New: a Pages tab in the review artifact tracks all 126 pages; the component log is also saved in
  docs/theme-final/component-log.md.
- Requests listing approved in both modes (Zeni). Field states page: the date field now matches the other fields.
- KPI cards (all listings): hover no longer changes the fill; the border shows instead (Light slate-300, Dark zinc-700).

### Page check 2: Request detail, 16 Dec 2026 (Zeni)
- Tasks tab: status shows the approved status pill, priority the approved bars, assignee the approved soft avatar.
- Relations tab (every module that has one): the same approved status pill, priority bars and soft avatar.
- Header Status button: its dot uses the approved status colour (Open = violet), like the grid.
- One shared status-colour list (`statusTone` in columnLooks) so a status reads the same on every surface.
- Conversation: the requester's name uses the title colour (Dark).
- Detail pages (Dark): the boxed icon buttons above a tab's list (search, filter, sort, and the like) are filled, with no outline, like the listing filters row.
- Tasks tab: cards filled with no outline (Dark); the second line is calmer (secondary text, regular weight); edit and delete are the lucide Pencil and Trash2.
- Approvals tab: card hover border softer (Light slate-300, Dark zinc-700, header hover zinc-900); approver avatars are the approved soft tile.
- Relations tab: the record ID uses the theme colour, not link blue; cards filled with no outline (Dark).

### Page check 2, round 3 (16–17 Dec 2026, Zeni)
- Right panel (every detail page): Urgency is a coloured word (no dot); Priority shows the approved priority icon instead of a single bar.
- AI Suggestions: status tags are the approved status pills; cards have a visible fill and hover in Dark.
- Audit Trail (19 detail pages): the new value takes its accent colour (a status in its status colour, a level in its level colour); other values stay in the text colour.
- Stacked avatars: overlap reduced, a page-coloured ring between each, smaller letters.
- AI Summary: "Investigate with AI" stays outlined; the other two buttons use a calm pastel blue → violet → pink gradient (Light and Dark).
- Attachments: the size / uploaded-by line is one step darker in Dark (zinc-500).
- Avatars, product-wide: each avatar's tint is chosen from its own letters, so a person wears one colour everywhere (red and yellow left out). Light: hue-100 tile with 700 letters; Dark: the approved accent tile.
- Activity "+" buttons: kept as they are (Zeni).

### 17 Dec 2026 (Zeni)
- Accent tile is FINAL at 12% (the 20% option is removed from Tweaks; its CSS stays unused).
- Avatar roles are fixed: technician / assignee = ORANGE tinted tile, requester = BLUE tinted tile (swapped from before), in Light and Dark, everywhere (grid, detail pages, unread dots, row tints follow).
- Everyone else (no role) keeps a tint chosen from their letters, from 10 hues; orange, amber, blue and sky are kept out so a role colour always means a role.

### Page check 3: Request detail V2 (INC-33), 17 Dec 2026
- Status colours on every detail page now match the grid: In Progress blue, Pending and On Hold orange (header chip, right panel, forms). Theme Final variables --status-progress / --status-pending / --status-hold; other themes unchanged.
- Header Priority (Request V1 and V2, Problem, Change, Release) and the Incident Details Priority field show the approved priority icon instead of a dot.

### Light accent decisions, in review (17 Dec 2026)
- Status pills (Light): Now · Lighter where safe (suggested) · Neutral text · All 700. New tiles = the 400 shade at 12% on white, stored as solid colours. Each text shade is checked for 4.5:1 on its own tile.
- Avatar tiles (Light): Now (100 shade) · Like the pills (400 at 12%).
- ID pill (Light): slate-100 now · slate-200 suggested.
- Urgency and Impact (Zeni, 17 Dec 2026), everywhere: listing columns, the right panel on every detail page and the Incident Details form show a small 6px dot in the level colour (the same as priority: red, orange, yellow, green) with neutral text. This replaces the coloured word (Urgency) and the plain word / scope icon (Impact).
- Light status pills / avatar tiles, review options reworked (17 Dec 2026): Now · Like SLA (50 tile; grey = slate-100) · Like SLA with neutral text · 100 tile · 400 at 12%. Avatars: Now · Like SLA (50 tile) · 400 at 12%. Text is always the lightest palette shade that passes 4.5:1 on its tile.
- Incident Details form: the Assignee field shows the technician avatar (orange tile) instead of a blue dot (17 Dec 2026).

### Light mode colours approved (17 Dec 2026, Zeni)
- Status pills and accent tiles: the 50 shade, like the SLA pills; text the lightest AA-safe shade (600 or 700).
- Avatar tiles: the 400 shade at 12% (solid); letters 700 or 800.
- Priority column: filled flag, final.
- ID pill: slate-100, confirmed.
- Dashboard section bar in Light, in review (17 Dec 2026): Now (full colour) · Whisper tint 6% · Soft tint 10% (suggested) · Tint like Dark 16% · Soft tint + 3px colour line. The section colour is mixed into white (solid), title = section colour 55% toward slate-900.

### Service request detail pass (17 Dec 2026, Zeni)
- Stage tabs (Tasks) and level tabs (Approvals): the selected number badge is the same box as the others; in Dark it is outlined (zinc-500), not filled.
- Task cards: drag grip quieter (Dark zinc-700, Light slate-300; brighter on hover); the meta line is one step brighter in Dark (zinc-300); long dates are cut with … instead of running past the card.
- Service request item card (Dark): header filled zinc-900, body on the page colour; Description and configuration titles zinc-200.
- Dialogs and side panels (Dark): softer shadow (thin light rim 6% + 24px glow 4%).
- In review: page dim behind dialogs (Dark 85 / 90 / 95%), level tab hover (Light), AI Summary button gradient strength (Light 10 / 14 / 18 / 24%), field states (Light: calm / firmer / blue focus).
- Detail drawers (17 Dec 2026, Zeni): a line on the drawer's left edge (Dark zinc-700, Light slate-200) and a soft dim over everything outside the drawer (Light 12%; Dark 45%, in review 30 / 45 / 60%). The listing behind stays clickable.
- Approved (17 Dec 2026): dialog dim 90% (Dark) · level tab hover slate-100 (Light) · AI Summary buttons 18% (Light) · field states firmer lines (Light) · dashboard section bar tint 16% with no line under it (Light). In review: widget header + border one colour (Light: slate-50 / 100 / 200).
- Approved (17 Dec 2026): Light widget header slate-100 / border slate-200 / no underline; detail drawer dim 30% (Dark).
- Create forms (Dark, 17 Dec 2026): the empty-state pictures (Assets, Configuration Items, Endpoints, Offices, Patches, Packages, Registry, Items) are drawn in zinc: ground zinc-900, shapes zinc-800, lines zinc-600/700, the blue + kept. Create Incident approved in both modes.
- Create-form pictures (Dark, 17 Dec 2026, Zeni): the + badge and other accent marks are zinc-400 on a zinc-800 circle (no blue, no white).
- Truncated text: instant tooltip + left scroll on hover (task card date range first).
- Problem detail (Dark, 17 Dec 2026): Analysis card titles use data-item-title (zinc-200), same as approved item cards.
- Problems (17 Dec 2026, Zeni): listing AI strip carries data-ai-banner (approved AI banner colours); System Information card title is an h3 with a detail-text icon, same as the other right-panel cards (all detail pages).
- Create forms (17 Dec 2026, Zeni): every date / date-time field (Due By, Start/End Date, Install After, Expiry Date, Start At…) is the product DateField with its calendar popup, not the browser's date box (ModuleCreatePage). The date picker popup now sits at z 10070/10071 so it shows above create pages and dialogs.

## 17 Dec 2026 — Changes page check (started)
- **View less** under a long description is now the same blue text link as **View more** (it was an outlined button). Request, Problem, Change, Release, Project and Request V2 detail pages, plus the My Approvals copies. All themes.
- **Priority P1–P4** (Change and Release) now gets its coloured flag / bars in the header and Key Information. It was grey because the colour rule only knew the words Urgent / High / Medium / Low.
- **Date picker** now opens 4px from its field, the same gap as a dropdown. When there was no room below, it opened above with a wide gap because it guessed its own height; it now sits by its bottom edge. Every date field in the product.
- **Planned Rollout / Actual Rollout** sub-headings (Change and Release, Planning tab) are one step brighter in Dark: zinc-200, the approved item-title colour. Light unchanged.
- **Field labels in Dark** are one step dimmer: zinc-400 at 90% → zinc-500 (Zeni). Every `<label>`, and any text right before an input, textarea, select or field-style trigger (date field, dropdown). Light unchanged. Note: field placeholders are also zinc-500.
- **Attachments (right panel, every detail page):** on hover, the fade behind the download / delete icons now uses the row's own colour (it was a fixed white block in Dark); the icons show the product tooltip; a long file name shows the instant tooltip and scrolls on hover (the browser's white tooltip is gone).
- **Changes listing and Change detail approved in both modes (Zeni, 17 Dec 2026).**

## 17 Dec 2026 — Create Change and Releases
- **Create Change** approved in both modes (same as Create Incident).
- **Release Calendar / Change Calendar** (right panel): drawn like the product date picker — square-cornered days, the picked day in the main colour, today outlined, other-month days dimmed, the same weekday and title colours. The card keeps its own background.
- **Header "Type" (Change and Release):** now shows the record's own type (it was made up from the record ID, so REL-63 read "Minor" in the header and "Major" in the grid) and uses the grid's type colours from one shared list.
- **Status colours on detail pages (Change, Release, Problem):** In Progress is blue and Pending is orange in Key Information and on the status button (they were yellow, violet or orange in different places). Requested reads as Open (violet), Accepted / Passed as green, Failed as red, from the one shared status list.

## 17 Dec 2026 — Technician listings pass
- All 34 remaining technician listings screenshotted in Light and Dark and scanned for old-theme colours.
- **Vulnerability (New) › Exceptions** was not on the themed-page list, so it showed the old Blue look even in Dark. Added; it now follows Theme Final.
- **Projects status colours, by meaning (Zeni approved):** Open violet, Planning orange, Implementation blue, On Hold orange, Completed green, Cancelled red — listing, detail page and Key Information. Theme Final only (new variable `--status-done` for green).
- **Approval Status "Pending" tag** (My Approvals, Patches; also Not Approved / Sent For Approval): stays a tag with no dot; it now reads its own variables (`--approval-pending-bg` / `--approval-pending-text`) and calmer options are in the Review tab for Light and Dark.
- My Approvals: selected KPI card and the coloured action buttons kept as they are (Zeni).
- **Approval "Pending" tag APPROVED (Zeni):** Light = amber-50 tile, amber-800 text (was orange). Dark = unchanged (orange-500 12% tile, orange-400 text). No dot. Also covers Not Approved / Sent For Approval.
- **Pages tab:** all 38 technician listings now recorded.

## 17 Dec 2026 — Asset detail pages (Hardware, Software, Non-IT, Consumable)
- Every tab checked in Light and Dark; header, Overview, properties panel, Relationship map, Relations, History match the approved components.
- **Financials tab (every detail page that has one — 18 drawers):** the four cost cards are now the approved KPI card (Dark filled, no line; neutral numbers in the title colour), and the Cost breakdown bars use the chart colours (`--viz-series-*`) — the Purchase bar was the main colour, a glaring white bar in Dark.

## 18 Dec 2026
- **Soft charcoal is back in Tweaks** (Dark background: Near-black · Soft charcoal), on Zeni's request. Near-black stays the default. Note: refinements made after 16 Dec were tuned on Near-black only, so a few small things (e.g. the filled list-toolbar buttons) do not yet have a charcoal version.
- **AI chat panel (ServiceOps AI / Iris)** now uses Theme Final: Dark = zinc (panel zinc-900 on the zinc-950 page, cards zinc-900, lines #1e1e21, text zinc-300 / zinc-400, chips and popups zinc-800, main button zinc-300); Light = slate (white panel, slate-200 lines, slate-800 text, slate-100 chips, slate-900 button). It was the old navy. The AI gradient colours are kept. Theme Final only.
- **Listing AI banner APPROVED (Zeni): Linear · softer** (Dark) — the same blue → violet → magenta flat gradient on zinc-900, a little quieter than before. The other tones were removed; Review tab is now empty.
- **Dialog / side panel dim (Dark):** zinc-900 at 80% (was black at 90%), Zeni's choice — black blended into the panels.
- **Tab cards (Tasks, Relations, Approvals) in Dark:** five options in the Review tab and in Tweaks (Filled now · Quieter fill · Divided rows · Soft outline · Quiet fill + side line). Default unchanged until Zeni picks.
- **Filter row buttons vs KPI cards (Dark):** five options in Review (Filled now · Ghost icons · Quieter fill · One step lighter · Soft outline); KPI cards keep their approved fill.
- **Priority Bars back as a choice** beside the Flag (Tweaks and the artifact's Tweaks popup), to compare. Flag stays the default.
- **New palette shade zinc-925** = oklch(17.55% 0.0055 285.85) = #101013, midway between zinc-900 and zinc-950. Replaces the #111113 blend in the "Quieter fill" options.
- **KPI vs filter row:** new Review item with Current (KPI zinc-900, buttons zinc-925) and Swapped (KPI zinc-925, buttons zinc-900).
- **Priority, final (Zeni):** the Vulnerability module shows the signal bars; every other module shows the flag. The Bars choice was removed from Tweaks.
- **Change / Release Risk:** the dot takes the level colours like priority and urgency — Low green, Medium yellow, High orange (Medium was orange, the High colour). Theme Final only.
- **Artifact: new Palette tab** — the full palette, the opacity-based colours of Light and Dark with the text on them and their contrast, and zinc-925 with its code.
- **Tab cards APPROVED (Zeni, 18 Dec 2026):** Tasks, Relations and Approvals cards in Dark are zinc-925 with no outline; on hover only the fill changes (#141416), no outline. Same on every detail page: Request, Service Request, Problem, Release, the four asset pages, Purchases, Knowledge, Projects (Knowledge and Projects used an older copy of these lists and now match).
- **Review fix:** the "KPI vs filter row" view did nothing because the "Filter row buttons" item set the same switch. "Swapped with KPI" is now the last option of that one item.
- **Vulnerability, Dark (Zeni, 18 Dec 2026):** the "How to fix it" card has no outline and a lighter fill (blue-500 12% over zinc-900, #1a2436). The CVE Overview's zero-day banner, EPSS and CVSS score tiles and the "Highest" label use the status-pill accent: the colour at 12% as the tile, the pill's text colour, no outline (red, orange, yellow or green by level). Light unchanged.
- **zinc-925 changed to #111113** (Zeni, 18 Dec 2026) = oklch(17.85% 0.0041 285.98). Was #101013. Used by the tab cards and the Review options (Quieter fill, Swapped with KPI); the Palette tab shows the new code.
- **ID pill text, Dark (Zeni, 18 Dec 2026):** one step brighter, zinc-400 → zinc-300 (#d4d4d8). Light unchanged.
- **AI floating box (Zeni, 18 Dec 2026):** on a listing it rests at the bottom RIGHT (a record keeps bottom centre). Its prompts follow the listing: Requests, Problems, Changes and Releases have their own three; other listings read "Summarize these <records>", "Show <records> changed in the last 24 hours", "Find <records> that need attention". The pill and the box it expands into show the same words. The old "Ask AI for insights, summaries, and actions…" box at the foot of the properties panel is removed; the tour's AI step now points at the floating box.
- **One switcher look (Zeni, 18 Dec 2026):** the Conversation sub-tab style (no track, no outline, the chosen option on a soft tile) now also drives the Relations type filter (all three copies), the Similar Requests filter and the right-rail icons (no boxes; the chosen icon on the tile). Colours in Review (Dark): Now · One step dimmer · Between · Dimmer, no hover fill. On zinc-900 surfaces (rail, properties panel) the chosen option steps up from its surface so it stays visible.
- **Patch AI Sentiment card (18 Dec 2026):** now the same as the ticket's AI Summary card (Glow: no outline, the soft AI gradient).
- **Detail page cards, Dark (Zeni, 18 Dec 2026):** every card on the left side of a detail page — outlined or filled, including the Overview KPI cards (e.g. Patch: Vulnerabilities, Endpoints, Deployments) — is zinc-925 (#111113) with no line. Tiles inside a card (CVSS metrics, Affected Products rows, user rows, cost tiles) stay zinc-900 so they still show. Left alone: conversation bubbles, Note blocks, the reply bar, dashed drop zones, highlighted cards (selected Superseded patch, current BOM version), minimap, Projects' phase groups.
- **Switchers final (Zeni, 18 Dec 2026):** "One step dimmer" — chosen zinc-900, hover zinc-925 (on zinc-900 surfaces the chosen option is #202023). Also converted to the switcher look: Patch / Endpoint / Vulnerability bucket pills (Missing · Installed · Ignored, Approved · Declined, status filters), Vulnerability (New) view pills and filter chips, Approval Level tabs and Task Summary stages, Active Issues panel pills.
- **Correction — switchers (Zeni, 18 Dec 2026):** the one switcher look is the RELATIONS tab's pill (bordered, the chosen pill outlined on a soft tile, a count badge), not Conversation's. Every switcher now uses it: Conversation sub-tabs, Relations, Similar Requests, the right rail, Patch / Endpoint / Vulnerability buckets, Vulnerability (New) view pills and chips, Approval levels, Task stages, Active Issues. The "One step dimmer" approval is withdrawn; new colour variants of the Relations pill are in Review (Dark): Now · Softer outline · Filled, no outline · Dimmer · Outline only.
- **Correction — detail page cards (Zeni, 18 Dec 2026):** zinc-925 was applied to every card on every detail page by mistake. Reverted: all detail pages have their cards back as they were (outlined cards outlined, filled cards zinc-900). zinc-925 stays ONLY where asked: the three Patch Overview cards (Vulnerabilities, Endpoints, Deployments) and the Vulnerability (New) CVE Overview.
- **Switcher colours APPROVED (Zeni, 18 Dec 2026): Dimmer** (Relations pill, Dark). Chosen: zinc-900 fill, zinc-700 line, zinc-200 text. Regular: no fill, #1e1e21 line, zinc-400 text. Hover: zinc-925 fill, zinc-700 line. Light keeps the Relations pill (chosen slate-100 + slate-900 line; regular white + slate-200 line; hover slate-100 + slate-900 line).
- **BOM linked IDs APPROVED — Quiet, dotted (Zeni, 18 Dec 2026):** Endpoint and CI IDs show as the ID with a dotted underline; on row hover a pill appears behind it with an arrow, exactly like the Vulnerability (New) count links. **BOM application Overview: V1 Even cards** is final; the page's V1 | V2 | V3 switch is hidden.
- **Switcher regular outline (Zeni, 18 Dec 2026):** the regular (not chosen) pill line is now a palette shade, zinc-800 (#27272a), instead of the #1e1e21 blend. Active and hover unchanged.
- **AI box on a record (Zeni, 18 Dec 2026):** it sits in the reply bar's row (Reply with AI · Reply · Forward · Collaborate · Note), at the bar's right end; expanded, it only takes the free room right of the last button. Records without a reply bar keep bottom centre; listings keep bottom right.
- **Inline tabs, Dark (Zeni, 18 Dec 2026):** tabs that are not chosen are lighter — zinc-400 (#9f9fa9), was zinc-400 at 85%.
- **Right rail, Dark (Zeni, 18 Dec 2026):** rail icons one step lighter (zinc-300, chosen zinc-200) so they no longer blend into the rail; the bottom buttons (In-App guide, Keyboard shortcuts) have no box and no outline (zinc-800 tile on hover). Every detail page.
- **Inline tabs, Dark (Zeni, 18 Dec 2026, later):** tabs that are not chosen are one step dimmer — zinc-500 (#71717b).
- **Right rail bottom buttons, Dark:** In-App guide and Keyboard shortcuts now match the other rail icons — zinc-800 outline, no fill (hover zinc-925 with a zinc-700 outline).

## Final as of 18 Dec 2026 (end of day) — what is in the product now
- **Palette:** new shade zinc-925 = #111113 (oklch 17.85% 0.0041 285.98), between zinc-900 and zinc-950. The artifact has a Palette tab.
- **Tab cards (Tasks, Relations, Approvals), Dark:** zinc-925, no outline; hover #141416, no outline. All detail pages.
- **Detail page cards, Dark:** zinc-925 with no line ONLY on the Patch Overview cards (Vulnerabilities, Endpoints, Deployments) and the Vulnerability (New) CVE Overview. Every other page as before.
- **Vulnerability (New) CVE page, Dark:** "How to fix it" no outline, fill #1a2436; zero-day banner, EPSS / CVSS tiles and the Highest label use the status-pill accent (colour at 12% + pill text).
- **Patch AI Sentiment card:** same as the ticket AI Summary card (Glow).
- **ID pill, Dark:** text zinc-300.
- **Switchers (every one uses the Relations pill), Dark — Dimmer:** chosen zinc-900 fill + zinc-700 line + zinc-200 text; regular no fill + zinc-800 line + zinc-400 text; hover zinc-925 + zinc-700 line. Light: the Relations pill as it was.
- **Right rail, Dark:** icons zinc-300 (chosen zinc-200); lines one step lighter — regular zinc-700, chosen zinc-600, hover zinc-925 + zinc-600; the guide and keyboard buttons match the other rail icons.
- **Inline tabs, Dark:** chosen zinc-300, others zinc-500.
- **AI floating box:** listing = bottom right with prompts for that listing; record = in the reply bar row at its right end; the "Ask AI for insights…" box in the properties panel is removed.
- **Priority:** flag everywhere; Vulnerability module keeps bars. **Change/Release Risk:** Low green, Medium yellow, High orange.
- **BOM:** Endpoint / CI IDs = dotted underline with a pill + arrow on row hover; application Overview = V1 Even cards.
- **Right rail correction (Zeni, 20 Dec 2026), right rail only, Dark:** the CHOSEN icon is lighter — outline zinc-500, icon zinc-100 (fill zinc-900). Regular icons get a one step dimmer outline, zinc-800 (icons stay zinc-300); the guide and keyboard buttons match. Hover zinc-925 + zinc-600 line. Switchers elsewhere are unchanged. (Replaces the 18 Dec "lines one step lighter" line in the summary above.)
- **Right rail regular outline (Zeni, 20 Dec 2026):** zinc-700 (was zinc-800), incl. the guide and keyboard buttons. Chosen stays zinc-500 / icon zinc-100.
- **Right rail regular icon (Zeni, 20 Dec 2026):** zinc-400 (was zinc-300), incl. the guide and keyboard buttons; the chosen icon stays zinc-100.
- **Vulnerability (New) Priority (Zeni, 20 Dec 2026):** the P0 code now takes the SAME colour as its bars — red-600 in Light (#e7000b, 4.8:1 on white), red-400 in Dark (was red-70 / a different red beside the bars).
- **Clickable numbers, Light (Zeni, 20 Dec 2026):** the hover pill behind a number (e.g. Impacted Devices) is one step darker — slate-200 (was slate-100, which blended with the row hover). Dark unchanged (zinc-800).
- **Vulnerability (New) Priority colours (Zeni, 20 Dec 2026):** one colour per priority, bars AND code. Light: P0 critical red-800 · P1 red red-600 · P2 high orange-700 · P3 medium yellow-700 · P4 low emerald-700. Dark: red-500 · red-400 · orange-400 · yellow-400 · emerald-400. All AA as text (Light 4.8–8.4:1). Replaces the earlier "P0 text = bar colour" line.
- **Vulnerability (New) Severity + CVSS (Zeni, 20 Dec 2026):** use the same colours as Priority, so Critical and High no longer look alike. Critical / CVSS 9+ = critical (Light red-800, Dark red-500) · High / 7–8.9 = orange (orange-700 / orange-400) · Medium / 4–6.9 = yellow (yellow-700 / yellow-400) · Low = green (emerald-700 / emerald-400). Shield icon and word one colour. Listings and the module's CVSS numbers (detail pages, panels). Other modules unchanged.
- **Hardware asset Overview (Zeni, 20 Dec 2026):**
  - Warranty / End of Service Lifecycle timeline bars: Light emerald-500 + yellow-500 (were the darker text shades, yellow looked brown); Dark one step dimmer, emerald-600 + yellow-600. Expired tail unchanged.
  - Users, Current Location, Financial snapshot, Contracts & Purchases: inner tiles zinc-925 in Dark (were zinc-900; Contracts tiles hover zinc-900). Light unchanged.
  - The 7 lower cards (3 snapshots, Users, Location, Financial, Contracts): 1px less padding top and bottom (19px), title-to-content gap 16px → 20px. All themes.
  - Status: the header and the properties panel now show the same value (AST-007 showed "Available" in the header and "In Stock" in the panel). "Available" added to the panel's status list.
- **Hardware asset Properties tab (Zeni, 20 Dec 2026):** the "Hardware Properties" and "Computer Properties" boxes are zinc-925 in Dark (were zinc-900, the same as the right properties panel, so they competed). Light unchanged. Rule from Zeni: the right properties panel is zinc-900; filled cards on the left main screen use zinc-925.
- **Progress bars, Dark — IN REVIEW (Zeni, 20 Dec 2026):** one set of colours for every progress bar (Hardware lifecycle bars, Score columns, Overview bar cards in Patch / Endpoint / Vulnerability). Options in the artifact's Review tab: Mixed (emerald-700 · yellow-600 · red-700, recommended) · 700 shades · 800 shades · 600 shades · As today. Product shows "As today" until Zeni picks.
- **Hardware asset tabs 3–10 (Zeni, 20 Dec 2026), Dark:** left-screen fills moved from zinc-900 to zinc-925 (rule: right panel zinc-900, left screen zinc-925) — Hardware tab data boxes and empty state, Financials Cost Records rows and depreciation chips. Software, Baseline, Relationship, Approvals, Relations, History already followed the approved components. Light unchanged.
- **Search field variants — IN REVIEW (20 Dec 2026):** a sheet in the artifact's Palette tab (section 4): three variants (Outline · Filled · Outline + soft ring) × five states (rest, hover, focus, filled, disabled) on zinc-950, zinc-925, zinc-900 and zinc-800. Today's active search has a heavy light ring.
- **Hardware asset, Light (Zeni, 20 Dec 2026):** the right properties panel is outlined, so the left filled cards are one step darker — slate-100 (were slate-50): Overview tiles (Users, Location, Financial, Contracts), the Properties boxes, the Hardware tab data box, Financials cost rows and chips. The Location pin box inside is white so it still shows. Clickable tiles hover slate-200.
- **Progress bars, Dark — APPROVED Mixed (Zeni, 20 Dec 2026):** emerald-700 (good) · yellow-600 (warning) · red-700 (bad), for the lifecycle bars, Score columns and Overview bar cards. Now the product default.
- **Search field, Dark — APPROVED variant A "Outline" (Zeni, 20 Dec 2026):** no fill, a palette line, no ring on focus (the heavy light ring is gone). On the page / left cards: line zinc-800 → hover zinc-700 → focus zinc-500. In the properties panel (zinc-900): zinc-700 → zinc-600 → zinc-500. In popups (zinc-800): zinc-700 → zinc-600 → zinc-400, placeholder zinc-400. Typed text zinc-200. Every search field in the product (line on the input or on its wrapper). Light unchanged.
- **New shade slate-75 = #f4f7fa (TRIAL, Zeni, 20 Dec 2026):** halfway between slate-50 and slate-100 (oklch 97.6% 0.005 247.88), the Light twin of zinc-925. Hardware asset left filled cards in Light now use it (slate-100 felt too dark); clickable tiles hover slate-100. Waiting for Zeni's approval.
- **slate-75 APPROVED as a new palette shade (Zeni, 20 Dec 2026):** #f4f7fa · oklch(97.6% 0.005 247.88), halfway between slate-50 and slate-100 — the Light twin of zinc-925.
- **Light, every module's detail page (Zeni, 20 Dec 2026):** filled cards on the left main screen are slate-75 (were slate-50). Outlined cards, the right properties panel and popups unchanged (slate-50). Checked on all 21 detail pages: Request, Problem, Change, Release, Hardware, Software, Non-IT, Consumable, Software License, Contract, Purchase, CMDB, Patch, Patch Deployment, Endpoint, Vulnerability CVE, Vulnerability Endpoint, Compliance Audit, Knowledge, Task, Project. Dark unchanged.
- **Dark, every module's detail page (Zeni, 20 Dec 2026):** filled cards on the left main screen are zinc-925 (were zinc-900, the same as the properties panel). The right properties panel stays zinc-900; outlined cards and popups unchanged. Checked on all 21 detail pages. Still zinc-900 on the left because they are separate approved components: KPI cards (Patch Deployment, Endpoint, Vulnerability Endpoint, Compliance Audit, Hardware Financials), conversation reply bubbles (Request, Knowledge), the chosen switcher pill.
- **Score bars, Light — IN REVIEW (Zeni, 20 Dec 2026):** every Score column (Compliance Audit, Compliance Rules) and the Compliance Audit tile bars. Product now shows the recommended "500s": emerald-500 · yellow-400 · red-500 (were the dark text shades emerald-700 · yellow-700 brownish). Options in Review: 500s · Lighter (400/300) · Amber · As before. The score number keeps its readable text colour.
- **Enable switch in listings, Light (Zeni, 20 Dec 2026):** ON = emerald-500 (was the black main colour), OFF = slate-200. Every listing with an Enable column. Dark unchanged.
- **Score bars, Light — APPROVED 500s (Zeni, 20 Dec 2026):** emerald-500 · yellow-400 · red-500 on every Score column and the Compliance Audit tiles. The other options are no longer offered.
- **Enable switch in listings, Dark — IN REVIEW (Zeni, 20 Dec 2026):** Green, light knob (emerald-600 / zinc-700, knob zinc-100; recommended) · Green (same, dark knob) · Deep green (emerald-700 / zinc-800) · Bright green (emerald-500 / zinc-700) · As today (zinc-300 / zinc-500). The product still shows As today.
- **Search field, Dark, active line one step softer (Zeni, 20 Dec 2026):** focus line zinc-500 → zinc-600 on the page, left cards and the properties panel; zinc-400 → zinc-500 in popups. The dashboard searches (Manage dashboards and its filter search, which went near-white) now match, with no ring. Light unchanged.
- **Node canvases — IN REVIEW (Zeni, 20 Dec 2026):** one set of colours for every canvas: Relationship tab (Hardware, Software, Non-IT, Consumable), CMDB Dependency Map, Patch Superseded, Deployment topology, View Configuration, project Dependencies, Workflow builder (Light only). Product shows the recommended options. Dark: ground zinc-950 (was zinc-925), dots zinc-700 (were near-white zinc-200, indigo on Patch Deployment), lines zinc-600 (were slate-300), node cards zinc-900. Light: ground slate-75, dots and lines slate-300; Workflow was #f7f9fb, outside the palette.
- **Canvas nodes, Dark — IN REVIEW (Zeni, 20 Dec 2026):** Calm: ring 700, icon 500, fill the 500 at 12% (yellow-700/600 · blue-700/500 · fuchsia-700/500 · emerald-700/600 · purple-700/500). In Progress amber-600, so it no longer looks like Failed. Nodes with open issues red-900 with a red-700 ring (were solid red-600). Light nodes unchanged.
- **Software asset, all 8 tabs checked in both themes (20 Dec 2026):** every colour comes from the palette. Fixed: the Installation snapshot legend dots now match the donut (Dark); the blue Consolidated Software number is blue-600 in Light (was blue-500, too faint on white).
- **Asset-type details pages, LOCKED (Zeni, 20 Dec 2026; Hardware, Software, Non-IT, Consumable, License, Contract, Purchase, CMDB):** (1) every "+" / send / add button that had picked up the technician avatar colour (orange) is the main button colour again, on all details pages (67 buttons); (2) Overview and Settlements KPI icons and their tiles use the accent pill colours in Light and Dark, and KPI numbers in Light use the accent text shades (blue-600, was blue-500); (3) Purchase › Settlements KPI cards in Dark: zinc-925 fill, no outline; (4) the record chips inside a KPI card no longer keep a near-white outline after hover; (5) the canvas and node colours also cover Non-IT and Consumable.
- **IN REVIEW (Zeni, 20 Dec 2026):** switcher tabs (`seg`, product still shows today's look), asset KPI numbers in Dark (`akpi`, shows Calm), note card actions (`noteact`, shows Neutral). After `seg` is approved, the same look goes to the other old-style switchers: Add Relationship (Direct / Inverse), License › Add Attachment type, Knowledge home, Report formats, Gantt and Calendar (Day / Week / Month), listing Overall / My view, dashboard 7d / 15d, and the map view icons on the remaining details pages.
- **One colour per level, everywhere (Zeni, 20 Dec 2026):** severity, priority, urgency, impact and risk marks (dots, flags, filter options, calendar, Kanban, charts on listings) use one scale, the approved Priority flags. Light: Low emerald-500 · Medium / Moderate yellow-500 · High / Important orange-500 · Critical / Urgent red-600. Dark: emerald-500 · yellow-500 · orange-400 · red-400. Before, Compliance showed Medium in yellow-700 (brownish) and High in the same red as Critical. Other themes unchanged. Still on readable darker shades in Light because the word is coloured too: the shield severity look (Vulnerability, Patches, BOM).
- **Patches details page, and every chart card it shares (20 Dec 2026):** donuts, columns, bar lists and stacked bars use the approved bar shades. Light = the 500 shades (were brownish yellow-700, emerald-700). Dark = emerald-700 · yellow-600 · red-700 · blue-700 · zinc-600 (were bright 400–500). Chart grid lines are grey (slate-200 / zinc-800); in Dark they were indigo-900. **In Progress is blue** on every patch / package / registry deployment surface and task list, as decided for grids (was yellow or orange). Agent dot on endpoint cards in Light = yellow-500 / emerald-500. "Important" in severity charts is orange, like everywhere else. Other themes unchanged.
- **Details pages calmer in Dark, Requests to Exceptions (Zeni, 20 Dec 2026):** cards in one Overview row are all filled zinc-925 with no outline (Patch / Package / Registry Deployment incl. the four status cards, Endpoint, Vulnerability, Detected CVE, Vulnerability (New)); KPI rows inside details pages are 925 too. Plain outlined cards, the divider inside endpoint / deployment / software cards, the lifecycle divider and the line under the inline tabs: zinc-800 at 70% → zinc-900. The small label over each value (IP Address, Configuration Type, System Overview, Software Details…): → zinc-400 at 75% (about 4.5:1, still passes AA; zinc-500 would be 4.1:1). Endpoint OS Lifecycle bar uses the Hardware lifecycle shades. Endpoint › Deployment's View Configuration button is outlined like the Patch page's. Canvas nodes unchanged.
- **Light, every page:** small yellow status dots are yellow-500 (were brownish yellow-700).
- **Record cards, Dark (Zeni, 20 Dec 2026):** the icon tile at the top of endpoint / deployment / software cards on every details page: zinc-800 → zinc-900.
- **Score bars (Light) — APPROVED 500s (Zeni, 20 Dec 2026):** emerald-500 · yellow-400 · red-500.
- **Enable switch (Dark) — IN REVIEW (20 Dec 2026):** options Green (emerald-600 / zinc-700, recommended) · Deep green · Bright green · Green with light knob · As today.
- **AI chat panel (Zeni, 20 Dec 2026):** floating card and docked right sidebar = zinc-925 (Dark) / slate-75 (Light); the message box keeps its own card colour. Floating: a softer, lighter shadow (Dark: faint light rim + soft glow). Docked sidebar: a deeper edge shadow on its left that lifts it off the page without covering it (it had none). Full screen unchanged.
- **How to fix it card (CVE page), Dark (Zeni, 20 Dec 2026):** blue-500 at 12% on zinc-900 → 7% on zinc-925.
- **Patch + Vulnerability Overview, Dark (Zeni, 20 Dec 2026):** the Affected Products and Files cards are filled zinc-925 with no outline, like the Vulnerabilities / Endpoints / Deployments cards above them.
- **Light left-screen filled cards — slate-50 (Zeni, 20 Dec 2026):** back to slate-50 on every detail page (Hardware tiles included), instead of slate-75. slate-75 stays in the palette (still used by the AI chat panel in Light). Dark unchanged (zinc-925).
- **APPROVED (Zeni, 20 Dec 2026), now the product defaults:**
  - **Node canvas:** Light slate-75 with slate-300 dots (recommended); Dark **zinc-900** with zinc-600 dots. Relationship tab, CMDB map, Patch Superseded, Deployment topology, Dependencies.
  - **Canvas nodes (Dark):** Calm — ring 700, icon 500.
  - **Enable switch (Dark):** Deep green — ON emerald-700, OFF zinc-800.
  - **Note card edit / delete:** Neutral tile, Light and Dark.
  - **Switcher tabs on detail pages** (Quantity Details | Allocations, Invoices | Payments, Dependency Map | CI Details, map view icons): **Pills**, the Relations look, Light and Dark.
- **AI chat panel, Light (Zeni, 20 Dec 2026):** slate-50 (was slate-75), floating and docked.
- **Medium severity (Vulnerability, Patches, BOM, Light) — DECIDED (Zeni, 20 Dec 2026):** stays yellow-700 (#a65f00, 4.9:1), the only yellow that meets the accessibility standard as text.
- **Search focus line, Dark (Zeni, 20 Dec 2026):** brighter — zinc-400 everywhere (page, properties panel, popups, Manage Dashboards).
- **BOM vulnerability detail — CVSS 3.1 Metrics card (Zeni, 20 Dec 2026):** the base score sits in a tinted tile in its severity colour (Critical = red 500 at 12% + red-400 text in Dark, red-50 + red-700 in Light; High orange, Medium yellow, Low green), like the Vulnerability (New) CVSS tile. The 3 labels and 3 values have more space between them (40px, rows 8px).
- **Admin listings (Zeni, 20 Dec 2026):** toggles in any listing row now use the approved Enable switch (Light ON emerald-500 / OFF slate-200; Dark Deep green ON emerald-700 / OFF zinc-800) — BOM Scheduler, Workflow, Request Form Rules and every other table toggle. BOM Scheduler and BOM Retention "Applications" counts use the clickable-number look (dotted underline; pill + arrow on row hover).
- **Chart series colours — the FIRST proposal is back (Zeni, 20 Dec 2026):** replaces the 10 series colours with the very first set (16 Dec): 8 series + 1 "Other" grey. A 9th and 10th series fold into Other. Status, sequential and diverging colours unchanged.
  - Light: blue #4f7dbd · orange #c5754e · teal #009d82 · gold #c09c46 · rose #b87196 · green #497f48 · violet #685e9f · red #b96b69 · Other #a1a1aa
  - Dark: blue #5282bb · orange #b56d47 · teal #3ba888 · gold #bd9943 · rose #c97fa2 · green #48874f · violet #9481c6 · red #bf5c5e · Other #52525b
- **Chart top 5 (Zeni, 20 Dec 2026):** series 1-5 of the first set are the theme's preferred colours: blue, orange, teal, gold, rose (Light #4f7dbd #c5754e #009d82 #c09c46 #b87196 · Dark #5282bb #b56d47 #3ba888 #bd9943 #c97fa2). Charts already use them first, so nothing on screen moves. Checked in this order: colour-blind and normal-vision separation pass in both modes. Light gold is 2.6:1 on white, so a chart using gold keeps its labels or legend visible. For scatter, bubble and map charts (where any colour can sit beside any other) use only the first 3.
- **BOM sub-lines, Dark (Zeni, 20 Dec 2026):** the one-line sub-text under a main line in BOM rows (publisher under the application name, "CVSS 7.5 · CWE · Published" under a vulnerability, ecosystem under a component, host lines in pickers) is one step dimmer: zinc-500 (`--bom-sub`). BOM only; Light unchanged.
- **BOM vulnerability — BOM Inventory card (Zeni, 20 Dec 2026):** the two numbers and their labels are centred, with equal space above and below.
- **BOM Scheduler (admin) — Status filter icon (Zeni, 20 Dec 2026):** a toggle icon (Status is Enabled / Disabled) instead of the spinner, which read as "loading".
- **Pill tabs, Dark — in Review (20 Dec 2026):** tabs like "All 133 | CVEs 5" (`.pill-track`): Pills (recommended) · Soft track · Outlined track · Raised chosen · Tile only · As today. Product unchanged until picked.
- **Artifact Palette tab:** new "Chart series colours" section with the 8 + Other, top 5 marked, and their contrast.
- **Pill tabs, Dark — APPROVED (Zeni, 20 Dec 2026): Outlined track.** One zinc-800 outline around the set, chosen tab zinc-700 (text zinc-100), other tabs text zinc-400. The whole set is as tall as the search field (32px), with 2px breathing room around the filled tab (tab 28px). Applies to every pill-track switch in Dark (e.g. All | CVEs in BOM, the header version switches).
- **FIX — dashboard background back to zinc-950 (20 Dec 2026).** Adding zinc-925 and slate-75 to the palette made the automatic colour mapping pick them, which silently moved: the dashboard page and surface (zinc-950 → zinc-925), the dashboard row hover (zinc-900 → zinc-925), the guide video ground and the AI summary card base (zinc-950 → zinc-925), and six warning-tag tiles in Light admin pages (slate-50 → slate-75). Not asked for. The mapping now never picks the two in-between shades; they are used only where named on purpose. All of the above are back to their earlier values.
- **Floating AI chat, Dark (Zeni, 20 Dec 2026):** a zinc-700 edge and a deeper drop shadow (0 24px 60px black 75%, 0 6px 18px black 55%), so it no longer blends into a zinc-900 panel behind it.
- **BOM — Dependencies tab (Zeni, 20 Dec 2026):** the "View component" link on a row is 12px, the same as "3 dependencies" (it was 16px: a bare button does not take its row's text size).
- **Floating AI chat, Dark — lighter shadow (Zeni, 20 Dec 2026):** zinc-700 edge, a softer drop shadow (0 14px 32px black 32%) and a faint light halo, so it floats instead of sinking into the page.
- **Soft charcoal is back to compare (Zeni, 20 Dec 2026)** — in the product's Tweaks (Dark background) and in the artifact's Review and Tweaks. Everything approved on Near-black moves up one step on charcoal:
  - page zinc-900 · left filled cards (detail-page tiles, Hardware tiles, Patch/CVE cards, task/relation/approval cards) **zinc-850** — a new in-between shade (midway zinc-800/zinc-900; like zinc-925 it is never picked by the automatic mapping);
  - properties-panel cards, KPI cards on detail pages and boxed icon buttons zinc-800 (hover zinc-700);
  - search field line zinc-700 (hover zinc-600, focus zinc-400); pill tabs outline zinc-700, chosen zinc-600; grid switch OFF zinc-700; right-rail chosen zinc-800; AI chat panel zinc-850.
- **Dashboard widget header, Light (Zeni, 20 Dec 2026):** slate-75 (was slate-100). Border stays slate-200. Dark unchanged.
- **AI chat panel look: P1 is FINAL (Zeni, 20 Dec 2026).** The P1–P4 switch beside the logo is hidden (`FINAL_AI_PANEL = 'p1'` in iris/aiPlacementUi.ts; `null` brings it back).
- **Soft charcoal, pass 2 (Zeni, 20 Dec 2026)** — things that blended into the zinc-900 page:
  - listing filter-row buttons zinc-800 (hover zinc-700) — they were zinc-900, the page colour;
  - the line under the detail-page tabs and other dividers zinc-800 — it was zinc-900 (a Near-black value) and vanished;
  - left filled cards (task, relation, approval cards, detail-page tiles, Hardware tiles, Patch/CVE cards) zinc-800 — zinc-850 sat too close to the page;
  - relationship list cards (Hardware, Software, Non-IT, Consumable, CMDB · Relationship · list view) zinc-800, no outline;
  - the right properties panel one step darker: zinc-925, so its zinc-800 cards stand out;
  - Suggested Knowledge / Similar Requests cards a little lighter than their container, hover zinc-700.
  Near-black is unchanged (checked).
- **Artifact Palette tab:** a "Soft charcoal search states" sheet under the Near-black one: variant A Outline on page zinc-900, right panel zinc-925, cards zinc-800 and popups zinc-800 — rest zinc-700, hover zinc-600, focus zinc-400, filled, disabled (matches the product, measured).
- **BOM application Overview cards, Light (Zeni, 20 Dec 2026):** the lines between rows in Vulnerable components, Licences, Crypto assets and AI models are slate-100, the same as the main listing row line; the line under each card title is unchanged. Dark unchanged.

## 21 Dec 2026: small AI tab (in review)
- The AI box made small (tucked at the page edge) has 4 looks in Tweaks / Review: As now (full gradient outline), Clean (neutral line, only the sparkle in colour, gradient on hover; recommended), Soft gradient (half-bright outline), Faint tint (violet tile). The product stays "As now" until Zeni picks.

## 22 Dec 2026: Severity and P0 colours match across modules (FIX)
- Vulnerability (New) used its own brighter shades for Severity and Priority (Dark Critical/P0 red-500, Medium yellow-400; Light red-800). Now the same as the Severity column everywhere else: Dark Critical and P0 red-400, High orange-400, Medium yellow-500, Low emerald-500; Light red-700, orange-700, yellow-700, emerald-700. P1 is Dark red-300, Light red-600 (pending Zeni). Also reaches BOM severity and CVSS scores, which read the same variables.

## 22 Dec 2026 (later): Severity, Priority and VM P0–P4 share one set (Zeni)
- Dark Severity: Critical red-500, High orange-500, Medium yellow-400 (approved earlier today), Low emerald-500 (--sev-ink-1..4).
- Dark Priority flags: Urgent red-500, High orange-500, Medium yellow-400, Low emerald-500 (--flag-*).
- Vulnerability (New) priority: P0 = Critical, P1 = High, P2 = Medium, P3 = Low, P4 = grey pill text (Dark zinc-400, Light slate-600). Light P0–P3 = red-700, orange-700, yellow-700, emerald-700. VM, BOM and CVSS severity now read P0/P1/P2/P3 for Critical/High/Medium/Low.

- **Text in Dark, solid shades (Zeni, 24 Dec 2026):** titles zinc-300, values zinc-400, labels zinc-500 (were zinc-300 at 75% and zinc-400 at 90%). Light unchanged. Colour audit of every page: https://claude.ai/artifact/X9cHZDWBoRy6Gcxe2R9kAv
- **Inline tab hover, Dark — option A final (Zeni, 24 Dec 2026):** fill zinc-900, line zinc-800, solid (was zinc-700 at 40% / 60%). Text on hover zinc-400. Light unchanged.
- **Palette codes = Zeni's reference (24 Dec 2026):** every zinc and slate shade now uses the Tailwind v3 hex codes of her reference palette (zinc-400 #a1a1aa, was #9f9fa9; slate-900 #0f172a, was #0f172b). Same shade names; colours mixed from them moved 1–2 points. Set in gen.cjs (REF_HEX) and tw-theme.css. zinc-850, zinc-925, slate-75 unchanged.
- **Pill tab hover, Light — option A final (Zeni, 24 Dec 2026):** slate-50, solid (was white at 55%). Dark unchanged.
- **Top bar edge, Dark (Zeni, 24 Dec 2026):** zinc-800, solid (was zinc-800 at 70%). Top bar only; panel lines unchanged. Light unchanged.
- **Top bar search, Dark (Zeni, 24 Dec 2026):** box outline zinc-800 (was zinc-700 at 60%) and Ctrl K key outline zinc-800 (was zinc-800 at 70%), solid. Hover outline unchanged. Light unchanged.
- **zinc-800 at 70% and 60% → zinc-800 everywhere, Dark (Zeni, 24 Dec 2026):** panel and grid lines, dashboard borders, card header bands, surfaces — all solid zinc-800. Checked on Requests, Request detail, Dashboard, Hardware detail, Admin: none left. Light unchanged.
- **Dark, solid shades (Zeni, 24 Dec 2026):** every zinc-700 at 60% is now zinc-700 (button and icon-button outlines); every zinc at 50% is now zinc-800 (field lines, row hover); KPI card title zinc-400 (was zinc-300 at 80%), KPI bottom line zinc-500 (was zinc-400 at 85%). Light unchanged.
- **Dark opacity clean-up (Zeni, 24 Dec 2026):** AI floating box edge zinc-800 (was white 10%); properties panel chips zinc-700 (was zinc-700 70%); dim labels such as Publisher zinc-500 (was zinc-400 75%); page hover zinc-800 (was zinc-700 40%); disabled field fill zinc-900 (was zinc-800 40%); Expired / danger tag = critical pill tile red-500 12% (was red-950 50%); Note tag orange-500 12% (was 5%); Note body orange-400 12% (was 10%); Patch Deployment section icon tiles violet-500 / blue-500 12% (were 10%). Kept by decision: 12% accent pills (incl. Closed zinc-500 12%), AI pill violet-600 8%, Ingest pill purple-500 20%.
- **Off-palette clean-up, Light + Dark (Zeni, 25 Dec 2026):** colours written straight in the code now resolve to the nearest palette shade (rules built from scripts/theme-final/off-map.json: whole class tokens, SVG fill/stroke, inline styles; never the AI chat bot avatar). Wrong grey family in Dark → nearest zinc; #000000 → zinc-950 (Dark) / slate-950 (Light); full white page background (loading screen) → page colour in Dark; stacked avatar groups use the defined tinted tile + text; undefined settings now defined (Light AI summary border slate-200, accent border blue-200, dashboard muted / icon slate-500; Dark chart bar zinc-400; portal tone ink). Jumps over 30 (old blue #3d8bd0, #7b8fa5, #1e3a5f, #7186a8) apply only inside the Support Portal preview for now. Taken off the off-palette list: Motadata logo, AI chat bot avatar, added shades (zinc-925, zinc-850, slate-75), avatar 12% tiles, exact palette shades, vendor logo badge. BOM chart colours marked "From the chart colour palette". Waiting for Zeni: CMDB map node tints, white icon on an indigo badge (Vulnerability endpoint), white page background inside the Support Portal preview.
- **Switch knob smaller, every switch (Zeni, 25 Dec 2026):** the round knob is scaled to 75% (12px in a 36×20 track, 4px gap all round), Light and Dark. **zinc-850 is NOT an added shade** (Zeni): it counts as off-palette; the AI panel line #1e1e21 is now zinc-900. zinc-850 stays only in the unused Soft charcoal base.
- **Dark (Zeni, 25 Dec 2026):** chart series tick boxes (Vulnerabilities Over Time) have a zinc-950 tick (was white; `--series-tick`); CMDB / relationship map canvas stays zinc-900; map node fills are now solid, the family 950 (emerald / fuchsia / yellow / blue / cyan / orange / purple / red), nearest to the old 12% tints while keeping the colour and staying apart from the 700 ring.
- **Hover colours RESTORED (Zeni, 25 Dec 2026):** the 24 Dec opacity sweeps had changed hover colours she never asked for. Back to the old values: page-wide hover zinc-700 at 40%, popup fill zinc-700 at 50%, popup grid-row hover zinc-700 at 60%, surface hovers zinc-800 at 60% / 50%. The off-palette rules no longer touch any hover class. Of 219 hover colours only the two she approved differ (inline tab hover Dark, pill tab hover Light). RULE: never change a hover colour unless Zeni names it.

- **25 Dec 2026 · Card #8, AI Sentiment Analysis issue rows (Patches › Overview), Dark only (Zeni, option A):** box zinc-950 → zinc-900, outer line zinc-800. Light unchanged. Card #42 (Hardware agent card): kept as it is.

- **25 Dec 2026 · Card types, Dark only (Zeni), every page with that card. Light unchanged, no hover changed:** icon KPI cards (#5 #7 #18 #43: License Expiry, Warranty Expire, Patch Status, Approvals, Total Cost, Vendor, Impact, Consolidated Software …) filled zinc-925, no line; preview cards (#28 option 1 Affected Products / Files, #32 BOM Vulnerable components / Licences / Crypto / AI) outlined zinc-900, inner rows stay zinc-925; chart cards (#44 gauges and bars, #46 Packages / Registry) outlined zinc-900, no fill; BOM Description (#31) filled zinc-925, no line. Already outlined, kept: Root Cause / Impact (#19), Checklist (#17), Hardware snapshot / Current Location (#20), Shipping Address (#28 option 2). #27 = the #8 change. Markers added: data-preview-card, data-chart-card (Patch, Endpoint, Vulnerability drawers, BomOverview), data-bom-desc.
- 25 Dec 2026 (later) · Card #8 AI Sentiment issue rows · Dark · now NO fill (sits on the AI card), line zinc-800 · Zeni.
- 25 Dec 2026 (later) · Card #8 AI Sentiment issue rows · Dark · outer line zinc-800 → zinc-700 · Zeni.
- 25 Dec 2026 · Endpoint card (PatchComputersTab: Patch, Patch Deployment, Package, Vulnerability › Endpoint), Light + Dark (Zeni): OS icon tile tinted like the accent icon tiles (blue tile + blue glyph; OsBadge `tint` prop, `data-os-tint` exempts it from the zinc-900 record-tile rule); icon now aligned with the details below; checkbox + delete moved to the right, 2px apart, shown at once on hover (a ticked checkbox stays visible).
- 25 Dec 2026 · Endpoint card hover outline · Dark · zinc-200 → zinc-400 (Zeni asked for this hover). Light and the selected outline unchanged.
- 26 Dec 2026 · Record card hover outline, Dark, EVERY card-view card (Endpoint, Deployment, Remediation, Installation, Consolidated Software, asset Software tabs; Patch, Patch Deployment, Package, Registry, Vulnerability, Detected CVE, Endpoint, Vulnerability (New), all asset pages) · zinc-200 → zinc-400 (Zeni). Replaces the 25 Dec endpoint-card-only rule. Light and selected outline unchanged.
- 26 Dec 2026 · Dark (Zeni): Audit Trail entry hover zinc-800 (was zinc-700 at 40%), every module. Every admin grid and every details-page tab grid now uses the listing grid row line (zinc-900 blended 80% into zinc-950) and row hover (zinc-900 70% into zinc-950); Manage dashboards hover too. Listing + admin grid column values that were zinc-500 (--detail-text-secondary) are now zinc-400; labels stay zinc-500. Light unchanged. Ticked endpoint card outline: kept (Zeni: no).
- 26 Dec 2026 · Dark (Zeni): details-tab grid values zinc-500 → zinc-400 (second lines, SLA Met, small status words kept). Properties panel, every module: editable field hover zinc-700 → zinc-800; card header icon zinc-400 → zinc-300 (same as its title). Card-header hover and right-rail buttons unchanged.
- 26 Dec 2026 · Overview cards, Light + Dark (Zeni): every asset Overview card (Hardware, Software, CMDB, Non-IT, Consumable, Software License) plus Endpoint / VM Endpoint System Overview and VM CVE Description now p-4 (were p-5 / px-5 py-[19px]); snapshot cards (Hardware / OS / Software snapshot, Hardware + CMDB) title gap mb-6, row gap unchanged; lifecycle cards (Warranty, End of Service Lifecycle, OS Lifecycle) px-4 pb-4 pt-[14px]. Same-row cards stay equal height (grid stretch); inner tiles unchanged. Purchase › Received Quantity chip value zinc-400 (Dark).

## 26 Dec 2026 — Detail-page Overview cards = dashboard widgets (Zeni)
- Every detail page's Overview (17 pages: assets, CMDB, procurement, patch family, Detected CVE, Package, Registry, VM Endpoint, Compliance Endpoint) now uses the dashboard widget card: filled header band, bare icon + title, View more on the right. Shared shell: `OverviewWidget.tsx` (OvCard, OvKpi, OV_INNER).
- KPI cards are the same on every module: number left at 32px with one muted line; a word value (vendor, type) at 20px on one line.
- Inner cards inside a widget are OUTLINED (no fill) in Light AND Dark, 8px corners. Filled tiles only where a widget later asks for one.
- Widget header and border in Dark are the dashboard's own (measured identical in Theme Final and Black Final).
- Open: inner-card corner radius 8 / 6 / 4px — review page https://claude.ai/artifact/Xg2uF1ZwAvi8aeTrd3LnBM.
- Later the same day (Zeni chose "A"): the band is only for DATA VIEWS — charts, breakdowns, list previews — and KPI cards. Cards that hold facts or a story are PLAIN cards (`OvPlainCard`: title inline, no band, the widget's own border and ground): Hardware / OS / Software snapshot, Users, Current Location, Financial snapshot, Contracts & Purchases, Software Details, Software Meter, System Overview, Non-IT Property Group, License Info, Managed Softwares, CVSS, References, and the lifecycle cards (Warranty, End of Service Lifecycle, OS Lifecycle). Impact stays a widget (it sits in the KPI rows).
- Light: nothing inside a widget or plain card is filled — inner cards, Impact pills, software chips keep only their line (hover untouched). Theme Final Dark: plain cards take the widget border (gen.cjs).
- 27 Dec 2026 (Zeni): the test is now "about OTHER records linked to this one, or about THIS record?". Linked records (counts, charts, list previews) + KPIs = widget; the record's own fields = plain card. A View more link can sit on either. So Software snapshot, Users, Software Meter, Contracts & Purchases and Managed Softwares went back to widgets.

## 27 Dec 2026 — final decisions (Zeni)
- **Overview inner cards: 6px corners** (was 8px), outlined, never filled, Light and Dark, every module incl. BOM.
- **Dark text:** Review options removed; the 24 Dec approval stands: titles zinc-300, values zinc-400, labels zinc-500 (solid).
- **Dark lines, hover fills, outlines = solid shades (no opacity):** lines / outlines / field line / hover fills zinc-800, button outline zinc-700, focus ring zinc-700, disabled field zinc-800, AI line and canvas halo zinc-800.
- **Dropdown / popup item hover = one step lighter than the popup:** popup zinc-800, hover zinc-700 (also row hover and grey fills inside popups).
- **Light = solid shades too:** shared border, focus ring, AI line, canvas halo slate-200; left-menu hover pill slate-100.
- **Detail-page KPI numbers (Dark) = the accent pill text shades** (was Calm 600s).
- **Listing filter row buttons (Dark) = zinc-925 (#111113)**; KPI cards stay zinc-900.
- Note: with the hover at zinc-700, a hovered popup row is the same shade as the popup's SELECTED row (zinc-700) — asked Zeni whether selected should move.
- **Listing toolbar order (every technician listing):** Search → quick filters → Filters button (`TicketGridToolbar` default `quickFirst = true`). Admin listings unchanged for now. Popup selected row stays zinc-700 beside the zinc-700 hover (Zeni: fine unless a problem shows).
- **Bug fixes, every theme (27 Dec 2026):** (1) detail-page tabs without a count badge were 47px and floated 0.5px above the tab line, so their hover band stopped short — every tab now fills the row (all 566→614). (2) A panel card's header hover band touched the first row under it (Requester Information) — 2px gap wherever the card body has no top padding.

## 27 Dec 2026 (later) — card types and detail-page pass (Zeni)
- **Two Overview card types only.** (1) Header bg (dashboard widget): Hardware / OS / Software snapshot, Financial snapshot (Hardware, Non-IT, Consumable), every chart / KPI widget. (2) Tinted icon tile, no header (icon colour at 10% Light, 12% Dark; tile and title centred on one line): Warranty, End of Service Lifecycle, OS Lifecycle, Users, Current Location, Contracts & Purchases (every module), Software Details, Non IT Property Group, Managed Softwares, License Info, System Overview, CVSS, References.
- **View more / +N more on every Overview card: shown only on card hover.**
- **Detail-page search = 32px everywhere** (tabs + properties panel), with a focus line; the License "All" filter and the "All Endpoints" office filter now 32px too. Properties-panel filter = outlined 32px button.
- **Grids end to end** on detail pages and side drawers (24/20/16px pane padding ignored; first / last cells take it back so text stays in place). Not inside cards, widgets or the properties panel.
- **Filter popups with tabs** (Relationship Node Type | Connection, Deployment Status | Patch, Compliance tab filters) = pill track.
- Relationship grid view icon tiles 6px → 4px. Create Approval stage cards 8px → 6px, Add Stage 4px. Attachment rows one step off the box; type badges 2px. Baseline card p-4. Software card view (Light): hover line slate-700, divider slate-100, label→value 2px. Add stock = tertiary link. KPI AI pill left stop darker. Software Meter tiles outlined. Contract KPI values all 32px (long vendor cut with …). Purchase Details cards = widget header, labels slate-500. Purchase Settlements KPIs p-3, icon tile 4px.
- **Light:** agent card slate-75. **Dark:** Audit Trail hover zinc-900; icon buttons draw icons zinc-300 (coloured icons keep colour).
- Inline tab toolbars already follow Search → quick filters → Filter (checked on 12 detail pages); nothing to change.

## 27 Dec 2026 (later) — detail pages, patch family, VM, BOM (Zeni)
- Light: every ID pill uses the listing pill text slate-900 (`--id-pill-text` set in Light; it was falling back to link blue on detail grids).
- Endpoint / deployment cards (Patch, Package, Registry, Endpoint, VM): OS icon on the neutral tile in the primary colour, host / item name in the text colour (was link blue), ID pill = listing pill.
- View Configuration = the secondary button everywhere (Package, Registry, Endpoint Deployment tabs).
- Package / Registry Deployment filter popup tabs = pill track (they use their own copy of the tabs).
- "+N more" inside Overview widgets shows by default; "View more" in the header stays hover-only.
- Automatic Patch Test / Deployment side drawers: grid runs end to end; Status and Test Status = tinted pill.
- Status-bar widgets (e.g. Endpoints: Missing / Installed / Ignored): every row shows, a 0 included, rows start at the top, so a card with one value no longer floats a single bar mid-card.
- Tinted cards whose icon was neutral (System Overview ×2, Current Location ×2, CVSS 3.1 Metrics) now take blue, like the other tinted cards.
- VM: CVE Overview cards (EPSS, CVSS, Risk indicators, Advisory details) are widgets (header band only, outlined body); CWE cards outlined in Dark; zero-day sentence zinc-300 in Dark; KEV dot = text colour; ID pills = listing pill; endpoint cards neutral icon + dark host name.
- BOM: view-components drawer CVEs column = tinted count tile; drawer grids run end to end.
- Knowledge listing row hover = the main listing hover (`--grid-row-hover`: slate-50 Light); it used the popup hover (slate-100).
- Approval card level tabs in every module = the Knowledge folder tabs (active level a white tab joined to the approvers table, number badge, lock on locked levels), replacing the small pill switches.
- Report detail: the grid card keeps the page's 24px side padding (a bordered card is no longer pulled to the edges by the end-to-end grid rule; only bare grids run end to end).
- Zeni, 27 Dec 2026: with these, every page except Dashboard is scanned, approved and fixed in Light and Dark.

## 27 Dec 2026 — Admin Overview, 3 layers (Zeni)
- Dark: page zinc-950 → sections zinc-925 → module cards zinc-900.
- Icon tiles have no ring, only a fill: one step off what they sit on. Dark: section icon zinc-900, card icon zinc-800 (1 step lighter). Light: section icon slate-100 (on slate-50; Zeni chose 100 over 75), card icon slate-50 (on white). Icon glyphs stay outline (stroke) icons.
- The Overview page has 16px padding on all four sides and runs the full width (the 1400px cap was removed).
- Card hover border unchanged.
- Card hover: the icon tile takes the primary colour and the icon its on-primary colour (Light slate-900 tile, white icon; Dark zinc-300 tile, zinc-900 icon). The card has no outline on hover, only a slight shadow (Light: soft slate shadow; Dark: a darker black shadow).
- Light (Zeni, later): card icon tile slate-100 (was slate-50); on card hover the icon tile is slate-300 and the icon keeps its slate-600. Dark hover unchanged (primary tile).
- Section header hover (Zeni): the row tints 1 step (Light slate-100, Dark zinc-900) and its icon tile goes 1 step deeper (Light slate-200, Dark zinc-800); the icon keeps its colour.
- Dark card hover (Zeni): stronger, wider black shadow (card colour unchanged); icon tile zinc-700 with a zinc-200 icon (was the primary tile).
- Dark card hover shadow softened (Zeni): 0 1px 2px black 45% + 0 4px 12px black 35%; the brighter icon tile still marks the hover.

## 28 Dec 2026 — Support Portal editor in Theme Final (Zeni)
- Dark pill tabs everywhere: 3px inner padding, 26px tabs, so the filled tab no longer touches the outline.
- Builder icon rail hover (Dark) zinc-900.
- Theme panel: Theme style / Font family are product fields (Dark: zinc-950 field, zinc-800 line, focus ring when open). Theme style list = product popup; each row keeps its theme colour as a tint (Dark 12% rest, 20% chosen, tick). Font rows: Light slate-100 / chosen slate-200; Dark zinc-900 / chosen zinc-800 (hover zinc-700).
- "Use template" = primary button everywhere (Dark zinc-300 with dark text).
- Editor chrome (panels, toolbars, popups, colour picker, banner tools) on product variables: Dark panels zinc-950, floating toolbar zinc-800 with zinc-700 line.
- Portal preview on canvas follows the palette: Dark page zinc-950, cards zinc-900, lines zinc-800, ID pills and status pills as the product, requester top bar / rail / "+" / Ask AI as the product. The portal's own dark toggle also maps to these layers. Light: slate lines, white cards, slate-900 "+".
- Kept as the portal's own design: banner art and colour, theme colour dots and swatches, an admin-chosen top bar colour, template thumbnails.
- Open: some fixed-colour hovers in the editor still go pale in Dark (left for Zeni).
- Blue and Black themes unchanged.
- Pill tabs (Dark): 4px around the filled tab, 24px tabs, outlined track corners 4px.
- Popup hover (Dark, every popup): zinc-900, one step dimmer than the zinc-800 popup (was zinc-700, which hid checkboxes). Selected row stays zinc-700.
- Form Rule editor (Dark): section panels, the Help guide panel and its topic cards zinc-925; Similar rule card yellow-500 at 12%, Conflict card red-500 at 12%; info popup under a card zinc-900 (title zinc-200, points zinc-300, dots zinc-500); Similar rules / Resolve conflicts drawers' second-layer panels zinc-925; action-row ⚠ icon red like delete.
- Zeni's answers (28 Dec): Help guide panel = page colour (zinc-950), its topic cards zinc-925; Similar card hover yellow-500 at 18% (was solid yellow-900); "Got it" = primary button; popup hover back to one step LIGHTER than the popup (zinc-700 on zinc-800) — final; unchecked checkbox outline in popups zinc-500 (inputs and RuleSelect's drawn box).
- Similar rules drawer banner ('N similar rules found') = the Similar card's yellow (Light yellow-50 / yellow-200 line / yellow-900 text; Dark yellow-500 at 12%, yellow-500 text). Zeni, 28 Dec.
- Light pill track corners 4px (tabs 3px), like Dark. Similar card hover (Dark) lighter again: yellow-500 at 15% (rest 12%). Zeni, 28 Dec.
- Template card hover (editor Templates panel + create drawer): the picture is dimmed (black 45%) and 'Use template' is always a white button with zinc-900 text and a soft shadow (hover slate-100), so it reads on any template in either theme. Zeni, 28 Dec.
- Admin (Zeni, 28 Dec): OS Upgrade Upload Status = the approved status pill with a dot (Theme Final only; Blue unchanged). Dark admin pages: muted and secondary text zinc-400 (pane and admin menu). Support Portal editor: pale fixed hovers now use the theme hover (primary hovers the primary hover); red delete hovers kept.
- Dashboard (Zeni, 28 Dec): board header buttons and the sidebar toggle (board + Manage dashboards) = the listing toolbar buttons in Dark (zinc-925 fill, no outline, zinc-300). Status switches kept green (approved grid Enable switch).
- Asset Overview (Zeni, 28 Dec): Users, Current Location and Contracts & Purchases cards = header cards (header band + small icon), no tinted icon tile. Hardware, CMDB, Software, Non-IT, Consumable; both themes.
- Cards (Zeni, 29 Dec): approved as they are on localhost — they differ by theme, as decided. Nothing changed.
- Dev variable names: left for later, so the design system can be finished first (Zeni, 29 Dec).
- To check (29 Dec): Light field states, the last old-blue places and three small items put in the artifact's To check tab for Zeni's approval. Nothing changed in the product.
- Dashboard widget (Zeni, 29 Dec, Dark): header band and stroke = zinc-900, one solid shade (was zinc-600 at 22% on the card, an opacity colour). Card stays zinc-950. Light unchanged.
- Listing grid hovers (Zeni, 29 Dec, Dark): the editable value in a cell (Status, Assignee, Priority…) fills zinc-800 on hover (was zinc-700); a column header fills zinc-900 (was zinc-700). Popups keep zinc-700. Light unchanged.
