---
name: "OS Kernel Lab"
description: "A clean, minimalist academic design system for a desktop Operating System Simulator with warm paper surfaces, emerald primary accents, amber waiting states, and strictly zero blue hues."
---

## Overview

**OS Kernel Lab** is designed for university computer science students and instructors exploring operating system internals—CPU scheduling, memory allocation, deadlock detection, and file systems. The interface embodies **Academic Minimalism**: crisp, distraction-free, and grounded in warm paper tones (`#F8F7F4`) and pure white cards (`#FFFFFF`) separated by subtle warm gray hairlines (`#E6E4DD`).

The emotional tone is calm, analytical, and authoritative—like a well-typeset textbook brought to life as an interactive instrument. There are no neon glows, no dark cyberpunk effects, and **strictly no blue colors anywhere** in the interface.

## Colors

The palette pairs warm off-white paper surfaces with dark charcoal ink (`#18181B`) for high-legibility academic reading, anchored by deep emerald green (`#059669`) for active execution and primary actions, warm amber (`#D97706`) for waiting states, and coral red (`#DC2626`) reserved exclusively for deadlock conditions.

- **Warm Canvas & Crisp Cards:** `#F8F7F4` provides a glare-free paper canvas; `#FFFFFF` elevates interactive cards; `#E6E4DD` defines hairline structure.
- **Emerald Primary (`#059669` / `#047857`):** Represents active CPU execution, primary controls (Play, Add Process), and active navigation states. `#047857` is used where white text sits directly on a solid emerald fill to guarantee WCAG AA contrast.
- **Amber Waiting (`#D97706`):** Indicates processes in the Waiting state, paused states, or I/O block indicators.
- **Coral Deadlock (`#DC2626`):** Reserved strictly for deadlock detection alerts and critical contention states.
- **Zero-Blue Rule:** Never use blue, indigo, cyan, or slate-blue hues anywhere in backgrounds, borders, charts, or process pills.

```yaml
colors:
  emerald-accent: "#059669"
  amber-waiting: "#D97706"
  coral-deadlock: "#DC2626"
  warm-canvas: "#F8F7F4"
  pure-card: "#FFFFFF"
  warm-border: "#E6E4DD"
  charcoal-ink: "#18181B"
  process-emerald: "#059669"
  process-amber: "#D97706"
  process-terracotta: "#C2410C"
  process-olive: "#4D7C0F"
  process-plum: "#9D174D"
  light:
    primary: "#047857"
    on-primary: "#FFFFFF"
    primary-container: "#ECFDF5"
    on-primary-container: "#003825"
    secondary: "#D97706"
    on-secondary: "#18181B"
    secondary-container: "#FEF3C7"
    on-secondary-container: "#4D2600"
    tertiary: "#C2410C"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEDD5"
    on-tertiary-container: "#431407"
    surface: "#F8F7F4"
    on-surface: "#18181B"
    on-surface-variant: "#52525B"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F1EC"
    surface-container: "#ECEAE3"
    surface-container-high: "#E6E4DD"
    outline: "#71717A"
    outline-variant: "#E6E4DD"
    error: "#DC2626"
    on-error: "#FFFFFF"
    error-container: "#FEE2E2"
    on-error-container: "#690005"
  dark:
    primary: "#68DBA9"
    on-primary: "#002114"
    primary-container: "#005137"
    on-primary-container: "#BEFFDC"
    secondary: "#FA9129"
    on-secondary: "#2F1500"
    secondary-container: "#6E3900"
    on-secondary-container: "#FFEDE3"
    tertiary: "#FB923C"
    on-tertiary: "#431407"
    tertiary-container: "#7C2D12"
    on-tertiary-container: "#FFEDD5"
    surface: "#171715"
    on-surface: "#F4F3EF"
    on-surface-variant: "#A1A1AA"
    surface-container-lowest: "#1F1F1C"
    surface-container-low: "#262622"
    surface-container: "#2E2E29"
    surface-container-high: "#383832"
    outline: "#71717A"
    outline-variant: "#383832"
    error: "#FF897D"
    on-error: "#410002"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
```

## Typography

Typography balances structured academic clarity with high-density numeric precision:
- **Armata** for section headlines and application title.
- **Geist** for UI controls, navigation, labels, and body copy.
- **Geist Mono** for PIDs, timestamps (`T = 0`), Gantt axis ticks, memory sizes, and tabular scheduling metrics (`tabular-nums`).

```yaml
typography:
  headline-lg:
    fontFamily: "Armata"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Armata"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Geist"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Geist"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Geist"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-md:
    fontFamily: "Geist"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Geist"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Geist Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Geist Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The desktop shell uses a fixed `260px` left sidebar and a full-height top header bar (`64px`), framing a spacious main content area with `24px` outer padding and `24px` vertical gaps between stacked cards. All internal card padding uses `24px` (`gutter-lg`), while form controls and table cells adhere to a strict `4px` / `8px` grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Visual hierarchy relies on **Low-Contrast Outlines** and tonal surface separation rather than drop shadows. Cards sit as crisp `#FFFFFF` planes over the `#F8F7F4` canvas, bounded by `1px solid #E6E4DD` borders. Nested containers (such as the 4 lifecycle columns or the 3 Gantt summary stat boxes) step down to `#F8F7F4` or `#F3F1EC` with `1px solid #E6E4DD` hairlines and zero shadow.

## Shapes

Corners are crisp and understated—softened just enough to feel modern without losing technical precision. Cards use `12px` (`md`), buttons, inputs, and stat boxes use `8px` (`DEFAULT`), Gantt blocks use `6px`, and process pills/clock pills use `9999px` (`full`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and mechanical. Interactive controls respond within `120ms` using `ease-out` transitions on background, border, and opacity. Nothing loops or pulses decoratively.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Precise, academic, and uncluttered. Labels use standard OS textbook terminology (`Arrival`, `Burst`, `Priority`, `CT`, `TAT`, `WT`).
- **Capitalisation:** Title Case for navigation tabs and card titles; Sentence case for helper copy and empty states.
- **Numbers:** Always use `tabular-nums` (`font-mono`) for clock ticks, process IDs (`P1`, `P2`), memory (`KB`), and scheduling metrics (`ms`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Select** → `@components/select.html` — `select-native`, `select-custom`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
