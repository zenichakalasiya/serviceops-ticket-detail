# ServiceOps — Black Final colour palette

Source of truth for the **Black Final** theme (`<html data-palette="mono" data-variant="final">`, Dark adds `data-theme="dark-theme"`).
Generated 2026-12-10 from the running app (localhost:5200) and the source code of `ServiceOps-Ticket-Detail`.

**How the values were read.** Every value below is what the browser actually resolves in Black Final — Light, then Dark — not what one CSS block says. Black Final sits on top of the Black theme, so a variable not overridden in Black Final keeps its Black value; the tables show the final result either way.

**Palette.** The reference palette is the NextGen Storybook: 141 shades in 12 families (https://niravbhatt1317.github.io/nextgen-design-system/?path=/story/foundation-colors--palette), plus White and `#07101f` (Primary, agreed to join the palette).

**Palette check column**
- **On palette** — the colour is a palette shade exactly.
- **Near (≤6)** — within 6 per RGB channel of a shade. Treated as on-palette; the shade named is the one to use.
- **Off palette** — further away. The nearest shade is named with its distance (Δ = largest channel difference).
- `@NN%` = the colour has transparency.

**var() uses** counts `var(--name…)` in the source. A 0 does not always mean unused: framework names (`--background`, `--muted`, `--accent`…) are also read through Tailwind classes such as `bg-background`.

**Code fallback.** In code every colour is written `var(--name, #oldhex)`. The fallback is what the **Blue** theme (and any page outside the themed pages) shows. It is not the Black Final value.

---

## 1. Palette (NextGen Storybook)

### Neutral

| Step | Hex |
|---|---|
| Neutral/10 | `#f7fafc` |
| Neutral/20 | `#ecf1f9` |
| Neutral/30 | `#e3e8f2` |
| Neutral/40 | `#cad3e2` |
| Neutral/50 | `#8fa0bd` |
| Neutral/60 | `#7186a8` |
| Neutral/70 | `#677fa2` |
| Neutral/80 | `#5a6d8c` |
| Neutral/90 | `#516281` |
| Neutral/100 | `#485875` |
| Neutral/110 | `#2b3950` |
| Neutral/120 | `#243147` |
| Neutral/130 | `#1d2b3e` |
| Neutral/140 | `#172336` |
| Neutral/150 | `#111c2c` |
| Neutral/160 | `#0b1628` |

### Red

| Step | Hex |
|---|---|
| Red/10 | `#fdecec` |
| Red/20 | `#fccfcf` |
| Red/30 | `#f6b1b1` |
| Red/40 | `#f58a8a` |
| Red/50 | `#ec5b5b` |
| Red/60 | `#db132a` |
| Red/65 | `#c72323` |
| Red/70 | `#ac1111` |
| Red/80 | `#730c0c` |
| Red/90 | `#4b0b0b` |
| Red/100 | `#310c0c` |
| Red/05 | `#fef6f6` |

### Orange

| Step | Hex |
|---|---|
| Orange/10 | `#fdf4ec` |
| Orange/20 | `#ffe3cc` |
| Orange/30 | `#ffcda3` |
| Orange/40 | `#ffb67a` |
| Orange/50 | `#ff8629` |
| Orange/60 | `#ff6f00` |
| Orange/65 | `#e66300` |
| Orange/70 | `#cc5800` |
| Orange/80 | `#994200` |
| Orange/90 | `#662c00` |
| Orange/100 | `#331600` |
| Orange/05 | `#fcf6f3` |

### Yellow

| Step | Hex |
|---|---|
| Yellow/10 | `#fff8db` |
| Yellow/20 | `#ffedb3` |
| Yellow/30 | `#ffe48a` |
| Yellow/40 | `#ffd966` |
| Yellow/50 | `#ffd042` |
| Yellow/60 | `#f2bc1c` |
| Yellow/70 | `#ccaa00` |
| Yellow/80 | `#998000` |
| Yellow/90 | `#665500` |
| Yellow/100 | `#332b00` |
| Yellow/05 | `#fffbf0` |

### Green

| Step | Hex |
|---|---|
| Green/10 | `#d4f2e3` |
| Green/20 | `#a4e5c4` |
| Green/30 | `#79d8a8` |
| Green/40 | `#4ccd8e` |
| Green/50 | `#37c37f` |
| Green/60 | `#2ba66b` |
| Green/70 | `#228756` |
| Green/80 | `#1b6540` |
| Green/90 | `#12452b` |
| Green/100 | `#0a2417` |
| Green/05 | `#ebf9f2` |

### Blue

| Step | Hex |
|---|---|
| Blue/10 | `#ebf4ff` |
| Blue/20 | `#a3cdff` |
| Blue/30 | `#85baff` |
| Blue/40 | `#61a3ff` |
| Blue/50 | `#337eff` |
| Blue/55 | `#2474ff` |
| Blue/60 | `#005eff` |
| Blue/65 | `#0054e6` |
| Blue/70 | `#004bcc` |
| Blue/80 | `#003899` |
| Blue/90 | `#002566` |
| Blue/100 | `#001333` |
| Blue/05 | `#f5f9ff` |

### Purple

| Step | Hex |
|---|---|
| Purple/10 | `#f2e5ff` |
| Purple/20 | `#e6ccff` |
| Purple/30 | `#d9b3ff` |
| Purple/40 | `#cc99ff` |
| Purple/50 | `#bf80ff` |
| Purple/60 | `#b366ff` |
| Purple/70 | `#a64dff` |
| Purple/80 | `#8033cc` |
| Purple/90 | `#6626a6` |
| Purple/100 | `#402060` |
| Purple/05 | `#faf5ff` |

### Indigo

| Step | Hex |
|---|---|
| Indigo/10 | `#f2f3fd` |
| Indigo/20 | `#dadcf7` |
| Indigo/30 | `#bfc4ed` |
| Indigo/40 | `#9fa6df` |
| Indigo/50 | `#7a83d1` |
| Indigo/60 | `#4f5bc4` |
| Indigo/70 | `#3945ac` |
| Indigo/80 | `#303988` |
| Indigo/90 | `#272e68` |
| Indigo/100 | `#1a1e42` |
| Indigo/05 | `#f6f7fd` |

### Teal

| Step | Hex |
|---|---|
| Teal/10 | `#f4fbfa` |
| Teal/20 | `#edf8f7` |
| Teal/30 | `#c8eae7` |
| Teal/40 | `#9edbd5` |
| Teal/50 | `#64cec3` |
| Teal/60 | `#31bfb0` |
| Teal/70 | `#238b80` |
| Teal/80 | `#1f7a71` |
| Teal/90 | `#1b645d` |
| Teal/100 | `#154742` |
| Teal/05 | `#f8fcfc` |

### Magenta

| Step | Hex |
|---|---|
| Magenta/10 | `#fde2ef` |
| Magenta/20 | `#f9c7e0` |
| Magenta/30 | `#f4a9d1` |
| Magenta/40 | `#ea85bd` |
| Magenta/50 | `#e354a7` |
| Magenta/60 | `#e02495` |
| Magenta/70 | `#ae1e79` |
| Magenta/80 | `#8e1a64` |
| Magenta/90 | `#6d174e` |
| Magenta/100 | `#4b1136` |
| Magenta/05 | `#fef6fa` |

### Cyan

| Step | Hex |
|---|---|
| Cyan/10 | `#e4f5fb` |
| Cyan/20 | `#c6eaf6` |
| Cyan/30 | `#9bd9ee` |
| Cyan/40 | `#6cc7e5` |
| Cyan/50 | `#2bb5e3` |
| Cyan/60 | `#0f91bd` |
| Cyan/70 | `#0d7ca0` |
| Cyan/80 | `#0d6887` |
| Cyan/90 | `#0d556d` |
| Cyan/100 | `#0b3f50` |
| Cyan/05 | `#f6fcfe` |

### Lime

| Step | Hex |
|---|---|
| Lime/10 | `#f0f8e7` |
| Lime/20 | `#ddeec8` |
| Lime/30 | `#c4e2a2` |
| Lime/40 | `#a9d378` |
| Lime/50 | `#87c83c` |
| Lime/60 | `#659d25` |
| Lime/70 | `#588820` |
| Lime/80 | `#4a721d` |
| Lime/90 | `#40601a` |
| Lime/100 | `#304715` |
| Lime/05 | `#fafdf7` |

Extra: White `#ffffff` · Primary `#07101f` (joining the palette).

---

## 2. Semantic variables (Black Final)

These are the names the product uses. Design tokens should be built with these names; components should never use a raw hex.

### 2.1 Primary & brand

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--Core-White` | `#ffffff` | White | `#07101f` | Primary (joining palette) | On palette | 145 | `#ffffff` |
| `--default-button-border` | `#e3e8f2` | Neutral/30 | `#172336` | Neutral/140 | On palette | 1696 | `#dfe5ed` `#e5e7eb` |
| `--default-button-text` | `#516381` | Neutral/90 | `#8e9fbc` | Neutral/50 | Near (≤6) | 1028 | `#364658` |
| `--detail-accent` | `#1d2b3e` | Neutral/130 | `#ecf1f9` | Neutral/20 | On palette | 4291 | `#3d8bd0` `#175cd3` |
| `--primary` | `#1d2b3e` | Neutral/130 | `#ecf1f9` | Neutral/20 | On palette | 2 | `#2563eb` |
| `--primary-alt` | `#1d2a3e` | Neutral/130 | `#cad3e2` | Neutral/40 | Near (≤6) | 0 | — |
| `--primary-button-bg` | `#1d2b3e` | Neutral/130 | `#ecf1f9` | Neutral/20 | On palette | 865 | `#3d8bd0` `#9dbedc` |
| `--primary-button-hover-bg` | `#243147` | Neutral/120 | `#f7fafc` | Neutral/10 | On palette | 566 | `#2f7ab8` `#3578b5` |
| `--primary-button-text` | `#ffffff` | White | `#0b1628` | Neutral/160 | On palette | 1394 | `#ffffff` |
| `--primary-foreground` | `#ffffff` | White | `#ffffff` | White | On palette | 0 | — |

### 2.2 Page & surfaces

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--background` | `#ffffff` | White | `#07101f` | Primary (joining palette) | On palette | 0 | — |
| `--card` | `#ffffff` | White | `#ffffff` | White | On palette | 0 | — |
| `--card-foreground` | `#0a0a0a` | Primary (joining palette) (Δ21) | `#0a0a0a` | Primary (joining palette) (Δ21) | Off palette | 0 | — |
| `--detail-surface` | `#f6f9fc` | Neutral/10 | `#1d2a3e` | Neutral/130 | Near (≤6) | 1259 | `#f9fafb` `#f5f7fa` |
| `--dropdown-background` | `#ffffff` | White | `#111c2c` | Neutral/150 | On palette | 999 | `#ffffff` |
| `--dropdown-hover-background` | `#f6f9fc` | Neutral/10 | `#172336` | Neutral/140 | Near (≤6) | 4727 | `#f9fafb` `#f5f7fa` |
| `--nav-panel-bg` | `#f6f9fc` | Neutral/10 | `#0b1627` | Neutral/160 | Near (≤6) | 2 | `#ffffff` `#f9fafb` |
| `--neutral-50` | `#8fa0bd` | Neutral/50 | `#8fa0bd` | Neutral/50 | On palette | 74 | `#9ca3af` |
| `--neutral-60` | `#7186a8` | Neutral/60 | `#7186a8` | Neutral/60 | On palette | 90 | `#7b8fa5` |
| `--neutral-dark` | `#2b394f` | Neutral/110 | `#172336` | Neutral/140 | Near (≤6) | 0 | — |
| `--neutral-darker` | `#172336` | Neutral/140 | `#172336` | Neutral/140 | On palette | 0 | — |
| `--neutral-light` | `#6a7fa0` | Neutral/70 | `#8e9fbc` | Neutral/50 | Near (≤6) | 174 | `#6b7280` `#94a3b8` |
| `--neutral-lighter` | `#e3e8f2` | Neutral/30 | `#1d2a3e` | Neutral/130 | Near (≤6) | 420 | `#e5e7eb` `#d0e8f9` |
| `--neutral-lightest` | `#ecf1f9` | Neutral/20 | `#172336` | Neutral/140 | On palette | 0 | — |
| `--neutral-regular` | `#7186a8` | Neutral/60 | `#6a7fa0` | Neutral/70 | Near (≤6) | 0 | — |
| `--page-background-color` | `#ffffff` | White | `#07101f` | Primary (joining palette) | On palette | 4065 | `#ffffff` `#f7f9fc` |
| `--page-link-color` | `#2474ff` | Blue/55 | `#337eff` | Blue/50 | On palette | 778 | `#3d8bd0` `#2e6ba4` |
| `--page-text-color` | `#1d2a3e` | Neutral/130 | `#cad3e2` | Neutral/40 | Near (≤6) | 629 | `#111827` `#1d2a3e` |
| `--popover` | `#ffffff` | White | `#ffffff` | White | On palette | 0 | — |
| `--popover-foreground` | `#0a0a0a` | Primary (joining palette) (Δ21) | `#0a0a0a` | Primary (joining palette) (Δ21) | Off palette | 0 | — |
| `--widget-border-color` | `#e3e8f2` | Neutral/30 | `#172336` | Neutral/140 | On palette | 5 | `#e5e7eb` `#dfe5ed` |

### 2.3 Text

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--detail-text` | `#1d2a3e` | Neutral/130 | `#cad3e2` | Neutral/40 | Near (≤6) | 11010 | `#364658` `#334155` |
| `--detail-text-faint` | `#8fa0bd` | Neutral/50 | `#8e9fbc` | Neutral/50 | Near (≤6) | 2642 | `#9ca3af` `#94a3b8` |
| `--detail-text-muted` | `#8fa0bd` | Neutral/50 | `#7186a8` | Neutral/60 | On palette | 6711 | `#7b8fa5` `#64748b` |
| `--detail-text-secondary` | `#677fa2` | Neutral/70 | `#8e9fbc` | Neutral/50 | Near (≤6) | 2588 | `#6b7280` `#64748b` |
| `--foreground` | `#1d2a3e` | Neutral/130 | `#cad3e2` | Neutral/40 | Near (≤6) | 0 | — |
| `--input-placeholder-color` | `#2b394f80` | Neutral/110 @50% | `#cad3e280` | Neutral/40 @50% | Near (≤6) | 184 | `#cbd5e1` `#b6c0cc` |
| `--muted-foreground` | `#717182` | Neutral/80 (Δ23) | `#717182` | Neutral/80 (Δ23) | Off palette | 0 | — |

### 2.4 Borders & lines

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--border` | `#0000001a` | Primary (joining palette) @10% (Δ31) | `#0000001a` | Primary (joining palette) @10% (Δ31) | Off palette | 0 | — |
| `--border-color` | `#e3e8f2` | Neutral/30 | `#1d2a3e` | Neutral/130 | Near (≤6) | 0 | — |
| `--border-color-hover` | `#cad3e2` | Neutral/40 | `#485975` | Neutral/100 | Near (≤6) | 360 | `#cbd5e1` `#9ca3af` |
| `--detail-border` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) | 4287 | `#e5e7eb` `#dfe5ed` |
| `--detail-border-soft` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) | 702 | `#f0f2f5` `#f0f1f3` |
| `--field-border-color` | `#e3e8f2` | Neutral/30 | `#172336` | Neutral/140 | On palette | 863 | `#dfe5ed` `#d1d5db` |

### 2.5 Navigation & tabs

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--nav-icon-color` | `#7186a8` | Neutral/60 | `#8fa0bd` | Neutral/50 | On palette | 0 | — |
| `--nav-icon-hover` | `#1d2b3e` | Neutral/130 | `#e3e8f2` | Neutral/30 | On palette | 0 | — |
| `--nav-icon-selected` | `#0b1628` | Neutral/160 | `#f7fafc` | Neutral/10 | On palette | 0 | — |
| `--nav-pill-hover` | `#ecf1f9` | Neutral/20 | `#172336` | Neutral/140 | On palette | 0 | — |
| `--nav-pill-selected` | `#e3e8f2` | Neutral/30 | `#243147` | Neutral/120 | On palette | 0 | — |
| `--nav-selected-bg` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) | 8 | `#3d8bd0` |
| `--nav-selected-text` | `#1d2b3e` | Neutral/130 | `#ecf1f9` | Neutral/20 | On palette | 8 | `#ffffff` |
| `--sidebar` | `#fafafa` | Teal/05 | `#fafafa` | Teal/05 | Near (≤6) | 0 | — |
| `--sidebar-accent` | `#f5f5f5` | Orange/05 (Δ7) | `#f5f5f5` | Orange/05 (Δ7) | Off palette | 0 | — |
| `--sidebar-accent-foreground` | `#171717` | Green/100 (Δ13) | `#171717` | Green/100 (Δ13) | Off palette | 0 | — |
| `--sidebar-border` | `#e5e5e5` | Neutral/30 (Δ13) | `#e5e5e5` | Neutral/30 (Δ13) | Off palette | 0 | — |
| `--sidebar-foreground` | `#0a0a0a` | Primary (joining palette) (Δ21) | `#0a0a0a` | Primary (joining palette) (Δ21) | Off palette | 0 | — |
| `--sidebar-primary` | `#0b1628` | Neutral/160 | `#0b1628` | Neutral/160 | On palette | 0 | — |
| `--sidebar-primary-foreground` | `#fafafa` | Teal/05 | `#fafafa` | Teal/05 | Near (≤6) | 0 | — |
| `--sidebar-ring` | `#a1a1a1` | Neutral/50 (Δ28) | `#a1a1a1` | Neutral/50 (Δ28) | Off palette | 0 | — |
| `--tab-active-color` | `#1d2b3e` | Neutral/130 | `#ecf1f9` | Neutral/20 | On palette | 186 | `#3d8bd0` |
| `--tab-inactive-color` | `#8e9fbc` | Neutral/50 | `#6a7fa0` | Neutral/70 | Near (≤6) | 71 | `#64748b` `#6b7280` |

### 2.6 Links & focus

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--focus-color` | `#2474ff` | Blue/55 | `#7186a8` | Neutral/60 | On palette | 1097 | `#3d8bd0` `#0262de` |
| `--ring` | `#a1a1a1` | Neutral/50 (Δ28) | `#a1a1a1` | Neutral/50 (Δ28) | Off palette | 0 | — |

### 2.7 Tables & grid

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--grid-row-hover` | `#fbfcfd` | Teal/05 | `#091323` | Primary (joining palette) | Near (≤6) | 8 | `#fbfcfd` `#f9fafb` |
| `--grid-row-selected` | `#f6f9fc` | Neutral/10 | `#0b1627` | Neutral/160 | Near (≤6) | 8 | `#f5faff` `#f9fafb` |

### 2.8 Status tags & feedback

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--chart-1` | `#f54900` | Orange/65 (Δ26) | `#f54900` | Orange/65 (Δ26) | Off palette | 0 | — |
| `--chart-2` | `#009689` | Cyan/70 (Δ26) | `#009689` | Cyan/70 (Δ26) | Off palette | 0 | — |
| `--chart-3` | `#104e64` | Cyan/90 (Δ9) | `#104e64` | Cyan/90 (Δ9) | Off palette | 0 | — |
| `--chart-4` | `#ffb900` | Yellow/60 (Δ28) | `#ffb900` | Yellow/60 (Δ28) | Off palette | 0 | — |
| `--chart-5` | `#fe9a00` | Orange/60 (Δ43) | `#fe9a00` | Orange/60 (Δ43) | Off palette | 0 | — |
| `--chart-blue` | `#2474ff` | Blue/55 | `#337eff` | Blue/50 | On palette | 146 | `#3d8bd0` |
| `--detail-tag-danger-bg` | `#fef6f6` | Red/05 | `#310c0c` | Red/100 | On palette | 301 | `#fef2f2` `#fef3f2` |
| `--detail-tag-danger-text` | `#ac1111` | Red/70 | `#f58a8a` | Red/40 | On palette | 706 | `#dc2626` `#b42318` |
| `--detail-tag-success-bg` | `#ebf9f2` | Green/05 | `#154742` | Teal/100 | On palette | 186 | `#ecfdf3` `#ecfdf5` |
| `--detail-tag-success-text` | `#228756` | Green/70 | `#79d8a8` | Green/30 | On palette | 208 | `#059669` `#067647` |
| `--detail-tag-warning-bg` | `#fcf6f3` | Orange/05 | `#331600` | Orange/100 | On palette | 240 | `#fffbeb` `#fef3c7` |
| `--detail-tag-warning-text` | `#994200` | Orange/80 | `#ffb67a` | Orange/40 | On palette | 294 | `#b45309` `#d97706` |
| `--info-color` | `#2474ff` | Blue/55 | `#337eff` | Blue/50 | On palette | 11 | `#3d8bd0` `#3b82f6` |

### 2.9 Pills, chips & tooltips

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--detail-pill-bg` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) | 980 | `#ebf5ff` `#e8f4fd` |
| `--detail-pill-text` | `#1d2b3e` | Neutral/130 | `#ecf1f9` | Neutral/20 | On palette | 0 | — |
| `--detail-segment-active-bg` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) | 2280 | `#f3f4f6` `#f1f5f9` |
| `--tooltip-background-color` | `#1d2a3e` | Neutral/130 | `#2b394f` | Neutral/110 | Near (≤6) | 143 | `#5a5a5a` `#1e293b` |
| `--tooltip-text-color` | `#ffffff` | White | `#cad3e2` | Neutral/40 | On palette | 3 | `#ffffff` |

### 2.10 Avatars

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--avatar-requester-bg` | `#ff8629` | Orange/50 | `#ff8629` | Orange/50 | On palette | 109 | `#e67e22` |
| `--avatar-requester-text` | `#ffffff` | White | `#ffffff` | White | On palette | 2 | `#ffffff` |
| `--avatar-technician-bg` | `#337eff` | Blue/50 | `#337eff` | Blue/50 | On palette | 227 | `#3d8bd0` `#f59e0b` |
| `--avatar-technician-text` | `#ffffff` | White | `#ffffff` | White | On palette | 2 | `#ffffff` |

### 2.11 Data viz (heat / shade)

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--heat-red-1` | `#fccfcf` | Red/20 | `#4b0b0b` | Red/90 | On palette | 1 | `#fccfcf` |
| `--heat-red-2` | `#f6b1b1` | Red/30 | `#730c0c` | Red/80 | On palette | 1 | `#f6b1b1` |
| `--heat-red-3` | `#f58a8a` | Red/40 | `#ac1111` | Red/70 | On palette | 1 | `#f58a8a` |
| `--heat-red-4` | `#ec5b5b` | Red/50 | `#c72323` | Red/65 | On palette | 1 | `#ec5b5b` |
| `--heat-red-text` | `#4b0b0b` | Red/90 | `#fccfcf` | Red/20 | On palette | 1 | `#4b0b0b` |
| `--shade-purple-1` | `#faf5ff` | Purple/05 | `#402060` | Purple/100 | On palette | 1 | `#faf5ff` |
| `--shade-purple-2` | `#f2e5ff` | Purple/10 | `#6626a6` | Purple/90 | On palette | 1 | `#f2e5ff` |
| `--shade-purple-3` | `#e6ccff` | Purple/20 | `#8033cc` | Purple/80 | On palette | 1 | `#e6ccff` |
| `--shade-purple-4` | `#d9b3ff` | Purple/30 | `#a64dff` | Purple/70 | On palette | 1 | `#d9b3ff` |
| `--shade-purple-5` | `#cc99ff` | Purple/40 | `#b366ff` | Purple/60 | On palette | 1 | `#cc99ff` |
| `--shade-purple-6` | `#bf80ff` | Purple/50 | `#b366ff` | Purple/60 | On palette | 1 | `#bf80ff` |
| `--shade-purple-text` | `#402060` | Purple/100 | `#ffffff` | White | On palette | 2 | `#402060` |

### 2.12 Module variables (named by place)

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--Color-Variable-Custom-ToolTip-BG` | `#f6f9fc` | Neutral/10 | `#1d2a3e` | Neutral/130 | Near (≤6) | 3 | `#f9fafb` |
| `--ai-summary-border` | — | — | `#1d2a3e` | Neutral/130 | Near (≤6) | 2 | `#e7e1f7` |
| `--compliance-benchmark-art-border` | `#e3e8f2` | Neutral/30 | `#e3e8f2` | Neutral/30 | On palette | 1 | `#d6e2ef` |
| `--compliance-benchmark-blue-border` | `#a3cdff` | Blue/20 | `#2b3950` | Neutral/110 | On palette | 0 | — |
| `--compliance-benchmark-red-border-strong` | `#f6b1b1` | Red/30 | `#310c0c` | Red/100 | On palette | 0 | — |
| `--compliance-benchmark-warning-tag-bg` | `#fcf6f3` | Orange/05 | `#331600` | Orange/100 | On palette | 0 | — |
| `--deployment-policy-red-border` | `#fccfcf` | Red/20 | `#730c0c` | Red/80 | On palette | 0 | — |
| `--deployment-policy-warning-tag-bg` | `#fcf6f3` | Orange/05 | `#331600` | Orange/100 | On palette | 0 | — |
| `--deployment-policy-yellow-border` | `#ffedb3` | Yellow/20 | `#332b00` | Yellow/100 | On palette | 0 | — |
| `--form-builder-warning-tag-bg` | `#fcf6f3` | Orange/05 | `#331600` | Orange/100 | On palette | 0 | — |
| `--form-rule-blue-bg` | `#f0f6fe` | Indigo/10 | `#2b3950` | Neutral/110 | Near (≤6) | 0 | — |
| `--form-rule-blue-border` | `#a3cdff` | Blue/20 | `#2b3950` | Neutral/110 | On palette | 0 | — |
| `--form-rule-green-text` | `#228756` | Green/70 | `#79d8a8` | Green/30 | On palette | 0 | — |
| `--form-rule-lime-bg` | `#f0f8e7` | Lime/10 | `#154742` | Teal/100 | On palette | 0 | — |
| `--form-rule-orange-bg` | `#fdf4ec` | Orange/10 | `#331600` | Orange/100 | On palette | 0 | — |
| `--form-rule-orange-border` | `#ffe3cc` | Orange/20 | `#2b3950` | Neutral/110 | On palette | 0 | — |
| `--form-rule-orange-border-strong` | `#ffcda3` | Orange/30 | `#331600` | Orange/100 | On palette | 0 | — |
| `--form-rule-orange-text` | `#cc5800` | Orange/70 | `#ffb67a` | Orange/40 | On palette | 0 | — |
| `--form-rule-orange-text-strong` | `#994200` | Orange/80 | `#ffb67a` | Orange/40 | On palette | 0 | — |
| `--form-rule-red-border` | `#fccfcf` | Red/20 | `#730c0c` | Red/80 | On palette | 0 | — |
| `--form-rule-red-border-strong` | `#f6b1b1` | Red/30 | `#310c0c` | Red/100 | On palette | 0 | — |
| `--form-rule-warning-tag-bg` | `#fcf6f3` | Orange/05 | `#331600` | Orange/100 | On palette | 0 | — |
| `--form-rule-yellow-bg` | `#fffbf0` | Yellow/05 | `#332b00` | Yellow/100 | On palette | 0 | — |
| `--form-rule-yellow-border` | `#ffedb3` | Yellow/20 | `#332b00` | Yellow/100 | On palette | 0 | — |
| `--form-rule-yellow-border-strong` | `#ffe48a` | Yellow/30 | `#332b00` | Yellow/100 | On palette | 0 | — |
| `--lifecycle-sync-warning-tag-bg` | `#fcf6f3` | Orange/05 | `#331600` | Orange/100 | On palette | 0 | — |
| `--lifecycle-sync-yellow-border-strong` | `#ffe48a` | Yellow/30 | `#332b00` | Yellow/100 | On palette | 0 | — |
| `--request-form-red-border` | `#fccfcf` | Red/20 | `#730c0c` | Red/80 | On palette | 0 | — |
| `--request-form-red-border-strong` | `#f6b1b1` | Red/30 | `#310c0c` | Red/100 | On palette | 0 | — |
| `--support-portal-avatar-green` | `#228756` | Green/70 | `#228756` | Green/70 | On palette | 1 | `#059669` |
| `--support-portal-avatar-teal` | `#238b80` | Teal/70 | `#238b80` | Teal/70 | On palette | 1 | `#0ea5a5` |
| `--user-survey-red-border` | `#fccfcf` | Red/20 | `#730c0c` | Red/80 | On palette | 0 | — |
| `--user-survey-warning-tag-bg` | `#fcf6f3` | Orange/05 | `#331600` | Orange/100 | On palette | 0 | — |
| `--user-survey-yellow-border-strong` | `#ffe48a` | Yellow/30 | `#332b00` | Yellow/100 | On palette | 0 | — |

