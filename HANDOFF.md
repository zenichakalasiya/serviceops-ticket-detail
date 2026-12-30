# Handoff — 2026-12-30 19:00

## Edge Servers (30 Dec 2026): read CLAUDE.md › "Edge Servers"
**What we worked on:** one new Admin module, Edge Servers (Admin › Discovery And Agents), redesigned from PMG's page in our design system.

**Completed**
- Listing: licence cases (ITSM | + Asset | + Patch, demo pill beside the logo), KPI cards, component drawers, bulk Upgrade / Archive, Archived list.
- A server's page: beside the admin menu, components in the subtitle, Details row, five KPIs, Downloading | Downloaded, upgrade empty state, outlined "File Server is off" box.
- Whole product: a focused field is never blue (Black Final slate line + soft ring).
- Checked headless in Black Final and Theme Final; typecheck and build pass.

**In progress:** nothing mid-flight.

**Next steps**
- Zeni's OK on this look, then the Configuration and Audit pages (not built).
- Open questions for Zeni: drop the "Upgrade Pending" tag on ES-1007 (pills already say it) · put the three orange warnings in the outlined box too ·
  recolour the "About" panel's flow picture · use the lighter status tints across the product · same header on OS Upgrade / Benchmark ·
  link sample DEP- IDs to our PDR- records · keep or drop the "N via Internet · N via Main file server" text in the drawer.

**Gotchas**
- ⚠️ This folder's node_modules was emptied at 11:57 on 30 Dec (vite, react are empty folders), so it cannot run or build here. Port 5200
  serves the OTHER checkout (`D:\Motadata\ServiceOps-Ticket-Detail--main`, commit c714c3d). Needs a fresh `pnpm install` (ask Zeni first).
- ⚠️ Two sessions edited `edge/EdgeServerDetail.tsx` on 30 Dec. Keep Edge Servers work in one session.
- `CmdbListingPage`, `PortalConditionBuilder`, `PortalPlacedElement` show as modified but differ only in line endings; the `t68` / `t75` pictures are another
  session's leftovers. None were committed.

## BOM Compare versions, later 28 Dec 2026
- Live: CVE popup full length; popup tab rule (3+ inline, 2 pills; saved as a global rule in the Work Journal); CVEs tab groups all four kinds, folding, 5 rows + Show all, tinted icon tiles, chevron right, first column under the group name; Updated orange.
- Demo CVE IDs on rows in every group (`withDemoCves`, BomCompare) and 24 IDs on zlib 1.2.11 (`DEMO_CVES`, BomCompareList).
- Next: Zeni pastes the 72 review rows into the Excel (Ctrl+V on A2); write today's Work Journal entry.


## BOM session (26–28 Dec 2026) — read CLAUDE.md › "BOM, 26–28 Dec 2026" bullet in the BOM section

### What we worked on
BOM polish published one change at a time, plus the dev-vs-design review points written up for the team's Excel sheet.

### Completed (all live on main, BOM-only commits)
- Overview widgets: dashboard widget card, outlined rows (8px radius), KPI left-aligned, 8px number→line gap, soft hover shadow;
  V1 | V2 switch removed, V1 final.
- Compare versions drawer: rows → columns, no chevrons, CVE ID 3rd; one ID + "+N" chip, tooltip lists 15, "+N more" expands
  in place, "Show less" folds (demo zlib 1.2.11, 24 IDs); filter popup rows inset + rounded, 8px under tabs.
- "Compare versions" button in the primary colour. Applications CVEs column = coloured total only. AI CVEs = count on a
  severity tile. Component Vulnerabilities tab: one-line description + instant tooltip, Yes green / No red, no model-file advice.
- BOM listings: quick filters before Filters; BOM Status icon = scan. Admin: same order, 50px rows (Scope/Scheduler stay 65px for
  two-line cells), Audit summary tooltip, green schedule switch, product date dropdown.
