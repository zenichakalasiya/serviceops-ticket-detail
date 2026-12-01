# Handoff — 2026-12-01 (late): Vulnerability (New) — Exceptions, Vulnerabilities V2, Manual Patch drawer

> Sessions share this file. This top part is the newest; older notes follow.

## Read first
CLAUDE.md › Vulnerability (New) — the "1 Dec 2026 (late night)" bullet.

## Completed
- Exceptions sub-module + Add exception drawer (Detected CVEs and endpoint page, CVEs and Software views).
- Vulnerabilities V1 | V2 (V2 = CVEs column with hover list).
- Manual Patch drawer reordered with endpoint checkboxes; accordion chevrons on the right.
- Dashboard age matrix / treemap palette shades.
- Endpoint CVE drawer: Vulnerability details + Mitigations as `FoldBox` (chevron right); software drawer list lost its Actions column.

## Next steps
- Zeni to check the dashboard (her cut-off line "also from dashboard and…").
- Endpoint header "Total Vulnerabilities" still counts excepted CVEs — ask whether to drop them.
- Exceptions are per-browser (localStorage).
- Versions page: Vulnerability (New) v1 still at 91b2d57 — ask v1 update vs v2.

## Gotchas
- Take Action bar must sit above the sticky toolbar (z-[46]) or its menu can't be clicked.
- Shell escaping: write node scripts with the Write tool.

---

# Handoff — 2026-12-01 18:08: Vulnerability (New) — CVE lookup, Deploy Patch CTAs, Priority bars, dashboard rework

> Sessions share this file. This top part is the newest; older notes follow.

## Read first
CLAUDE.md › Vulnerability (New) — the three bullets dated 1 Dec 2026 (later / evening / night).

## What we worked on this session
Zeni's review rounds on Vulnerability (New): the Vulnerabilities listing, the CVE page, the endpoint page and Dashboard V2.

## Completed
- Vulnerabilities: inline CVE lookup beside Filters (`CveLookup`), KPIs on both tabs, Exploited CVEs red NumLink → CVEs
  drawer, Deploy Patch column, Total CVEs column, bulk Deploy Patch.
- CVE page: EPSS (Next 30 days tile, Score history, Today), CVSS six grey tiles, How to fix it H1 final + No fix
  available, Manual Patch CTA + one-page Manual Patch panel, Deploy Patch column, Patch Availability pills in the software drawer.
