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
