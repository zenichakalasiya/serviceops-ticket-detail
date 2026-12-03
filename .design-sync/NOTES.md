# design-sync notes — ServiceOps

Repo-specific gotchas. Read this before any re-sync.

## What this repo is (and isn't)

- **It is an application, not a component library.** `package.json` is `"private": true`
  with no `main`/`module`/`exports`, its only build is `vite build` (an app build), and
  `dist/` is `index.html` + one bundled JS/CSS pair. There is no library entry to point
  the converter at.
- **The entry is synthesised and committed**: `.design-sync/entry.mjs` is a hand-written
  barrel of the 11 scoped source files, passed as `--entry`. Without it the converter's
  synth-entry mode globs *all* of `src/`, which pulls in the drawers.
- **`src/app/components/ui/` is dead scaffolding.** 46 shadcn files came from the Figma
  Make template; only `./ui/tooltip` is imported by anything (55 files). The other 45 are
  imported by nothing and are deliberately NOT synced — shipping them would give the design
  agent a Button/Card/Table the product does not use. Re-check with:
  `grep -rhoE "from ['\"][^'\"]*ui/[a-z-]+['\"]" src --include=*.tsx | sort | uniq -c`
- **19 files import `figma:asset/…`**, which only resolves through a custom vite plugin.
  Every one is a page-level drawer. Adding any of them to the barrel breaks the esbuild
  bundle. `Header.tsx` is excluded for the same reason at one remove: Header → GlobalSearch
  → globalSearchData → all 19 list pages → their drawers.

## Regenerate these two before every re-sync (both gitignored)

1. **`.design-sync/.cache/compiled.css`** — `cfg.cssEntry`. The components are styled
   entirely with Tailwind v4 utilities, and the only compiled stylesheet is the app build's
   output, whose filename is content-hashed:
   ```sh
   npm run build && cp "$(ls -S dist/assets/*.css | head -1)" .design-sync/.cache/compiled.css
   ```
   Skip this and every preview renders unstyled.

2. **`ds-types/`** — the `.d.ts` tree the prop extractor reads. There is no `tsconfig.json`
   and TypeScript is not a dependency, so declarations are emitted on demand:
   ```sh
   pnpm --package=typescript@5.6.3 dlx tsc --declaration --emitDeclarationOnly \
     --outDir ds-types --jsx react-jsx --skipLibCheck --moduleResolution bundler \
     --module esnext --target es2020 --strict false --esModuleInterop <the 11 files>
   ```
   ⚠️ **Emit to a NON-dot directory.** The extractor globs `<repo>/**/*.d.ts` with
   fast-glob, whose default `dot: false` silently skips `.design-sync/…`. Emitting there
   produced `parsed 0 .d.ts files` and every component fell back to a catch-all
   `[key: string]: unknown` props body with no error.

## Other environment facts

- `@types/react` is not a repo dependency; it was copied into `node_modules/@types` (plus
  `csstype`) from `.ds-sync/node_modules`. Without it `[DTS_REACT]` fires and inherited
  props resolve to `any`. Re-copy after a clean install.
- Playwright: chromium builds 1228 and 1234 are already cached on this machine, and
  `playwright@1.62.1` pins 1234 — install that exact version into `.ds-sync/` and no browser
  download is needed.
- `pnpm i --frozen-lockfile` is the install (repo is pnpm-managed; `npm install` corrupts
  the tree). The `.ds-sync/` converter deps are npm-installed and isolated, which is fine.

## Config decisions worth keeping

- `dtsPropsFor` carries **30 entries**, mostly generated from the emitted declarations by
  `.design-sync/.cache/patch-props.mjs`. They exist because these components type their
  props as **inline anonymous literals** (`{ text: string }`) rather than a named
  `<Name>Props` interface, which is the only shape the extractor recognises. Hand-written
  exceptions: the four `Tooltip*` (Radix `ComponentProps` re-exports), `AssetAiSummary`
  (inlines `AiSummaryAction`, which the emitted contract referenced but never declared),
  `DrawerTabStrip` / `MinimizedDrawerRail` (inline their item shapes — same dangling-type
  problem), `Paginated` (its props are generic, `PaginatedProps<T>`, and the emitted
  `React.ComponentType<PaginatedProps>` needs the type argument removed), and
  `EditorFormattingRow` / `EditorToolbarActions` (optional destructured param, `}?: `,
  which the generator's `}: ` split mis-parsed).
- `overrides`: `cardMode: column` on the four components wider than a grid cell,
  `cardMode: single` on the five that position content outside their cell (portals and the
  fixed rail).
- ⚠️ **Verify emitted contracts WITHOUT `--skipLibCheck`.** That flag suppresses semantic
  errors *inside* `.d.ts` files, so it hides exactly the dangling-type references this
  repo produces. The check that found them:
  ```sh
  pnpm --package=typescript@5.6.3 dlx tsc --noEmit --strict false \
    --moduleResolution bundler --module esnext --target es2020 --jsx react-jsx \
    $(find ds-bundle/components -name "*.d.ts")
  ```

## Known render warns (triaged, expected — not new)

- `[TOKENS_MISSING]` — 17 custom properties, all `--radix-*` (set at runtime by Radix
  positioning) plus `--sidebar-width` / `--skeleton-width`. Set by JS at render time, so
  their absence from the stylesheet is correct.
- `[FONT_REMOTE]` — "Inter" loads via a remote `@import`. No action.
- `[DOCS_UNMAPPED]` — 0/34 matched; this repo has no per-component docs, so every
  `.prompt.md` is synthesised from the props plus the authored preview. Fine.

## Re-sync risks

- **The two regenerated inputs above are the main staleness risk.** `compiled.css` is a
  snapshot of a build; if `theme.css` or any component's classes change and it is not
  rebuilt, previews render against a stale stylesheet and nothing will flag it.
- **`.design-sync/entry.mjs` and `componentSrcMap` are a hand-picked list.** A new shared
  component added to `src/app/components/` will NOT appear until it is added to both. There
  is no discovery step that would notice.
- **`dtsPropsFor` is pinned text.** If a component's props change in source, the shipped
  contract silently keeps the old shape — it overrides extraction rather than assisting it.
  Re-run the generator and diff after any props change to the 11 files.
- **Scope is deliberately narrow and the real design language is not in it.** The KPI
  icon-badge card, the borderless table and the 32px/4px control rules live inline inside
  the drawers, not as components. They are documented in `conventions.md` as rules; if they
  are ever extracted into real components, sync them.
- `@figma/my-make-file` is the package name previews import from. It is the template's name,
  not a real published package — if `package.json` `name` changes, `cfg.pkg` must change with
  it or every preview fails to resolve its imports.