### 2.13 Palette shades used directly (--pal-*)

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--pal-blue-30` | `#85baff` | Blue/30 | `#85baff` | Blue/30 | On palette | 57 | `#4cb1fe` |
| `--pal-blue-40` | `#61a3ff` | Blue/40 | `#61a3ff` | Blue/40 | On palette | 0 | — |
| `--pal-blue-50` | `#337eff` | Blue/50 | `#337eff` | Blue/50 | On palette | 2 | `#5b6cff` `#7c89ff` |
| `--pal-blue-55` | `#2474ff` | Blue/55 | `#2474ff` | Blue/55 | On palette | 2 | `#2563eb` |
| `--pal-cyan-10` | `#e4f5fb` | Cyan/10 | `#e4f5fb` | Cyan/10 | On palette | 5 | `#dbeafe` |
| `--pal-cyan-100` | `#0b3f50` | Cyan/100 | `#0b3f50` | Cyan/100 | On palette | 1 | `#0e3346` |
| `--pal-cyan-20` | `#c6eaf6` | Cyan/20 | `#c6eaf6` | Cyan/20 | On palette | 4 | `#bfdbf3` `#cfe3f5` |
| `--pal-cyan-50` | `#2bb5e3` | Cyan/50 | `#2bb5e3` | Cyan/50 | On palette | 16 | `#31bada` |
| `--pal-cyan-60` | `#0f91bd` | Cyan/60 | `#0f91bd` | Cyan/60 | On palette | 6 | `#2f7ab8` |
| `--pal-cyan-70` | `#0d7ca0` | Cyan/70 | `#0d7ca0` | Cyan/70 | On palette | 4 | `#2e6ba4` `#0e8fa0` |
| `--pal-green-100` | `#0a2417` | Green/100 | `#0a2417` | Green/100 | On palette | 1 | `#24211a` |
| `--pal-green-50` | `#37c37f` | Green/50 | `#37c37f` | Green/50 | On palette | 0 | — |
| `--pal-green-60` | `#2ba66b` | Green/60 | `#2ba66b` | Green/60 | On palette | 3 | `#1f9d63` `#37c15f` |
| `--pal-green-70` | `#228756` | Green/70 | `#228756` | Green/70 | On palette | 0 | — |
| `--pal-green-90` | `#12452b` | Green/90 | `#12452b` | Green/90 | On palette | 1 | `#133227` |
| `--pal-indigo-05` | `#f6f7fd` | Indigo/05 | `#f6f7fd` | Indigo/05 | On palette | 0 | — |
| `--pal-indigo-100` | `#1a1e42` | Indigo/100 | `#1a1e42` | Indigo/100 | On palette | 1 | `#241f39` |
| `--pal-indigo-20` | `#dadcf7` | Indigo/20 | `#dadcf7` | Indigo/20 | On palette | 4 | `#d5dee8` `#d9e1ea` |
| `--pal-indigo-30` | `#bfc4ed` | Indigo/30 | `#bfc4ed` | Indigo/30 | On palette | 3 | `#bcd7f0` `#b6c3d1` |
| `--pal-indigo-50` | `#7a83d1` | Indigo/50 | `#7a83d1` | Indigo/50 | On palette | 0 | — |
| `--pal-indigo-60` | `#4f5bc4` | Indigo/60 | `#4f5bc4` | Indigo/60 | On palette | 5 | `#3478b5` `#3279be` |
| `--pal-lime-40` | `#a9d378` | Lime/40 | `#a9d378` | Lime/40 | On palette | 1 | `#c3e059` |
| `--pal-lime-70` | `#588820` | Lime/70 | `#588820` | Lime/70 | On palette | 1 | `#6b8600` |
| `--pal-magenta-50` | `#e354a7` | Magenta/50 | `#e354a7` | Magenta/50 | On palette | 0 | — |
| `--pal-magenta-60` | `#e02495` | Magenta/60 | `#e02495` | Magenta/60 | On palette | 4 | `#ff24bd` `#db2777` |
| `--pal-neutral-100` | `#485875` | Neutral/100 | `#485875` | Neutral/100 | On palette | 9 | `#475569` `#475467` |
| `--pal-neutral-120` | `#243147` | Neutral/120 | `#243147` | Neutral/120 | On palette | 2 | `#2f2f3b` |
| `--pal-neutral-130` | `#1d2b3e` | Neutral/130 | `#1d2b3e` | Neutral/130 | On palette | 15 | `#1f2937` `#2a2a35` |
| `--pal-neutral-140` | `#172336` | Neutral/140 | `#172336` | Neutral/140 | On palette | 12 | `#25252f` `#221c31` |
| `--pal-neutral-150` | `#111c2c` | Neutral/150 | `#111c2c` | Neutral/150 | On palette | 6 | `#1d1d27` `#1f1b2e` |
| `--pal-neutral-160` | `#0b1628` | Neutral/160 | `#0b1628` | Neutral/160 | On palette | 13 | `#030213` `#14141c` |
| `--pal-neutral-30` | `#e3e8f2` | Neutral/30 | `#e3e8f2` | Neutral/30 | On palette | 13 | `#dce3ec` |
| `--pal-neutral-40` | `#cad3e2` | Neutral/40 | `#cad3e2` | Neutral/40 | On palette | 0 | — |
| `--pal-neutral-50` | `#8fa0bd` | Neutral/50 | `#8fa0bd` | Neutral/50 | On palette | 1 | `#8fa4c6` |
| `--pal-neutral-60` | `#7186a8` | Neutral/60 | `#7186a8` | Neutral/60 | On palette | 6 | `#8e90a6` `#7d8ea3` |
| `--pal-neutral-80` | `#5a6d8c` | Neutral/80 | `#5a6d8c` | Neutral/80 | On palette | 82 | `#64748b` `#6b7280` |
| `--pal-neutral-90` | `#516281` | Neutral/90 | `#516281` | Neutral/90 | On palette | 0 | — |
| `--pal-orange-20` | `#ffe3cc` | Orange/20 | `#ffe3cc` | Orange/20 | On palette | 2 | `#fef3c7` |
| `--pal-orange-50` | `#ff8629` | Orange/50 | `#ff8629` | Orange/50 | On palette | 0 | — |
| `--pal-orange-65` | `#e66300` | Orange/65 | `#e66300` | Orange/65 | On palette | 0 | — |
| `--pal-orange-70` | `#cc5800` | Orange/70 | `#cc5800` | Orange/70 | On palette | 5 | `#b45309` `#b8560f` |
| `--pal-purple-40` | `#cc99ff` | Purple/40 | `#cc99ff` | Purple/40 | On palette | 0 | — |
| `--pal-purple-60` | `#b366ff` | Purple/60 | `#b366ff` | Purple/60 | On palette | 4 | `#8b5cf6` |
| `--pal-purple-70` | `#a64dff` | Purple/70 | `#a64dff` | Purple/70 | On palette | 116 | `#731efb` `#f911e3` |
| `--pal-purple-80` | `#8033cc` | Purple/80 | `#8033cc` | Purple/80 | On palette | 6 | `#7c3aed` `#7c4ddb` |
| `--pal-red-50` | `#ec5b5b` | Red/50 | `#ec5b5b` | Red/50 | On palette | 46 | `#ef4444` `#e0483d` |
| `--pal-red-60` | `#db132a` | Red/60 | `#db132a` | Red/60 | On palette | 12 | `#dc2626` |
| `--pal-red-65` | `#c72323` | Red/65 | `#c72323` | Red/65 | On palette | 2 | `#c73f34` |
| `--pal-red-90` | `#4b0b0b` | Red/90 | `#4b0b0b` | Red/90 | On palette | 1 | `#3a1f1d` |
| `--pal-yellow-100` | `#332b00` | Yellow/100 | `#332b00` | Yellow/100 | On palette | 1 | `#332811` |
| `--pal-yellow-30` | `#ffe48a` | Yellow/30 | `#ffe48a` | Yellow/30 | On palette | 0 | — |
| `--pal-yellow-60` | `#f2bc1c` | Yellow/60 | `#f2bc1c` | Yellow/60 | On palette | 0 | — |
| `--pal-yellow-70` | `#ccaa00` | Yellow/70 | `#ccaa00` | Yellow/70 | On palette | 0 | — |
| `--pal-yellow-80` | `#998000` | Yellow/80 | `#998000` | Yellow/80 | On palette | 1 | `#b7740a` |

### 2.14 Light/Dark pairs (--dual-*)

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--dual-blue-50-40` | `#337eff` | Blue/50 | `#61a3ff` | Blue/40 | On palette | 56 | `#3d8bd0` `#5aa3e0` |
| `--dual-cyan-20-100` | `#c6eaf6` | Cyan/20 | `#0b3f50` | Cyan/100 | On palette | 1 | `#d0e8f9` |
| `--dual-cyan-60-40` | `#0f91bd` | Cyan/60 | `#6cc7e5` | Cyan/40 | On palette | 1 | `#4ec5e0` |
| `--dual-cyan-60-50` | `#0f91bd` | Cyan/60 | `#2bb5e3` | Cyan/50 | On palette | 1 | `#2cc7d9` |
| `--dual-cyan-80-20` | `#0d6887` | Cyan/80 | `#c6eaf6` | Cyan/20 | On palette | 2 | `#cfe8ff` |
| `--dual-cyan-80-50` | `#0d6887` | Cyan/80 | `#2bb5e3` | Cyan/50 | On palette | 8 | `#00a9e0` `#0ea5e9` |
| `--dual-green-10-100` | `#d4f2e3` | Green/10 | `#0a2417` | Green/100 | On palette | 3 | `#dcfce7` |
| `--dual-green-20-90` | `#a4e5c4` | Green/20 | `#12452b` | Green/90 | On palette | 0 | — |
| `--dual-green-60-80` | `#2ba66b` | Green/60 | `#1b6540` | Green/80 | On palette | 0 | — |
| `--dual-green-70-40` | `#228756` | Green/70 | `#4ccd8e` | Green/40 | On palette | 1 | `#34d399` |
| `--dual-green-70-50` | `#228756` | Green/70 | `#37c37f` | Green/50 | On palette | 1 | `#35b87a` |
| `--dual-green-80-40` | `#1b6540` | Green/80 | `#4ccd8e` | Green/40 | On palette | 4 | `#22a06b` |
| `--dual-green-80-50` | `#1b6540` | Green/80 | `#37c37f` | Green/50 | On palette | 12 | `#22c55e` |
| `--dual-green-80-60` | `#1b6540` | Green/80 | `#2ba66b` | Green/60 | On palette | 13 | `#10b981` `#16a34a` |
| `--dual-indigo-10-100` | `#f2f3fd` | Indigo/10 | `#1a1e42` | Indigo/100 | On palette | 2 | `#f4edff` |
| `--dual-indigo-20-90` | `#dadcf7` | Indigo/20 | `#272e68` | Indigo/90 | On palette | 41 | `#f0f2f5` `#d6e6f5` |
| `--dual-indigo-30-80` | `#bfc4ed` | Indigo/30 | `#303988` | Indigo/80 | On palette | 1 | `#b8c4d2` |
| `--dual-indigo-30-90` | `#bfc4ed` | Indigo/30 | `#272e68` | Indigo/90 | On palette | 1 | `#c9cbf3` |
| `--dual-indigo-50-30` | `#7a83d1` | Indigo/50 | `#bfc4ed` | Indigo/30 | On palette | 2 | `#b6c2d1` `#b4c0cd` |
| `--dual-indigo-50-40` | `#7a83d1` | Indigo/50 | `#9fa6df` | Indigo/40 | On palette | 2 | `#7fa8d9` `#8b90ee` |
| `--dual-indigo-60-20` | `#4f5bc4` | Indigo/60 | `#dadcf7` | Indigo/20 | On palette | 2 | `#d9dee7` |
| `--dual-indigo-60-30` | `#4f5bc4` | Indigo/60 | `#bfc4ed` | Indigo/30 | On palette | 4 | `#b9bcd6` `#b6b9f4` |
| `--dual-indigo-60-40` | `#4f5bc4` | Indigo/60 | `#9fa6df` | Indigo/40 | On palette | 50 | `#a5bad0` |
| `--dual-indigo-70-50` | `#3945ac` | Indigo/70 | `#7a83d1` | Indigo/50 | On palette | 1 | `#4348b8` |
| `--dual-indigo-70-60` | `#3945ac` | Indigo/70 | `#4f5bc4` | Indigo/60 | On palette | 2 | `#1e40af` |
| `--dual-indigo-90-60` | `#272e68` | Indigo/90 | `#4f5bc4` | Indigo/60 | On palette | 1 | `#363a6b` |
| `--dual-lime-100-70` | `#304715` | Lime/100 | `#588820` | Lime/70 | On palette | 1 | `#3a3527` |
| `--dual-lime-70-50` | `#588820` | Lime/70 | `#87c83c` | Lime/50 | On palette | 1 | `#9bbd1a` |
| `--dual-magenta-10-100` | `#fde2ef` | Magenta/10 | `#4b1136` | Magenta/100 | On palette | 4 | `#fee2e2` |
| `--dual-magenta-50-70` | `#e354a7` | Magenta/50 | `#ae1e79` | Magenta/70 | On palette | 3 | `#f472b6` `#d9488f` |
| `--dual-magenta-60-50` | `#e02495` | Magenta/60 | `#e354a7` | Magenta/50 | On palette | 1 | `#ef6ba6` |
| `--dual-neutral-100-60` | `#485875` | Neutral/100 | `#7186a8` | Neutral/60 | On palette | 4 | `#4b5563` |
| `--dual-neutral-100-80` | `#485875` | Neutral/100 | `#5a6d8c` | Neutral/80 | On palette | 0 | — |
| `--dual-neutral-110-60` | `#2b3950` | Neutral/110 | `#7186a8` | Neutral/60 | On palette | 7 | `#374151` |
| `--dual-neutral-110-80` | `#2b3950` | Neutral/110 | `#5a6d8c` | Neutral/80 | On palette | 329 | `#364658` `#1d3a5c` |
| `--dual-neutral-30-130` | `#e3e8f2` | Neutral/30 | `#1d2b3e` | Neutral/130 | On palette | 1 | `#dce2ec` |
| `--dual-neutral-30-140` | `#e3e8f2` | Neutral/30 | `#172336` | Neutral/140 | On palette | 160 | `#e5e7eb` `#e0e7ff` |
| `--dual-neutral-40-110` | `#cad3e2` | Neutral/40 | `#2b3950` | Neutral/110 | On palette | 2 | `#3a3358` `#3a3a48` |
| `--dual-neutral-40-120` | `#cad3e2` | Neutral/40 | `#243147` | Neutral/120 | On palette | 22 | `#d1d5db` `#343441` |
| `--dual-neutral-40-130` | `#cad3e2` | Neutral/40 | `#1d2b3e` | Neutral/130 | On palette | 2 | `#282c3a` `#d5dce6` |
| `--dual-neutral-70-40` | `#677fa2` | Neutral/70 | `#cad3e2` | Neutral/40 | On palette | 1 | `#c4c5d4` |
| `--dual-neutral-70-50` | `#677fa2` | Neutral/70 | `#8fa0bd` | Neutral/50 | On palette | 23 | `#98a2b3` `#a3afbf` |
| `--dual-neutral-90-40` | `#516281` | Neutral/90 | `#cad3e2` | Neutral/40 | On palette | 1 | `#c3cedb` |
| `--dual-neutral-90-50` | `#516281` | Neutral/90 | `#8fa0bd` | Neutral/50 | On palette | 2 | `#a3b2c2` |
| `--dual-orange-10-100` | `#fdf4ec` | Orange/10 | `#331600` | Orange/100 | On palette | 3 | `#fff4e5` |
| `--dual-orange-20-100` | `#ffe3cc` | Orange/20 | `#331600` | Orange/100 | On palette | 1 | `#efe6c9` |
| `--dual-orange-20-90` | `#ffe3cc` | Orange/20 | `#662c00` | Orange/90 | On palette | 0 | — |
| `--dual-orange-30-10` | `#ffcda3` | Orange/30 | `#fdf4ec` | Orange/10 | On palette | 0 | — |
| `--dual-orange-70-50` | `#cc5800` | Orange/70 | `#ff8629` | Orange/50 | On palette | 3 | `#e67e22` `#fb923c` |
| `--dual-orange-80-50` | `#994200` | Orange/80 | `#ff8629` | Orange/50 | On palette | 0 | — |
| `--dual-orange-80-65` | `#994200` | Orange/80 | `#e66300` | Orange/65 | On palette | 13 | `#d97706` `#ea580c` |
| `--dual-orange-80-70` | `#994200` | Orange/80 | `#cc5800` | Orange/70 | On palette | 0 | — |
| `--dual-purple-05-100` | `#faf5ff` | Purple/05 | `#402060` | Purple/100 | On palette | 2 | `#feecfd` |
| `--dual-purple-10-100` | `#f2e5ff` | Purple/10 | `#402060` | Purple/100 | On palette | 2 | `#f2ecfe` `#ebe9fe` |
| `--dual-purple-40-90` | `#cc99ff` | Purple/40 | `#6626a6` | Purple/90 | On palette | 3 | `#a78bfa` |
| `--dual-purple-80-20` | `#8033cc` | Purple/80 | `#e6ccff` | Purple/20 | On palette | 1 | `#ded3ff` |
| `--dual-purple-80-30` | `#8033cc` | Purple/80 | `#d9b3ff` | Purple/30 | On palette | 7 | `#c4b5fd` `#cfc6ff` |
| `--dual-purple-80-60` | `#8033cc` | Purple/80 | `#b366ff` | Purple/60 | On palette | 3 | `#6d28d9` `#7d1dfa` |
| `--dual-purple-80-70` | `#8033cc` | Purple/80 | `#a64dff` | Purple/70 | On palette | 0 | — |
| `--dual-purple-90-70` | `#6626a6` | Purple/90 | `#a64dff` | Purple/70 | On palette | 0 | — |
| `--dual-red-10-90` | `#fdecec` | Red/10 | `#4b0b0b` | Red/90 | On palette | 0 | — |
| `--dual-red-50-30` | `#ec5b5b` | Red/50 | `#f6b1b1` | Red/30 | On palette | 0 | — |
| `--dual-red-50-40` | `#ec5b5b` | Red/50 | `#f58a8a` | Red/40 | On palette | 0 | — |
| `--dual-red-50-50` | `#ec5b5b` | Red/50 | `#ec5b5b` | Red/50 | On palette | 2 | `#f87171` |
| `--dual-red-65-50` | `#c72323` | Red/65 | `#ec5b5b` | Red/50 | On palette | 1 | `#ff6b6b` |
| `--dual-red-70-60` | `#ac1111` | Red/70 | `#db132a` | Red/60 | On palette | 0 | — |
| `--dual-teal-80-30` | `#1f7a71` | Teal/80 | `#c8eae7` | Teal/30 | On palette | 1 | `#bbf7d0` |
| `--dual-yellow-05-100` | `#fffbf0` | Yellow/05 | `#332b00` | Yellow/100 | On palette | 3 | `#fefce8` |
| `--dual-yellow-10-100` | `#fff8db` | Yellow/10 | `#332b00` | Yellow/100 | On palette | 4 | `#ffedd5` |
| `--dual-yellow-20-100` | `#ffedb3` | Yellow/20 | `#332b00` | Yellow/100 | On palette | 2 | `#fdf0a8` `#fef9c3` |
| `--dual-yellow-80-60` | `#998000` | Yellow/80 | `#f2bc1c` | Yellow/60 | On palette | 27 | `#f59e0b` `#f5a623` |
| `--dual-yellow-80-70` | `#998000` | Yellow/80 | `#ccaa00` | Yellow/70 | On palette | 1 | `#d98a0b` |
| `--dual-yellow-90-70` | `#665500` | Yellow/90 | `#ccaa00` | Yellow/70 | On palette | 0 | — |
| `--dual-yellow-90-80` | `#665500` | Yellow/90 | `#998000` | Yellow/80 | On palette | 1 | `#6b5a16` |

### 2.15 Other

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--accent` | `#e9ebef` | Neutral/30 | `#e9ebef` | Neutral/30 | Near (≤6) | 0 | — |
| `--accent-foreground` | `#0b1628` | Neutral/160 | `#0b1628` | Neutral/160 | On palette | 0 | — |
| `--color-border` | `#0000001a` | Primary (joining palette) @10% (Δ31) | `#0000001a` | Primary (joining palette) @10% (Δ31) | Off palette | 0 | — |
| `--destructive` | `#d4183d` | Red/60 (Δ19) | `#d4183d` | Red/60 (Δ19) | Off palette | 0 | — |
| `--destructive-foreground` | `#ffffff` | White | `#ffffff` | White | On palette | 0 | — |
| `--input` | `#00000000` | Primary (joining palette) @0% (Δ31) | `#00000000` | Primary (joining palette) @0% (Δ31) | Off palette | 0 | — |
| `--input-background` | `#f3f3f5` | Indigo/10 (Δ8) | `#f3f3f5` | Indigo/10 (Δ8) | Off palette | 0 | — |
| `--muted` | `#ececf0` | Neutral/30 (Δ9) | `#ececf0` | Neutral/30 (Δ9) | Off palette | 0 | — |
| `--secondary` | `#eceef2` | Neutral/20 (Δ7) | `#eceef2` | Neutral/20 (Δ7) | Off palette | 0 | — |
| `--secondary-foreground` | `#0b1628` | Neutral/160 | `#0b1628` | Neutral/160 | On palette | 0 | — |
| `--secondary-red-light` | `#f17a73` | Red/40 (Δ23) | `#f17a73` | Red/40 (Δ23) | Off palette | 0 | — |
| `--secondary-text-color` | `#7b8fa5` | Neutral/60 (Δ10) | `#7b8fa5` | Neutral/60 (Δ10) | Off palette | 0 | — |
| `--switch-background` | `#cbced4` | Neutral/40 (Δ14) | `#cbced4` | Neutral/40 (Δ14) | Off palette | 0 | — |

---

## 3. Accent ramps (Black Final)

Accent colours by family and step. In Dark each ramp is mirrored (05↔100, 10↔90, 20↔80, 30↔70; 40–65 stay close). `-fill` variants never flip: they are solid blocks under white text.

### Red

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--red-05` | `#fef6f6` | Red/05 | `#310c0c` | Red/100 | On palette | 33 | `#fee2e2` `#fee4e2` |
| `--red-05-fill` | `#fef6f6` | Red/05 | `#fef6f6` | Red/05 | On palette | 0 | — |
| `--red-10` | `#fce3e6` | Magenta/10 (Δ9) | `#402833` | Magenta/100 (Δ23) | Off palette | 0 | — |
| `--red-10-fill` | `#fce3e6` | Magenta/10 (Δ9) | `#fce3e6` | Magenta/10 (Δ9) | Off palette | 0 | — |
| `--red-100` | `#310c0c` | Red/100 | `#fccfcf` | Red/20 | On palette | 0 | — |
| `--red-100-fill` | `#310c0c` | Red/100 | `#310c0c` | Red/100 | On palette | 0 | — |
| `--red-20` | `#fccfcf` | Red/20 | `#730c0c` | Red/80 | On palette | 40 | `#fecaca` `#f5c2c2` |
| `--red-20-fill` | `#fccfcf` | Red/20 | `#fccfcf` | Red/20 | On palette | 0 | — |
| `--red-30` | `#f6b1b1` | Red/30 | `#310c0c` | Red/100 | On palette | 36 | `#fca5a5` `#f3b4b4` |
| `--red-30-fill` | `#f6b1b1` | Red/30 | `#f6b1b1` | Red/30 | On palette | 0 | — |
| `--red-40` | `#f58a8a` | Red/40 | `#f58a8a` | Red/40 | On palette | 6 | `#f87171` `#f97066` |
| `--red-40-fill` | `#f58a8a` | Red/40 | `#f58a8a` | Red/40 | On palette | 0 | — |
| `--red-50` | `#ec5b5b` | Red/50 | `#ec5b5b` | Red/50 | On palette | 134 | `#f25c4e` `#e5484d` |
| `--red-50-fill` | `#ec5b5b` | Red/50 | `#ec5b5b` | Red/50 | On palette | 0 | — |
| `--red-60` | `#db132a` | Red/60 | `#ec5b5b` | Red/50 | On palette | 918 | `#ef4444` `#dc2626` |
| `--red-60-fill` | `#db132a` | Red/60 | `#db132a` | Red/60 | On palette | 53 | `#ef4444` `#dc2626` |
| `--red-65` | `#c72323` | Red/65 | `#ec5b5b` | Red/50 | On palette | 23 | `#e74c3c` |
| `--red-65-fill` | `#c72323` | Red/65 | `#c72323` | Red/65 | On palette | 6 | `#e74c3c` `#c0392b` |
| `--red-70` | `#ac1111` | Red/70 | `#f58a8a` | Red/40 | On palette | 3 | `#b42318` |
| `--red-70-fill` | `#ac1111` | Red/70 | `#ac1111` | Red/70 | On palette | 12 | `#b91c1c` `#b42318` |
| `--red-80` | `#730c0c` | Red/80 | `#fccfcf` | Red/20 | On palette | 2 | `#912018` |
| `--red-80-fill` | `#730c0c` | Red/80 | `#730c0c` | Red/80 | On palette | 2 | `#912018` `#7a271a` |
| `--red-90` | `#4b0b0b` | Red/90 | `#fccfcf` | Red/20 | On palette | 0 | — |
| `--red-90-fill` | `#4b0b0b` | Red/90 | `#4b0b0b` | Red/90 | On palette | 0 | — |

