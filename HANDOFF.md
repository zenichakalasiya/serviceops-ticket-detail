# Handoff — 2026-12-03 (Form Rules / Request Form)

## What we worked on
Request Form Management: old builder back, Show Rules + empty state, a flattened vector for the dev handoff, and the
guide video and its gallery slides following the colour theme. Details: CLAUDE.md › "Request Form — old builder back…".

## Completed
- Old Form Builder on the Request form only; Show Rules on every value field; Include disabled rules; no-rules empty state.
- Form Rules listing pagination removed.
- No-rules vector flattened to 9 single paths (one per colour), in the gallery with SVG / PNG / PNG @2x / Copy SVG / Copy path.
- Gallery icon in the Request Form Management header.
- Rule editor one-liner removed; guide video themed, calmer headings, no full-screen button; gallery slides themed.
- The first batch was swept into another session's commit d3074ba; the rest is in the Form Rules commit after it.

## Next steps (awaiting Zeni)
- Muted text colour: Zeni wanted Neutral-50, but measured it gives LESS contrast (Light 2.68:1, Dark 4.67:1 vs today
  3.56 / 5.15). Options given: neutral-50 anyway, palette neutral-60 (#7186a8), or darker neutral-70/80. Not changed.
- Rules sidebar tabs: the product screenshot had All / Conditions / Trigger / Actions; ours has no Trigger tab.
- The video's outer dark card does not follow the theme (left as a player frame) — ask if it should.

## Gotchas
- Downloaded slides in Dark keep the dark ground; switch to a light theme before handing files to devs.
- Bash strips backticks / `${}` in heredoc and `node -e` scripts — write scripts to a file or use Edit.

---

# Handoff — 2026-12-03 (Vulnerability)

## Read first
CLAUDE.md › "Vulnerability (New)" and its last bullet (3 Dec 2026).

## What we worked on this session
Vulnerability (New) dashboard and listing polish.

## Completed
- Old checkbox "Vulnerabilities Over Time" chart restored; V1|V2 pill removed.
- Sidebar order: Dashboard · Vulnerabilities · Remediation · Endpoints · Exceptions.
- Fixes Arrived widget (full width) with 10 chart looks A–J + 7/15/30 day switch; all verified in browser, no errors.
- Instant tooltip on P0–P4 columns of the Vulnerabilities priority KPI.

## In progress
Zeni to pick ONE Fixes Arrived look; then delete the rest and the A–J pill (`FA_LOOKS` in VmDashboardV2.tsx).

## Next steps
- Remove unpicked looks once chosen.
- Drill from 15/30-day views uses the 7-day `x_newFix` filter — add a matching filter if needed.

## Decisions made
- Endpoints = all endpoints carrying the newly fixed CVEs (Zeni).
- Sample arrival dates accepted (Zeni).

## Gotchas & notes
- Sankey animates in; screenshot after ~2.5s or it looks cut off.
