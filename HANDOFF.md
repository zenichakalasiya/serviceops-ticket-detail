# Handoff — 2026-12-02 (later): CVE KPIs final, dashboard tweaks

- Detected CVEs KPIs: Doc + B10 final; one-line P0/P1 without dots; footed card layout; waffle hover fixed. Dashboard switches removed from CVEs/Endpoints listings and header.
- VM dashboard: software map software-only + centred labels; Vulnerability Type without "OS and software".
- Over Time chart: options page https://claude.ai/artifact/DEKsMBokzsBSyUfhRNJMNw (found vs closed · weekly waterfall · backlog + in/out strip). **Awaiting Zeni's pick** before building it on the dashboard.
- Open: Vulnerabilities listing V1 | V2 pill kept (ask if it should go); versions page not touched.

---

# Handoff — 2 Dec 2026

## What this session did
Matched the Black theme's colours to the newer OneOps product (https://next-gen-a2c.pages.dev), section by section,
and made **Black + Dark the default theme**. Details are in CLAUDE.md › "Colour themes — matched to the OneOps product".

Comparison page (keep its Same / Near / Different tags): https://claude.ai/artifact/4uKX7uNEiFyHNc4BUMJTpN
- Sections 1–6: surfaces and borders, text, buttons and controls, status tags, Dark accent tiles, differences inside our project.
- Section 7: 20 fixed colours still in the Vulnerability (New) module, with a suggested variable each (NOT applied).
- Section 8: every changed or new variable, Light bound to Dark, for the developers.

## Done
- Borders split into four variables; grid line, hairline, KPI, field, button, panel all match theirs in both modes.
- Text, links, tooltip, sidebar (technician and admin), dropdowns, row hover, soft surface match.
- Primary button, tabs, focus ring, technician avatar (listing), success and info solids match.
- Status tags (danger, success, warning, info, AI) match; tag text is always paired with its tile.
- Dark tiles for all eleven accent families; heat and shade scales for the Vulnerability dashboard have a Dark set.
- Dashboard module and Vulnerability (New) module follow all of the above.
- Fixes found on the way: bright grid header line in Dark, row-hover fade colour, chart grid lines and software map gaps,
  20 broken AI-gradient backgrounds, the tab-detection regex in DrawerShortcuts.

## Open questions for Zeni
1. Neutral tag: which elements count as a neutral tag? It shares a variable with the ID pill and tab track.
2. Apply section 7's suggestions to the 20 leftover Vulnerability colours?
3. Technician avatars on detail pages: blue like the listing, or stay primary?
4. Soft grey surface in Dark equals the border colour — report any box that lost its edge.
5. Inactive tabs are faint in Light (#8e9fbc), as theirs. Keep?

## Not verified
- Only Requests (listing + detail), Patches, the Dashboard and the Vulnerability dashboard were looked at closely after the changes.
  Other modules share the code but were not opened one by one. Popups and create forms were not re-swept.
- Focus ring colour was applied to about 1,100 fields but not captured on screen.

## Rules still standing
- Before any versions-page change, ask "new version, or update the current one?" (not touched this session).
- Colour comparisons go in an artifact with swatches, not chat tables. Replies short and plain.