### Orange

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--orange-05` | `#fcf6f3` | Orange/05 | `#40352c` | Lime/100 (Δ23) | Off palette | 1 | `#f585181a` |
| `--orange-05-fill` | `#fcf6f3` | Orange/05 | `#fcf6f3` | Orange/05 | On palette | 0 | — |
| `--orange-10` | `#fdf4ec` | Orange/10 | `#40352c` | Lime/100 (Δ23) | Off palette | 2 | `#f585181a` `#fff4e5` |
| `--orange-10-fill` | `#fdf4ec` | Orange/10 | `#fdf4ec` | Orange/10 | On palette | 0 | — |
| `--orange-100` | `#331600` | Orange/100 | `#ffe3cc` | Orange/20 | On palette | 0 | — |
| `--orange-100-fill` | `#331600` | Orange/100 | `#331600` | Orange/100 | On palette | 0 | — |
| `--orange-20` | `#ffe3cc` | Orange/20 | `#2b3950` | Neutral/110 | On palette | 3 | `#fde4c8` `#f5e3bd` |
| `--orange-20-fill` | `#ffe3cc` | Orange/20 | `#ffe3cc` | Orange/20 | On palette | 0 | — |
| `--orange-30` | `#ffcda3` | Orange/30 | `#331600` | Orange/100 | On palette | 84 | `#fed7aa` `#fad3a6` |
| `--orange-30-fill` | `#ffcda3` | Orange/30 | `#ffcda3` | Orange/30 | On palette | 0 | — |
| `--orange-40` | `#ffb67a` | Orange/40 | `#ffb67a` | Orange/40 | On palette | 2 | `#e89a6b` `#e5b078` |
| `--orange-40-fill` | `#ffb67a` | Orange/40 | `#ffb67a` | Orange/40 | On palette | 0 | — |
| `--orange-50` | `#ff8629` | Orange/50 | `#ff8629` | Orange/50 | On palette | 483 | `#d97706` `#f58518` |
| `--orange-50-fill` | `#ff8629` | Orange/50 | `#ff8629` | Orange/50 | On palette | 0 | — |
| `--orange-60` | `#ff6f00` | Orange/60 | `#ff6f00` | Orange/60 | On palette | 2 | `#f79009` `#f97316` |
| `--orange-60-fill` | `#ff6f00` | Orange/60 | `#ff6f00` | Orange/60 | On palette | 0 | — |
| `--orange-65` | `#e66300` | Orange/65 | `#e66300` | Orange/65 | On palette | 67 | `#f97316` `#ea580c` |
| `--orange-65-fill` | `#e66300` | Orange/65 | `#e66300` | Orange/65 | On palette | 0 | — |
| `--orange-70` | `#cc5800` | Orange/70 | `#e3a44a` | Orange/50 (Δ33) | Off palette | 3 | `#c2410c` |
| `--orange-70-fill` | `#cc5800` | Orange/70 | `#cc5800` | Orange/70 | On palette | 0 | — |
| `--orange-80` | `#994200` | Orange/80 | `#ffb67a` | Orange/40 | On palette | 52 | `#b45309` `#a16207` |
| `--orange-80-fill` | `#994200` | Orange/80 | `#994200` | Orange/80 | On palette | 2 | `#92400e` |
| `--orange-90` | `#662c00` | Orange/90 | `#e3a44a` | Orange/50 (Δ33) | Off palette | 0 | — |
| `--orange-90-fill` | `#662c00` | Orange/90 | `#662c00` | Orange/90 | On palette | 0 | — |

### Yellow

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--yellow-05` | `#fffbf0` | Yellow/05 | `#4f4d39` | Lime/90 (Δ31) | Off palette | 4 | `#fff9e8` `#fffbeb` |
| `--yellow-05-fill` | `#fffbf0` | Yellow/05 | `#fffbf0` | Yellow/05 | On palette | 0 | — |
| `--yellow-10` | `#fff8db` | Yellow/10 | `#4f4d39` | Lime/90 (Δ31) | Off palette | 1 | `#fff8db` |
| `--yellow-10-fill` | `#fff8db` | Yellow/10 | `#fff8db` | Yellow/10 | On palette | 0 | — |
| `--yellow-100` | `#332b00` | Yellow/100 | `#ffedb3` | Yellow/20 | On palette | 0 | — |
| `--yellow-100-fill` | `#332b00` | Yellow/100 | `#332b00` | Yellow/100 | On palette | 0 | — |
| `--yellow-20` | `#ffedb3` | Yellow/20 | `#332b00` | Yellow/100 | On palette | 10 | `#fce3b0` `#f6dfb0` |
| `--yellow-20-fill` | `#ffedb3` | Yellow/20 | `#ffedb3` | Yellow/20 | On palette | 0 | — |
| `--yellow-30` | `#ffe48a` | Yellow/30 | `#332b00` | Yellow/100 | On palette | 19 | `#fde68a` `#fedf89` |
| `--yellow-30-fill` | `#ffe48a` | Yellow/30 | `#ffe48a` | Yellow/30 | On palette | 0 | — |
| `--yellow-40` | `#ffd966` | Yellow/40 | `#ffd966` | Yellow/40 | On palette | 1 | `#f5c26b` |
| `--yellow-40-fill` | `#ffd966` | Yellow/40 | `#ffd966` | Yellow/40 | On palette | 0 | — |
| `--yellow-50` | `#ffd042` | Yellow/50 | `#ffd042` | Yellow/50 | On palette | 3 | `#fcd34d` |
| `--yellow-50-fill` | `#ffd042` | Yellow/50 | `#ffd042` | Yellow/50 | On palette | 0 | — |
| `--yellow-60` | `#f2bc1c` | Yellow/60 | `#f2bc1c` | Yellow/60 | On palette | 511 | `#f59e0b` `#eab308` |
| `--yellow-60-fill` | `#f2bc1c` | Yellow/60 | `#f2bc1c` | Yellow/60 | On palette | 25 | `#f59e0b` `#fbbf24` |
| `--yellow-70` | `#ccaa00` | Yellow/70 | `#ffe48a` | Yellow/30 | On palette | 4 | `#ca8a04` |
| `--yellow-70-fill` | `#ccaa00` | Yellow/70 | `#ccaa00` | Yellow/70 | On palette | 1 | `#d9a441` |
| `--yellow-80` | `#998000` | Yellow/80 | `#ffedb3` | Yellow/20 | On palette | 1 | `#a97917` |
| `--yellow-80-fill` | `#998000` | Yellow/80 | `#998000` | Yellow/80 | On palette | 0 | — |
| `--yellow-90` | `#665500` | Yellow/90 | `#ffedb3` | Yellow/20 | On palette | 1 | `#665500` |
| `--yellow-90-fill` | `#665500` | Yellow/90 | `#665500` | Yellow/90 | On palette | 0 | — |

### Green

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--green-05` | `#ebf9f2` | Green/05 | `#154742` | Teal/100 | On palette | 12 | `#bfe6d2` `#d1e9d6` |
| `--green-05-fill` | `#ebf9f2` | Green/05 | `#ebf9f2` | Green/05 | On palette | 0 | — |
| `--green-10` | `#dcf4e4` | Green/10 (Δ8) | `#154748` | Teal/100 | Off palette / Near (≤6) | 0 | — |
| `--green-10-fill` | `#dcf4e4` | Green/10 (Δ8) | `#dcf4e4` | Green/10 (Δ8) | Off palette | 0 | — |
| `--green-100` | `#0a2417` | Green/100 | `#a4e5c4` | Green/20 | On palette | 0 | — |
| `--green-100-fill` | `#0a2417` | Green/100 | `#0a2417` | Green/100 | On palette | 0 | — |
| `--green-20` | `#a4e5c4` | Green/20 | `#1b645d` | Teal/90 | On palette | 87 | `#a7f3d0` `#abefc6` |
| `--green-20-fill` | `#a4e5c4` | Green/20 | `#a4e5c4` | Green/20 | On palette | 1 | `#abefc6` |
| `--green-30` | `#79d8a8` | Green/30 | `#154742` | Teal/100 | On palette | 4 | `#86cfa0` `#86efac` |
| `--green-30-fill` | `#79d8a8` | Green/30 | `#79d8a8` | Green/30 | On palette | 2 | `#75e0a7` |
| `--green-40` | `#4ccd8e` | Green/40 | `#4ccd8e` | Green/40 | On palette | 0 | — |
| `--green-40-fill` | `#4ccd8e` | Green/40 | `#4ccd8e` | Green/40 | On palette | 1 | `#47cd89` |
| `--green-50` | `#2ba66b` | Green/60 | `#37c37f` | Green/50 | On palette | 660 | `#22c55e` `#10b981` |
| `--green-50-fill` | `#2ba66b` | Green/60 | `#2ba66b` | Green/60 | On palette | 2 | `#17b26a` |
| `--green-60` | `#2ba66b` | Green/60 | `#2ba66b` | Green/60 | On palette | 346 | `#22a06b` `#16a34a` |
| `--green-60-fill` | `#2ba66b` | Green/60 | `#2ba66b` | Green/60 | On palette | 33 | `#16a34a` `#22a06b` |
| `--green-70` | `#228756` | Green/70 | `#79d8a8` | Green/30 | On palette | 70 | `#15803d` `#059669` |
| `--green-70-fill` | `#228756` | Green/70 | `#228756` | Green/70 | On palette | 4 | `#067647` `#059669` |
| `--green-80` | `#21823a` | Green/70 (Δ28) | `#5ed6a8` | Green/30 (Δ27) | Off palette | 0 | — |
| `--green-80-fill` | `#21823a` | Green/70 (Δ28) | `#21823a` | Green/70 (Δ28) | Off palette | 4 | `#065f46` `#047857` |
| `--green-90` | `#12452b` | Green/90 | `#a4e5c4` | Green/20 | On palette | 0 | — |
| `--green-90-fill` | `#12452b` | Green/90 | `#12452b` | Green/90 | On palette | 1 | `#074d31` |

### Blue

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--blue-05` | `#f5f9ff` | Blue/05 | `#2b3950` | Neutral/110 | On palette | 3 | `#f3f8fe` `#f5f9ff` |
| `--blue-05-fill` | `#f5f9ff` | Blue/05 | `#f5f9ff` | Blue/05 | On palette | 0 | — |
| `--blue-10` | `#f0f6fe` | Indigo/10 | `#1d3754` | Neutral/110 (Δ14) | Near (≤6) / Off palette | 1 | `#e2edf5` |
| `--blue-10-fill` | `#f0f6fe` | Indigo/10 | `#f0f6fe` | Indigo/10 | Near (≤6) | 0 | — |
| `--blue-100` | `#001333` | Blue/100 | `#a3cdff` | Blue/20 | On palette | 0 | — |
| `--blue-100-fill` | `#001333` | Blue/100 | `#001333` | Blue/100 | On palette | 0 | — |
| `--blue-20` | `#a3cdff` | Blue/20 | `#2b3950` | Neutral/110 | On palette | 10 | `#9dc3e8` `#8db7e0` |
| `--blue-20-fill` | `#a3cdff` | Blue/20 | `#a3cdff` | Blue/20 | On palette | 0 | — |
| `--blue-30` | `#85baff` | Blue/30 | `#1e3966` | Indigo/90 (Δ11) | Off palette | 0 | — |
| `--blue-30-fill` | `#85baff` | Blue/30 | `#85baff` | Blue/30 | On palette | 2 | `#84caff` |
| `--blue-40` | `#61a3ff` | Blue/40 | `#61a3ff` | Blue/40 | On palette | 189 | `#3d8bd0` `#2e90fa` |
| `--blue-40-fill` | `#61a3ff` | Blue/40 | `#61a3ff` | Blue/40 | On palette | 0 | — |
| `--blue-50` | `#337eff` | Blue/50 | `#337eff` | Blue/50 | On palette | 0 | — |
| `--blue-50-fill` | `#337eff` | Blue/50 | `#337eff` | Blue/50 | On palette | 0 | — |
| `--blue-55` | `#2474ff` | Blue/55 | `#337eff` | Blue/50 | On palette | 1 | `#2563eb` |
| `--blue-55-fill` | `#2474ff` | Blue/55 | `#2474ff` | Blue/55 | On palette | 0 | — |
| `--blue-60` | `#2474ff` | Blue/55 | `#a3cdff` | Blue/20 | On palette | 2 | `#4f46e5` |
| `--blue-60-fill` | `#2474ff` | Blue/55 | `#2474ff` | Blue/55 | On palette | 0 | — |
| `--blue-65` | `#0054e6` | Blue/65 | `#337eff` | Blue/50 | On palette | 79 | `#6366f1` |
| `--blue-65-fill` | `#0054e6` | Blue/65 | `#0054e6` | Blue/65 | On palette | 1 | `#6366f1` |
| `--blue-70` | `#004bcc` | Blue/70 | `#85baff` | Blue/30 | On palette | 1 | `#1e5fa0` |
| `--blue-70-fill` | `#004bcc` | Blue/70 | `#004bcc` | Blue/70 | On palette | 0 | — |
| `--blue-80` | `#003899` | Blue/80 | `#a3cdff` | Blue/20 | On palette | 0 | — |
| `--blue-80-fill` | `#003899` | Blue/80 | `#003899` | Blue/80 | On palette | 0 | — |
| `--blue-90` | `#002566` | Blue/90 | `#a3cdff` | Blue/20 | On palette | 0 | — |
| `--blue-90-fill` | `#002566` | Blue/90 | `#002566` | Blue/90 | On palette | 0 | — |

### Purple

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--purple-05` | `#faf5ff` | Purple/05 | `#1a1e42` | Indigo/100 | On palette | 12 | `#f3eeff` `#f6f3fe` |
| `--purple-05-fill` | `#faf5ff` | Purple/05 | `#faf5ff` | Purple/05 | On palette | 0 | — |
| `--purple-10` | `#f4eefc` | Indigo/10 | `#2e2b55` | Neutral/110 (Δ14) | Near (≤6) / Off palette | 0 | — |
| `--purple-10-fill` | `#f4eefc` | Indigo/10 | `#f4eefc` | Indigo/10 | Near (≤6) | 0 | — |
| `--purple-100` | `#402060` | Purple/100 | `#e6ccff` | Purple/20 | On palette | 0 | — |
| `--purple-100-fill` | `#402060` | Purple/100 | `#402060` | Purple/100 | On palette | 0 | — |
| `--purple-20` | `#e6ccff` | Purple/20 | `#3f3966` | Purple/100 (Δ25) | Off palette | 0 | — |
| `--purple-20-fill` | `#e6ccff` | Purple/20 | `#e6ccff` | Purple/20 | On palette | 0 | — |
| `--purple-30` | `#d9b3ff` | Purple/30 | `#3f3966` | Purple/100 (Δ25) | Off palette | 0 | — |
| `--purple-30-fill` | `#d9b3ff` | Purple/30 | `#d9b3ff` | Purple/30 | On palette | 0 | — |
| `--purple-40` | `#cc99ff` | Purple/40 | `#cc99ff` | Purple/40 | On palette | 36 | `#a78bfa` `#9b87c9` |
| `--purple-40-fill` | `#cc99ff` | Purple/40 | `#cc99ff` | Purple/40 | On palette | 0 | — |
| `--purple-50` | `#bf80ff` | Purple/50 | `#bf80ff` | Purple/50 | On palette | 0 | — |
| `--purple-50-fill` | `#bf80ff` | Purple/50 | `#bf80ff` | Purple/50 | On palette | 0 | — |
| `--purple-60` | `#b366ff` | Purple/60 | `#b366ff` | Purple/60 | On palette | 247 | `#8b5cf6` `#a855f7` |
| `--purple-60-fill` | `#b366ff` | Purple/60 | `#b366ff` | Purple/60 | On palette | 27 | `#8b5cf6` |
| `--purple-70` | `#a64dff` | Purple/70 | `#d9b3ff` | Purple/30 | On palette | 39 | `#7c3aed` `#7b4efb` |
| `--purple-70-fill` | `#a64dff` | Purple/70 | `#a64dff` | Purple/70 | On palette | 0 | — |
| `--purple-80` | `#8033cc` | Purple/80 | `#e6ccff` | Purple/20 | On palette | 4 | `#7c3aed` `#6d28d9` |
| `--purple-80-fill` | `#8033cc` | Purple/80 | `#8033cc` | Purple/80 | On palette | 0 | — |
| `--purple-90` | `#6626a6` | Purple/90 | `#e6ccff` | Purple/20 | On palette | 10 | `#731efb` `#5b21b6` |
| `--purple-90-fill` | `#6626a6` | Purple/90 | `#6626a6` | Purple/90 | On palette | 0 | — |

### Indigo

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--indigo-05` | `#f6f7fd` | Indigo/05 | `#2b3655` | Neutral/110 | Near (≤6) | 0 | — |
| `--indigo-05-fill` | `#f6f7fd` | Indigo/05 | `#f6f7fd` | Indigo/05 | On palette | 0 | — |
| `--indigo-10` | `#f2f3fd` | Indigo/10 | `#2b3655` | Neutral/110 | Near (≤6) | 3 | `#efe9fa` |
| `--indigo-10-fill` | `#f2f3fd` | Indigo/10 | `#f2f3fd` | Indigo/10 | On palette | 0 | — |
| `--indigo-100` | `#1a1e42` | Indigo/100 | `#bfc4ed` | Indigo/30 | On palette | 6 | `#112240` `#112849` |
| `--indigo-100-fill` | `#1a1e42` | Indigo/100 | `#1a1e42` | Indigo/100 | On palette | 0 | — |
| `--indigo-20` | `#dadcf7` | Indigo/20 | `#485875` | Neutral/100 | On palette | 26 | `#ddd6fe` `#e4d9fb` |
| `--indigo-20-fill` | `#dadcf7` | Indigo/20 | `#dadcf7` | Indigo/20 | On palette | 0 | — |
| `--indigo-30` | `#bfc4ed` | Indigo/30 | `#323d60` | Neutral/110 (Δ16) | Off palette | 0 | — |
| `--indigo-30-fill` | `#bfc4ed` | Indigo/30 | `#bfc4ed` | Indigo/30 | On palette | 0 | — |
| `--indigo-40` | `#9fa6df` | Indigo/40 | `#9fa6df` | Indigo/40 | On palette | 3 | `#7fa8d4` `#7fa8d6` |
| `--indigo-40-fill` | `#9fa6df` | Indigo/40 | `#9fa6df` | Indigo/40 | On palette | 0 | — |
| `--indigo-50` | `#7a83d1` | Indigo/50 | `#7a83d1` | Indigo/50 | On palette | 1 | `#8b9de8` |
| `--indigo-50-fill` | `#7a83d1` | Indigo/50 | `#7a83d1` | Indigo/50 | On palette | 0 | — |
| `--indigo-60` | `#4f5bc4` | Indigo/60 | `#7a83d1` | Indigo/50 | On palette | 2 | `#7c5cc4` |
| `--indigo-60-fill` | `#4f5bc4` | Indigo/60 | `#4f5bc4` | Indigo/60 | On palette | 0 | — |
| `--indigo-70` | `#3945ac` | Indigo/70 | `#9fa6df` | Indigo/40 | On palette | 1 | `#1e40af` |
| `--indigo-70-fill` | `#3945ac` | Indigo/70 | `#3945ac` | Indigo/70 | On palette | 0 | — |
| `--indigo-80` | `#303988` | Indigo/80 | `#bfc4ed` | Indigo/30 | On palette | 0 | — |
| `--indigo-80-fill` | `#303988` | Indigo/80 | `#303988` | Indigo/80 | On palette | 0 | — |
| `--indigo-90` | `#272e68` | Indigo/90 | `#bfc4ed` | Indigo/30 | On palette | 0 | — |
| `--indigo-90-fill` | `#272e68` | Indigo/90 | `#272e68` | Indigo/90 | On palette | 0 | — |

### Teal

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--teal-05` | `#f8fcfc` | Teal/05 | `#264552` | Neutral/110 (Δ12) | Off palette | 0 | — |
| `--teal-05-fill` | `#f8fcfc` | Teal/05 | `#f8fcfc` | Teal/05 | On palette | 0 | — |
| `--teal-10` | `#f4fbfa` | Teal/10 | `#264552` | Neutral/110 (Δ12) | Off palette | 0 | — |
| `--teal-10-fill` | `#f4fbfa` | Teal/10 | `#f4fbfa` | Teal/10 | On palette | 0 | — |
| `--teal-100` | `#154742` | Teal/100 | `#c8eae7` | Teal/30 | On palette | 0 | — |
| `--teal-100-fill` | `#154742` | Teal/100 | `#154742` | Teal/100 | On palette | 0 | — |
| `--teal-20` | `#edf8f7` | Teal/20 | `#315d66` | Teal/90 (Δ22) | Off palette | 0 | — |
| `--teal-20-fill` | `#edf8f7` | Teal/20 | `#edf8f7` | Teal/20 | On palette | 0 | — |
| `--teal-30` | `#c8eae7` | Teal/30 | `#2c515c` | Teal/90 (Δ19) | Off palette | 0 | — |
| `--teal-30-fill` | `#c8eae7` | Teal/30 | `#c8eae7` | Teal/30 | On palette | 0 | — |
| `--teal-40` | `#9edbd5` | Teal/40 | `#9edbd5` | Teal/40 | On palette | 1 | `#7db8bc` |
| `--teal-40-fill` | `#9edbd5` | Teal/40 | `#9edbd5` | Teal/40 | On palette | 0 | — |
| `--teal-50` | `#64cec3` | Teal/50 | `#64cec3` | Teal/50 | On palette | 2 | `#6ce5e8` `#5eead4` |
| `--teal-50-fill` | `#64cec3` | Teal/50 | `#64cec3` | Teal/50 | On palette | 0 | — |
| `--teal-60` | `#31bfb0` | Teal/60 | `#31bfb0` | Teal/60 | On palette | 42 | `#14b8a6` `#43bbaa` |
| `--teal-60-fill` | `#31bfb0` | Teal/60 | `#31bfb0` | Teal/60 | On palette | 2 | `#14b8a6` |
| `--teal-70` | `#238b80` | Teal/70 | `#9edbd5` | Teal/40 | On palette | 20 | `#0d9488` `#0ea5a4` |
| `--teal-70-fill` | `#238b80` | Teal/70 | `#238b80` | Teal/70 | On palette | 0 | — |
| `--teal-80` | `#1f7a71` | Teal/80 | `#c8eae7` | Teal/30 | On palette | 0 | — |
| `--teal-80-fill` | `#1f7a71` | Teal/80 | `#1f7a71` | Teal/80 | On palette | 0 | — |
| `--teal-90` | `#1b645d` | Teal/90 | `#c8eae7` | Teal/30 | On palette | 0 | — |
| `--teal-90-fill` | `#1b645d` | Teal/90 | `#1b645d` | Teal/90 | On palette | 0 | — |

### Magenta

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--magenta-05` | `#fef6fa` | Magenta/05 | `#1a1e42` | Indigo/100 | On palette | 2 | `#fcf3fa` |
| `--magenta-05-fill` | `#fef6fa` | Magenta/05 | `#fef6fa` | Magenta/05 | On palette | 0 | — |
| `--magenta-10` | `#fde2ef` | Magenta/10 | `#402d4d` | Purple/100 (Δ19) | Off palette | 0 | — |
| `--magenta-10-fill` | `#fde2ef` | Magenta/10 | `#fde2ef` | Magenta/10 | On palette | 0 | — |
| `--magenta-100` | `#4b1136` | Magenta/100 | `#f4a9d1` | Magenta/30 | On palette | 0 | — |
| `--magenta-100-fill` | `#4b1136` | Magenta/100 | `#4b1136` | Magenta/100 | On palette | 0 | — |
| `--magenta-20` | `#f9c7e0` | Magenta/20 | `#5c345c` | Purple/100 (Δ28) | Off palette | 0 | — |
| `--magenta-20-fill` | `#f9c7e0` | Magenta/20 | `#f9c7e0` | Magenta/20 | On palette | 0 | — |
| `--magenta-30` | `#f4a9d1` | Magenta/30 | `#4b1136` | Magenta/100 | On palette | 1 | `#f9a8d4` |
| `--magenta-30-fill` | `#f4a9d1` | Magenta/30 | `#f4a9d1` | Magenta/30 | On palette | 0 | — |
| `--magenta-40` | `#ea85bd` | Magenta/40 | `#ea85bd` | Magenta/40 | On palette | 0 | — |
| `--magenta-40-fill` | `#ea85bd` | Magenta/40 | `#ea85bd` | Magenta/40 | On palette | 0 | — |
| `--magenta-50` | `#e354a7` | Magenta/50 | `#e354a7` | Magenta/50 | On palette | 103 | `#ec4899` `#e25c8a` |
| `--magenta-50-fill` | `#e354a7` | Magenta/50 | `#e354a7` | Magenta/50 | On palette | 0 | — |
| `--magenta-60` | `#e02495` | Magenta/60 | `#e02495` | Magenta/60 | On palette | 4 | `#db2777` |
| `--magenta-60-fill` | `#e02495` | Magenta/60 | `#e02495` | Magenta/60 | On palette | 0 | — |
| `--magenta-70` | `#ae1e79` | Magenta/70 | `#ea85bd` | Magenta/40 | On palette | 0 | — |
| `--magenta-70-fill` | `#ae1e79` | Magenta/70 | `#ae1e79` | Magenta/70 | On palette | 0 | — |
| `--magenta-80` | `#8e1a64` | Magenta/80 | `#f4a9d1` | Magenta/30 | On palette | 0 | — |
| `--magenta-80-fill` | `#8e1a64` | Magenta/80 | `#8e1a64` | Magenta/80 | On palette | 0 | — |
| `--magenta-90` | `#6d174e` | Magenta/90 | `#f4a9d1` | Magenta/30 | On palette | 0 | — |
| `--magenta-90-fill` | `#6d174e` | Magenta/90 | `#6d174e` | Magenta/90 | On palette | 0 | — |

