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