- Endpoint page › Patches: no Priority, Deploy Patch / Manual Patch columns.
- Priority = V6 signal bars module-wide (`vm/PrioBars.tsx`). Lighter listing row hover (`--grid-row-hover` #FBFCFD).
- Dashboard V2 reordered (see CLAUDE.md): Vulnerability Age Matrix, purple software treemap, dashboard date filter on the trend.
- Vulnerability (New) v1 added to the versions page.

## In progress
- Zeni's message "make another same version of this page, in which I want you to…" was cut off. Ask what the second
  version of the Vulnerabilities page should change (suggested: a V1 | V2 pill beside the title).

## Next steps
- Get the rest of that message, then build the page's V2.
- Zeni to pick dashboard charts from the suggestions: Patch impact (Pareto), CISA KEV due-date tracker, Fixability per
  endpoint, OS platform comparison, Top vendors by exploited CVEs, New vs fixed per week (sample data).
- The age matrix uses PUBLIC age (`x_pubAge`); switch to first-found age if Zeni prefers (needs a new listing filter).
- The empty tab when a CVE is picked still reads "No manual patchs yet" (typo, generic).

## Decisions made
- CVE lookup is inline beside Filters, not a quick filter and not a full banner (the banner was rejected as too loud).
- Deploy Patch CTA uses the Manual Patch (secondary) look, never primary blue.
- Most Vulnerable Software: one accent (palette Purple), no priority colours.

## Gotchas & notes
- Git Bash strips backslashes in `node -e` / heredocs — write scripts with the Write tool.
- tsc stops at `CatalogItemDetailsModal.tsx` (TS1127) before checking anything — verify in the browser instead.
- Opening a record headlessly: `?page=vm-cves&open=<id>` (no hash) opens its drawer directly.
- `scripts/build-vm-data.mjs` (reference key) must never be committed.

---

# Handoff — 2026-12-01: Vulnerability (New) — Dashboard V2 + more KPI chart looks

> Sessions share this file. This top part is the newest; older notes follow.

## Read first
CLAUDE.md › "Vulnerability (New) Dashboard V2" and "Detected CVEs KPI looks (1 Dec 2026)".

## What we worked on this session
A whole-module Vulnerability dashboard (researched against ManageEngine, Tenable, Qualys, Mobbin and Zeni's analyst
reference, layout approved row by row), and four more KPI chart looks for the Detected CVEs cards.

## Completed
- `vm/VmDashboardV2.tsx`: the approved layout (rows in CLAUDE.md); V1 | V2 pill on `#/vm-dashboard`.
- KPI pill trimmed to B2 / B3 / B4 / B9 plus new B10–B13.
- Earlier this session: NumLink tint hover, Vulnerabilities tabs above search, B7–B9 looks.

## In progress
Nothing mid-flight.

## Next steps
- Zeni to pick a KPI look (B2–B4, B9–B13).
- Click-test every dashboard drill (render verified only, no page errors).
- Open questions: treemap colour (worst priority vs urgent count); "Endpoints at Risk" = exploited or zero-day?

## Decisions made
- Dashboard rows are 1, 3 equal, 2 equal, or 2/3 + 1/3; no widget header actions; Endpoints Most at Risk stays a bar chart.
- Sankey removed: a priority is not fixed, a vulnerability is.

## Gotchas & notes
- `scripts/build-vm-data.mjs` (reference key) must never be committed.

---

# Handoff — 2026-11-30 (night): Vulnerability (New) — clickable number, priority boxes, KPI sets, renames

> Sessions share this file. This top part is the newest; older notes follow.

## Read first
CLAUDE.md › "Vulnerability (New), 30 Nov 2026 (night, Zeni)" (just above "Not built from the reference").

## What we worked on this session
Zeni's follow-up list, done across two terminals: one clickable-number look product-wide, priority colours, KPI sets,
CVE / endpoint page renames.

## Completed (published)
- `NumLink` = THE clickable number (gallery u4), in every Vm count column and the Patch module's Impacted Endpoints.
- Priority column: tinted boxes P0–P4 (P0 critical deepest, P1 red, P2 orange, P3 yellow, P4 green).
- Detected CVEs: KPI set pill Doc | Split (earlier split cards back; looks A/B/B1–B6/D on every dashboard version);
  doc cards drawn like the Endpoints listing's KPIs.
- CVE page: Affected Targets tab, no Priority column, L2 final, CVSS Score card + version dropdown.
- Endpoint page: CVEs view pill, OS type tile first, S1 final, OS software first row.
- Vulnerabilities listing: Deployable | Manual Patches tabs. Column Gallery u1–u4 columns.

## In progress
Nothing mid-flight.

## Next steps
- Zeni to pick the Doc vs Split KPI set and the KPI look.
- Roll the approval pill out to every Approval Status column.
- Still open: Software sub-tab "component level"; H1|H2, O1|O2; whether "no red" applies to the CVE Overview score tiles.

## Decisions made
- One clickable number everywhere (NumLink, u4); E1–E4 retired from the listing.
- Priority map: P0 critical, P1 red, P2 high, P3 medium, P4 low.

## Gotchas & notes
- Two terminals edited the same files this round; the commit holds both. `scripts/build-vm-data.mjs` (reference key) stays out.

---

# Handoff — 2026-11-30 (evening): Vulnerability (New) rework round + Column Gallery

> Sessions share this file. This top part is the newest; older notes follow.

## Read first
CLAUDE.md › "Vulnerability (New)" — the bullets dated 30 Nov 2026 (CVE pages, Fix Available, side drawers / bulk deploy,
How to fix it H1|H2, Overview O1|O2) — and the **Column Gallery** bullet just above "Parked features".

## What we worked on this session
Zeni's change doc for Vulnerability (New) (CVE listing, CVE detail, endpoint page), then a product-wide Column Gallery.

## Completed (published)
- CVE listing: no Discover Date; **Fix Available** = Yes / Partly / No (`cveFixWord`); severity + CVSS four tones
  (red · orange · yellow · green) fixed module-wide (a theme token had turned High red).
- CVE page: header Priority · Severity · Fix Available · Vulnerability Type + KEV / Zero-day tags; no First Found anywhere
  (it differs per endpoint); Key Information starts with Status; NVD card shows Status; CVSS version is a dropdown beside the
  title; How to fix it **H1 | H2** (white card); Overview **O1 | O2** pill at the right of the tab row (O2 = no section
  names, aligned cards); Remediation History; Patches › Deployable without Priority, Manual = Name · Fixed Version ·
  Endpoints; Manual Patch panel = Remediation (steps, then details) | Endpoints.
- ONE side-drawer list `VmPickGrid` (split pills + search/column filter + checkboxes only on deployable rows + the Patch
  module's bulk bar `DeployBulkBar`). NO per-row Deploy Patch button anywhere in the module.
- Endpoint page: Vulnerabilities widget W1 final (4 rows, no red); Fix Available column; CVE side drawer trimmed; software
  drawer header trimmed, no "Also on other endpoints".
- Impacted Devices E4 = E3 without arrow.
- **Column Gallery** `#/column-gallery` — 25 columns, each drawn by the real grid (`g~module~key` keys). Approval PILL chosen.

## In progress
Nothing mid-flight.

## Next steps
- Roll the **approval pill** out to every Approval Status column (CVEs, Knowledge, Approvals…).
- Decide the clickable-number look from the gallery (Link on hover vs Link on row hover vs E2); then apply product-wide.
- Still awaiting Zeni: Affected Assets tab's new name; Software sub-tab "component level"; S1 | S2, H1 | H2, O1 | O2,
  E1–E4, KPI looks; whether "no red" also applies to the CVE Overview score tiles.

## Decisions made
- Fix Available is Yes / Partly / No; Status = NVD analysis status (SAMPLE); Approval = Approved / Declined (SAMPLE).
- Deploying is bulk-only (tick + Take Action); manual rows open their steps.
- CWE information stays in the right panel in both Overview versions.

## Gotchas & notes
- ⚠️ A rejected tool call can still have run — this session a "rejected" node edit had already written TicketTable; check
  the file before assuming nothing changed.
- Theme tokens: `var(--detail-tag-danger-text, …)` resolves to red whatever the fallback — use plain hex where a colour
  must not follow the theme (severity tones).
- `scripts/build-vm-data.mjs` holds the reference server's key — never commit it.

---

# Handoff — 2026-11-30: Vulnerability (New) — Detected CVEs listing per Zeni's doc

> Sessions share this file. This top part is the newest; the colour-theme session's notes follow.

## Read first
CLAUDE.md › "Vulnerability (New)" — the last dated bullets ("CVE header (30 Nov 2026)", "Detected CVEs listing per
Zeni's doc (30 Nov 2026)"). Zeni's change list is the Word doc `Downloads\Detected CVEs List Page  kpi cards.docx`
(13 images); this session did ITS FIRST PART only (the Detected CVEs listing).

## What we worked on this session
Detected CVEs listing (five KPI cards, new columns), the CVE detail header, and the Impacted Endpoints E4 look.

## Completed (published)
- **Listing KPI cards (5):** Total CVEs by Priority (split rail) · Zero-days · Exploited in the Wild · Known Exploits ·
  No Fix Yet, each a count + one line from Zeni's doc, computed from the rows. The KPI look switcher stays.
- **Listing columns (key V7):** … Impacted Devices · Patch Available · Vulnerability Type · Publish Date · Discover Date
  · Updated Date · Status (NVD statuses) · Approval Status (Approved / Declined dot). Status / Approval also filters.
- **CVE detail header:** Known Exploits + Impacted Endpoints removed; Exploited (KEV) is a red alert tag (SLA Overdue
  style, `alertKpiItems`).
- **Impacted Endpoints E4:** E3's square tag, no arrow, background deepens on row hover.

## In progress
Nothing mid-flight.

## Next steps (the rest of Zeni's doc)
- CVE detail: header = Priority · Severity · Status · Patch Available · Vulnerability Type + KEV and Zero-day tags +
  Approval Status with Approve / Decline (like the Patch page) — make Approval Status change the listing.
- CVSS card: 3.1 vs 4.0 are different metrics, not "1 of 2 versions" — redesign. Rethink or remove Risk scores.
- Patches tab → "Missing Patches": Name · Fixed Version · Endpoint · Actions; search; side drawer without PCH id and
  Installed. Affected Assets tab rename (name TBD); Endpoints: no Priority, + OS Version, Discover Date, bulk Deploy
  Patch; Software sub-tab at component level (needs Zeni). Remediation → "Remediation History". Right-panel Affected
  Software when long.
- Endpoint page: Patch Available column; CVE side drawer without the KPI line / "Why it is P1" / listed fields, CVE
  link on top, Fix shown like Patches; software drawer header without Highest Priority / Urgent / KEV, no "Also on
  other endpoints".
- Still awaiting picks: Vulnerabilities widget W1–W3, software panel S1/S2, E1–E4, KPI look, Affected Assets L1–L3.

## Decisions made
- Status = NVD analysis status (Zeni's list); Approval = Approved / Declined only; Discover Date = first found;
  Updated Date = newest Audit Trail entry.
- Status and Approval are SAMPLE values dealt from the CVE id until the backend has them.

## Gotchas & notes
- The colour-theme session committed (6fee3cf) a sweep that included some of this session's vm files; that is fine.
- `scripts/build-vm-data.mjs` holds the reference server's key — keep it out of git.

---

# Handoff — 2026-11-29

## Read first
CLAUDE.md → the last section, **"Colour themes — Blue and Black"**. It explains how colours are written now and what
was deliberately left alone.

## What we worked on this session
Added a second colour theme, **Black** (the new monochrome palette with Light and Dark modes), beside the original
**Blue** theme. It covers the technician side, the Admin side and the Dashboard module. Blue stays the default while
Zeni reviews.

## Completed
- Theme switch in the profile popup: Colour theme Blue | Black, and Mode Light | Dark for Black.
- About 80,000 colour classes in ~520 files moved from fixed hex to dev-named variables (old hex kept as fallback, so
  the Blue theme is unchanged).
- Accent colours replaced with the nearest colour of the palette's ramps (167 distinct colours on the technician side,
  73 more in Admin). Audit page: https://claude.ai/artifact/5ADF4nVDRLNHm8o2Beuvok
- Dark mode: ramps mirrored; links blue; charts use accent colours only; AI purple text readable.
- Dashboard module tokens mapped to the palette; its dark mode follows the Mode switch.
- Fixed the Dashboard's AI insights popup stretching the header (not caused by theming).
- Checked by an automatic browser sweep: technician 205 screens Dark + 207 Light, Admin 17 pages in both modes,
  Dashboard both modes. Light: no issues. Build passes.

## In progress
Zeni is reviewing the Black theme. Nothing else mid-flight.

## Next steps
- Fix whatever Zeni reports from her review.
- When she approves: set `DEFAULT_PALETTE = 'black'` in `src/app/components/appTheme.ts`.
- Not yet checked one by one: popups, hover and focus states, and create forms outside the Request module; Dark mode
  after the last tuning (red / blue / indigo shades, chart colours).
- Open offers: update the audit artifact with Admin colours and Dark tuning; map some accents by meaning (amber →
  Orange) instead of nearest distance.

## Decisions made
- Blue stays default until Zeni has reviewed (her call).
- Links stay blue; label text uses the palette's nearest colour.
- AI gradient colours stay as they are for now.
- Charts never use the dark primary or greys — accent colours only.
- Nearest palette colour decided by measured colour distance.
- The Support Portal preview and requester portal are not re-themed: they are the customer's design.

## Gotchas & notes
- A bare hex in a re-themed file will not follow the theme. Write `var(--name,#oldhex)`.
- Git Bash heredocs strip backslashes: write scripts with the Write tool, never regexes inside heredocs.
- The automatic sweep cannot see hover states or anything behind a click it did not make.
- KPI icons and field dots that share the chart data shape turned palette blue with the chart fix.
- The codemod scripts and file backups from this session were in a temporary folder and are not in the repo.