### Cyan

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--cyan-05` | `#f6fcfe` | Cyan/05 | `#1b4059` | Cyan/100 (Δ16) | Off palette | 0 | — |
| `--cyan-05-fill` | `#f6fcfe` | Cyan/05 | `#f6fcfe` | Cyan/05 | On palette | 0 | — |
| `--cyan-10` | `#e4f5fb` | Cyan/10 | `#1b4059` | Cyan/100 (Δ16) | Off palette | 0 | — |
| `--cyan-10-fill` | `#e4f5fb` | Cyan/10 | `#e4f5fb` | Cyan/10 | On palette | 0 | — |
| `--cyan-100` | `#0b3f50` | Cyan/100 | `#9bd9ee` | Cyan/30 | On palette | 0 | — |
| `--cyan-100-fill` | `#0b3f50` | Cyan/100 | `#0b3f50` | Cyan/100 | On palette | 0 | — |
| `--cyan-20` | `#c6eaf6` | Cyan/20 | `#1e5571` | Cyan/90 (Δ17) | Off palette | 0 | — |
| `--cyan-20-fill` | `#c6eaf6` | Cyan/20 | `#c6eaf6` | Cyan/20 | On palette | 0 | — |
| `--cyan-30` | `#9bd9ee` | Cyan/30 | `#0d556d` | Cyan/90 | On palette | 48 | `#b2ddff` |
| `--cyan-30-fill` | `#9bd9ee` | Cyan/30 | `#9bd9ee` | Cyan/30 | On palette | 0 | — |
| `--cyan-40` | `#6cc7e5` | Cyan/40 | `#6cc7e5` | Cyan/40 | On palette | 0 | — |
| `--cyan-40-fill` | `#6cc7e5` | Cyan/40 | `#6cc7e5` | Cyan/40 | On palette | 0 | — |
| `--cyan-50` | `#2bb5e3` | Cyan/50 | `#2bb5e3` | Cyan/50 | On palette | 56 | `#0ea5e9` `#2cb0d6` |
| `--cyan-50-fill` | `#2bb5e3` | Cyan/50 | `#2bb5e3` | Cyan/50 | On palette | 0 | — |
| `--cyan-60` | `#0f91bd` | Cyan/60 | `#0f91bd` | Cyan/60 | On palette | 18 | `#1680c4` `#1c8dc9` |
| `--cyan-60-fill` | `#0f91bd` | Cyan/60 | `#0f91bd` | Cyan/60 | On palette | 0 | — |
| `--cyan-70` | `#0d7ca0` | Cyan/70 | `#6cc7e5` | Cyan/40 | On palette | 4 | `#2c6ca8` `#1575b4` |
| `--cyan-70-fill` | `#0d7ca0` | Cyan/70 | `#0d7ca0` | Cyan/70 | On palette | 0 | — |
| `--cyan-80` | `#0d6887` | Cyan/80 | `#9bd9ee` | Cyan/30 | On palette | 2 | `#14578b` |
| `--cyan-80-fill` | `#0d6887` | Cyan/80 | `#0d6887` | Cyan/80 | On palette | 0 | — |
| `--cyan-90` | `#0d556d` | Cyan/90 | `#9bd9ee` | Cyan/30 | On palette | 4 | `#134a79` |
| `--cyan-90-fill` | `#0d556d` | Cyan/90 | `#0d556d` | Cyan/90 | On palette | 0 | — |

### Lime

| Variable | Light | Light shade | Dark | Dark shade | Palette check | var() uses | Code fallback |
|---|---|---|---|---|---|---|---|
| `--lime-05` | `#fafdf7` | Lime/05 | `#2d4437` | Neutral/120 (Δ19) | Off palette | 0 | — |
| `--lime-05-fill` | `#fafdf7` | Lime/05 | `#fafdf7` | Lime/05 | On palette | 0 | — |
| `--lime-10` | `#f0f8e7` | Lime/10 | `#2d4437` | Neutral/120 (Δ19) | Off palette | 2 | `#f3f9ec` |
| `--lime-10-fill` | `#f0f8e7` | Lime/10 | `#f0f8e7` | Lime/10 | On palette | 0 | — |
| `--lime-100` | `#304715` | Lime/100 | `#c4e2a2` | Lime/30 | On palette | 0 | — |
| `--lime-100-fill` | `#304715` | Lime/100 | `#304715` | Lime/100 | On palette | 0 | — |
| `--lime-20` | `#ddeec8` | Lime/20 | `#3d5b38` | Lime/90 (Δ30) | Off palette | 0 | — |
| `--lime-20-fill` | `#ddeec8` | Lime/20 | `#ddeec8` | Lime/20 | On palette | 0 | — |
| `--lime-30` | `#c4e2a2` | Lime/30 | `#12452b` | Green/90 | On palette | 1 | `#9dc88d` |
| `--lime-30-fill` | `#c4e2a2` | Lime/30 | `#c4e2a2` | Lime/30 | On palette | 0 | — |
| `--lime-40` | `#a9d378` | Lime/40 | `#a9d378` | Lime/40 | On palette | 0 | — |
| `--lime-40-fill` | `#a9d378` | Lime/40 | `#a9d378` | Lime/40 | On palette | 0 | — |
| `--lime-50` | `#87c83c` | Lime/50 | `#87c83c` | Lime/50 | On palette | 33 | `#89c540` `#84cc16` |
| `--lime-50-fill` | `#87c83c` | Lime/50 | `#87c83c` | Lime/50 | On palette | 0 | — |
| `--lime-60` | `#659d25` | Lime/60 | `#659d25` | Lime/60 | On palette | 2 | `#5e9e1e` `#65a30d` |
| `--lime-60-fill` | `#659d25` | Lime/60 | `#659d25` | Lime/60 | On palette | 0 | — |
| `--lime-70` | `#588820` | Lime/70 | `#a9d378` | Lime/40 | On palette | 7 | `#4d8a1a` |
| `--lime-70-fill` | `#588820` | Lime/70 | `#588820` | Lime/70 | On palette | 0 | — |
| `--lime-80` | `#4a721d` | Lime/80 | `#c4e2a2` | Lime/30 | On palette | 0 | — |
| `--lime-80-fill` | `#4a721d` | Lime/80 | `#4a721d` | Lime/80 | On palette | 0 | — |
| `--lime-90` | `#40601a` | Lime/90 | `#c4e2a2` | Lime/30 | On palette | 0 | — |
| `--lime-90-fill` | `#40601a` | Lime/90 | `#40601a` | Lime/90 | On palette | 0 | — |

---

## 4. Dashboard module variables

Scoped to `.dash-root` (the Dashboard and the chart widgets). Read on `#/dashboard` in Black Final.

| Variable | Light | Light shade | Dark | Dark shade | Palette check |
|---|---|---|---|---|---|
| `--accent` | `#1d2a3e` | Neutral/130 | `#cad3e2` | Neutral/40 | Near (≤6) |
| `--ai` | `#b366ff` | Purple/60 | `#6626a6` | Purple/90 | On palette |
| `--ai-2` | `#e354a7` | Magenta/50 | `#ae1e79` | Magenta/70 | On palette |
| `--ai-border` | `#dadcf7` | Indigo/20 | `#2b3950` | Neutral/110 | On palette |
| `--ai-ink` | `#8033cc` | Purple/80 | `#d9b3ff` | Purple/30 | On palette |
| `--ai-soft` | `#f2e5ff` | Purple/10 | `#1a1e42` | Indigo/100 | On palette |
| `--ai-softer` | `#f9f6ff` | Purple/05 | `#111c2c` | Neutral/150 | Near (≤6) |
| `--bg` | `#ffffff` | White | `#07101f` | Primary (joining palette) | On palette |
| `--border` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--border-control` | `#e3e8f2` | Neutral/30 | `#172336` | Neutral/140 | On palette |
| `--border-hairline` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--border-strong` | `#cad3e2` | Neutral/40 | `#485975` | Neutral/100 | Near (≤6) |
| `--cfg-sub` | `#516381` | Neutral/90 | `#7186a8` | Neutral/60 | Near (≤6) |
| `--cfg-text` | `#1d2a3e` | Neutral/130 | `#8e9fbc` | Neutral/50 | Near (≤6) |
| `--cfg-title` | `#07101f` | Primary (joining palette) | `#cad3e2` | Neutral/40 | On palette |
| `--chart-1` | `#2474ff` | Blue/55 | `#337eff` | Blue/50 | On palette |
| `--chart-10` | `#e66300` | Orange/65 | `#ff8629` | Orange/50 | On palette |
| `--chart-2` | `#2ba66b` | Green/60 | `#37c37f` | Green/50 | On palette |
| `--chart-3` | `#ff8629` | Orange/50 | `#ffb67a` | Orange/40 | On palette |
| `--chart-4` | `#db132a` | Red/60 | `#ec5b5b` | Red/50 | On palette |
| `--chart-5` | `#6c2ed1` | Purple/80 (Δ20) | `#a855f7` | Purple/70 (Δ8) | Off palette |
| `--chart-6` | `#0f91bd` | Cyan/60 | `#2bb5e3` | Cyan/50 | On palette |
| `--chart-7` | `#e02495` | Magenta/60 | `#e354a7` | Magenta/50 | On palette |
| `--chart-8` | `#31bfb0` | Teal/60 | `#64cec3` | Teal/50 | On palette |
| `--chart-9` | `#588820` | Lime/70 | `#a9d378` | Lime/40 | On palette |
| `--chart-other` | `#9fa6df` | Indigo/40 | `#7a83d1` | Indigo/50 | On palette |
| `--dash-danger-bg` | `#fdecec` | Red/10 | `#310c0c` | Red/100 | On palette |
| `--dash-danger-dot` | `#ec5b5b` | Red/50 | `#ec5b5b` | Red/50 | On palette |
| `--dash-danger-text` | `#ac1111` | Red/70 | `#ec5b5b` | Red/50 | On palette |
| `--dash-info-bg` | `#f0f6fe` | Indigo/10 | `#2b3950` | Neutral/110 | Near (≤6) |
| `--dash-info-text` | `#2474ff` | Blue/55 | `#a3cdff` | Blue/20 | On palette |
| `--dash-primary-button-bg` | `#1d2b3e` | Neutral/130 | `#ecf1f9` | Neutral/20 | On palette |
| `--dash-primary-button-hover-bg` | `#243147` | Neutral/120 | `#f7fafc` | Neutral/10 | On palette |
| `--dash-primary-button-text` | `#ffffff` | White | `#0b1628` | Neutral/160 | On palette |
| `--dash-success-bg` | `#d4f2e3` | Green/10 | `#154748` | Teal/100 | Near (≤6) |
| `--dash-success-dot` | `#34a853` | Green/60 (Δ24) | `#36d576` | Green/50 (Δ18) | Off palette |
| `--dash-success-text` | `#228756` | Green/70 | `#2ba66b` | Green/60 | On palette |
| `--dash-text-muted` | `#7186a8` | Neutral/60 | `#7186a8` | Neutral/60 | On palette |
| `--dash-warning-bg` | `#fff3db` | Yellow/10 | `#331600` | Orange/100 | Near (≤6) |
| `--dash-warning-dot` | `#ff8629` | Orange/50 | `#ff8629` | Orange/50 | On palette |
| `--dash-warning-text` | `#994200` | Orange/80 | `#e66300` | Orange/65 | On palette |
| `--df` | `#4f5bc4` | Indigo/60 | `#7a83d1` | Indigo/50 | On palette |
| `--df-ink` | `#3945ac` | Indigo/70 | `#bfc4ed` | Indigo/30 | On palette |
| `--df-line` | `#bfc4ed` | Indigo/30 | `#303988` | Indigo/80 | On palette |
| `--df-soft` | `#f2f3fd` | Indigo/10 | `#1a1e42` | Indigo/100 | On palette |
| `--group-bg` | `#f6f9fc` | Neutral/10 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--grp-head` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--icon-hover` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--ink` | `#1d2a3e` | Neutral/130 | `#cad3e2` | Neutral/40 | Near (≤6) |
| `--ink-2` | `#516381` | Neutral/90 | `#8e9fbc` | Neutral/50 | Near (≤6) |
| `--ink-3` | `#516381` | Neutral/90 | `#6a7fa0` | Neutral/70 | Near (≤6) |
| `--inset` | `#ecf1f9` | Neutral/20 | `#172336` | Neutral/140 | On palette |
| `--label` | `#8e9fbc` | Neutral/50 | `#6a7fa0` | Neutral/70 | Near (≤6) |
| `--muted-2` | `#8e9fbc` | Neutral/50 | `#6a7fa0` | Neutral/70 | Near (≤6) |
| `--neutral` | `#516381` | Neutral/90 | `#8e9fbc` | Neutral/50 | Near (≤6) |
| `--neutral-dot` | `#8e9fbc` | Neutral/50 | `#6a7fa0` | Neutral/70 | Near (≤6) |
| `--neutral-soft` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--note-bg` | `#fffbf0` | Yellow/05 | `#4f4d39` | Lime/90 (Δ31) | Off palette |
| `--note-line` | `#ffedb3` | Yellow/20 | `#665500` | Yellow/90 | On palette |
| `--note-mark` | `#ffe48a` | Yellow/30 | `#998000` | Yellow/80 | On palette |
| `--orange` | `#e66300` | Orange/65 | `#ff8629` | Orange/50 | On palette |
| `--picker-bg` | `#f6f9fc` | Neutral/10 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--picker-ico` | `#7186a8` | Neutral/60 | `#8fa0bd` | Neutral/50 | On palette |
| `--picker-tile-border` | `#e3e8f2` | Neutral/30 | `#2b394f` | Neutral/110 | Near (≤6) |
| `--picker-tile-fill` | `#f6f9fc` | Neutral/10 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--placeholder` | `#8e9fbc` | Neutral/50 | `#6a7fa0` | Neutral/70 | Near (≤6) |
| `--primary` | `#1d2b3e` | Neutral/130 | `#ecf1f9` | Neutral/20 | On palette |
| `--primary-600` | `#1d2a3e` | Neutral/130 | `#cad3e2` | Neutral/40 | Near (≤6) |
| `--primary-700` | `#1d2b3e` | Neutral/130 | `#ecf1f9` | Neutral/20 | On palette |
| `--primary-soft` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--primary-softer` | `#f6f9fc` | Neutral/10 | `#172336` | Neutral/140 | Near (≤6) |
| `--primary-tint` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--row-hover` | `#fbfcfd` | Teal/05 | `#091323` | Primary (joining palette) | Near (≤6) |
| `--rule` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--seg-track` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--sidebar` | `#f6f9fc` | Neutral/10 | `#0b1627` | Neutral/160 | Near (≤6) |
| `--sidebar-border` | `#ecf1f9` | Neutral/20 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--sidebar-hover` | `#e3e8f2` | Neutral/30 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--strong` | `#111c2c` | Neutral/150 | `#e3e8f2` | Neutral/30 | On palette |
| `--surface` | `#ffffff` | White | `#07101f` | Primary (joining palette) | On palette |
| `--surface-2` | `#f6f9fc` | Neutral/10 | `#1d2a3e` | Neutral/130 | Near (≤6) |
| `--tile-border` | `#e3e8f2` | Neutral/30 | `#1d2a3e` | Neutral/130 | Near (≤6) |

---

## 5. Variables used in code but not defined

These names appear in the code as `var(--name, #hex)` but no theme defines them, so every theme shows the fallback hex. Either define them in the design system or replace them with a semantic variable from section 2.

| Variable | Uses | Fallback hex | Nearest shade | Palette check |
|---|---|---|---|---|
| `--ai` | 31 | `#6d28d9` | Purple/80 (Δ19) | Off palette |
| `--ai-border` | 1 | `#d9c9f5` | Purple/20 (Δ13) | Off palette |
| `--ai-ink` | 2 | `#6d28d9` | Purple/80 (Δ19) | Off palette |
| `--ai-soft` | 2 | `#f2ecfe` | Purple/10 (Δ7) | Off palette |
| `--amber` | 1 | `#b45309` | Orange/70 (Δ24) | Off palette |
| `--bar-hover` | 2 | `#f3f4f6` | Indigo/10 (Δ7) | Off palette |
| `--bar-ink` | 2 | `#64748b` | Neutral/80 (Δ10) | Off palette |
| `--bar-ink-on` | 2 | `#364658` | Neutral/110 (Δ13) | Off palette |
| `--bar-on-bg` | 1 | `#ebf5ff` | Blue/10 | Near (≤6) |
| `--bar-on-ink` | 1 | `#3d8bd0` | Cyan/50 (Δ42) | Off palette |
| `--bar-rule` | 2 | `#e5e7eb` | Neutral/30 (Δ7) | Off palette |
| `--bar-surface` | 1 | `#ffffff` | White | On palette |
| `--border-strong` | 1 | `#c9d2de` | Neutral/40 | Near (≤6) |
| `--detail-accent-border` | 2 | `#bfdbf5` | Cyan/20 (Δ15) | Off palette |
| `--fill-0` | 200 | `#364658` | Neutral/110 (Δ13) | Off palette |
| `--on-fill` | 1452 | `#ffffff` | White | On palette |
| `--portal-accent` | 6 | `#3d8bd0` | Cyan/50 (Δ42) | Off palette |
| `--portal-page-bg` | 2 | `#ffffff` | White | On palette |
| `--portal-tone-ink` | 1 | `#475467` | Neutral/100 (Δ14) | Off palette |
| `--portal-tone-line` | 1 | `#e5e7eb` | Neutral/30 (Δ7) | Off palette |
| `--portal-tone-soft` | 1 | `#eaf3fb` | Neutral/20 | Near (≤6) |
| `--portal-tone-wash` | 1 | `#f1f5f9` | Indigo/10 | Near (≤6) |
| `--row-tint` | 2 | `#ffffff` | White | On palette |
| `--slate-30` | 1 | `#cbd5e1` | Neutral/40 | Near (≤6) |
| `--slate-40` | 1 | `#b4c0cf` | Indigo/30 (Δ30) | Off palette |
| `--stroke-0` | 34 | `#a5bad0` | Indigo/40 (Δ20) | Off palette |
| `--tt-table-selected-bg` | 1 | `#f4f8fd` | Indigo/05 | Near (≤6) |
| `--tt-table-selected-stroke` | 1 | `#3d8bd0` | Cyan/50 (Δ42) | Off palette |

---

## 6. Fixed colours in code (not variables)

Hard-coded hex values written straight into components. They do **not** change with the theme (same in Blue, Black, Black Final, Light and Dark). They are listed apart so the design system does not mistake them for tokens.

Totals: **560 distinct colours**, 4161 places. Of these, 240 distinct colours (1711 places) are product UI that should move to a variable; 413 distinct colours (2450 places) are kept on purpose.

### 6.1 Product UI — to move onto variables

