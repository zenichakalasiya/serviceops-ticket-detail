# Handoff — 2026-12-03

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
