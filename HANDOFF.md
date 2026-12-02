# Handoff — 2026-12-02

## Read first
CLAUDE.md › "Vulnerability (New)" section (latest bullets at the foot).

## What we worked on this session
Vulnerability (New) dashboard Over Time chart, row order, and sub-module renames.

## Completed
- Over Time chart: V1 (three lines) | V2 (open line + columns), shared axis, cleaner tooltip.
- Swapped Most Vulnerable Software row with Age Matrix row.
- Renamed Detected CVEs → Vulnerabilities, Vulnerabilities → Remediation.

## In progress
Nothing mid-flight.

## Next steps (awaiting Zeni)
- Row-hover colour choice; which Patches sub-grid needs Deploy/Manual CTAs; How-to-fix variant V1–V6; Over Time V1 or V2 final; Daily|Weekly switch?

## Decisions made
- Routes kept (`vm-cves`, `vm-vulnerabilities`) so links still work.

## Gotchas & notes
- Resolved-per-day is sample data. Saved views in localStorage may keep old view names.
