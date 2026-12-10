# Handoff — 2026-12-10 (Compliance session)

## Read first
CLAUDE.md › Key context › **"Compliance, 10 Dec 2026 (Zeni)"** (at the END of CLAUDE.md). The Form Rules
handoff from the other session today is kept below.

## Done this session (Compliance)
- **Compliance dashboard = a VIEW of the Compliance Audit listing** (layout menu: List + KPI · List · Dashboard · Tiles).
  New opt-in `AssetRegisterPage renderDashboard(drillDown)`; body = `ComplianceDashboardBody`. Audit drills stay on
  the listing, filtered, with the Dashboard trail back. Flyout Dashboard row removed; `#/compliance-dashboard` →
  `#/compliance-policies`.
- **Endpoint page tabs = Overview · Compliance · Notes · Audit Trail** (Vulnerabilities / Patches / Installation removed),
  opens on Overview — `ComplianceEndpointOverview.tsx`, built to Zeni's AC4–AC11.
- `findingResult()` gives disjoint Passed / Failed / Error / Manual; the View rule results sidebar uses it too.
- Bar-list KPI card tracks aligned (shared grid).
- Verified headlessly: dashboard view, Non-Compliant drill → 289 audits, Overview totals add up (158 = 94+24+5+11+24),
  rule row opens its result; no page errors.

## Open with Zeni
- Error results are SAMPLE (~1 in 25 automated checks).
- Rule counts are rule × audit (Overview Failed 24 vs header Failed Rules 9 distinct).
- Listing opens on List + KPI, not Dashboard — confirm.
- Compliance v2 or a new version on the versions page? (published into the live build; versions.json not touched)

---

# Handoff — 2026-12-10 16:45

## Read first
`CLAUDE.md` › Key context › **"Request Form matched to the DEV BUILD (10 Dec 2026)"** (just above "Parked features") —
it lists every Form Builder / Form Rules change made today and where it lives. Older Form Rules bullets above it still
hold except where that bullet says otherwise.

## What we worked on this session
Compared the developer build of Request Form (http://10.20.41.113:3001, Form Builder + Form Rules) with our prototype,
screen by screen in Chrome. Then changed OUR design to match dev wherever Zeni chose dev's version, and published a
review page listing only the bugs still left on dev.

## Completed
- **Form Rules polish (earlier in the session, already committed):** square icons, 4px controls, Similar rules drawer and
  form builder rules drawer looks, drawer one-liners, blue tertiary add buttons (commits up to a80e1be).
- **Form Builder (match dev):**
  - full-width fields and no opening sections
  - Fill From Template / Transition Model / Cc Emails
  - form-settings gear
  - Show Rules title "Rules applying on field - <field>", with a helping one-liner instead of the rule count
- **Edit field panel:** dev's custom-field settings (Default Value, Min/Max Characters, System Managed Field, Validation regex).
- **Operators:** "In / Not In" on option fields everywhere.
- **Actions:** dev's 12 action types in dev's order and words, plus working rows for Show/Hide Options, Run Custom Script and Filter Data.
- **Listing:**
  - checkbox column
  - All / Enabled / Disabled filter
  - dev column names and search placeholder
  - wrapping names with the conflict tag after the last word
  - Check conflicts tags rows in place instead of shortlisting
- **Editor:**
  - When step in blue
  - "Checking rules..." loader
  - And ↻ one-click join toggle
  - light-bg hover on Duplicate / Remove group
  - round empty-state icon tiles
  - square play tile on the Watch video card
  - smaller chevrons in the guide video
- **Similar rules, no-match case:** every list keeps one rule whose actions match none of yours (last rule with actions, when there are 2+). Copy: list line "Same trigger, different actions"; Actions header "None match yours"; box "It runs at the same moment as your rule but does something else. Add your actions here if both should happen together."
- **Review page** (private): https://claude.ai/artifact/FREQ8WuH8ESYGR6MUyRE8V. It lists only dev's 4 remaining bugs:
  - field menu opens upward and is clipped
  - Cancel loses unsaved changes without asking
  - no scroll to the first error
  - Escape closes the video instead of shrinking it
- Every change above was checked in the browser, and `npm run build` passes.

## In progress
Nothing mid-flight.

## Next steps
- Share the review page with dev (Zeni does this from its Share menu).
- The listing checkboxes have no bulk action yet. Ask Zeni what they should do: Enable / Disable / Delete?
- The form-settings gear only shows a toast; it needs a designed screen.
- The `docs/editor-handoff/` page and the guide-video slide files were not regenerated for today's changes.

## Decisions made
- **Where dev differed, ours changed to match dev** (Zeni): our design was at fault, not dev.
- **Dev's joins are right**: the in-group join and the join between groups 1–2 are both first-level joins, so both are editable.
- **Show Rules panel:** dev's Trigger tab and "Include disabled rules = off" were IGNORED. We keep All · Conditions · Actions, ticked by default.
- **System-field Edit panel:** the differences from dev were ignored (ours kept).
- **Removed from the review page as not dev bugs:**
  - search focus on reopen
  - Escape on the fields picker
  - self-conflict not flagged
  - Form Rules tab subtitle copy

## Gotchas & notes
- The dev server needs a login, and only Zeni can type it. Don't save or delete anything there.
- Stored operator values are still `'is'` / `'is not'`. Only the printed words changed, via `opLabel`.
- The new action types are ignored by the conflict engine on purpose.
- A `<button>` can't flow inline, so the listing's rule name is a `span role="button"`. That is what lets the tag follow the last word.
- The working tree had ~210 modified files from other sessions before this one. Publishing commits whatever is in it.