| Hex | Places | Nearest shade | Palette check | Main files |
|---|---|---|---|---|
| `#94a3b8` | 253 | Neutral/50 | Near (≤6) | TicketTable.tsx (13), DeploymentTopologyView.tsx (12), ReportDrawer.tsx (11), +86 more |
| `#ffffff` | 207 | White | On palette | CreateFormKit.tsx (16), ConsumableAssetDrawer.tsx (10), HardwareAssetDrawer.tsx (10), +74 more |
| `#cbd5e1` | 98 | Neutral/40 | Near (≤6) | CreateFormKit.tsx (34), FormRuleInsights.tsx (8), ComplianceRulesPage.tsx (6), +33 more |
| `#64748b` | 74 | Neutral/80 (Δ10) | Off palette | ReportDrawer.tsx (6), KnowledgeDrawer.tsx (4), ContractDrawer.tsx (3), +33 more |
| `#3d8bd0` | 73 | Cyan/50 (Δ42) | Off palette | PortalCarousel.tsx (9), PortalIconPicker.tsx (8), PortalThemePanel.tsx (7), +34 more |
| `#9ca3af` | 54 | Neutral/50 (Δ14) | Off palette | PortalIconPicker.tsx (6), ContractDrawer.tsx (5), KnowledgeDrawer.tsx (3), +22 more |
| `#0076ce` | 50 | Cyan/60 (Δ27) | Off palette | ChangeDrawer.tsx (2), CmdbDrawer.tsx (2), ConsumableAssetDrawer.tsx (2), +23 more |
| `#00a4ef` | 50 | Cyan/50 (Δ43) | Off palette | ChangeDrawer.tsx (2), CmdbDrawer.tsx (2), ConsumableAssetDrawer.tsx (2), +23 more |
| `#d83b01` | 50 | Orange/70 (Δ29) | Off palette | ChangeDrawer.tsx (2), CmdbDrawer.tsx (2), ConsumableAssetDrawer.tsx (2), +23 more |
| `#1f2937` | 49 | Neutral/130 (Δ7) | Off palette | ConsumableAssetDrawer.tsx (11), HardwareAssetDrawer.tsx (11), NonItAssetDrawer.tsx (11), +3 more |
| `#e2e8f0` | 42 | Neutral/30 | Near (≤6) | CreateFormKit.tsx (17), DescriptionInlineImage.tsx (4), FormStudio.tsx (4), +13 more |
| `#7b8fa5` | 40 | Neutral/60 (Δ10) | Off palette | FormRuleGuideV1.tsx (9), PortalThemePanel.tsx (5), portalCollectionSpecs.ts (3), +20 more |
| `#6b7280` | 40 | Neutral/80 (Δ17) | Off palette | TicketTable.tsx (5), PackageDeploymentDrawer.tsx (3), PatchDeploymentDrawer.tsx (3), +21 more |
| `#f8fafc` | 39 | Neutral/10 | Near (≤6) | CreateFormKit.tsx (15), KnowledgeArticleContent.tsx (5), DescriptionInlineImage.tsx (4), +9 more |
| `#eef2f6` | 30 | Neutral/20 | Near (≤6) | FormRuleInsights.tsx (11), FormRuleGuideV1.tsx (4), PortalControls.tsx (4), +8 more |
| `#dfe5ed` | 29 | Neutral/30 | Near (≤6) | FormRuleInsights.tsx (6), KnowledgeArticleContent.tsx (4), FormRuleGuideV1.tsx (3), +11 more |
| `#f1f5f9` | 28 | Indigo/10 | Near (≤6) | AssetDashboardView.tsx (3), PortalCanvas.tsx (2), AdminComplianceBenchmarkModule.tsx (1), +22 more |
| `#eef1f4` | 25 | Neutral/20 | Near (≤6) | ReportDrawer.tsx (8), KnowledgeDrawer.tsx (2), PackageDeploymentDrawer.tsx (2), +10 more |
| `#ebf5ff` | 19 | Blue/10 | Near (≤6) | AdminComplianceBenchmarkModule.tsx (2), FormRuleRelatedView.tsx (2), CreateFormKit.tsx (1), +14 more |
| `#e5e7eb` | 15 | Neutral/30 (Δ7) | Off palette | PortalCanvas.tsx (5), portalStyleResolver.ts (4), portalPanelSpecs.ts (2), +2 more |
| `#364658` | 13 | Neutral/110 (Δ13) | Off palette | PortalThemePanel.tsx (6), PortalCanvas.tsx (2), portalStyleResolver.ts (2), +3 more |
| `#475467` | 13 | Neutral/100 (Δ14) | Off palette | PortalCanvas.tsx (4), PortalCarousel.tsx (3), DetectedCveDrawer.tsx (2), +3 more |
| `#1d2a3e` | 13 | Neutral/130 | Near (≤6) | FormRuleGuide.tsx (7), FormRuleGuideV1.tsx (5), FormRuleRelatedView.tsx (1) |
| `#111827` | 12 | Neutral/150 | Near (≤6) | portalContrast.ts (2), AssetFields.tsx (1), CreatePatchDeployment.tsx (1), +8 more |
| `#4cb1fe` | 12 | Blue/40 (Δ21) | Off palette | TicketGroupSuggestions.tsx (10), TicketTable.tsx (2) |
| `#731efb` | 12 | Purple/80 (Δ47) | Off palette | TicketGroupSuggestions.tsx (10), TicketTable.tsx (2) |
| `#f911e3` | 12 | Magenta/60 (Δ78) | Off palette | TicketGroupSuggestions.tsx (10), TicketTable.tsx (2) |
| `#f5f7fa` | 9 | Indigo/05 | Near (≤6) | ReportDrawer.tsx (4), AssetDashboardView.tsx (1), PortalIconFrame.tsx (1), +3 more |
| `#89c540` | 9 | Lime/50 | Near (≤6) | FormRuleGuideV1.tsx (6), dashboard/components/ManageDashboards.css (2), FormRuleGuide.tsx (1) |
| `#f9fafb` | 8 | Neutral/10 | Near (≤6) | dashboard/components/ManageDashboards.css (2), AutomaticPatchDeploymentPanel.tsx (1), AutomaticPatchTestPanel.tsx (1), +4 more |
| `#e2edf5` | 7 | Neutral/30 | Near (≤6) | FormRuleInsights.tsx (2), FormRuleCommon.tsx (1), FormRuleEditor.tsx (1), +3 more |
| `#2d6ca0` | 7 | Cyan/70 (Δ32) | Off palette | FormRuleGuideV1.tsx (3), PortalTourDock.tsx (2), PortalIconPicker.tsx (1), +1 more |
| `#10122a` | 7 | Neutral/160 | Near (≤6) | Header.tsx (7) |
| `#8e9fbc` | 6 | Neutral/50 | Near (≤6) | MultiPickField.tsx (4), dashboard/components/ChartSkeleton.css (1), dashboard/components/LayoutAppearance.css (1) |
| `#fef2f2` | 6 | Orange/05 | Near (≤6) | FormRuleGuideV1.tsx (3), FormRuleGuide.tsx (2), DescriptionInlineImage.tsx (1) |
| `#f59e0b` | 6 | Yellow/60 (Δ30) | Off palette | FormRuleGuideV1.tsx (2), FormRuleGuide.tsx (1), portalCollectionSpecs.ts (1), +2 more |
| `#0f172a` | 6 | Neutral/160 | Near (≤6) | PortalThemePanel.tsx (4), KnowledgeArticleContent.tsx (1), portalStructureSpecs.ts (1) |
| `#ec4899` | 6 | Magenta/50 (Δ14) | Off palette | PortalCanvas.tsx (6) |
| `#eff6ff` | 5 | Blue/10 | Near (≤6) | AttachmentPreviewModal.tsx (1), FormRuleGuide.tsx (1), FormRuleGuideV1.tsx (1), +2 more |
| `#f6f9fc` | 5 | Neutral/10 | Near (≤6) | FormRuleGuideV1.tsx (3), dashboard/components/AddWidgetModal.css (1), portalWidgetSpec.ts (1) |
| `#101828` | 4 | Neutral/160 | Near (≤6) | FormRuleGuide.tsx (2), FormRuleGuideV1.tsx (2) |
| `#e8edf3` | 4 | Neutral/30 | Near (≤6) | FormRuleGuideV1.tsx (4) |
| `#f4f6fa` | 4 | Indigo/05 | Near (≤6) | FormRuleRelatedView.tsx (2), FormStudio.tsx (1), PortalThemePanel.tsx (1) |
| `#ef4444` | 4 | Red/50 (Δ23) | Off palette | PortalCanvas.tsx (4) |
| `#f3f7fc` | 3 | Indigo/05 | Near (≤6) | AdminComplianceBenchmarkModule.tsx (1), ComplianceRulesPage.tsx (1), CreateFormKit.tsx (1) |
| `#e6eaf0` | 3 | Neutral/30 | Near (≤6) | ReleaseStagesShowcase.tsx (2), ChangeStagesShowcase.tsx (1) |
| `#22c55e` | 3 | Green/60 (Δ31) | Off palette | CmdbListingPage.tsx (1), ProjectGanttView.tsx (1), SupportPortalAddPanel.tsx (1) |
| `#f3f4f6` | 3 | Indigo/10 (Δ7) | Off palette | dashboard/components/WidgetEmpty.css (1), IconGalleryPage.tsx (1), PortalIconPicker.tsx (1) |
| `#1e293b` | 3 | Neutral/130 | Near (≤6) | DescriptionInlineImage.tsx (1), FormRuleGuideV1.tsx (1), TicketTable.tsx (1) |
| `#f58518` | 3 | Orange/50 (Δ17) | Off palette | FormRuleGuideV1.tsx (1), PortalBoxControls.tsx (1), portalRecordFilters.ts (1) |
| `#fef3f2` | 3 | Orange/05 | Near (≤6) | FormRuleGuideV1.tsx (2), TicketTable.tsx (1) |
| `#475569` | 3 | Neutral/100 (Δ12) | Off palette | HardwareLifecycleCard.tsx (1), PortalThemePanel.tsx (1), TicketTable.tsx (1) |
| `#5a6b80` | 3 | Neutral/80 (Δ12) | Off palette | PortalCanvas.tsx (2), PortalStylePacks.tsx (1) |
| `#fde68a` | 3 | Yellow/30 | Near (≤6) | PortalCanvas.tsx (2), PortalThemePanel.tsx (1) |
| `#dc2626` | 3 | Red/60 (Δ19) | Off palette | ProjectGanttView.tsx (2), portalRecordFilters.ts (1) |
| `#92400e` | 3 | Orange/80 (Δ14) | Off palette | TicketTable.tsx (2), PortalThemePanel.tsx (1) |
| `#fcfbff` | 2 | White | Near (≤6) | AssetAiSummary.tsx (1), KnowledgeAiSummary.tsx (1) |
| `#e9eef4` | 2 | Neutral/20 | Near (≤6) | AssetDashboardView.tsx (1), TicketDashboardView.tsx (1) |
| `#fafbfc` | 2 | Teal/05 | Near (≤6) | BomDiffView.tsx (2) |
| `#eab308` | 2 | Yellow/60 (Δ20) | Off palette | CmdbListingPage.tsx (1), TicketTable.tsx (1) |
| `#f7f9fc` | 2 | Neutral/10 | Near (≤6) | ComplianceEndpointPanel.tsx (1), PortalIconPicker.tsx (1) |
| `#1f9d63` | 2 | Green/60 (Δ12) | Off palette | dashboard/components/ChartTile.tsx (1), dashboard/components/MiniPreview.tsx (1) |
| `#7c4ddb` | 2 | Purple/80 (Δ26) | Off palette | dashboard/components/ChartTile.tsx (1), vm/VmDashboardV2.tsx (1) |
| `#0e8fa0` | 2 | Cyan/70 (Δ19) | Off palette | dashboard/components/ChartTile.tsx (1), vm/VmDashboardV2.tsx (1) |
| `#4f6075` | 2 | Neutral/100 (Δ8) | Off palette | dashboard/components/ChartTile.tsx (1), vm/VmDashboardV2.tsx (1) |
| `#ff0000` | 2 | Red/60 (Δ42) | Off palette | dashboard/components/ColorPanel.css (2) |
| `#5e9e1e` | 2 | Lime/60 (Δ7) | Off palette | FormRuleGuide.tsx (1), FormRuleGuideV1.tsx (1) |
| `#fff7ed` | 2 | Orange/10 | Near (≤6) | FormRuleGuide.tsx (1), FormRuleGuideV1.tsx (1) |
| `#f0fdf4` | 2 | Teal/20 | Near (≤6) | FormRuleGuide.tsx (1), FormRuleGuideV1.tsx (1) |
| `#eef2ff` | 2 | Blue/10 | Near (≤6) | FormRuleGuide.tsx (1), FormRuleGuideV1.tsx (1) |
| `#f3f9ec` | 2 | Lime/10 | Near (≤6) | FormRuleGuide.tsx (1), FormRuleGuideV1.tsx (1) |
| `#f3f8fd` | 2 | Blue/05 | Near (≤6) | FormRuleGuide.tsx (1), FormRuleGuideV1.tsx (1) |
| `#c5d0dc` | 2 | Neutral/40 | Near (≤6) | FormRuleGuideV1.tsx (2) |
| `#fff8f7` | 2 | Red/05 | Near (≤6) | FormRuleGuideV1.tsx (2) |
| `#fca5a5` | 2 | Red/30 (Δ12) | Off palette | FormRuleGuideV1.tsx (2) |
| `#fffbeb` | 2 | Yellow/05 | Near (≤6) | PortalContrastMeter.tsx (1), PortalThemePanel.tsx (1) |
| `#e8eef6` | 2 | Neutral/20 | Near (≤6) | PortalThemePanel.tsx (2) |
| `#c2452f` | 2 | Red/65 (Δ34) | Off palette | PortalThemePanel.tsx (2) |
| `#1b2430` | 2 | Neutral/140 | Near (≤6) | PortalThemePanel.tsx (2) |
| `#e5e9f0` | 2 | Neutral/30 | Near (≤6) | TicketGroupSuggestions.tsx (2) |
| `#dcfce7` | 2 | Green/10 (Δ10) | Off palette | TicketTable.tsx (2) |
| `#4b5563` | 2 | Neutral/100 (Δ18) | Off palette | TicketTable.tsx (2) |
| `#fef3c7` | 2 | Orange/20 (Δ16) | Off palette | TicketTable.tsx (2) |
| `#fee2e2` | 2 | Magenta/10 (Δ13) | Off palette | TicketTable.tsx (2) |
| `#991b1b` | 2 | Red/70 (Δ19) | Off palette | TicketTable.tsx (2) |
| `#f4ebff` | 2 | Purple/10 | Near (≤6) | TicketTable.tsx (1), vm/VmEndpointDrawer.tsx (1) |
| `#fffaeb` | 2 | Yellow/05 | Near (≤6) | TicketTable.tsx (1), vm/VmEndpointDrawer.tsx (1) |
| `#6941c6` | 2 | Purple/80 (Δ23) | Off palette | TicketTable.tsx (1), vm/VmEndpointDrawer.tsx (1) |
| `#b54708` | 2 | Orange/80 (Δ28) | Off palette | TicketTable.tsx (1), vm/VmEndpointDrawer.tsx (1) |
| `#d92d20` | 2 | Red/65 (Δ18) | Off palette | TicketTable.tsx (2) |
| `#ea580c` | 2 | Orange/65 (Δ12) | Off palette | TicketTable.tsx (2) |
| `#16a34a` | 2 | Green/70 (Δ28) | Off palette | TicketTable.tsx (2) |
| `#eaf2fb` | 1 | Neutral/20 | Near (≤6) | AdminFormBuilder.tsx (1) |
| `#b7740a` | 1 | Yellow/80 (Δ30) | Off palette | dashboard/components/ChartTile.tsx (1) |
| `#e0483d` | 1 | Red/50 (Δ30) | Off palette | dashboard/components/ChartTile.tsx (1) |
| `#c93b7d` | 1 | Magenta/70 (Δ29) | Off palette | dashboard/components/ChartTile.tsx (1) |
| `#5d7189` | 1 | Neutral/80 | Near (≤6) | dashboard/components/ChartTile.tsx (1) |
| `#6b8600` | 1 | Lime/70 (Δ32) | Off palette | dashboard/components/ChartTile.tsx (1) |
| `#b8560f` | 1 | Orange/70 (Δ20) | Off palette | dashboard/components/ChartTile.tsx (1) |
| `#7d8ea3` | 1 | Neutral/60 (Δ12) | Off palette | dashboard/components/ChartTile.tsx (1) |
| `#ffff00` | 1 | Yellow/60 (Δ67) | Off palette | dashboard/components/ColorPanel.css (1) |
| `#00ff00` | 1 | Lime/60 (Δ101) | Off palette | dashboard/components/ColorPanel.css (1) |
| `#00ffff` | 1 | Cyan/50 (Δ74) | Off palette | dashboard/components/ColorPanel.css (1) |
| `#0000ff` | 1 | Blue/65 (Δ84) | Off palette | dashboard/components/ColorPanel.css (1) |
| `#ff00ff` | 1 | Magenta/60 (Δ106) | Off palette | dashboard/components/ColorPanel.css (1) |
| `#24344d` | 1 | Neutral/120 | Near (≤6) | dashboard/components/ColorPanel.tsx (1) |
| `#000000` | 1 | Primary (joining palette) (Δ31) | Off palette | dashboard/components/ColorPanel.tsx (1) |
| `#ececf3` | 1 | Neutral/20 | Near (≤6) | dashboard/components/LayoutAppearance.css (1) |
| `#dee5ed` | 1 | Neutral/30 | Near (≤6) | dashboard/components/ManageDashboards.css (1) |
| `#7b68ee` | 1 | Indigo/50 (Δ29) | Off palette | dashboard/components/MiniPreview.tsx (1) |
| `#2f80ed` | 1 | Blue/50 (Δ18) | Off palette | dashboard/components/MiniPreview.tsx (1) |
| `#516381` | 1 | Neutral/90 | Near (≤6) | dashboard/components/SeriesManager.css (1) |
| `#6a7fa0` | 1 | Neutral/70 | Near (≤6) | dashboard/components/SeriesManager.css (1) |
| `#f04438` | 1 | Red/50 (Δ35) | Off palette | DeploymentTopologyView.tsx (1) |
| `#fecaca` | 1 | Red/20 | Near (≤6) | DescriptionInlineImage.tsx (1) |
| `#a5bad0` | 1 | Indigo/40 (Δ20) | Off palette | FormRuleFlowView.tsx (1) |
| `#7c3aed` | 1 | Purple/80 (Δ33) | Off palette | formRuleGuideExport.tsx (1) |
| `#eaf3fb` | 1 | Neutral/20 | Near (≤6) | FormRuleGuideV1.tsx (1) |
| `#c5e1a5` | 1 | Lime/30 | Near (≤6) | FormRuleGuideV1.tsx (1) |
| `#eff6fd` | 1 | Indigo/10 | Near (≤6) | FormRuleGuideV1.tsx (1) |
| `#f5f9fd` | 1 | Blue/05 | Near (≤6) | FormRuleInsights.tsx (1) |
| `#f8d4d4` | 1 | Red/20 | Near (≤6) | FormRuleRelatedView.tsx (1) |
| `#f5faff` | 1 | Blue/05 | Near (≤6) | FormStudio.tsx (1) |
| `#e8f4fd` | 1 | Blue/10 | Near (≤6) | KnowledgeArticleContent.tsx (1) |
| `#f1f4f8` | 1 | Indigo/10 | Near (≤6) | MultiPickField.tsx (1) |
| `#ff24bd` | 1 | Magenta/60 (Δ40) | Off palette | PortalCanvas.tsx (1) |
| `#f6fef9` | 1 | Teal/10 | Near (≤6) | PortalContrastMeter.tsx (1) |
| `#f0f2f5` | 1 | Neutral/20 | Near (≤6) | PortalIconPicker.tsx (1) |
| `#8b5cf6` | 1 | Purple/70 (Δ27) | Off palette | portalRecordFilters.ts (1) |
| `#8fa9c3` | 1 | Neutral/50 (Δ9) | Off palette | PortalSectionControls.tsx (1) |
| `#d3dee9` | 1 | Indigo/20 (Δ14) | Off palette | PortalSectionControls.tsx (1) |
| `#25344b` | 1 | Neutral/120 | Near (≤6) | PortalSectionControls.tsx (1) |
| `#f2a81d` | 1 | Yellow/60 (Δ20) | Off palette | PortalThemePanel.tsx (1) |
| `#5aa7e5` | 1 | Blue/40 (Δ26) | Off palette | PortalThemePanel.tsx (1) |
| `#0f5c8c` | 1 | Cyan/80 (Δ12) | Off palette | PortalThemePanel.tsx (1) |
| `#0a4267` | 1 | Cyan/90 (Δ19) | Off palette | PortalThemePanel.tsx (1) |
| `#0b2f42` | 1 | Neutral/130 (Δ18) | Off palette | PortalThemePanel.tsx (1) |
| `#f2f8fc` | 1 | Teal/10 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#4ba3d4` | 1 | Cyan/50 (Δ32) | Off palette | PortalThemePanel.tsx (1) |
| `#2b7ba8` | 1 | Cyan/70 (Δ30) | Off palette | PortalThemePanel.tsx (1) |
| `#e6f2f9` | 1 | Cyan/10 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#07161f` | 1 | Primary (joining palette) | Near (≤6) | PortalThemePanel.tsx (1) |
| `#0e7150` | 1 | Teal/90 (Δ13) | Off palette | PortalThemePanel.tsx (1) |
| `#0a533b` | 1 | Teal/100 (Δ12) | Off palette | PortalThemePanel.tsx (1) |
| `#0d2c22` | 1 | Green/100 (Δ11) | Off palette | PortalThemePanel.tsx (1) |
| `#f4f9f6` | 1 | Teal/10 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#45b98d` | 1 | Green/40 (Δ20) | Off palette | PortalThemePanel.tsx (1) |
| `#199268` | 1 | Green/70 (Δ18) | Off palette | PortalThemePanel.tsx (1) |
| `#e6f4ec` | 1 | Green/05 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#07160f` | 1 | Green/100 (Δ14) | Off palette | PortalThemePanel.tsx (1) |
| `#2b3a8f` | 1 | Indigo/80 (Δ7) | Off palette | PortalThemePanel.tsx (1) |
| `#1e296a` | 1 | Indigo/90 (Δ9) | Off palette | PortalThemePanel.tsx (1) |
| `#14183a` | 1 | Indigo/100 (Δ8) | Off palette | PortalThemePanel.tsx (1) |
| `#f5f6fc` | 1 | Indigo/05 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#7f8ce0` | 1 | Indigo/50 (Δ15) | Off palette | PortalThemePanel.tsx (1) |
| `#4b5bbd` | 1 | Indigo/60 (Δ7) | Off palette | PortalThemePanel.tsx (1) |
| `#e8eaf9` | 1 | Neutral/20 (Δ7) | Off palette | PortalThemePanel.tsx (1) |
| `#0c0e20` | 1 | Primary (joining palette) | Near (≤6) | PortalThemePanel.tsx (1) |
| `#10306b` | 1 | Blue/90 (Δ16) | Off palette | PortalThemePanel.tsx (1) |
| `#0a2350` | 1 | Indigo/100 (Δ16) | Off palette | PortalThemePanel.tsx (1) |
| `#0b2545` | 1 | Indigo/100 (Δ15) | Off palette | PortalThemePanel.tsx (1) |
| `#f4f6fb` | 1 | Indigo/05 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#6f93d6` | 1 | Indigo/50 (Δ16) | Off palette | PortalThemePanel.tsx (1) |
| `#4a6dad` | 1 | Indigo/60 (Δ23) | Off palette | PortalThemePanel.tsx (1) |
| `#0b1020` | 1 | Primary (joining palette) | Near (≤6) | PortalThemePanel.tsx (1) |
| `#94301f` | 1 | Orange/80 (Δ31) | Off palette | PortalThemePanel.tsx (1) |
| `#3a1510` | 1 | Red/100 (Δ9) | Off palette | PortalThemePanel.tsx (1) |
| `#fcf7f6` | 1 | Red/05 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#e8806c` | 1 | Red/40 (Δ30) | Off palette | PortalThemePanel.tsx (1) |
| `#fbe9e5` | 1 | Red/10 (Δ7) | Off palette | PortalThemePanel.tsx (1) |
| `#1c0e0b` | 1 | Red/100 (Δ21) | Off palette | PortalThemePanel.tsx (1) |
| `#8a4a10` | 1 | Orange/80 (Δ16) | Off palette | PortalThemePanel.tsx (1) |
| `#63340a` | 1 | Orange/90 (Δ10) | Off palette | PortalThemePanel.tsx (1) |
| `#2a2317` | 1 | Yellow/100 (Δ23) | Off palette | PortalThemePanel.tsx (1) |
| `#faf6ef` | 1 | Orange/05 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#d29257` | 1 | Red/50 (Δ55) | Off palette | PortalThemePanel.tsx (1) |
| `#a3601f` | 1 | Orange/80 (Δ31) | Off palette | PortalThemePanel.tsx (1) |
| `#f5ead9` | 1 | Yellow/10 (Δ14) | Off palette | PortalThemePanel.tsx (1) |
| `#1a1509` | 1 | Red/100 (Δ23) | Off palette | PortalThemePanel.tsx (1) |
| `#2e3a4b` | 1 | Neutral/110 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#f6f7f9` | 1 | Indigo/05 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#9aa7b8` | 1 | Neutral/50 (Δ11) | Off palette | PortalThemePanel.tsx (1) |
| `#6b7a8e` | 1 | Neutral/70 (Δ20) | Off palette | PortalThemePanel.tsx (1) |
| `#e9edf2` | 1 | Neutral/30 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#0d1117` | 1 | Primary (joining palette) (Δ8) | Off palette | PortalThemePanel.tsx (1) |
| `#14b053` | 1 | Green/60 (Δ24) | Off palette | PortalThemePanel.tsx (1) |
| `#3ed27a` | 1 | Green/50 (Δ15) | Off palette | PortalThemePanel.tsx (1) |
| `#e8b407` | 1 | Yellow/60 (Δ21) | Off palette | PortalThemePanel.tsx (1) |
| `#f5c93b` | 1 | Yellow/50 (Δ10) | Off palette | PortalThemePanel.tsx (1) |
| `#f47c22` | 1 | Orange/50 (Δ11) | Off palette | PortalThemePanel.tsx (1) |
| `#ff9a4d` | 1 | Orange/50 (Δ36) | Off palette | PortalThemePanel.tsx (1) |
| `#ec5b5b` | 1 | Red/50 | On palette | PortalThemePanel.tsx (1) |
| `#ff7b7b` | 1 | Red/40 (Δ15) | Off palette | PortalThemePanel.tsx (1) |
| `#c84235` | 1 | Red/65 (Δ31) | Off palette | PortalThemePanel.tsx (1) |
| `#e05c4e` | 1 | Red/50 (Δ13) | Off palette | PortalThemePanel.tsx (1) |
| `#f17a73` | 1 | Red/40 (Δ23) | Off palette | PortalThemePanel.tsx (1) |
| `#ff9a93` | 1 | Red/40 (Δ16) | Off palette | PortalThemePanel.tsx (1) |
| `#05122c` | 1 | Neutral/160 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#374256` | 1 | Neutral/110 (Δ12) | Off palette | PortalThemePanel.tsx (1) |
| `#677387` | 1 | Neutral/80 (Δ13) | Off palette | PortalThemePanel.tsx (1) |
| `#94a3be` | 1 | Neutral/50 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#b6c2d5` | 1 | Indigo/30 (Δ24) | Off palette | PortalThemePanel.tsx (1) |
| `#d1dbec` | 1 | Indigo/20 (Δ11) | Off palette | PortalThemePanel.tsx (1) |
| `#2c384b` | 1 | Neutral/110 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#e6edfb` | 1 | Neutral/20 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#151e2e` | 1 | Neutral/150 | Near (≤6) | PortalThemePanel.tsx (1) |
| `#d1d5db` | 1 | Neutral/40 (Δ7) | Off palette | PortalThemePanel.tsx (1) |
| `#2f3033` | 1 | Neutral/130 (Δ18) | Off palette | portalWidgetSpec.ts (1) |
| `#98a6b6` | 1 | Neutral/50 (Δ9) | Off palette | portalWidgetSpec.ts (1) |
| `#6366f1` | 1 | Indigo/50 (Δ32) | Off palette | ProjectGanttView.tsx (1) |
| `#fb923c` | 1 | Orange/50 (Δ19) | Off palette | ProjectGanttView.tsx (1) |
| `#22a06b` | 1 | Green/60 (Δ9) | Off palette | ProjectGanttView.tsx (1) |
| `#f97316` | 1 | Orange/60 (Δ22) | Off palette | ProjectGanttView.tsx (1) |
| `#b91c1c` | 1 | Red/65 (Δ14) | Off palette | SupportPortalBuilder.tsx (1) |
| `#fce7f3` | 1 | Magenta/10 | Near (≤6) | SupportPortalBuilder.tsx (1) |
| `#fdf2f8` | 1 | Red/05 | Near (≤6) | SupportPortalBuilder.tsx (1) |
| `#2684ff` | 1 | Blue/50 (Δ13) | Off palette | TicketPropertiesPanel.tsx (1) |
| `#fee4e2` | 1 | Red/10 (Δ10) | Off palette | TicketTable.tsx (1) |
| `#912018` | 1 | Red/70 (Δ27) | Off palette | TicketTable.tsx (1) |
| `#b42318` | 1 | Red/70 (Δ18) | Off palette | TicketTable.tsx (1) |
| `#ffedd5` | 1 | Yellow/10 (Δ11) | Off palette | TicketTable.tsx (1) |
| `#c2410c` | 1 | Orange/70 (Δ23) | Off palette | TicketTable.tsx (1) |
| `#fef9c3` | 1 | Yellow/20 (Δ16) | Off palette | TicketTable.tsx (1) |
| `#a16207` | 1 | Yellow/80 (Δ30) | Off palette | TicketTable.tsx (1) |
| `#15803d` | 1 | Green/80 (Δ27) | Off palette | TicketTable.tsx (1) |
| `#374151` | 1 | Neutral/110 (Δ12) | Off palette | TicketTable.tsx (1) |
| `#a3b2c2` | 1 | Neutral/50 (Δ20) | Off palette | TicketTable.tsx (1) |
| `#10b981` | 1 | Green/60 (Δ27) | Off palette | TicketTable.tsx (1) |
| `#166534` | 1 | Green/80 (Δ12) | Off palette | TicketTable.tsx (1) |
| `#ede9fe` | 1 | Purple/10 | Near (≤6) | TicketTable.tsx (1) |
| `#5b21b6` | 1 | Purple/90 (Δ16) | Off palette | TicketTable.tsx (1) |
| `#1e40af` | 1 | Indigo/70 (Δ27) | Off palette | TicketTable.tsx (1) |
| `#98a2b3` | 1 | Neutral/50 (Δ10) | Off palette | TicketTable.tsx (1) |
| `#ca8a04` | 1 | Yellow/70 (Δ32) | Off palette | TicketTable.tsx (1) |
| `#e0eaf5` | 1 | Neutral/30 | Near (≤6) | vm/VmCveDashboard.tsx (1) |
| `#c6dbf0` | 1 | Cyan/20 (Δ15) | Off palette | vm/VmCveDashboard.tsx (1) |
| `#7fb3e3` | 1 | Cyan/40 (Δ20) | Off palette | vm/VmDashboardV2.tsx (1) |
| `#bfd9f2` | 1 | Cyan/20 (Δ17) | Off palette | vm/VmDashboardV2.tsx (1) |
| `#fbbf24` | 1 | Yellow/60 (Δ9) | Off palette | vm/VmDashboardV2.tsx (1) |
| `#f2f4f7` | 1 | Indigo/10 | Near (≤6) | vm/VmListingPages.tsx (1) |

### 6.2 Kept on purpose — not part of the palette

