# Handoff — 2026-12-16 12:32

## Compliance session (16 Dec 2026) — read CLAUDE.md › "PMG Compliance pass (16 Dec 2026)"

### What we worked on
PMG's Compliance UI change list (admin Rules / Benchmark, technician Rules, endpoint page, audit listing + details,
dashboard). An earlier pass on 15 Dec misread it and removed too much; it was undone (only our hunks — other sessions'
colour edits were kept), then redone with Zeni answering each question.

### Completed
- Everything in the CLAUDE.md bullet. Checked headless in the browser on every screen, no page errors; typecheck clean.

### Next steps
- Zeni to answer: save into Compliance v2 on the versions page, or a new version? (versions/versions.json not touched.)
- Zeni to confirm two additions: admin Rules Filters button = Severity · OS Name; technician Rules Filters gained
  OS Name and Benchmark (one filter per column, that listing's pattern).

### Decisions made
- Zeni: Profile + OS Platform columns removed, Severity / Assessment / OS Version kept (admin Rules).
- "Predefine" exactly as written, details page only. History removed outright (no empty slot).
- Column filter = column-wise sort + drag, as the technician listing; the existing Filters button stays.

### Gotchas
- Several files are CRLF: string patches must normalise line endings first, or a search for "\n}\n" lands in the wrong place
  (that deleted half of ComplianceShared once; restored from git).
- The rules listing's sticky header blocks Playwright row clicks — click a cell via page.evaluate.

---

## Earlier sessions (14 Dec 2026)

## Read first
Two sessions worked in this folder today. This top part is the **Workflow V2 / column looks / guide layouts** session; the
**Request Form** session's handoff follows below, unchanged. For this part read CLAUDE.md › "Workflow V2 (10 Dec 2026, Zeni)"
(incl. its "Host-CSS additions (14 Dec 2026)") and "Listing column looks (11 Dec 2026)".

## What we worked on this session
Workflow V2 (the source Linear + Node builder embedded from `public/workflow-v2/`) kept in sync with Zeni's source and
restyled to our components; the listing column looks finalised; and a guide-panel layout comparison artifact.

## Completed
- **Column looks** on every listing (`columnLooks.tsx` + `TicketTable.tsx`): status pill, priority bars, severity shield,
  urgency word, impact scope icon. Playground: claude.ai/artifact/MWtM4t2Jep8C7bHWVTdvav#playground.
- **Workflow V2**: synced twice from `D:/Motadata/Workflow_Sidebar_scroll` (numbered record sources, then "LOOP for each item
  in …"). In `serviceops-host.css`: "Which record?" + Loop popups as our dropdown (title 2px over helper, 12px + hairline
  to list, helper ≤ 2 lines, wrapping descriptions, tick on the chosen row, group heads), dark product tooltips, WAIT tag
  purple with its sentence flowing after the tag, Add step / Add if/else = OutlineAdd, Loop switch hidden (Loop 1),
  dotted canvas pinned (only the workflow scrolls).
- **Guide layouts artifact** (claude.ai/artifact/QrygfXK1iQScb3oATqa1v5): soft-card guide only; layouts 1, 2, 4, 5, A, B at
  1366/1920; full-width page title bar; guide closes to a "Help guide" button and the form keeps its width; a Rules
  section (page, guide header, icons, cards, open/close). Source in the session scratchpad only.

## In progress
Nothing mid-flight.

## Next steps
- Zeni to decide: layouts 4 and 5 still show the "Before you start" section heading with only one section, which breaks
  the heading rule — add a second section there, or drop the heading.
- Zeni to decide: Node view and V1's Linear builder do NOT have the new 185 IF operators (source changed Linear only).
- Zeni to decide: Compliance severity column → shield or keep dot; detail-page fields / dropdowns → new column looks?
- WAIT tag colour is our pick (purple) — a neutral white tag with a grey border is the alternative.
- Versions: ask Zeni "new version or update current?" for Workflow and the listings before touching versions.json.

## Decisions made
- V2 stays the source app embedded as-is; every visual change lives in `serviceops-host.css` / `.js` only (Zeni).
- Column looks picked in the playground: Status tinted pill, Priority B bars, Severity C shield, Urgency 4 word, Impact 5 grey scope icon (Zeni).
- Help guide: soft-card design final; accordion dropped; section heading only with 2+ sections; form does not grow when the guide closes (Zeni).

## Gotchas & notes
- Several sessions share this working tree. Header.tsx and TicketTable.tsx also carry other sessions' uncommitted edits
  (palette variables, COUNT_CHIP, EDGE_HAIR); this session committed only its own hunks.
- `src/app/components/workflow/linear/LinearBuilder.tsx` and `linear.css` show uncommitted changes that are NOT from this session.
- Host-CSS selectors depend on the source's class lists / inline styles — re-check after every `node scripts/sync-workflow-v2.mjs`.

---

## Earlier today: Handoff — 2026-12-14 (Request Form session)

## Read first
CLAUDE.md › "Request Form polish (14 Dec 2026, Zeni)" (just above "## Parked features").

## What we worked on this session
Matched Form Rules / Form Builder drawers to the dev build (10.20.41.113:3001) and polished the rule-builder guide video.

## Completed
- Drawer titles/subtitles copied from dev; Watch video secondary; no icons on By rule / By field; links = theme primary.
- Similar rules: matching actions only + empty state. Show Rules: Trigger tab, Trigger block, field name in blue, blue Trigger icon.
- Guide video + slides: real borders/corners, panels aligned to titles, no card borders, dark ground fixed, slides follow the theme.

## In progress
Nothing mid-flight.

## Next steps
- Trigger tab meaning CONFIRMED by Zeni (On Field Change + field in a condition).
- User Fields Mapping drawer: NOT to be built (Zeni, 14 Dec 2026).
- Dev bug seen: empty Show Rules drawer prints the raw key `field_rules_empty_all` — could go in the review artifact.

## Decisions made
- Add Condition / Add Action stay blue (earlier Zeni decision); every other text link uses the primary.
- Dark slides: ground darkest, cards one step lighter, no outline (Zeni rejected the outline).

## Gotchas & notes
- theme.css has a large UNCOMMITTED change from another session — only the guide block at its foot was committed here.
- Slides are built from GuideScene; change the scene and the SVG/GIF follow.

---

# Earlier handoff (other session) — kept below

## Handoff — 2026-12-11 (later)

## Read first
CLAUDE.md › "Patch Overview — AI Sentiment Analysis" (new, bottom of the file).

## What we worked on this session
An AI Sentiment Analysis card on the Patch detail page's Overview tab, iterated with Zeni to final.

## Completed
- Admin › Discovery And Agents › Agent › **Agent Uninstallation Settings** built (see CLAUDE.md); timer look T4 chosen.
- 11 Dec (later): rows show the issue title only (no OS · mentions · Vendor acknowledged); footer = "Generated by AI from 87 sources · 10/12/2026 14:31".
- 11 Dec: issue rows lost their dots and Workaround lines; heading is now the "KNOWN ISSUES BY MICROSOFT ↗" link (dotted → solid blue on hover).
- `PatchAiSentiment.tsx` built and mounted in `PatchDrawer` Overview; Request AI Summary look; Red/10 Negative tag;
  Show more / Show less link on the footer row; S3 scroll hint final (S1/S2/S4 hidden, kept).
- Earlier this session (already noted in CLAUDE.md): VM dashboard Over Time chart back, sidebar order, Fixes Arrived
  widget (A–J looks), Priority KPI tooltip, smaller PrioBars.

## In progress
Nothing mid-flight on the sentiment card. Fixes Arrived widget still awaits Zeni's pick of a look (D/F/G/H/I).

## Next steps
- Agent Uninstallation: the other 8 Agent rows open nothing yet; Zeni to confirm card wording, whether the passcode should be hidden behind an eye, whether admins need a manual refresh, and the Current passcode one-liner.
- Zeni shared a screenshot of a different version (title "Community Feedback", card above the tab bar, no per-row meta, footer "87 sources"): asked whether to match it — awaiting her answer.
- Replace the 12 demo issues with Zeni's real list when she sends it.
- Decide whether every patch should show sentiment or only some (like Description).
- Pick the Fixes Arrived look, then remove the rest.

## Decisions made
- Copy the Request page AI Summary card exactly (Zeni rejected two other AI looks).
- No outline on the Negative tag; Red/10 tile, no icon.
- Scroll hint = cut-off 6th row + inner shadow (S3), no visible scrollbar.

## Gotchas & notes
- Python is not installed here; use sed/Edit. Git Bash strips backslashes in heredoc scripts.
- The working tree holds many uncommitted files from other sessions; this publish committed only this session's files.
