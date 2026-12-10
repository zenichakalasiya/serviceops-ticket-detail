# Handoff — 2026-12-10

## Read first
CLAUDE.md › "Patch Overview — AI Sentiment Analysis" (new, bottom of the file).

## What we worked on this session
An AI Sentiment Analysis card on the Patch detail page's Overview tab, iterated with Zeni to final.

## Completed
- `PatchAiSentiment.tsx` built and mounted in `PatchDrawer` Overview; Request AI Summary look; Red/10 Negative tag;
  Show more / Show less link on the footer row; S3 scroll hint final (S1/S2/S4 hidden, kept).
- Earlier this session (already noted in CLAUDE.md): VM dashboard Over Time chart back, sidebar order, Fixes Arrived
  widget (A–J looks), Priority KPI tooltip, smaller PrioBars.

## In progress
Nothing mid-flight on the sentiment card. Fixes Arrived widget still awaits Zeni's pick of a look (D/F/G/H/I).

## Next steps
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