- Excel review: 72 rows prepared for "New Detail Page UI Changes.xlsx" › BOM UI review (Decide points left out; global points
  #1–#16 first; column points updated to the 23 Dec prototype). Screenshots live at /review/bom/.

### In progress
- The 72 rows are NOT in the Excel yet: Excel Online blocked tool-driven paste and typing. Zeni pastes them herself (Ctrl+V on A2),
  or uses the Copy page in the session scratchpad (bom-review-rows.html; lost on reboot — rebuild from the review artifact).

### Next steps
- Check the Excel after Zeni pastes (links open the images, column G untouched).
- Open questions still waiting: Vulnerabilities list scope (SBOM only?), AI detail Announced date, BOM reference re-sync.

### Decisions made
- Overview V1 final (Zeni). "+N more" expands the popup, popup IDs are plain text (Zeni). Inset filter rows only in BOM (scope).

### Gotchas & notes
- Publish BOM-only through a git worktree from origin/main (tree holds other sessions' work); delete the node_modules junction
  before `git worktree remove`.
- Radix tooltips render their content twice (visible + hidden copy) — counts in tests read double.


## BOM session (23 Dec 2026) — read CLAUDE.md › "BOM rebuilt per application" and the "BOM KPI cards + column order" bullet

### What we worked on
BOM polish for dev/PMG: theme behaviour, the locked KPI & column decision (`BOM-KPI-and-Columns-Decision.md` in Zeni's Downloads),
licence group colours, and the dev-vs-design review page.

### Completed
- **BOM follows the chosen colour theme** (live in b2c8f86): Black Final shows Black Final like every module; Theme Final shows the
  approved palette. On the LIVE site Theme Final applies to BOM pages only (`applyPalette`: theme-final && !bom → black-final); the
  profile menu has the Theme Final option. Locally Theme Final still colours every page for review.
- **KPI & column decision applied** on Dashboard, Applications, App Overview, SBOM / AI BOM drawers, Software Components,
  Vulnerabilities, AI Components and the AI component detail. Shared facts in `bom/bomKpis.ts`; numbers match across pages.
- **Licence group pills** (5 groups: strong copyleft red, weak copyleft amber, commercial purple, unknown grey, permissive green) on the
  Software list, SBOM drawer, component detail, Compare list; Overview Licences card shows all five groups. `--lic-*` vars in theme.css.
  Dummy licences put on 8 components in `bomEngine.ts` so every colour shows (commons-text GPL-3.0, jackson-databind AGPL-3.0,
  spring-core EPL-2.0, urllib3 MPL-2.0, lodash Commercial, axios Proprietary, react / golang.org/x/crypto NOASSERTION).
- **Dashboard widget title band** back on Black Final (Dashboard module + BOM Dashboard): #F6F9FC Light, #0B1627 Dark (theme.css foot).
- **Current version card**: no background fill (outline + filled circle mark it). R3 rail final, dividers, centred actions.
- Review page (public): https://claude.ai/artifact/CKMyQJ6QtwPWGNF4T99SCa — dev build vs our prototype.

### In progress
Nothing mid-flight.

### Next steps
- Open questions to Zeni: should Vulnerabilities list only SBOM CVEs (today 38 incl. AI-component CVEs)? Show a sample "Announced date"
  on the AI detail, or leave it out (no data)?
- Reference re-sync: the BOM source link was updated (QBOM / Crypto & Quantum Assets page) — waiting on Zeni.

### Decisions made
- Zeni: hide only the sidebar "Crypto & Quantum Assets" item (CBOM tab + Certificate lifecycle widget stay); keep CI after Endpoint;
  keep product capital grid headers; permissive licences green; Overview uses the 5 groups; Licence risk counts strong + weak copyleft.
- "BSD-3-Clause OR GPL-2.0" is grouped Permissive (OR lets you pick BSD).

### Gotchas
- Publish BOM from a git worktree with only BOM files (the tree holds other sessions' work). Delete the node_modules junction BEFORE
  `git worktree remove`.
- `gh run list` needs `--repo zenichakalasiya/serviceops-ticket-detail`.

---

## Compliance session heading below was written 2026-12-16 12:32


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
