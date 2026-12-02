# Design Agent Guide (Finquo)

Scope: the `design` workspace — the neobrutalism component kit (shadcn registry from neobrutalism.dev, "Sky" styling) used by the kid-facing student area. Monorepo rules live in the root `AGENTS.md`; frontend rules live in `frontend/AGENTS.md`.

## What this workspace is

- A standalone Next.js app (`bun run dev` here) that doubles as a **playground** (`app/page.tsx` renders the SaaS landing template) and a **component package** consumed by `frontend`.
- Everything inside `components/` is public. The frontend imports it as a package, never by copying:

  ```ts
  import { Button } from "design/ui/button";
  import Star14 from "design/stars/s14";
  import Hero from "design/templates/saas/hero";
  ```

  ```css
  @import "design/globals.css";
  ```

  `package.json` has one `exports` rule, `"./*": ["./components/*", "./components/*.tsx"]`, so every file in `components/` is reachable as `design/<path>` (raw TSX, no build step). Do not add more `exports` entries or barrel `index.ts` files. `app/` is the private playground.
- Customize components here; the frontend picks up changes automatically.

## Rules for `components/`

- **Inside `components/`, import other design files with `#/*`** (e.g. `import { Button } from "#/ui/button"`), never `@/`. `#/*` is a package-scoped alias (`imports` in `package.json`, same targets as `exports`), so it resolves to `design/components` no matter which app compiles the file. `@/` would resolve to `frontend/src` when the frontend compiles it. `@/` is fine only in `app/` (playground).
- `#/` needs TypeScript 6 (repo `catalog:`); TypeScript 5 cannot resolve it.
- No barrel files: import each component from its own file.
- Primitives are **Base UI** (`@base-ui/react`), not Radix. Polymorphism uses the `render` prop / `useRender` (see `badge.tsx`), not `asChild`. State attributes are Base UI's: `data-checked`, `data-unchecked`, `data-panel-open`, `data-starting-style`, `data-ending-style`, `data-active`, `data-disabled`.
- `cn` comes from the `cn` package (shadcn's compiled clsx + tailwind-merge), same as the frontend.
- Add components with `bunx --bun shadcn@latest add https://neobrutalism.dev/r/<name>.json` **from this folder only** — never run shadcn against `frontend`. Then change `import { cn } from "@/lib/utils"` to `import { cn } from "cn"` and change any `@/components/` import to `#/`.

## Tokens (`components/globals.css`)

Neobrutalism token names (classes) used by every component:

| Class | Token | Meaning |
| --- | --- | --- |
| `bg-main` / `text-main-foreground` | `--main` | The one "interactive" colour (sky blue). Buttons, active tabs, accordion triggers. |
| `bg-background` | `--background` | Page tint (light sky). |
| `bg-secondary-background` | `--secondary-background` | White surfaces: cards, inputs, panels. |
| `border-border` | `--border` | Pure black. Every outline, every shadow. |
| `shadow-shadow` | `--shadow` | Hard offset shadow, no blur: `-2px 4px 0 0 var(--border)`. |
| `rounded-base` | `--radius-base` | 15px. |
| `font-base` / `font-heading` | `--font-weight-base/heading` | 500 / 700 weights (not families). |
| `translate-x-boxShadowX` etc. | `--spacing-boxShadowX/Y`, `--spacing-reverseBoxShadowX/Y` | The press/lift distance; must mirror `--shadow`'s offset. |
| `bg-chart-1..5` | `--chart-*` | Decoration palette: 1 blue, 2 red, 3 yellow, 4 green, 5 violet. |

Known issues in the current `globals.css` (not fixed yet, ask first):

- `--spacing-reverseBoxShadowX: --2px;` is invalid; with a `-2px` X shadow the reverse is `2px`.
- The `@theme` block has the registry defaults (4px/5px) followed by the overrides; only the overrides are needed.
- These names (`--background`, `--foreground`, `--border`, `--ring`, `--overlay`, `--shadow`, `--chart-*`) **collide with the frontend's tokens**. When the frontend consumes them they must be scoped to the student area, not dropped into `:root`.

## The design language (what the template does to feel good)

Learn from `components/templates/saas/*` before building student screens. These small details are the style; copy them.

### Outline, shadow, press

- Everything is outlined: `border-2 border-border` on components, `border-b-4` / `border-t-4` on full-width section dividers. Thick for structure, thin for objects.
- Shadows are hard and offset (`shadow-shadow`), never blurred.
- **Press effect** (`Button` default/neutral): on hover the element translates by exactly the shadow offset and drops the shadow, so it "sinks" into its own shadow. The `reverse` variant does the opposite: it rises out of a flat state and gains the shadow.
- Small objects use a lighter shadow (`shadow-[2px_2px_0_0_var(--border)]`) and **lift** when active: `-translate-x-0.5 -translate-y-0.5` plus a bigger shadow (`product-tabs.tsx` roadmap bars). Tiny buttons nudge `hover:translate-x-px hover:translate-y-px`.
- Note: the template hardcodes `2px_2px` / `4px_4px` shadows; our `--shadow` points down-left (`-2px 4px`), so match that direction when copying.

### Tilt and stickers

- Callouts are slightly rotated: `rotate-3`, `-rotate-3`, `-rotate-2` — a floating metric badge, an activity toast, the highlighted word in the hero.
- Highlighted word in a headline = inline chip: `inline-block -rotate-2 rounded-base border-2 border-border bg-chart-3 px-3 shadow-shadow`.
- `StarSticker` (`decor-star.tsx`): text on a rotated star shape that spins 45° on hover over 700ms (`group-hover:rotate-45 duration-700 ease-out`). Used for "Most popular".
- Callouts overhang their container (`absolute -right-2 -top-5`, `-bottom-6 -left-2`) so the layout feels stuck-on, not boxed-in.

### Stars as decoration

- `components/stars/s*.tsx` are SVG star shapes taking `color`, `stroke`, `strokeWidth`, `pathClassName`.
- `DecorStar` applies `[vector-effect:non-scaling-stroke]` so the outline stays 2px at any size, matching card borders. Optional `spin` (40s linear, disabled for reduced motion).
- `SectionStars`: two big stars per section, half off-screen (`-left-16`, `-right-16`, `size-24 lg:size-40`, odd rotations like `rotate-[15deg]`). The section needs `relative isolate overflow-hidden`; `isolate` makes a stacking context so `-z-10` stars paint above the section background but below its content.
- Don't use `chart-1` (blue) for decoration — it reads as the interactive `main` colour.
- CTA star field: hundreds of stars defined once as `<symbol>` and reused via `<use>`; positions use a **seeded** shuffle so server and client render identically.

### Colour

- `main` is reserved for things you can click. Decoration and tags rotate through `chart-2..5`; yellow `chart-3` is the default highlight/sticker colour.
- A full-width band in `bg-chart-3` (stats strip) breaks the rhythm between white/tinted sections.
- Alternate section backgrounds: `bg-background` (tint) and `bg-secondary-background` + `GRID_BACKGROUND` (faint 56px grid lines).

### Text

- Headings `font-heading`, tight: `leading-[1.05] tracking-tight` for heroes, `text-balance` for section titles. Body `font-base`.
- `Eyebrow` (`section-heading.tsx`): uppercase yellow text with a black outline — `-webkit-text-stroke:2.5px_var(--border)` plus `paint-order:stroke_fill` so only the outer half of the stroke shows.

### "Window" mockups

- Fake app windows: a header bar with three traffic-light dots (`size-3 rounded-full border-2` in `chart-2/3/4`) above a bordered panel (`Window` in `product-tabs.tsx`). Good frame for any embedded widget.
- Progress fills use diagonal stripes: `bg-[repeating-linear-gradient(45deg,transparent_0_6px,#00000026_6px_8px)]` with a `border-r-2` edge (hidden at 0%/100%).

### Motion

- Marquees (`logos.tsx`, `testimonials.tsx`): two identical tracks, the second `absolute left-0 top-0 animate-marquee2 aria-hidden`, for a seamless loop. Duration set inline (`35s`, `70s`); testimonials pause on hover (`group-hover:paused`) and can run `reverse`.
- Content swaps: `animate-in fade-in-0 slide-in-from-bottom-3 duration-300` (tw-animate-css).
- Chart bars animate with `transition-[height] duration-500`.
- **Every animation has `motion-reduce:animate-none` / `motion-reduce:transition-none`**; autoplay checks `prefers-reduced-motion`.
- Product tabs autoplay with a progress bar driven by the Web Animations API, paused when off-screen (IntersectionObserver). That uses `useEffect`; the frontend avoids `useEffect`, so don't copy that pattern into student pages without asking.

### Interaction states

- Dashed border = placeholder or drop target: "New issue" button (`border-dashed`, fills `bg-main` on hover), drag-over columns, the dragged card itself (`border-dashed shadow-none`).
- Done items get `line-through`.

### Layout tricks

- Mobile horizontal scroll that becomes a grid: `grid auto-cols-[78%] grid-flow-col overflow-x-auto sm:grid-flow-row sm:grid-cols-3`.
- `contents lg:flex` to dissolve a wrapper below `lg` so children can reorder (`order-last lg:order-0`) — FAQ contact card moves under the accordion on mobile.
- Stats use `<dl>` with `flex-col-reverse`: the value shows above the label visually while `dt` stays first semantically. Borders between cells are set per breakpoint.
- Anchored sections use `scroll-mt-16` to clear the sticky navbar.
- A connector line behind numbered steps: absolute `border-t-2` from `left-[16.67%]` to `right-[16.67%]`.

### Accessibility

- `aria-live="polite"` on changing status text (activity toast, analytics readouts).
- Icon-only buttons have `aria-label`; toggles use `aria-pressed` / `aria-expanded`.
- Decorative stars are `aria-hidden`; a star rating row is `role="img" aria-label="5 out of 5 stars"`.

## Components quick reference

- `Button`: variants `default` (main + press), `noShadow`, `neutral` (white + press), `reverse` (lift); sizes `xs | sm | default | lg | icon | icon-xs | icon-sm | icon-lg`.
- `Card` (+ `CardHeader/Title/Description/Action/Content/Footer`): `size="sm"` shrinks `--card-spacing` from 6 to 4.
- `Badge`: `default` (tint) / `neutral` (white); `render` prop for links.
- `Accordion`: each item is its own shadowed card; trigger is `bg-main`, panel is white, height animates via `--accordion-panel-height`. Space items with `space-y-4`.
- `Avatar`: outlined with `outline-2`; `size` `sm | default | lg`; `AvatarBadge`, `AvatarGroup`, `AvatarGroupCount`.
- `Tabs`: `TabsList` variants `default` (boxed) / `line` (underline via `after:`).
- `Switch`: `size` `sm | default`, white thumb with black outline.
- `Input`, `Kbd`/`KbdGroup`.

## Housekeeping

- `design/.gitignore` starts with `*`, so the whole workspace is currently untracked by git.
- Files here use shadcn's formatting (spaces, no semicolons); the repo's Biome config uses tabs and double quotes.
