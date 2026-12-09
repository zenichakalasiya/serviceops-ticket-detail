# Handoff — 2026-12-09

## Read first
CLAUDE.md › "Support Portal templates — save, side drawer, editor panel (9 Dec 2026, Zeni)". It is the last section of
the file and replaces several older Support Portal notes (listed in its first lines).

## What we worked on this session
Support Portal templates: saving a portal's design as a template, showing saved and Motadata templates in two lists,
moving Create and Edit details into one wide side drawer, and a Templates panel in the editor.

## Completed
- **Save as template**: bookmark icon on each portal card (after Copy) and a third row in the editor's Publish menu.
  One name dialog. Saved templates are kept in the browser (localStorage `portalSavedTemplates`).
- **Create support portal** is an 840px right side drawer, same two steps. Two template cards per row.
- **Step 2 lists**: pill All · Saved · Motadata, then **Saved Templates** and **Motadata Templates** with counts
  (titles 14px, 40px apart). Saved cards show "Saved by …" and a delete icon on hover.
- **Edit details** opens in the same 840px drawer, fields two per row.
- **Editor rail › Templates** (after Branding): search plus both lists, two per row (V1, final). Use template asks for
  confirmation, then replaces the whole page design.
- A portal now **reopens with its edits** (it used to reopen unedited).
- **Status switch removed** from portal cards.

## In progress
Nothing mid-flight.

## Next steps
- Zeni to answer: should the per-portal Settings drawer (gear icon) also be 840px? It is still 560px.
- Update `docs/editor-handoff/` (developer handoff) for all of the above and republish it.
- Later, if wanted: draw a saved template's thumbnail from its real edited design.

## Decisions made (Zeni)
- Editor Templates panel: V1 (two per row) is final. V2 (one per row) stays built, hidden (`FINAL_UI`).
- Names: "Saved Templates" and "Motadata Templates".
- Save as template in the editor lives in the Publish dropdown, so the top bar gets no new button.
- Saved template thumbnails stay as the picture of what the portal was started from, for now.

## Gotchas & notes
- Verified in a headless browser: save from card and from the editor, create from a saved template (an edited
  4-section design came back with 4 sections, undo stops at it), apply a template in the editor, drawer widths.
- **Not re-checked in the browser**: the last two changes (bigger section titles and gap; switch removed from cards).
- Using a template in the editor remounts the editor, so undo history is cleared.
- With the switch gone, a non-default portal can only be unpublished from the editor (Publish menu › Save as draft).
- The default portal's "Default" template in the editor gives the older v1 arrangement, the same as Create does today.

---

# Colour themes — Black Final (3 Dec 2026, separate session)

## What this session did
Added a third theme, **Black Final**, moved its colours onto the NextGen Storybook palette, and made it the
default. Details: CLAUDE.md › "Black Final theme + palette audit".

- Palette: https://niravbhatt1317.github.io/nextgen-design-system/?path=/story/foundation-colors--palette
- Audit and change log (Zeni works from this): https://claude.ai/artifact/E5GD1R1M9Txzi4u3dA1jAi

## Done
- Black Final theme in the profile popup; default for new visitors (Dark).
- Primary and primary button `#1d2b3e` Light / `#ecf1f9` Dark; links, status tags, success, info and chart blue,
  red and blue tile text all moved to palette shades. Each change is in the artifact's Change log with who decided.
- Two avatar variables for the product: technician `#337eff`, requester `#ff8629`. Profile avatar is technician blue.
- Dashboard variables renamed by place; three tile variables renamed to step 05; `--blue-50` split in two names.
- Checkbox drawn to match OneOps; selected-row and hover fills no longer hide pills in Dark.
- Admin page background white; form-builder fields visible on hover.
- Palette audit of ServiceOps (screens and code) and of the OneOps product, with filters by result, mode and area.

## Later the same day
- Left icon rail redesigned for Black Final (neutral icons, black selected icon on a darker pill). Values in CLAUDE.md.
- Focus ring on the palette (#2474ff Light); Dark purple tile = Indigo/100. Button hover approved by Zeni.
- All logged in the artifact's Change log (31 product rows).

## Open questions for Zeni
1. About 40 avatars are still on other colours (modules listed in CLAUDE.md). Move them to technician blue?
2. Neutral tag: explained to Zeni (grey pills like "Met", tag chips, "Closed"). Change it, or leave as is?
3. Dark selected rail icon is near-white (#f7fafc), not black, so it stays visible. OK?

## Not verified
- After the last changes I checked Requests (listing, detail) and the Dashboards. Other modules share the code but
  were not opened one by one; popups, forms and Dashboard popups were not opened.
- The avatar and rename changes are in the code, so they also show in the Black theme.

## Rules still standing
- New colour changes go into Black Final only. After a Light value, read it back in Black Final Dark.
- Before any versions-page change, ask "new version, or update the current one?" (not touched this session).
- Colour comparisons go in an artifact, not chat tables. Replies short and plain.

---

# Form Rules / Request Form (3 Dec 2026, separate session)

Details: CLAUDE.md › "Request Form — old builder back, Show Rules everywhere, vectors gallery, themed video". All live
(commits d3074ba and 4039c6e).

## Done
- Request form always uses the old Form Builder; Show Rules on every value field; rules sidebar has Include disabled
  rules and a drawn empty state; Form Rules listing has no pagination.
- No-rules vector flattened to 9 single paths (one per colour), in the gallery with SVG / PNG / PNG @2x / Copy SVG /
  Copy path; gallery icon at the right of the Request Form Management header.
- Rule editor one-liner removed; guide video and its gallery slides follow the colour theme; video headings match the
  editor; full-screen button removed.
- 4 Dec: editor + video copy Zeni's product screenshot (title "Create Request Form Rule", Create before Cancel,
  superscript stars, funnel / gear / list step icons, empty states with icons, guide subtitle back). Watch video card
  kept as Zeni's outlined design. Slide 4 outlines thin + light; Similar / Conflicts cards borderless. Slide files
  always light.

- 9 Dec: square icons, 4px corners on every editor control and pill, Similar rules card on light yellow with a centred head,
  readable option tooltip in Black Final, tertiary Add Condition / Add Action, one editable And/Or per level (later joins plain
  / grey pill), group actions on hover, Similar rules sidebar: trigger & conditions folded INSIDE each rule (C1 | C2 looks),
  +N hover chips, match tags, every similar rule shares at least one action. Details: CLAUDE.md item (11).
- 9 Dec, later: C1 final, actions show matches only (+ "N not matching" tooltip), Open rule, form builder rules drawer in
  the same look. CLAUDE.md item (12). Then: rule name 14px, more room under the banner. Then: drawer one-liners, blue Add Condition / Add Action, white Next in the video.

## Awaiting Zeni
- Match tag wording: "1 of 2 actions match" or shorter?
- Chapter 6 copy says "click Save Rule" but the button is now Create — change the copy?
- Add a Rule details section to the video? (it starts at When; everything would shrink)
- Muted text as Neutral-50: it LOWERS contrast (Light 2.68:1, Dark 4.67:1 vs 3.56 / 5.15 today). Not changed.
- Rules sidebar: add a Trigger tab like the product screenshot?
- Should the video's dark outer frame follow the theme too?