Agreed exceptions: colour-picker swatches (the user picks any colour), the Support Portal preview and templates (a customer's own design), the Workflow builder canvas, illustrations and logos. Vendor logos (`#0076ce`, `#00a4ef`, `#d83b01`, `#2684ff`) and the AI gradient (`#4cb1fe`, `#731efb`, `#f911e3`) are also fixed by decision.

| Hex | Places | Kind | Nearest shade | Main files |
|---|---|---|---|---|
| `#ffffff` | 11 | Colour-picker swatch | White | PortalColorPicker.tsx (5), dashboard/components/ColorPicker.css (2), EditorToolbar.tsx (2), +2 more |
| `#3d8bd0` | 9 | Colour-picker swatch | Cyan/50 (Δ42) | PortalColorPicker.tsx (5), PortalWidgetDrawer.tsx (3), EditorToolbar.tsx (1) |
| `#364658` | 7 | Colour-picker swatch | Neutral/110 (Δ13) | PortalColorPicker.tsx (7) |
| `#e5e7eb` | 7 | Colour-picker swatch | Neutral/30 (Δ7) | PortalColorPicker.tsx (6), PortalWidgetDrawer.tsx (1) |
| `#000000` | 6 | Colour-picker swatch | Primary (joining palette) (Δ31) | PortalColorPicker.tsx (5), dashboard/components/ColorPicker.tsx (1) |
| `#ff0000` | 5 | Colour-picker swatch | Red/60 (Δ42) | dashboard/components/ColorPicker.css (2), PortalColorPicker.tsx (2), EditorToolbar.tsx (1) |
| `#ffff00` | 5 | Colour-picker swatch | Yellow/60 (Δ67) | EditorToolbar.tsx (3), dashboard/components/ColorPicker.css (1), PortalColorPicker.tsx (1) |
| `#00ff00` | 4 | Colour-picker swatch | Lime/60 (Δ101) | EditorToolbar.tsx (2), dashboard/components/ColorPicker.css (1), PortalColorPicker.tsx (1) |
| `#00ffff` | 4 | Colour-picker swatch | Cyan/50 (Δ74) | EditorToolbar.tsx (2), dashboard/components/ColorPicker.css (1), PortalColorPicker.tsx (1) |
| `#dfe5ed` | 4 | Colour-picker swatch | Neutral/30 | PortalColorPicker.tsx (3), EditorToolbar.tsx (1) |
| `#0000ff` | 3 | Colour-picker swatch | Blue/65 (Δ84) | dashboard/components/ColorPicker.css (1), EditorToolbar.tsx (1), PortalColorPicker.tsx (1) |
| `#ff00ff` | 3 | Colour-picker swatch | Magenta/60 (Δ106) | dashboard/components/ColorPicker.css (1), EditorToolbar.tsx (1), PortalColorPicker.tsx (1) |
| `#9ca3af` | 3 | Colour-picker swatch | Neutral/50 (Δ14) | PortalColorPicker.tsx (3) |
| `#64748b` | 3 | Colour-picker swatch | Neutral/80 (Δ10) | PortalWidgetDrawer.tsx (2), PortalColorPicker.tsx (1) |
| `#0f172a` | 3 | Colour-picker swatch | Neutral/160 | PortalWidgetDrawer.tsx (3) |
| `#cccccc` | 2 | Colour-picker swatch | Neutral/40 (Δ22) | EditorToolbar.tsx (2) |
| `#efefef` | 2 | Colour-picker swatch | Neutral/20 (Δ10) | EditorToolbar.tsx (2) |
| `#f3f3f3` | 2 | Colour-picker swatch | Teal/20 | EditorToolbar.tsx (2) |
| `#fce5cd` | 2 | Colour-picker swatch | Orange/20 | EditorToolbar.tsx (2) |
| `#fff2cc` | 2 | Colour-picker swatch | Orange/20 (Δ15) | EditorToolbar.tsx (2) |
| `#d9ead3` | 2 | Colour-picker swatch | Lime/20 (Δ11) | EditorToolbar.tsx (2) |
| `#d0e0e3` | 2 | Colour-picker swatch | Teal/30 (Δ10) | EditorToolbar.tsx (2) |
| `#cfe2f3` | 2 | Colour-picker swatch | Cyan/20 (Δ9) | EditorToolbar.tsx (2) |
| `#d9d2e9` | 2 | Colour-picker swatch | Neutral/40 (Δ15) | EditorToolbar.tsx (2) |
| `#ead1dc` | 2 | Colour-picker swatch | Magenta/20 (Δ15) | EditorToolbar.tsx (2) |
| `#ffe599` | 2 | Colour-picker swatch | Yellow/30 (Δ15) | EditorToolbar.tsx (2) |
| `#cc0000` | 2 | Colour-picker swatch | Red/70 (Δ32) | EditorToolbar.tsx (2) |
| `#22a06b` | 2 | Colour-picker swatch | Green/60 (Δ9) | PortalColorPicker.tsx (1), PortalWidgetDrawer.tsx (1) |
| `#dc2626` | 2 | Colour-picker swatch | Red/60 (Δ19) | PortalColorPicker.tsx (2) |
| `#cbd5e1` | 2 | Colour-picker swatch | Neutral/40 | PortalColorPicker.tsx (2) |
| `#d1d5db` | 2 | Colour-picker swatch | Neutral/40 (Δ7) | PortalColorPicker.tsx (2) |
| `#f58518` | 2 | Colour-picker swatch | Orange/50 (Δ17) | PortalWidgetDrawer.tsx (2) |
| `#010203` | 1 | Colour-picker swatch | Primary (joining palette) (Δ28) | dashboard/components/RichTextEditor.tsx (1) |
| `#010204` | 1 | Colour-picker swatch | Primary (joining palette) (Δ27) | dashboard/components/RichTextEditor.tsx (1) |
| `#444444` | 1 | Colour-picker swatch | Neutral/110 (Δ25) | EditorToolbar.tsx (1) |
| `#666666` | 1 | Colour-picker swatch | Neutral/90 (Δ27) | EditorToolbar.tsx (1) |
| `#999999` | 1 | Colour-picker swatch | Neutral/50 (Δ36) | EditorToolbar.tsx (1) |
| `#ff9900` | 1 | Colour-picker swatch | Orange/60 (Δ42) | EditorToolbar.tsx (1) |
| `#9900ff` | 1 | Colour-picker swatch | Purple/80 (Δ51) | EditorToolbar.tsx (1) |
| `#f4cccc` | 1 | Colour-picker swatch | Red/20 (Δ8) | EditorToolbar.tsx (1) |
| `#ea9999` | 1 | Colour-picker swatch | Red/40 (Δ15) | EditorToolbar.tsx (1) |
| `#f9cb9c` | 1 | Colour-picker swatch | Orange/30 (Δ7) | EditorToolbar.tsx (1) |
| `#b6d7a8` | 1 | Colour-picker swatch | Lime/30 (Δ14) | EditorToolbar.tsx (1) |
| `#a2c4c9` | 1 | Colour-picker swatch | Teal/40 (Δ23) | EditorToolbar.tsx (1) |
| `#9fc5e8` | 1 | Colour-picker swatch | Cyan/30 (Δ20) | EditorToolbar.tsx (1) |
| `#b4a7d6` | 1 | Colour-picker swatch | Indigo/40 (Δ21) | EditorToolbar.tsx (1) |
| `#d5a6bd` | 1 | Colour-picker swatch | Red/30 (Δ33) | EditorToolbar.tsx (1) |
| `#e69138` | 1 | Colour-picker swatch | Orange/50 (Δ25) | EditorToolbar.tsx (1) |
| `#f1c232` | 1 | Colour-picker swatch | Yellow/60 (Δ22) | EditorToolbar.tsx (1) |
| `#6aa84f` | 1 | Colour-picker swatch | Lime/60 (Δ42) | EditorToolbar.tsx (1) |
| `#45818e` | 1 | Colour-picker swatch | Neutral/80 (Δ21) | EditorToolbar.tsx (1) |
| `#3d85c6` | 1 | Colour-picker swatch | Indigo/60 (Δ42) | EditorToolbar.tsx (1) |
| `#674ea7` | 1 | Colour-picker swatch | Indigo/60 (Δ29) | EditorToolbar.tsx (1) |
| `#a64d79` | 1 | Colour-picker swatch | Magenta/70 (Δ47) | EditorToolbar.tsx (1) |
| `#990000` | 1 | Colour-picker swatch | Red/70 (Δ19) | EditorToolbar.tsx (1) |
| `#b45f06` | 1 | Colour-picker swatch | Orange/70 (Δ24) | EditorToolbar.tsx (1) |
| `#bf9000` | 1 | Colour-picker swatch | Yellow/70 (Δ26) | EditorToolbar.tsx (1) |
| `#38761d` | 1 | Colour-picker swatch | Lime/80 (Δ18) | EditorToolbar.tsx (1) |
| `#134f5c` | 1 | Colour-picker swatch | Cyan/90 (Δ17) | EditorToolbar.tsx (1) |
| `#0b5394` | 1 | Colour-picker swatch | Cyan/80 (Δ21) | EditorToolbar.tsx (1) |
| `#351c75` | 1 | Colour-picker swatch | Purple/100 (Δ21) | EditorToolbar.tsx (1) |
| `#741b47` | 1 | Colour-picker swatch | Magenta/90 (Δ7) | EditorToolbar.tsx (1) |
| `#7b8fa5` | 1 | Colour-picker swatch | Neutral/60 (Δ10) | PortalColorPicker.tsx (1) |
| `#f7f9fc` | 1 | Colour-picker swatch | Neutral/10 | PortalColorPicker.tsx (1) |
| `#b45309` | 1 | Colour-picker swatch | Orange/70 (Δ24) | PortalColorPicker.tsx (1) |
| `#c00000` | 1 | Colour-picker swatch | Red/70 (Δ20) | PortalColorPicker.tsx (1) |
| `#f0a030` | 1 | Colour-picker swatch | Orange/50 (Δ26) | PortalColorPicker.tsx (1) |
| `#f2e23c` | 1 | Colour-picker swatch | Yellow/50 (Δ18) | PortalColorPicker.tsx (1) |
| `#8b5a2b` | 1 | Colour-picker swatch | Orange/80 (Δ43) | PortalColorPicker.tsx (1) |
| `#7cc63e` | 1 | Colour-picker swatch | Lime/50 (Δ11) | PortalColorPicker.tsx (1) |
| `#2e6b14` | 1 | Colour-picker swatch | Lime/90 (Δ18) | PortalColorPicker.tsx (1) |
| `#d924d9` | 1 | Colour-picker swatch | Magenta/60 (Δ68) | PortalColorPicker.tsx (1) |
| `#8b2ff0` | 1 | Colour-picker swatch | Purple/80 (Δ36) | PortalColorPicker.tsx (1) |
| `#4a90e2` | 1 | Colour-picker swatch | Blue/50 (Δ29) | PortalColorPicker.tsx (1) |
| `#3fe0c0` | 1 | Colour-picker swatch | Teal/60 (Δ33) | PortalColorPicker.tsx (1) |
| `#b5e86a` | 1 | Colour-picker swatch | Lime/40 (Δ21) | PortalColorPicker.tsx (1) |
| `#3f3f46` | 1 | Colour-picker swatch | Neutral/110 (Δ20) | PortalColorPicker.tsx (1) |
| `#8e8e93` | 1 | Colour-picker swatch | Neutral/60 (Δ29) | PortalColorPicker.tsx (1) |
| `#f3f4f6` | 1 | Colour-picker swatch | Indigo/10 (Δ7) | PortalColorPicker.tsx (1) |
| `#0ea5e9` | 1 | Colour-picker swatch | Cyan/50 (Δ29) | PortalColorPicker.tsx (1) |
| `#0284c7` | 1 | Colour-picker swatch | Cyan/60 (Δ13) | PortalColorPicker.tsx (1) |
| `#f5f7fa` | 1 | Colour-picker swatch | Indigo/05 | PortalColorPicker.tsx (1) |
| `#14342a` | 1 | Colour-picker swatch | Green/90 (Δ17) | PortalWidgetDrawer.tsx (1) |
| `#5f6b62` | 1 | Colour-picker swatch | Neutral/90 (Δ31) | PortalWidgetDrawer.tsx (1) |
| `#3a2410` | 1 | Colour-picker swatch | Yellow/100 (Δ16) | PortalWidgetDrawer.tsx (1) |
| `#77675a` | 1 | Colour-picker swatch | Neutral/90 (Δ39) | PortalWidgetDrawer.tsx (1) |
| `#7c3aed` | 1 | Colour-picker swatch | Purple/80 (Δ33) | PortalWidgetDrawer.tsx (1) |
| `#241548` | 1 | Colour-picker swatch | Indigo/100 (Δ10) | PortalWidgetDrawer.tsx (1) |
| `#6b6480` | 1 | Colour-picker swatch | Neutral/80 (Δ17) | PortalWidgetDrawer.tsx (1) |
| `#ef4444` | 1 | Colour-picker swatch | Red/50 (Δ23) | PortalWidgetDrawer.tsx (1) |
| `#94a3b8` | 1 | Colour-picker swatch | Neutral/50 | PortalWidgetDrawer.tsx (1) |
| `#fde68a` | 1 | Colour-picker swatch | Yellow/30 | PortalWidgetDrawer.tsx (1) |
| `#1f2937` | 16 | Comparison screens (src/compare) | Neutral/130 (Δ7) | src/compare/OldForm185.tsx (16) |
| `#dfe5ed` | 11 | Comparison screens (src/compare) | Neutral/30 | src/compare/OldForm185.tsx (7), src/compare/CompareApp.tsx (4) |
| `#9ca3af` | 11 | Comparison screens (src/compare) | Neutral/50 (Δ14) | src/compare/OldForm185.tsx (11) |
| `#64748b` | 10 | Comparison screens (src/compare) | Neutral/80 (Δ10) | src/compare/OldForm185.tsx (10) |
| `#f3f4f6` | 5 | Comparison screens (src/compare) | Indigo/10 (Δ7) | src/compare/OldForm185.tsx (4), src/compare/CompareApp.tsx (1) |
| `#3d8bd0` | 5 | Comparison screens (src/compare) | Cyan/50 (Δ42) | src/compare/CompareApp.tsx (3), src/compare/OldForm185.tsx (2) |
| `#6b7280` | 4 | Comparison screens (src/compare) | Neutral/80 (Δ17) | src/compare/CompareApp.tsx (2), src/compare/OldForm185.tsx (2) |
| `#f9fafb` | 4 | Comparison screens (src/compare) | Neutral/10 | src/compare/OldForm185.tsx (4) |
| `#111827` | 3 | Comparison screens (src/compare) | Neutral/150 | src/compare/OldForm185.tsx (3) |
| `#eef2f6` | 3 | Comparison screens (src/compare) | Neutral/20 | src/compare/OldForm185.tsx (3) |
| `#f5f7fa` | 2 | Comparison screens (src/compare) | Indigo/05 | src/compare/CompareApp.tsx (2) |
| `#2563eb` | 2 | Comparison screens (src/compare) | Blue/55 (Δ20) | src/compare/OldForm185.tsx (2) |
| `#22c55e` | 2 | Comparison screens (src/compare) | Green/60 (Δ31) | src/compare/OldForm185.tsx (2) |
| `#f1f5f9` | 2 | Comparison screens (src/compare) | Indigo/10 | src/compare/OldForm185.tsx (2) |
| `#ebf5ff` | 1 | Comparison screens (src/compare) | Blue/10 | src/compare/CompareApp.tsx (1) |
| `#2f6fae` | 1 | Comparison screens (src/compare) | Cyan/70 (Δ34) | src/compare/CompareApp.tsx (1) |
| `#f4f6fa` | 1 | Comparison screens (src/compare) | Indigo/05 | src/compare/CompareApp.tsx (1) |
| `#1d2a3e` | 1 | Comparison screens (src/compare) | Neutral/130 | src/compare/CompareApp.tsx (1) |
| `#7b8fa5` | 1 | Comparison screens (src/compare) | Neutral/60 (Δ10) | src/compare/CompareApp.tsx (1) |
| `#94a3b8` | 1 | Comparison screens (src/compare) | Neutral/50 | src/compare/CompareApp.tsx (1) |
| `#cbd5e1` | 1 | Comparison screens (src/compare) | Neutral/40 | src/compare/CompareApp.tsx (1) |
| `#eef2ff` | 1 | Comparison screens (src/compare) | Blue/10 | src/compare/OldForm185.tsx (1) |
| `#e2e8f0` | 1 | Comparison screens (src/compare) | Neutral/30 | src/compare/OldForm185.tsx (1) |
| `#eef1f4` | 1 | Comparison screens (src/compare) | Neutral/20 | src/compare/OldForm185.tsx (1) |
| `#fef2f2` | 1 | Comparison screens (src/compare) | Orange/05 | src/compare/OldForm185.tsx (1) |
| `#dc2626` | 1 | Comparison screens (src/compare) | Red/60 (Δ19) | src/compare/OldForm185.tsx (1) |
| `#7b8fa5` | 75 | Figma import (src/imports) | Neutral/60 (Δ10) | src/imports/pasted_text/collaborate-form.tsx (27), src/imports/task-form.tsx (21), src/imports/pasted_text/service-request-item.tsx (8), +5 more |
| `#dfe5ed` | 59 | Figma import (src/imports) | Neutral/30 | src/imports/DashboardCreateWidget.tsx (33), src/imports/task-form.tsx (19), src/imports/pasted_text/collaborate-form.tsx (5), +1 more |
| `#3d8bd0` | 52 | Figma import (src/imports) | Cyan/50 (Δ42) | src/imports/config-dropdowns.tsx (12), src/imports/DashboardCreateWidget.tsx (11), src/imports/task-form.tsx (11), +4 more |
| `#f9fafb` | 50 | Figma import (src/imports) | Neutral/10 | src/imports/pasted_text/collaborate-form.tsx (31), src/imports/DashboardCreateWidget.tsx (13), src/imports/task-form.tsx (6) |
| `#3279be` | 22 | Figma import (src/imports) | Indigo/60 (Δ30) | src/imports/DashboardCreateWidget.tsx (22) |
| `#f25c4e` | 20 | Figma import (src/imports) | Red/50 (Δ13) | src/imports/DashboardCreateWidget.tsx (20) |
| `#f58518` | 18 | Figma import (src/imports) | Orange/50 (Δ17) | src/imports/DashboardCreateWidget.tsx (18) |
| `#f3f4f6` | 16 | Figma import (src/imports) | Indigo/10 (Δ7) | src/imports/config-dropdowns.tsx (6), src/imports/task-form.tsx (6), src/imports/pasted_text/service-request-item.tsx (4) |
| `#6b7280` | 10 | Figma import (src/imports) | Neutral/80 (Δ17) | src/imports/config-dropdowns.tsx (6), src/imports/pasted_text/service-request-item.tsx (4) |
| `#eef2f6` | 10 | Figma import (src/imports) | Neutral/20 | src/imports/DashboardCreateWidget.tsx (10) |
| `#10122a` | 7 | Figma import (src/imports) | Neutral/160 | src/imports/DashboardCreateWidget.tsx (7) |
| `#1680c4` | 7 | Figma import (src/imports) | Cyan/60 (Δ17) | src/imports/DashboardCreateWidget.tsx (7) |
| `#89c540` | 7 | Figma import (src/imports) | Lime/50 | src/imports/DashboardCreateWidget.tsx (7) |
| `#f5bc18` | 6 | Figma import (src/imports) | Yellow/60 | src/imports/DashboardCreateWidget.tsx (6) |
| `#112240` | 4 | Figma import (src/imports) | Indigo/100 (Δ9) | src/imports/DashboardCreateWidget.tsx (4) |
| `#134a79` | 4 | Figma import (src/imports) | Cyan/90 (Δ12) | src/imports/DashboardCreateWidget.tsx (4) |
| `#1c8dc9` | 4 | Figma import (src/imports) | Cyan/60 (Δ13) | src/imports/DashboardCreateWidget.tsx (4) |
| `#2cb0d6` | 4 | Figma import (src/imports) | Cyan/50 (Δ13) | src/imports/DashboardCreateWidget.tsx (4) |
| `#43bbaa` | 4 | Figma import (src/imports) | Teal/60 (Δ18) | src/imports/DashboardCreateWidget.tsx (4) |
| `#59bc6e` | 4 | Figma import (src/imports) | Green/40 (Δ32) | src/imports/DashboardCreateWidget.tsx (4) |
| `#9b79b5` | 4 | Figma import (src/imports) | Neutral/50 (Δ39) | src/imports/DashboardCreateWidget.tsx (4) |
| `#e74c3c` | 4 | Figma import (src/imports) | Red/50 (Δ31) | src/imports/task-form.tsx (2), src/imports/task-item.tsx (2) |
| `#bd9d39` | 3 | Figma import (src/imports) | Yellow/70 (Δ57) | src/imports/DashboardCreateWidget.tsx (3) |
| `#112849` | 2 | Figma import (src/imports) | Indigo/100 (Δ10) | src/imports/DashboardCreateWidget.tsx (2) |
| `#14578b` | 2 | Figma import (src/imports) | Cyan/80 (Δ17) | src/imports/DashboardCreateWidget.tsx (2) |
| `#1575b4` | 2 | Figma import (src/imports) | Cyan/70 (Δ20) | src/imports/DashboardCreateWidget.tsx (2) |
| `#1885c6` | 2 | Figma import (src/imports) | Cyan/60 (Δ12) | src/imports/DashboardCreateWidget.tsx (2) |
| `#1f92cb` | 2 | Figma import (src/imports) | Cyan/60 (Δ16) | src/imports/DashboardCreateWidget.tsx (2) |
| `#29a9d4` | 2 | Figma import (src/imports) | Cyan/50 (Δ15) | src/imports/DashboardCreateWidget.tsx (2) |
| `#b36f59` | 2 | Figma import (src/imports) | Red/50 (Δ57) | src/imports/DashboardCreateWidget.tsx (2) |
| `#c7566b` | 2 | Figma import (src/imports) | Red/50 (Δ37) | src/imports/DashboardCreateWidget.tsx (2) |
| `#0091c2` | 2 | Figma import (src/imports) | Cyan/60 (Δ15) | src/imports/task-form.tsx (2) |
| `#1782c5` | 1 | Figma import (src/imports) | Cyan/60 (Δ15) | src/imports/DashboardCreateWidget.tsx (1) |
| `#1b8ac8` | 1 | Figma import (src/imports) | Cyan/60 (Δ12) | src/imports/DashboardCreateWidget.tsx (1) |
| `#2197cd` | 1 | Figma import (src/imports) | Cyan/60 (Δ18) | src/imports/DashboardCreateWidget.tsx (1) |
| `#29aad4` | 1 | Figma import (src/imports) | Cyan/50 (Δ15) | src/imports/DashboardCreateWidget.tsx (1) |
| `#43783c` | 1 | Figma import (src/imports) | Lime/80 (Δ31) | src/imports/DashboardCreateWidget.tsx (1) |
| `#239fad` | 1 | Figma import (src/imports) | Cyan/60 (Δ20) | src/imports/DashboardCreateWidget.tsx (1) |
| `#9ca3af` | 1 | Figma import (src/imports) | Neutral/50 (Δ14) | src/imports/pasted_text/collaborate-form.tsx (1) |
| `#f0f8ff` | 1 | Figma import (src/imports) | Blue/05 | src/imports/pasted_text/collaborate-form.tsx (1) |
| `#6ce5e8` | 1 | Figma import (src/imports) | Cyan/40 (Δ30) | src/imports/pasted_text/quick-ai-actions-1.tsx (1) |
| `#1ce5b1` | 1 | Figma import (src/imports) | Teal/60 (Δ38) | src/imports/pasted_text/quick-ai-actions-1.tsx (1) |
| `#fef2f2` | 1 | Figma import (src/imports) | Orange/05 | src/imports/pasted_text/service-request-item.tsx (1) |
| `#fafbfc` | 1 | Figma import (src/imports) | Teal/05 | src/imports/pasted_text/service-request-item.tsx (1) |
| `#f5f7fa` | 1 | Figma import (src/imports) | Indigo/05 | src/imports/task-form.tsx (1) |
| `#e5e9f0` | 15 | Illustration / icon art | Neutral/30 | FormRuleIllustrations.tsx (11), FormRuleArt.tsx (4) |
| `#ffffff` | 12 | Illustration / icon art | White | FormRuleIllustrations.tsx (5), FormRuleArt.tsx (4), ui/chart.tsx (2), +1 more |
| `#64748b` | 8 | Illustration / icon art | Neutral/80 (Δ10) | FormRuleIllustrations.tsx (7), FormRuleArt.tsx (1) |
| `#94a3b8` | 7 | Illustration / icon art | Neutral/50 | FormRuleIllustrations.tsx (5), FormRuleArt.tsx (2) |
| `#1d2a3e` | 7 | Illustration / icon art | Neutral/130 | FormRuleIllustrations.tsx (6), FormRuleArt.tsx (1) |
| `#7b8fa5` | 4 | Illustration / icon art | Neutral/60 (Δ10) | FormRuleIllustrations.tsx (2), FormRuleArt.tsx (1), noFieldRulesArt.ts (1) |
| `#364658` | 4 | Illustration / icon art | Neutral/110 (Δ13) | FormRuleIllustrations.tsx (4) |
| `#16a34a` | 4 | Illustration / icon art | Green/70 (Δ28) | FormRuleIllustrations.tsx (4) |
| `#cbd5e1` | 3 | Illustration / icon art | Neutral/40 | FormRuleArt.tsx (1), FormRuleIllustrations.tsx (1), noFieldRulesArt.ts (1) |
| `#dfe5ed` | 3 | Illustration / icon art | Neutral/30 | FormRuleIllustrations.tsx (2), noFieldRulesArt.ts (1) |
| `#f9fafb` | 3 | Illustration / icon art | Neutral/10 | FormRuleIllustrations.tsx (3) |
| `#cccccc` | 3 | Illustration / icon art | Neutral/40 (Δ22) | ui/chart.tsx (3) |
| `#f7f9fc` | 2 | Illustration / icon art | Neutral/10 | FormRuleArt.tsx (2) |
| `#3d8bd0` | 2 | Illustration / icon art | Cyan/50 (Δ42) | FormRuleArt.tsx (1), noFieldRulesArt.ts (1) |
| `#f4f6fa` | 2 | Illustration / icon art | Indigo/05 | FormRuleIllustrations.tsx (2) |
| `#eef2f6` | 2 | Illustration / icon art | Neutral/20 | FormRuleIllustrations.tsx (2) |
| `#f5a3a3` | 2 | Illustration / icon art | Red/30 (Δ14) | noFieldRulesArt.ts (2) |
| `#fff9e8` | 1 | Illustration / icon art | Orange/10 | FormRuleArt.tsx (1) |
| `#f2d58a` | 1 | Illustration / icon art | Yellow/30 (Δ15) | FormRuleArt.tsx (1) |
| `#b45309` | 1 | Illustration / icon art | Orange/70 (Δ24) | FormRuleArt.tsx (1) |
| `#475569` | 1 | Illustration / icon art | Neutral/100 (Δ12) | FormRuleArt.tsx (1) |
| `#f1f4f8` | 1 | Illustration / icon art | Indigo/10 | noFieldRulesArt.ts (1) |
| `#f8fafc` | 1 | Illustration / icon art | Neutral/10 | noFieldRulesArt.ts (1) |
| `#e2e8f0` | 1 | Illustration / icon art | Neutral/30 | noFieldRulesArt.ts (1) |
| `#ffffff` | 125 | Support Portal (customer design) | White | SupportPortalTemplateGallery.tsx (52), supportPortalData.ts (33), portalBannerTemplates.ts (19), +8 more |
| `#3d8bd0` | 105 | Support Portal (customer design) | Cyan/50 (Δ42) | SupportPortalPreview.tsx (21), PortalBannerTools.tsx (19), PortalTable.tsx (14), +11 more |
| `#364658` | 86 | Support Portal (customer design) | Neutral/110 (Δ13) | PortalCollectionRender.tsx (24), PortalBannerTools.tsx (18), SupportPortalPreview.tsx (17), +4 more |
| `#e5e7eb` | 57 | Support Portal (customer design) | Neutral/30 (Δ7) | PortalCollectionRender.tsx (20), SupportPortalPreview.tsx (10), PortalPlacedElement.tsx (8), +5 more |
| `#7b8fa5` | 55 | Support Portal (customer design) | Neutral/60 (Δ10) | PortalCollectionRender.tsx (19), SupportPortalPreview.tsx (13), PortalBannerTools.tsx (5), +6 more |
| `#64748b` | 42 | Support Portal (customer design) | Neutral/80 (Δ10) | PortalBannerTools.tsx (8), SupportPortalPreview.tsx (8), PortalCollectionRender.tsx (7), +7 more |
| `#9ca3af` | 37 | Support Portal (customer design) | Neutral/50 (Δ14) | PortalCollectionRender.tsx (11), PortalPlacedElement.tsx (8), SupportPortalPreview.tsx (5), +5 more |
| `#f1f5f9` | 32 | Support Portal (customer design) | Indigo/10 | PortalTable.tsx (7), SupportPortalPreview.tsx (7), PortalPlacedElement.tsx (4), +6 more |
| `#c3cbd6` | 26 | Support Portal (customer design) | Neutral/40 (Δ12) | PortalPlacedElement.tsx (11), SupportPortalPreview.tsx (5), PortalBannerTools.tsx (4), +3 more |
| `#dfe5ed` | 21 | Support Portal (customer design) | Neutral/30 | PortalBannerTools.tsx (7), PortalCollectionRender.tsx (4), PortalTable.tsx (2), +6 more |
| `#5b8def` | 20 | Support Portal (customer design) | Blue/40 (Δ22) | PortalElementPreview.tsx (20) |
| `#0b2545` | 18 | Support Portal (customer design) | Indigo/100 (Δ15) | supportPortalData.ts (12), portalBannerTemplates.ts (2), PortalBannerStart.tsx (1), +3 more |
| `#cbd5e1` | 17 | Support Portal (customer design) | Neutral/40 | PortalTourScenes.tsx (10), PortalBannersPanel.tsx (3), SupportPortalPreview.tsx (2), +2 more |
| `#f0f2f5` | 16 | Support Portal (customer design) | Neutral/20 | PortalCollectionRender.tsx (9), SupportPortalPreview.tsx (5), PortalPlacedElement.tsx (2) |
| `#eef2f6` | 15 | Support Portal (customer design) | Neutral/20 | PortalBannersPanel.tsx (8), PortalCollectionRender.tsx (3), PortalBannerStart.tsx (2), +2 more |
| `#f5f7fa` | 14 | Support Portal (customer design) | Indigo/05 | PortalTable.tsx (4), PortalBannerTools.tsx (3), SupportPortalTemplateGallery.tsx (3), +4 more |
| `#e2e8f0` | 12 | Support Portal (customer design) | Neutral/30 | PortalTourScenes.tsx (5), PortalBannersPanel.tsx (3), PortalTourArt.tsx (3), +1 more |
| `#94a3b8` | 12 | Support Portal (customer design) | Neutral/50 | PortalBannersPanel.tsx (7), PortalTourScenes.tsx (2), SupportPortalPreview.tsx (2), +1 more |
| `#8fb4f5` | 12 | Support Portal (customer design) | Blue/30 (Δ10) | PortalElementPreview.tsx (12) |
| `#1e293b` | 11 | Support Portal (customer design) | Neutral/130 | PortalCollectionRender.tsx (8), PortalBannersPanel.tsx (1), PortalTourScenes.tsx (1), +1 more |
| `#6b7280` | 9 | Support Portal (customer design) | Neutral/80 (Δ17) | PortalTable.tsx (4), SupportPortalPreview.tsx (3), PortalBannersPanel.tsx (1), +1 more |
| `#eaf3fb` | 9 | Support Portal (customer design) | Neutral/20 | PortalTourScenes.tsx (6), PortalCollectionRender.tsx (3) |
| `#f3f4f6` | 8 | Support Portal (customer design) | Indigo/10 (Δ7) | PortalBannerStart.tsx (2), PortalBannerTools.tsx (2), PortalBannerPicker.tsx (1), +3 more |
| `#ebf5ff` | 7 | Support Portal (customer design) | Blue/10 | PortalTable.tsx (4), PortalCollectionRender.tsx (2), SupportPortalPreview.tsx (1) |
| `#98a6b6` | 7 | Support Portal (customer design) | Neutral/50 (Δ9) | SupportPortalPreview.tsx (4), PortalCollectionRender.tsx (3) |
| `#f8fafc` | 7 | Support Portal (customer design) | Neutral/10 | PortalTourScenes.tsx (7) |
| `#93c5fd` | 7 | Support Portal (customer design) | Blue/30 (Δ14) | PortalTourScenes.tsx (6), supportPortalData.ts (1) |
| `#4f5b6d` | 6 | Support Portal (customer design) | Neutral/100 (Δ8) | portalBannerTemplates.ts (6) |
| `#475467` | 6 | Support Portal (customer design) | Neutral/100 (Δ14) | PortalPlacedElement.tsx (3), PortalCollectionRender.tsx (2), SupportPortalPreview.tsx (1) |
| `#334155` | 5 | Support Portal (customer design) | Neutral/110 (Δ8) | PortalBannersPanel.tsx (3), PortalCollectionRender.tsx (1), supportPortalData.ts (1) |
| `#f4f6fa` | 5 | Support Portal (customer design) | Indigo/05 | portalBannerTemplates.ts (2), SupportPortalPreview.tsx (2), RequesterPortalPage.tsx (1) |
| `#16233a` | 5 | Support Portal (customer design) | Neutral/140 | portalBannerTemplates.ts (2), supportPortalData.ts (2), SupportPortalTemplateGallery.tsx (1) |
| `#ef4444` | 5 | Support Portal (customer design) | Red/50 (Δ23) | PortalBannerTools.tsx (4), PortalCollectionRender.tsx (1) |
| `#2d6ca0` | 5 | Support Portal (customer design) | Cyan/70 (Δ32) | SupportPortalPreview.tsx (2), PortalTableContent.tsx (1), PortalTourScenes.tsx (1), +1 more |
| `#f59e0b` | 5 | Support Portal (customer design) | Yellow/60 (Δ30) | PortalTourScenes.tsx (4), SupportPortalPreview.tsx (1) |
| `#9aa5b4` | 4 | Support Portal (customer design) | Neutral/50 (Δ11) | PortalBannersPanel.tsx (1), PortalBannerStart.tsx (1), PortalPlacedElement.tsx (1), +1 more |
| `#f7f9fc` | 4 | Support Portal (customer design) | Neutral/10 | portalBannerTemplates.ts (2), SupportPortalTemplateGallery.tsx (2) |
| `#0f172a` | 4 | Support Portal (customer design) | Neutral/160 | SupportPortalPreview.tsx (2), PortalBannerTools.tsx (1), supportPortalData.ts (1) |
| `#54545a` | 4 | Support Portal (customer design) | Neutral/100 (Δ27) | PortalElementPreview.tsx (4) |
| `#4a4a50` | 4 | Support Portal (customer design) | Neutral/110 (Δ31) | PortalElementPreview.tsx (4) |
| `#3a3a42` | 4 | Support Portal (customer design) | Neutral/110 (Δ15) | PortalElementPreview.tsx (4) |
| `#ecfdf3` | 4 | Support Portal (customer design) | Green/05 | PortalTable.tsx (1), PortalTourScenes.tsx (1), supportPortalData.ts (1), +1 more |
| `#7c3aed` | 4 | Support Portal (customer design) | Purple/80 (Δ33) | supportPortalData.ts (2), PortalTourScenes.tsx (1), SupportPortalTemplateGallery.tsx (1) |
| `#d5e9de` | 4 | Support Portal (customer design) | Green/10 (Δ9) | SupportPortalPreview.tsx (2), supportPortalData.ts (1), SupportPortalTemplateGallery.tsx (1) |
| `#0f3327` | 4 | Support Portal (customer design) | Green/90 (Δ18) | SupportPortalTemplateGallery.tsx (2), supportPortalData.ts (1), SupportPortalPreview.tsx (1) |
| `#22a06b` | 4 | Support Portal (customer design) | Green/60 (Δ9) | SupportPortalPreview.tsx (2), supportPortalData.ts (1), SupportPortalTemplateGallery.tsx (1) |
| `#050b18` | 3 | Support Portal (customer design) | Primary (joining palette) (Δ7) | portalBannerGallery.tsx (1), PortalBannersPanel.tsx (1), SupportPortalPreview.tsx (1) |
| `#1e3a8a` | 3 | Support Portal (customer design) | Indigo/80 (Δ18) | supportPortalData.ts (2), PortalBannersPanel.tsx (1) |
| `#f5b342` | 3 | Support Portal (customer design) | Yellow/50 (Δ29) | portalBannerTemplates.ts (2), SupportPortalPreview.tsx (1) |
| `#d9e0ea` | 3 | Support Portal (customer design) | Indigo/20 (Δ13) | portalBannerTemplates.ts (1), PortalTable.tsx (1), SupportPortalPreview.tsx (1) |
| `#c3cdd9` | 3 | Support Portal (customer design) | Neutral/40 (Δ9) | PortalBannerTools.tsx (2), PortalCollectionRender.tsx (1) |
| `#fef3f2` | 3 | Support Portal (customer design) | Orange/05 | PortalBannerTools.tsx (1), supportPortalData.ts (1), SupportPortalPreview.tsx (1) |
| `#dc2626` | 3 | Support Portal (customer design) | Red/60 (Δ19) | PortalBannerTools.tsx (1), supportPortalData.ts (1), SupportPortalPreview.tsx (1) |
| `#2f6fb5` | 3 | Support Portal (customer design) | Indigo/60 (Δ32) | PortalCollectionRender.tsx (3) |
| `#5b7a99` | 3 | Support Portal (customer design) | Neutral/70 (Δ12) | PortalCollectionRender.tsx (3) |
| `#5c4a2e` | 3 | Support Portal (customer design) | Lime/90 (Δ28) | PortalElementPreview.tsx (3) |
| `#26262b` | 3 | Support Portal (customer design) | Neutral/140 (Δ15) | PortalElementPreview.tsx (3) |
| `#fef3c7` | 3 | Support Portal (customer design) | Orange/20 (Δ16) | PortalTourScenes.tsx (1), supportPortalData.ts (1), SupportPortalPreview.tsx (1) |
| `#1e7a5a` | 3 | Support Portal (customer design) | Green/70 (Δ13) | SupportPortalPreview.tsx (2), supportPortalData.ts (1) |
| `#1e3050` | 3 | Support Portal (customer design) | Neutral/120 (Δ9) | supportPortalData.ts (2), SupportPortalTemplateGallery.tsx (1) |
| `#9fb3c8` | 3 | Support Portal (customer design) | Indigo/40 (Δ23) | supportPortalData.ts (3) |
| `#22334f` | 3 | Support Portal (customer design) | Neutral/120 (Δ8) | supportPortalData.ts (3) |
| `#ffe9a8` | 2 | Support Portal (customer design) | Yellow/20 (Δ11) | portalBannerGallery.tsx (2) |
| `#5be7c4` | 2 | Support Portal (customer design) | Teal/50 (Δ25) | portalBannerGallery.tsx (2) |
| `#ede9fe` | 2 | Support Portal (customer design) | Purple/10 | portalBannerGallery.tsx (1), supportPortalData.ts (1) |
| `#3b4658` | 2 | Support Portal (customer design) | Neutral/110 (Δ16) | PortalBannersPanel.tsx (1), SupportPortalPreview.tsx (1) |
| `#2f3033` | 2 | Support Portal (customer design) | Neutral/130 (Δ18) | PortalBannersPanel.tsx (1), PortalCollectionRender.tsx (1) |
| `#07101f` | 2 | Support Portal (customer design) | Primary (joining palette) | portalBannerTemplates.ts (2) |
| `#e6f4ec` | 2 | Support Portal (customer design) | Green/05 | portalBannerTemplates.ts (1), supportPortalData.ts (1) |
| `#1e3a5f` | 2 | Support Portal (customer design) | Indigo/90 (Δ12) | portalBannerTemplates.ts (1), SupportPortalPreview.tsx (1) |
| `#fca5a5` | 2 | Support Portal (customer design) | Red/30 (Δ12) | PortalBannerTools.tsx (1), PortalTourScenes.tsx (1) |
| `#0b1b3f` | 2 | Support Portal (customer design) | Indigo/100 (Δ15) | PortalBannerTools.tsx (1), SupportPortalPreview.tsx (1) |
| `#fafbfc` | 2 | Support Portal (customer design) | Teal/05 | PortalCollectionRender.tsx (2) |
| `#f9fafb` | 2 | Support Portal (customer design) | Neutral/10 | PortalCollectionRender.tsx (1), PortalTableContent.tsx (1) |
| `#2b2b30` | 2 | Support Portal (customer design) | Neutral/130 (Δ14) | PortalElementPreview.tsx (2) |
| `#2e4257` | 2 | Support Portal (customer design) | Neutral/110 (Δ9) | PortalElementPreview.tsx (2) |
| `#4e8a63` | 2 | Support Portal (customer design) | Green/60 (Δ35) | PortalElementPreview.tsx (2) |
| `#1d4ed8` | 2 | Support Portal (customer design) | Blue/70 (Δ29) | PortalTable.tsx (1), supportPortalData.ts (1) |
| `#eff6ff` | 2 | Support Portal (customer design) | Blue/10 | PortalTable.tsx (1), PortalTourScenes.tsx (1) |
| `#fdf2f8` | 2 | Support Portal (customer design) | Red/05 | PortalTable.tsx (1), PortalTourScenes.tsx (1) |
| `#b6c2d5` | 2 | Support Portal (customer design) | Indigo/30 (Δ24) | PortalTable.tsx (2) |
| `#eef5fc` | 2 | Support Portal (customer design) | Blue/10 | PortalTourArt.tsx (2) |
| `#eef2ff` | 2 | Support Portal (customer design) | Blue/10 | PortalTourScenes.tsx (2) |
| `#fce7f3` | 2 | Support Portal (customer design) | Magenta/10 | PortalTourScenes.tsx (2) |
| `#dbeafe` | 2 | Support Portal (customer design) | Cyan/10 (Δ11) | PortalTourScenes.tsx (1), supportPortalData.ts (1) |
| `#101828` | 2 | Support Portal (customer design) | Neutral/160 | PortalTourScenes.tsx (2) |
| `#8b5cf6` | 2 | Support Portal (customer design) | Purple/70 (Δ27) | PortalTourScenes.tsx (1), SupportPortalPreview.tsx (1) |
| `#eef4ff` | 2 | Support Portal (customer design) | Blue/10 | PortalTourScenes.tsx (2) |
| `#b45309` | 2 | Support Portal (customer design) | Orange/70 (Δ24) | supportPortalData.ts (1), SupportPortalPreview.tsx (1) |
| `#f7f9fb` | 2 | Support Portal (customer design) | Neutral/10 | supportPortalData.ts (2) |
| `#1b3a2e` | 2 | Support Portal (customer design) | Green/90 (Δ11) | SupportPortalPreview.tsx (1), SupportPortalTemplateGallery.tsx (1) |
| `#eff4f8` | 2 | Support Portal (customer design) | Neutral/20 | SupportPortalPreview.tsx (1), SupportPortalTemplateGallery.tsx (1) |
| `#166049` | 2 | Support Portal (customer design) | Green/80 (Δ9) | SupportPortalPreview.tsx (2) |
| `#dfeee6` | 2 | Support Portal (customer design) | Green/10 (Δ11) | SupportPortalPreview.tsx (1), SupportPortalTemplateGallery.tsx (1) |
| `#2b1055` | 1 | Support Portal (customer design) | Purple/100 (Δ21) | portalBannerGallery.tsx (1) |
| `#7b2d8e` | 1 | Support Portal (customer design) | Purple/90 (Δ24) | portalBannerGallery.tsx (1) |
| `#f2711c` | 1 | Support Portal (customer design) | Orange/50 (Δ21) | portalBannerGallery.tsx (1) |
| `#ffc857` | 1 | Support Portal (customer design) | Yellow/50 (Δ21) | portalBannerGallery.tsx (1) |
| `#ffd37a` | 1 | Support Portal (customer design) | Yellow/40 (Δ20) | portalBannerGallery.tsx (1) |
| `#8a4b12` | 1 | Support Portal (customer design) | Orange/80 (Δ18) | portalBannerGallery.tsx (1) |
| `#fff0c2` | 1 | Support Portal (customer design) | Yellow/20 (Δ15) | portalBannerGallery.tsx (1) |
| `#06203a` | 1 | Support Portal (customer design) | Blue/100 (Δ13) | portalBannerGallery.tsx (1) |
| `#0b3c6b` | 1 | Support Portal (customer design) | Cyan/90 (Δ25) | portalBannerGallery.tsx (1) |
| `#1e6fa8` | 1 | Support Portal (customer design) | Cyan/70 (Δ17) | portalBannerGallery.tsx (1) |
| `#8fd3ff` | 1 | Support Portal (customer design) | Blue/20 (Δ20) | portalBannerGallery.tsx (1) |
| `#cdebff` | 1 | Support Portal (customer design) | Cyan/20 (Δ9) | portalBannerGallery.tsx (1) |
| `#123b63` | 1 | Support Portal (customer design) | Cyan/100 (Δ19) | portalBannerGallery.tsx (1) |
| `#2e6f9e` | 1 | Support Portal (customer design) | Cyan/70 (Δ33) | portalBannerGallery.tsx (1) |
| `#ff6b9a` | 1 | Support Portal (customer design) | Red/40 (Δ31) | portalBannerGallery.tsx (1) |
| `#ffd166` | 1 | Support Portal (customer design) | Yellow/40 (Δ8) | portalBannerGallery.tsx (1) |
| `#0e2a3b` | 1 | Support Portal (customer design) | Neutral/140 (Δ9) | portalBannerGallery.tsx (1) |
| `#2c6e7f` | 1 | Support Portal (customer design) | Teal/80 (Δ14) | portalBannerGallery.tsx (1) |
| `#9fe7f5` | 1 | Support Portal (customer design) | Cyan/30 (Δ14) | portalBannerGallery.tsx (1) |
| `#bfeaf5` | 1 | Support Portal (customer design) | Cyan/20 (Δ7) | portalBannerGallery.tsx (1) |
| `#1b4f80` | 1 | Support Portal (customer design) | Cyan/90 (Δ19) | portalBannerGallery.tsx (1) |
| `#7fb2da` | 1 | Support Portal (customer design) | Cyan/40 (Δ21) | portalBannerGallery.tsx (1) |
| `#bbd8f0` | 1 | Support Portal (customer design) | Indigo/30 (Δ20) | portalBannerGallery.tsx (1) |
| `#3b2a05` | 1 | Support Portal (customer design) | Yellow/100 (Δ8) | portalBannerGallery.tsx (1) |
| `#8a5a0b` | 1 | Support Portal (customer design) | Orange/80 (Δ24) | portalBannerGallery.tsx (1) |
| `#ffc94a` | 1 | Support Portal (customer design) | Yellow/50 (Δ8) | portalBannerGallery.tsx (1) |
| `#ffd782` | 1 | Support Portal (customer design) | Yellow/30 (Δ13) | portalBannerGallery.tsx (1) |
| `#0b2e23` | 1 | Support Portal (customer design) | Green/100 (Δ12) | portalBannerGallery.tsx (1) |
| `#146b4e` | 1 | Support Portal (customer design) | Green/80 (Δ14) | portalBannerGallery.tsx (1) |
| `#8ff0d4` | 1 | Support Portal (customer design) | Teal/40 (Δ21) | portalBannerGallery.tsx (1) |
| `#1e1b4b` | 1 | Support Portal (customer design) | Indigo/100 (Δ9) | portalBannerGallery.tsx (1) |
| `#6d5bd0` | 1 | Support Portal (customer design) | Indigo/60 (Δ30) | portalBannerGallery.tsx (1) |
| `#ddd6fe` | 1 | Support Portal (customer design) | Indigo/20 (Δ7) | portalBannerGallery.tsx (1) |
| `#cbd8e6` | 1 | Support Portal (customer design) | Neutral/40 | portalBannerGallery.tsx (1) |
| `#9bb4cc` | 1 | Support Portal (customer design) | Indigo/40 (Δ19) | portalBannerGallery.tsx (1) |
| `#000000` | 1 | Support Portal (customer design) | Primary (joining palette) (Δ31) | PortalBannersPanel.tsx (1) |
| `#12305a` | 1 | Support Portal (customer design) | Cyan/100 (Δ15) | portalBannerTemplates.ts (1) |
| `#2b8a9b` | 1 | Support Portal (customer design) | Teal/70 (Δ27) | portalBannerTemplates.ts (1) |
| `#d6e5f9` | 1 | Support Portal (customer design) | Indigo/20 (Δ9) | portalBannerTemplates.ts (1) |
| `#f3f8fe` | 1 | Support Portal (customer design) | Blue/05 | portalBannerTemplates.ts (1) |
| `#fdeeec` | 1 | Support Portal (customer design) | Red/10 | portalBannerTemplates.ts (1) |
| `#c2452f` | 1 | Support Portal (customer design) | Red/65 (Δ34) | portalBannerTemplates.ts (1) |
| `#e59a8b` | 1 | Support Portal (customer design) | Red/40 (Δ16) | portalBannerTemplates.ts (1) |
| `#6b5450` | 1 | Support Portal (customer design) | Neutral/100 (Δ37) | portalBannerTemplates.ts (1) |
| `#0e7150` | 1 | Support Portal (customer design) | Teal/90 (Δ13) | portalBannerTemplates.ts (1) |
| `#7ac5a2` | 1 | Support Portal (customer design) | Green/30 (Δ19) | portalBannerTemplates.ts (1) |
| `#0d2c22` | 1 | Support Portal (customer design) | Green/100 (Δ11) | portalBannerTemplates.ts (1) |
| `#4c6459` | 1 | Support Portal (customer design) | Neutral/100 (Δ28) | portalBannerTemplates.ts (1) |
| `#edf2f8` | 1 | Support Portal (customer design) | Neutral/20 | portalBannerTemplates.ts (1) |
| `#516381` | 1 | Support Portal (customer design) | Neutral/90 | portalBannerTemplates.ts (1) |
| `#9aa9c0` | 1 | Support Portal (customer design) | Neutral/50 (Δ11) | portalBannerTemplates.ts (1) |
| `#f3f5f8` | 1 | Support Portal (customer design) | Indigo/10 | portalBannerTemplates.ts (1) |
| `#1b4fb5` | 1 | Support Portal (customer design) | Indigo/70 (Δ30) | portalBannerTemplates.ts (1) |
| `#2f6edd` | 1 | Support Portal (customer design) | Blue/55 (Δ34) | portalBannerTemplates.ts (1) |
| `#0d1b2e` | 1 | Support Portal (customer design) | Neutral/150 | portalBannerTemplates.ts (1) |
| `#3438a5` | 1 | Support Portal (customer design) | Indigo/70 (Δ13) | portalBannerTemplates.ts (1) |
| `#f5f0e8` | 1 | Support Portal (customer design) | Lime/10 (Δ8) | portalBannerTemplates.ts (1) |
| `#1f2937` | 1 | Support Portal (customer design) | Neutral/130 (Δ7) | portalBannerTemplates.ts (1) |
| `#0f2c6b` | 1 | Support Portal (customer design) | Blue/90 (Δ15) | portalBannerTemplates.ts (1) |
| `#3d6fd8` | 1 | Support Portal (customer design) | Indigo/60 (Δ20) | portalBannerTemplates.ts (1) |
| `#132a4c` | 1 | Support Portal (customer design) | Indigo/100 (Δ12) | portalBannerTemplates.ts (1) |
| `#1d3a63` | 1 | Support Portal (customer design) | Indigo/90 (Δ12) | portalBannerTemplates.ts (1) |
| `#dce6f2` | 1 | Support Portal (customer design) | Neutral/30 (Δ7) | PortalBannerTools.tsx (1) |
| `#e6eaf0` | 1 | Support Portal (customer design) | Neutral/30 | PortalBannerTools.tsx (1) |
| `#eef1f5` | 1 | Support Portal (customer design) | Neutral/20 | PortalBannerTools.tsx (1) |
| `#f5f9fe` | 1 | Support Portal (customer design) | Blue/05 | PortalBannerTools.tsx (1) |
| `#f1f4f8` | 1 | Support Portal (customer design) | Indigo/10 | PortalCollectionRender.tsx (1) |
| `#e9edf2` | 1 | Support Portal (customer design) | Neutral/30 | PortalCollectionRender.tsx (1) |
| `#f6f9fc` | 1 | Support Portal (customer design) | Neutral/10 | PortalCollectionRender.tsx (1) |
| `#3c3c42` | 1 | Support Portal (customer design) | Neutral/110 (Δ17) | PortalElementPreview.tsx (1) |
| `#77777e` | 1 | Support Portal (customer design) | Neutral/80 (Δ29) | PortalElementPreview.tsx (1) |
| `#2f5741` | 1 | Support Portal (customer design) | Green/80 (Δ20) | PortalElementPreview.tsx (1) |
| `#5a3234` | 1 | Support Portal (customer design) | Magenta/100 (Δ33) | PortalElementPreview.tsx (1) |
| `#8a7a45` | 1 | Support Portal (customer design) | Lime/60 (Δ37) | PortalElementPreview.tsx (1) |
| `#43434a` | 1 | Support Portal (customer design) | Neutral/110 (Δ24) | PortalElementPreview.tsx (1) |
| `#33333a` | 1 | Support Portal (customer design) | Neutral/120 (Δ15) | PortalElementPreview.tsx (1) |
| `#6a6a72` | 1 | Support Portal (customer design) | Neutral/90 (Δ25) | PortalElementPreview.tsx (1) |
| `#4a4a52` | 1 | Support Portal (customer design) | Neutral/110 (Δ31) | PortalElementPreview.tsx (1) |
| `#2f2f36` | 1 | Support Portal (customer design) | Neutral/130 (Δ18) | PortalElementPreview.tsx (1) |
| `#1c1c1f` | 1 | Support Portal (customer design) | Neutral/150 (Δ13) | PortalElementPreview.tsx (1) |
| `#3a3a3e` | 1 | Support Portal (customer design) | Neutral/110 (Δ18) | PortalElementPreview.tsx (1) |
| `#232326` | 1 | Support Portal (customer design) | Neutral/140 (Δ16) | PortalElementPreview.tsx (1) |
| `#e8ecf1` | 1 | Support Portal (customer design) | Neutral/30 | PortalTable.tsx (1) |
| `#92400e` | 1 | Support Portal (customer design) | Orange/80 (Δ14) | PortalTable.tsx (1) |
| `#c2410c` | 1 | Support Portal (customer design) | Orange/70 (Δ23) | PortalTable.tsx (1) |
| `#a16207` | 1 | Support Portal (customer design) | Yellow/80 (Δ30) | PortalTable.tsx (1) |
| `#15803d` | 1 | Support Portal (customer design) | Green/80 (Δ27) | PortalTable.tsx (1) |
| `#6d28d9` | 1 | Support Portal (customer design) | Purple/80 (Δ19) | PortalTable.tsx (1) |
| `#be185d` | 1 | Support Portal (customer design) | Magenta/70 (Δ28) | PortalTable.tsx (1) |
| `#b91c1c` | 1 | Support Portal (customer design) | Red/65 (Δ14) | PortalTable.tsx (1) |
| `#f5efe9` | 1 | Support Portal (customer design) | Red/10 (Δ8) | PortalTable.tsx (1) |
| `#fff1e7` | 1 | Support Portal (customer design) | Orange/10 | PortalTable.tsx (1) |
| `#fef7e0` | 1 | Support Portal (customer design) | Yellow/10 | PortalTable.tsx (1) |
| `#f5f0ff` | 1 | Support Portal (customer design) | Indigo/10 | PortalTable.tsx (1) |
| `#fef2f2` | 1 | Support Portal (customer design) | Orange/05 | PortalTable.tsx (1) |
| `#e4eaf1` | 1 | Support Portal (customer design) | Neutral/30 | PortalTable.tsx (1) |
| `#dceaf7` | 1 | Support Portal (customer design) | Neutral/30 (Δ7) | PortalTourArt.tsx (1) |
| `#ecfdf5` | 1 | Support Portal (customer design) | Green/05 | PortalTourScenes.tsx (1) |
| `#d1fae5` | 1 | Support Portal (customer design) | Green/10 (Δ8) | PortalTourScenes.tsx (1) |
| `#fff7ed` | 1 | Support Portal (customer design) | Orange/10 | PortalTourScenes.tsx (1) |
| `#2f6fb0` | 1 | Support Portal (customer design) | Cyan/70 (Δ34) | PortalTourScenes.tsx (1) |
| `#fcd34d` | 1 | Support Portal (customer design) | Yellow/50 (Δ11) | PortalTourScenes.tsx (1) |
| `#86efac` | 1 | Support Portal (customer design) | Green/30 (Δ23) | PortalTourScenes.tsx (1) |
| `#5a6b81` | 1 | Support Portal (customer design) | Neutral/80 (Δ11) | supportPortalData.ts (1) |
| `#134e4a` | 1 | Support Portal (customer design) | Teal/100 (Δ8) | supportPortalData.ts (1) |
| `#3730a3` | 1 | Support Portal (customer design) | Indigo/70 (Δ21) | supportPortalData.ts (1) |
| `#831843` | 1 | Support Portal (customer design) | Magenta/90 (Δ22) | supportPortalData.ts (1) |
| `#7c2d12` | 1 | Support Portal (customer design) | Orange/90 (Δ22) | supportPortalData.ts (1) |
| `#fbbf24` | 1 | Support Portal (customer design) | Yellow/60 (Δ9) | supportPortalData.ts (1) |
| `#3a2a0a` | 1 | Support Portal (customer design) | Yellow/100 (Δ10) | supportPortalData.ts (1) |
| `#12325a` | 1 | Support Portal (customer design) | Cyan/100 (Δ13) | supportPortalData.ts (1) |
| `#c4b5fd` | 1 | Support Portal (customer design) | Purple/30 (Δ21) | supportPortalData.ts (1) |
| `#2b2350` | 1 | Support Portal (customer design) | Neutral/120 (Δ14) | supportPortalData.ts (1) |
| `#4ade80` | 1 | Support Portal (customer design) | Green/40 (Δ17) | supportPortalData.ts (1) |
| `#12351f` | 1 | Support Portal (customer design) | Green/90 (Δ16) | supportPortalData.ts (1) |
| `#f87171` | 1 | Support Portal (customer design) | Red/50 (Δ22) | supportPortalData.ts (1) |
| `#3a1717` | 1 | Support Portal (customer design) | Red/100 (Δ11) | supportPortalData.ts (1) |
| `#f4f7fb` | 1 | Support Portal (customer design) | Indigo/05 | supportPortalData.ts (1) |
| `#0f2847` | 1 | Support Portal (customer design) | Indigo/100 (Δ11) | supportPortalData.ts (1) |
| `#16325b` | 1 | Support Portal (customer design) | Cyan/100 (Δ13) | supportPortalData.ts (1) |
| `#12233f` | 1 | Support Portal (customer design) | Indigo/100 (Δ8) | supportPortalData.ts (1) |
| `#eaf1fa` | 1 | Support Portal (customer design) | Neutral/20 | supportPortalData.ts (1) |
| `#eef3fa` | 1 | Support Portal (customer design) | Neutral/20 | supportPortalData.ts (1) |
| `#0c2f24` | 1 | Support Portal (customer design) | Green/100 (Δ13) | supportPortalData.ts (1) |
| `#1f6fd0` | 1 | Support Portal (customer design) | Cyan/60 (Δ34) | supportPortalData.ts (1) |
| `#f5f1e8` | 1 | Support Portal (customer design) | Lime/10 (Δ7) | supportPortalData.ts (1) |
| `#3b2a1a` | 1 | Support Portal (customer design) | Yellow/100 (Δ26) | supportPortalData.ts (1) |
| `#274472` | 1 | Support Portal (customer design) | Indigo/90 (Δ22) | supportPortalData.ts (1) |
| `#152a4a` | 1 | Support Portal (customer design) | Neutral/130 (Δ12) | supportPortalData.ts (1) |
| `#188df8` | 1 | Support Portal (customer design) | Blue/55 (Δ25) | SupportPortalPreview.tsx (1) |
| `#e11d48` | 1 | Support Portal (customer design) | Red/60 (Δ30) | SupportPortalPreview.tsx (1) |
| `#c4e1d3` | 1 | Support Portal (customer design) | Neutral/40 (Δ15) | SupportPortalPreview.tsx (1) |
| `#f0c6a8` | 1 | Support Portal (customer design) | Orange/30 (Δ15) | SupportPortalPreview.tsx (1) |
| `#e0a783` | 1 | Support Portal (customer design) | Orange/40 (Δ31) | SupportPortalPreview.tsx (1) |
| `#d98c6a` | 1 | Support Portal (customer design) | Red/40 (Δ32) | SupportPortalPreview.tsx (1) |
| `#b4593a` | 1 | Support Portal (customer design) | Red/65 (Δ54) | SupportPortalPreview.tsx (1) |
| `#a6beb2` | 1 | Support Portal (customer design) | Neutral/50 (Δ30) | SupportPortalPreview.tsx (1) |
| `#a9bcb2` | 1 | Support Portal (customer design) | Neutral/50 (Δ28) | SupportPortalPreview.tsx (1) |
| `#4e93c9` | 1 | Support Portal (customer design) | Indigo/50 (Δ44) | SupportPortalPreview.tsx (1) |
| `#2e6fa8` | 1 | Support Portal (customer design) | Cyan/70 (Δ33) | SupportPortalPreview.tsx (1) |
| `#d9a84c` | 1 | Support Portal (customer design) | Yellow/50 (Δ40) | SupportPortalPreview.tsx (1) |
| `#f58518` | 1 | Support Portal (customer design) | Orange/50 (Δ17) | SupportPortalPreview.tsx (1) |
| `#0ea5e9` | 1 | Support Portal (customer design) | Cyan/50 (Δ29) | SupportPortalPreview.tsx (1) |
| `#6366f1` | 1 | Support Portal (customer design) | Indigo/50 (Δ32) | SupportPortalPreview.tsx (1) |
| `#14b8a6` | 1 | Support Portal (customer design) | Teal/60 (Δ29) | SupportPortalPreview.tsx (1) |
| `#eef7f2` | 1 | Support Portal (customer design) | Green/05 | SupportPortalPreview.tsx (1) |
| `#e2f0e9` | 1 | Support Portal (customer design) | Neutral/30 (Δ9) | SupportPortalPreview.tsx (1) |
| `#e6e6e6` | 1 | Support Portal (customer design) | Neutral/30 (Δ12) | SupportPortalPreview.tsx (1) |
| `#e4eaf0` | 1 | Support Portal (customer design) | Neutral/30 | SupportPortalPreview.tsx (1) |
| `#5a6b80` | 1 | Support Portal (customer design) | Neutral/80 (Δ12) | SupportPortalPreview.tsx (1) |
| `#d8dee7` | 1 | Support Portal (customer design) | Indigo/20 (Δ16) | SupportPortalTemplateGallery.tsx (1) |
| `#eaeef3` | 1 | Support Portal (customer design) | Neutral/20 | SupportPortalTemplateGallery.tsx (1) |
| `#d1d5db` | 1 | Support Portal (customer design) | Neutral/40 (Δ7) | SupportPortalTemplateGallery.tsx (1) |
| `#fcfdfe` | 1 | Support Portal (customer design) | White | SupportPortalTemplateGallery.tsx (1) |
| `#ffffff` | 108 | Workflow builder canvas | White | workflow/linear/LinearBuilder.tsx (68), workflow/linear/linear.css (40) |
| `#dfe5ed` | 47 | Workflow builder canvas | Neutral/30 | workflow/linear/linear.css (35), workflow/linear/LinearBuilder.tsx (12) |
| `#7b8fa5` | 42 | Workflow builder canvas | Neutral/60 (Δ10) | workflow/linear/linear.css (22), workflow/linear/LinearBuilder.tsx (20) |
| `#3d8bd0` | 37 | Workflow builder canvas | Cyan/50 (Δ42) | workflow/linear/linear.css (19), workflow/linear/LinearBuilder.tsx (18) |
| `#1d2a3e` | 23 | Workflow builder canvas | Neutral/130 | workflow/linear/linear.css (13), workflow/linear/LinearBuilder.tsx (10) |
| `#8e9fbc` | 17 | Workflow builder canvas | Neutral/50 | workflow/linear/LinearBuilder.tsx (15), workflow/linear/linear.css (2) |
| `#cbd5e1` | 16 | Workflow builder canvas | Neutral/40 | workflow/linear/LinearBuilder.tsx (9), workflow/linear/linear.css (7) |
| `#f6f9fc` | 14 | Workflow builder canvas | Neutral/10 | workflow/linear/LinearBuilder.tsx (9), workflow/linear/linear.css (5) |
| `#ecf1f9` | 13 | Workflow builder canvas | Neutral/20 | workflow/linear/LinearBuilder.tsx (9), workflow/linear/linear.css (4) |
| `#f9fafb` | 10 | Workflow builder canvas | Neutral/10 | workflow/linear/LinearBuilder.tsx (7), workflow/linear/linear.css (3) |
| `#eef2f6` | 9 | Workflow builder canvas | Neutral/20 | workflow/linear/linear.css (9) |
| `#9ca3af` | 8 | Workflow builder canvas | Neutral/50 (Δ14) | workflow/linear/LinearBuilder.tsx (6), workflow/linear/linear.css (2) |
| `#516381` | 7 | Workflow builder canvas | Neutral/90 | workflow/linear/LinearBuilder.tsx (7) |
| `#e2e8f0` | 6 | Workflow builder canvas | Neutral/30 | workflow/linear/LinearBuilder.tsx (5), workflow/linear/linear.css (1) |
| `#e3e8f2` | 5 | Workflow builder canvas | Neutral/30 | workflow/linear/linear.css (5) |
| `#f8fafc` | 5 | Workflow builder canvas | Neutral/10 | workflow/linear/LinearBuilder.tsx (4), workflow/linear/linear.css (1) |
| `#000000` | 5 | Workflow builder canvas | Primary (joining palette) (Δ31) | workflow/linear/LinearBuilder.tsx (5) |
| `#f7f9fb` | 4 | Workflow builder canvas | Neutral/10 | workflow/linear/linear.css (2), workflow/linear/LinearBuilder.tsx (2) |
| `#f25c4e` | 4 | Workflow builder canvas | Red/50 (Δ13) | workflow/linear/linear.css (4) |
| `#7186a8` | 4 | Workflow builder canvas | Neutral/60 | workflow/linear/linear.css (3), workflow/linear/LinearBuilder.tsx (1) |
| `#cbd5df` | 4 | Workflow builder canvas | Neutral/40 | workflow/linear/linear.css (4) |
| `#f59e0b` | 4 | Workflow builder canvas | Yellow/60 (Δ30) | workflow/linear/LinearBuilder.tsx (4) |
| `#f1f4f8` | 3 | Workflow builder canvas | Indigo/10 | workflow/linear/LinearBuilder.tsx (3) |
| `#e8eef5` | 3 | Workflow builder canvas | Neutral/20 | workflow/linear/LinearBuilder.tsx (3) |
| `#ffff00` | 3 | Workflow builder canvas | Yellow/60 (Δ67) | workflow/linear/LinearBuilder.tsx (3) |
| `#e5484d` | 3 | Workflow builder canvas | Red/50 (Δ19) | workflow/linear/LinearBuilder.tsx (3) |
| `#14212d` | 2 | Workflow builder canvas | Neutral/150 | workflow/linear/linear.css (2) |
| `#e8ecf1` | 2 | Workflow builder canvas | Neutral/30 | workflow/linear/linear.css (2) |
| `#f2f5f9` | 2 | Workflow builder canvas | Indigo/10 | workflow/linear/linear.css (2) |
| `#ec5b5b` | 2 | Workflow builder canvas | Red/50 | workflow/linear/linear.css (2) |
| `#f1f5f9` | 2 | Workflow builder canvas | Indigo/10 | workflow/linear/linear.css (2) |
| `#ebf5ff` | 2 | Workflow builder canvas | Blue/10 | workflow/linear/linear.css (1), workflow/linear/LinearBuilder.tsx (1) |
| `#64748b` | 2 | Workflow builder canvas | Neutral/80 (Δ10) | workflow/linear/linear.css (1), workflow/linear/LinearBuilder.tsx (1) |
| `#cccccc` | 2 | Workflow builder canvas | Neutral/40 (Δ22) | workflow/linear/LinearBuilder.tsx (2) |
| `#efefef` | 2 | Workflow builder canvas | Neutral/20 (Δ10) | workflow/linear/LinearBuilder.tsx (2) |
| `#f3f3f3` | 2 | Workflow builder canvas | Teal/20 | workflow/linear/LinearBuilder.tsx (2) |
| `#00ff00` | 2 | Workflow builder canvas | Lime/60 (Δ101) | workflow/linear/LinearBuilder.tsx (2) |
| `#00ffff` | 2 | Workflow builder canvas | Cyan/50 (Δ74) | workflow/linear/LinearBuilder.tsx (2) |
| `#fce5cd` | 2 | Workflow builder canvas | Orange/20 | workflow/linear/LinearBuilder.tsx (2) |
| `#fff2cc` | 2 | Workflow builder canvas | Orange/20 (Δ15) | workflow/linear/LinearBuilder.tsx (2) |
| `#d9ead3` | 2 | Workflow builder canvas | Lime/20 (Δ11) | workflow/linear/LinearBuilder.tsx (2) |
| `#d0e0e3` | 2 | Workflow builder canvas | Teal/30 (Δ10) | workflow/linear/LinearBuilder.tsx (2) |
| `#cfe2f3` | 2 | Workflow builder canvas | Cyan/20 (Δ9) | workflow/linear/LinearBuilder.tsx (2) |
| `#d9d2e9` | 2 | Workflow builder canvas | Neutral/40 (Δ15) | workflow/linear/LinearBuilder.tsx (2) |
| `#ead1dc` | 2 | Workflow builder canvas | Magenta/20 (Δ15) | workflow/linear/LinearBuilder.tsx (2) |
| `#ffe599` | 2 | Workflow builder canvas | Yellow/30 (Δ15) | workflow/linear/LinearBuilder.tsx (2) |
| `#cc0000` | 2 | Workflow builder canvas | Red/70 (Δ32) | workflow/linear/LinearBuilder.tsx (2) |
| `#f3f4f6` | 2 | Workflow builder canvas | Indigo/10 (Δ7) | workflow/linear/LinearBuilder.tsx (2) |
| `#f3f6f9` | 2 | Workflow builder canvas | Indigo/10 | workflow/linear/LinearBuilder.tsx (2) |
| `#d97757` | 2 | Workflow builder canvas | Red/50 (Δ28) | workflow/linear/LinearBuilder.tsx (2) |
| `#e89b82` | 2 | Workflow builder canvas | Red/40 (Δ17) | workflow/linear/LinearBuilder.tsx (2) |
| `#5b6cff` | 2 | Workflow builder canvas | Blue/50 (Δ40) | workflow/linear/LinearBuilder.tsx (2) |
| `#7c89ff` | 2 | Workflow builder canvas | Blue/40 (Δ27) | workflow/linear/LinearBuilder.tsx (2) |
| `#d8e0ea` | 1 | Workflow builder canvas | Indigo/20 (Δ13) | workflow/linear/linear.css (1) |
| `#3279ba` | 1 | Workflow builder canvas | Cyan/60 (Δ35) | workflow/linear/linear.css (1) |
| `#f5bc18` | 1 | Workflow builder canvas | Yellow/60 | workflow/linear/linear.css (1) |
| `#fef2f2` | 1 | Workflow builder canvas | Orange/05 | workflow/linear/linear.css (1) |
| `#eef2f7` | 1 | Workflow builder canvas | Neutral/20 | workflow/linear/linear.css (1) |
| `#f6f1fe` | 1 | Workflow builder canvas | Indigo/10 | workflow/linear/linear.css (1) |
| `#dccdf8` | 1 | Workflow builder canvas | Purple/20 (Δ10) | workflow/linear/linear.css (1) |
| `#fef5ea` | 1 | Workflow builder canvas | Orange/10 | workflow/linear/linear.css (1) |
| `#f3d2a6` | 1 | Workflow builder canvas | Orange/30 (Δ12) | workflow/linear/linear.css (1) |
| `#2a2a32` | 1 | Workflow builder canvas | Neutral/130 (Δ13) | workflow/linear/linear.css (1) |
| `#1f1f25` | 1 | Workflow builder canvas | Neutral/150 (Δ14) | workflow/linear/linear.css (1) |
| `#b4c0cd` | 1 | Workflow builder canvas | Indigo/30 (Δ32) | workflow/linear/LinearBuilder.tsx (1) |
| `#eaf8ee` | 1 | Workflow builder canvas | Green/05 | workflow/linear/LinearBuilder.tsx (1) |
| `#1f7a3a` | 1 | Workflow builder canvas | Green/80 (Δ21) | workflow/linear/LinearBuilder.tsx (1) |
| `#cdefd8` | 1 | Workflow builder canvas | Green/10 (Δ11) | workflow/linear/LinearBuilder.tsx (1) |
| `#fde68a` | 1 | Workflow builder canvas | Yellow/30 | workflow/linear/LinearBuilder.tsx (1) |
| `#114400` | 1 | Workflow builder canvas | Lime/100 (Δ31) | workflow/linear/LinearBuilder.tsx (1) |
| `#114411` | 1 | Workflow builder canvas | Green/90 (Δ26) | workflow/linear/LinearBuilder.tsx (1) |
| `#fbf9ff` | 1 | Workflow builder canvas | Purple/05 | workflow/linear/LinearBuilder.tsx (1) |
| `#ece4fb` | 1 | Workflow builder canvas | Purple/10 | workflow/linear/LinearBuilder.tsx (1) |
| `#f1eafd` | 1 | Workflow builder canvas | Purple/10 | workflow/linear/LinearBuilder.tsx (1) |
| `#7c3aed` | 1 | Workflow builder canvas | Purple/80 (Δ33) | workflow/linear/LinearBuilder.tsx (1) |
| `#5b21b6` | 1 | Workflow builder canvas | Purple/90 (Δ16) | workflow/linear/LinearBuilder.tsx (1) |
| `#a78bfa` | 1 | Workflow builder canvas | Purple/50 (Δ24) | workflow/linear/LinearBuilder.tsx (1) |
| `#b9c5d3` | 1 | Workflow builder canvas | Neutral/40 (Δ17) | workflow/linear/LinearBuilder.tsx (1) |
| `#444444` | 1 | Workflow builder canvas | Neutral/110 (Δ25) | workflow/linear/LinearBuilder.tsx (1) |
| `#666666` | 1 | Workflow builder canvas | Neutral/90 (Δ27) | workflow/linear/LinearBuilder.tsx (1) |
| `#999999` | 1 | Workflow builder canvas | Neutral/50 (Δ36) | workflow/linear/LinearBuilder.tsx (1) |
| `#ff0000` | 1 | Workflow builder canvas | Red/60 (Δ42) | workflow/linear/LinearBuilder.tsx (1) |
| `#ff9900` | 1 | Workflow builder canvas | Orange/60 (Δ42) | workflow/linear/LinearBuilder.tsx (1) |
| `#0000ff` | 1 | Workflow builder canvas | Blue/65 (Δ84) | workflow/linear/LinearBuilder.tsx (1) |
| `#9900ff` | 1 | Workflow builder canvas | Purple/80 (Δ51) | workflow/linear/LinearBuilder.tsx (1) |
| `#ff00ff` | 1 | Workflow builder canvas | Magenta/60 (Δ106) | workflow/linear/LinearBuilder.tsx (1) |
| `#f4cccc` | 1 | Workflow builder canvas | Red/20 (Δ8) | workflow/linear/LinearBuilder.tsx (1) |
| `#ea9999` | 1 | Workflow builder canvas | Red/40 (Δ15) | workflow/linear/LinearBuilder.tsx (1) |
| `#f9cb9c` | 1 | Workflow builder canvas | Orange/30 (Δ7) | workflow/linear/LinearBuilder.tsx (1) |
| `#b6d7a8` | 1 | Workflow builder canvas | Lime/30 (Δ14) | workflow/linear/LinearBuilder.tsx (1) |
| `#a2c4c9` | 1 | Workflow builder canvas | Teal/40 (Δ23) | workflow/linear/LinearBuilder.tsx (1) |
| `#9fc5e8` | 1 | Workflow builder canvas | Cyan/30 (Δ20) | workflow/linear/LinearBuilder.tsx (1) |
| `#b4a7d6` | 1 | Workflow builder canvas | Indigo/40 (Δ21) | workflow/linear/LinearBuilder.tsx (1) |
| `#d5a6bd` | 1 | Workflow builder canvas | Red/30 (Δ33) | workflow/linear/LinearBuilder.tsx (1) |
| `#e69138` | 1 | Workflow builder canvas | Orange/50 (Δ25) | workflow/linear/LinearBuilder.tsx (1) |
| `#f1c232` | 1 | Workflow builder canvas | Yellow/60 (Δ22) | workflow/linear/LinearBuilder.tsx (1) |
| `#6aa84f` | 1 | Workflow builder canvas | Lime/60 (Δ42) | workflow/linear/LinearBuilder.tsx (1) |
| `#45818e` | 1 | Workflow builder canvas | Neutral/80 (Δ21) | workflow/linear/LinearBuilder.tsx (1) |
| `#3d85c6` | 1 | Workflow builder canvas | Indigo/60 (Δ42) | workflow/linear/LinearBuilder.tsx (1) |
| `#674ea7` | 1 | Workflow builder canvas | Indigo/60 (Δ29) | workflow/linear/LinearBuilder.tsx (1) |
| `#a64d79` | 1 | Workflow builder canvas | Magenta/70 (Δ47) | workflow/linear/LinearBuilder.tsx (1) |
| `#990000` | 1 | Workflow builder canvas | Red/70 (Δ19) | workflow/linear/LinearBuilder.tsx (1) |
| `#b45f06` | 1 | Workflow builder canvas | Orange/70 (Δ24) | workflow/linear/LinearBuilder.tsx (1) |
| `#bf9000` | 1 | Workflow builder canvas | Yellow/70 (Δ26) | workflow/linear/LinearBuilder.tsx (1) |
| `#38761d` | 1 | Workflow builder canvas | Lime/80 (Δ18) | workflow/linear/LinearBuilder.tsx (1) |
| `#134f5c` | 1 | Workflow builder canvas | Cyan/90 (Δ17) | workflow/linear/LinearBuilder.tsx (1) |
| `#0b5394` | 1 | Workflow builder canvas | Cyan/80 (Δ21) | workflow/linear/LinearBuilder.tsx (1) |
| `#351c75` | 1 | Workflow builder canvas | Purple/100 (Δ21) | workflow/linear/LinearBuilder.tsx (1) |
| `#741b47` | 1 | Workflow builder canvas | Magenta/90 (Δ7) | workflow/linear/LinearBuilder.tsx (1) |
| `#4cb1fe` | 1 | Workflow builder canvas | Blue/40 (Δ21) | workflow/linear/LinearBuilder.tsx (1) |
| `#731efb` | 1 | Workflow builder canvas | Purple/80 (Δ47) | workflow/linear/LinearBuilder.tsx (1) |
| `#f911e3` | 1 | Workflow builder canvas | Magenta/60 (Δ78) | workflow/linear/LinearBuilder.tsx (1) |
| `#364658` | 1 | Workflow builder canvas | Neutral/110 (Δ13) | workflow/linear/LinearBuilder.tsx (1) |
| `#ecfdf5` | 1 | Workflow builder canvas | Green/05 | workflow/linear/LinearBuilder.tsx (1) |
| `#059669` | 1 | Workflow builder canvas | Green/70 (Δ29) | workflow/linear/LinearBuilder.tsx (1) |
| `#f5f3ff` | 1 | Workflow builder canvas | Indigo/10 | workflow/linear/LinearBuilder.tsx (1) |
| `#f08a24` | 1 | Workflow builder canvas | Orange/50 (Δ15) | workflow/linear/LinearBuilder.tsx (1) |
| `#fffbf6` | 1 | Workflow builder canvas | Red/05 | workflow/linear/LinearBuilder.tsx (1) |
| `#f8e6cf` | 1 | Workflow builder canvas | Orange/20 (Δ7) | workflow/linear/LinearBuilder.tsx (1) |
| `#fdeedb` | 1 | Workflow builder canvas | Yellow/10 (Δ10) | workflow/linear/LinearBuilder.tsx (1) |
| `#c2410c` | 1 | Workflow builder canvas | Orange/70 (Δ23) | workflow/linear/LinearBuilder.tsx (1) |
| `#9a3412` | 1 | Workflow builder canvas | Orange/80 (Δ18) | workflow/linear/LinearBuilder.tsx (1) |
| `#f58518` | 1 | Workflow builder canvas | Orange/50 (Δ17) | workflow/linear/LinearBuilder.tsx (1) |
| `#4ec5e0` | 1 | Workflow builder canvas | Cyan/40 (Δ30) | workflow/linear/LinearBuilder.tsx (1) |
| `#a5bad0` | 1 | Workflow builder canvas | Indigo/40 (Δ20) | workflow/linear/LinearBuilder.tsx (1) |
| `#37c15f` | 1 | Workflow builder canvas | Green/60 (Δ27) | workflow/linear/LinearBuilder.tsx (1) |
| `#ff6b6b` | 1 | Workflow builder canvas | Red/50 (Δ19) | workflow/linear/LinearBuilder.tsx (1) |
| `#d13b40` | 1 | Workflow builder canvas | Red/65 (Δ29) | workflow/linear/LinearBuilder.tsx (1) |

---

## 7. Rules for the design system

1. **Semantic names in components, palette shades underneath.** A component uses `--detail-text`, never `Neutral/120` or a hex. The semantic variable points at a palette shade per mode.
2. **Every semantic variable has a Light and a Dark value.** A variable set only in Light leaks into Dark (it has happened three times) — always define both.
3. **Status tags are pairs.** Tile = `--detail-tag-{danger|success|warning}-bg`, text = the matching `-text`. Never pair a tile with a loose ramp step.
4. **Charts use accent ramps only** — never the primary or the greys.
5. **Links stay blue** (`--page-link-color`) in both modes; IDs, active tabs and outlined buttons use the primary.
6. **Hover fills use `--dropdown-hover-background`**, not `--detail-surface` (the surface equals the pill colour in Dark, so pills vanish on hover).
7. **Avatars: two variables for the whole product** — `--avatar-technician-bg` and `--avatar-requester-bg`, white initials, same in both modes.
8. **Accepted = a palette shade or within 6 per channel.** Anything further is off palette and needs a decision: map to the nearest shade, or add the shade to the palette.
