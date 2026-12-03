# Building with the ServiceOps design system

This is Motadata ServiceOps, an enterprise ITSM product: dense, information-first
technician screens. Restraint beats decoration — no gradients, no rounded-card-with-
left-accent-border, no emoji.

## Setup

No theme provider and no CSS-in-JS. Styling is Tailwind utility classes served by the
bound `styles.css` and its imports; import that stylesheet and components are styled.

One wrapper is required: **anything using `Tooltip` must sit inside `TooltipProvider`**.
Without it Radix throws and the subtree renders nothing. The product's provider delay is
700ms — keep it.

```jsx
<TooltipProvider delayDuration={700}>
  <Tooltip>
    <TooltipTrigger asChild>
      <button className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#DFE5ED] bg-white">
        <IconRequest size={20} />
      </button>
    </TooltipTrigger>
    <TooltipContent>Copy ID</TooltipContent>
  </Tooltip>
</TooltipProvider>
```

## The styling idiom: utilities with literal hex

This system has **no CSS custom properties and no named colour tokens**. Colour is written
inline as a Tailwind arbitrary value — `text-[#364658]`, `bg-[#3D8BD0]`, `border-[#DFE5ED]`.
Write it that way; do not invent `bg-primary` or `var(--color-*)`, neither resolves.

The palette, in order of how often the shipped components use it:

| Hex | Role |
|---|---|
| `#364658` | Primary body text and field values |
| `#3D8BD0` | The one accent: active nav, links, primary buttons, ID pills, active page |
| `#7B8FA5` | Muted labels, secondary meta, idle nav icons |
| `#E5E7EB` | Table row dividers and hairlines |
| `#DFE5ED` | Control borders (buttons, inputs, selects) |
| `#6B7280` / `#9CA3AF` | Icon-button glyphs, placeholder text |
| `#F9FAFB` | Row hover fill |
| `#F7F9FC` | Page / rail ground |
| `#F3F4F6` | Close-button and neutral hover fill |
| `#E8F4FD` / `#EAF2FB` | Active-item tint behind the accent |

## Non-negotiable measurements

These are product-wide rules, not suggestions — a screen that breaks them reads as foreign:

- **Every interactive control is `rounded`** — 4px. Buttons, icon buttons, pills, inputs,
  selects, segmented toggles. Surfaces differ: dropdowns/modals keep their own radius,
  status badges are `rounded-sm`, clickable record and KPI cards are `rounded-lg`, avatars
  and toggles are `rounded-full`.
- **Every control is 32px tall** — `h-8`, or `size-8` for a square icon button. Boxed icon
  buttons are `h-8 w-8 border border-[#DFE5ED] rounded bg-white`.
- **Type is 12–13px.** `text-[12px]` for labels and meta, `text-[13px]` for values and body.
  Headings rarely exceed 14–16px. There is no large display type in this product.
- **Tables are borderless**: no card wrapper, `thead` bottom hairline only, headers
  `px-4 py-2.5 text-[12px] font-semibold text-[#364658]`, rows `divide-y divide-[#e5e7eb]`
  with `hover:bg-[#f9fafb]`, cells `px-4 py-3`.
- **Icons are 16/20/24px.** The `Icon*` components take only `size` and paint with
  `currentColor` — set the colour on a parent, never on the icon.

## Where to look

Read the bound `styles.css` and its imports before styling anything, and each component's
`<Name>.prompt.md` for its props. The components here are the product's genuinely shared
chrome — `Sidebar`, `AssetsToolbar`, `Pagination`, `Paginated`, `DrawerTabStrip`,
`MinimizedDrawerRail`, `AssetAiSummary`, `CopyableEmails`, the `Editor*` composer parts,
the `Tooltip` family and the 17 `Icon*` nav glyphs.

**There is no Button, Card, Input, Badge or Table component.** That is not an omission in
this export — the product genuinely does not have them, and builds those inline from the
utilities above. Compose them yourself with the rules in this file rather than reaching for
a component that does not exist.

```jsx
<div className="rounded-lg border border-[#E5E7EB] bg-white p-4">
  <div className="text-[12px] text-[#7B8FA5]">Warranty</div>
  <div className="mt-1 text-[20px] font-medium text-[#364658]">24 days left</div>
  <button className="mt-3 h-8 rounded bg-[#3D8BD0] px-3 text-[12px] font-medium text-white">
    Raise renewal
  </button>
</div>
```
