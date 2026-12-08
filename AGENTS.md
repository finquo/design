# Design Agent Guide (Finquo)

Scope: the `design` workspace, the neobrutalism component kit (shadcn registry from neobrutalism.dev, "Sky" styling, animated with Animate UI) used by the kid-facing student area `frontend/src/app/(student)`. Monorepo rules live in the root `AGENTS.md`; frontend rules live in `frontend/AGENTS.md`.

**Keep this file current.** Whenever you change how `design` is installed, wired, animated, styled or consumed (new component, new alias, CSS fix, new provider, new gotcha), update the matching section here in the same change. Other agents rely on it to stay consistent.

## What this workspace is

- A git **submodule** (`https://github.com/finquo/design.git`). Commit design changes inside `design/`, separately from the main repo.
- A standalone Next.js app (`bun run dev` here) that doubles as a **playground** (`app/page.tsx` renders the SaaS landing template) and a **component package** consumed by `frontend`.
- Layout:
  - `components/ui/*` - the 60 neobrutalism components (shadcn-style, one file per component).
  - `components/reui/*` - vendored ReUI components (`stepper`, plus `badge` for its examples), imported as `design/reui/<file>`.
  - `components/examples/*` - copy-paste usage references (for example `c-stepper-38`). Design-app only: they import `@/` and frontend token classes, so rebuild the demo in the frontend `/design` showcase instead of importing the file.
  - `components/hooks/*` - hooks used by components (`use-mobile.ts`).
  - `components/stars/*` - SVG star shapes. `components/templates/saas/*` - the reference landing page.
  - `components/globals.css` - all neo tokens, theme and base styles.
  - `app/` - private playground, never imported by the frontend.

## Using `design` from the frontend

- The frontend depends on `"design": "workspace:*"` and lists `"design"` in `transpilePackages` (`frontend/next.config.ts`). Raw TSX, no build step: edits here show up in the frontend immediately.
- Import every file by its path under `components/`, without `components/`:

  ```ts
  import { Button } from "design/ui/button";
  import { useIsMobile } from "design/hooks/use-mobile";
  import Star14 from "design/stars/s14";
  ```

  ```css
  @import "design/globals.css";
  ```

- `package.json` has exactly one `exports` rule, `"./*": ["./components/*", "./components/*.tsx", "./components/*.ts"]`. Do not add more entries and do not add barrel `index.ts` files.
- Only use `design/*` inside `frontend/src/app/(student)`. Every other area keeps `@/components/ui/*`. Never mix the two kits in one screen.
- Base UI composition: design components use the **`render` prop**, not `asChild`. This is the one exception to the frontend's "asChild, never render" rule:

  ```tsx
  <DialogTrigger render={<Button variant="neutral" />}>Open</DialogTrigger>
  ```

- Providers a screen needs (see `frontend/src/app/(student)/design/layout.tsx`):
  - `Toaster` from `design/ui/toast` wraps the tree; fire toasts with `toast.add({ title, description })`.
  - `TooltipProvider` from `design/ui/tooltip` for tooltips.
  - Optional: `AnimateUIProvider` from `@animate-ui/react/provider` (`tempo`, `checkAnimation`) to change animation pace. Not added yet.
- Showcase: `frontend/src/app/(student)/design/` renders most components (sections in `_components/*.tsx`). Add every new or customised component there so it can be reviewed visually.

## Student shell (sidebar, header, bottom nav)

- Layouts: `frontend/src/app/(student)/layout.tsx` loads `design/globals.css` and wraps every `(student)` route in `Toaster` > `TooltipProvider`; never mount them again lower down. The auth gate (student role, `AuthError` card) and the shell live in `frontend/src/app/(student)/student/layout.tsx`, which wraps every `/student/*` page in `OnboardingGate` > `SidebarProvider` > `StudentSidebar` + `SidebarInset` (from `design/ui/sidebar`). Public neo pages (`/login`) and the `/design` showcase sit outside the gate and the shell. The nav pieces live in `frontend/src/app/(student)/_components/nav.tsx`.
- `/login` is `frontend/src/app/(student)/login/page.tsx` (neo copy of the old `(center)` page, which was moved, not duplicated; `/login/create` and its own copy of the logged-in redirect layout stay in `(center)/login`). `(student)/login/layout.tsx` redirects logged-in users to `/me`. Its neo `PasswordField` is in `(student)/login/_components/`.
- `/forgot` is `frontend/src/app/(student)/forgot/` (public, linked from `/login`, logged-in users go to `/me`). A controlled `Tabs` with no `TabsList` switches the phone, code and new-password steps from `useState`.
- `/onboarding` is `frontend/src/app/(student)/onboarding/` (first-run setup, outside the gate and shell, so no header or nav). `OnboardingGate` in `student/layout.tsx` redirects students whose `student.onboarded` is `false` to it. "Start learning" calls `student.completeOnboarding`, then refetches `student.get`; the page redirects to `/student` once `onboarded` is `true`, so the gate never reads a stale value. A horizontal `Timeline` drives a controlled `Tabs` with no `TabsList`. The button under the tabs (right aligned; "Start learning" on the last step) submits the current step's form via `form="onboarding-step"`, and each step form (`name-form` with picture, name and age; `class-form`; `settings-form`) saves and then calls `onDone`. Pending state is `useIsMutating({ mutationKey: ["onboarding"] })`, so step mutations use `["onboarding", <step>]` keys. The picture uses `AvatarUpload`, which passes `(previewUrl, file)` and defaults to the backend `PROFILE_IMAGE_*` limits. Upload the `File` with `uploadProfileImage` from the same file, which is shared by onboarding and `/student/edit` `about-form`. Never save the blob preview URL.
- `/student/courses` has a `layout.tsx` course picker: with more than one course and no valid `?courseId`, it shows clickable course cards (`mx-auto max-w-4xl`, `grid sm:grid-cols-2`, each `Card` wrapped in a `<button>` with the neo press hover). Picking sets `?courseId`, then the page renders. With one course (or empty/error) it renders the page directly, which still falls back to the first course.
- Desktop (`md` and up, `useIsMobile` breakpoint 768px): `Sidebar collapsible="none"` (always expanded, no rail), hidden below `md` via `className`. The `collapsible="none"` branch of `design/ui/sidebar` is `sticky top-0 h-svh shrink-0` (not `fixed`), so it stays put while the page scrolls but still occupies layout width; do not switch it to `fixed`/`absolute`, or content slides under it. Logo in `SidebarHeader`, nav links in `SidebarContent`, profile in `SidebarFooter`. The width is fluid: `SIDEBAR_WIDTH` is `clamp(13rem, 18vw, 16rem)`, so it sits at 13rem on small tablets and grows to 16rem on wide desktops (the `SidebarProvider` sets `--sidebar-width` from it); change that constant rather than overriding width at call sites.
- Mobile: the sidebar is never opened (no `SidebarTrigger` is rendered, so its mobile `Sheet` stays closed). `StudentHeader` (`md:hidden`) shows the profile top-left and the logo top-right; `StudentBottomNav` (`md:hidden`, fixed bottom) shows the same links. Page content gets `pb-24 md:pb-0` so the bottom nav never covers it.
- Page width: `SidebarInset` has `min-w-0` and the student `Container` is `w-full p-3 md:p-6` with no min/fixed widths. `<Container center>` fills the viewport (`min-h-svh`, tinted, `font-base`) and centres one child; the child sets its own width (`w-full max-w-md`). Used by `/login`, `/onboarding` and the auth error cards. Courses uses a compact two-column layout (outer `grid items-start gap-4 lg:grid-cols-2`, each column a `flex flex-col gap-4` stack, so short cards never leave gaps). Every other page stacks cards full width in one column (`flex flex-col gap-4`). Never use fixed widths like `lg:w-5xl`, which push content under the fixed sidebar.
- Nav links: add or hide them in the `navItems` list and the `visible` map in `nav.tsx`; sidebar and bottom nav both read them, so they stay in sync.
- Links inside `SidebarMenuButton` use `render={<Link href=... />}`; pass `tooltip` so collapsed icons still have a label.
- `Card` is customised: the `default` variant is `bg-secondary-background` (white, like the sidebar) instead of the registry `bg-background`, so cards stand out from the tinted page. Colour variants (`main`, `amber`, `violet`, `orange`, `teal`) were added like Button; use them for highlight cards, keep most cards `default`.
- `SidebarMenuButton` is customised: `border-2 border-transparent` (not the registry outline) so hover/focus show `border-border` and the active item gets `border-border shadow-shadow` like a `default` button. Keep border, not outline, or the hard shadow does not line up.

## Migrating student screens (conventions used in the rewrite)

- Student screens import only `design/ui/*` plus the neo clones in `frontend/src/app/(student)/_components/`: `LoadQuery` (`load-query`), `Loader` (`loader`, named export), `Container`, `BadgeGroup`, `PhoneNumberBadge`, `Timeline*` (`timeline`), `VideoPlayer`/`PlaybackNotice` (`video-player`), `FeedbackDialog`, `AvatarUpload`, `StudentStateCard`/`StudentErrorCard`. Never import `@/components/ui`, `@/hooks/load`, `@/components/loader` or `@/components/custom/*` UI there; if a frontend UI component is needed, clone it into the nearest `(student)` `_components/` and rewrite it with neo. Headless helpers (`@/hooks/api|auth|user|lesson`, `@/lib/*`) and type-only imports stay. `VideoSkin` (`@/components/videojs`) is still shared (player chrome).
- Toasts: `toast.add({ title, description?, type: "success" | "error" })` from `design/ui/toast`, never `sileo`. The `Toaster` (and `TooltipProvider`) are mounted once in `(student)/layout.tsx`.
- Variant mapping from the old kit:
  - Colour first: this is a kids site, so prefer the colour variants over `neutral` (white). Button and Badge both have `amber`, `violet`, `orange`, `teal` (the `chart-2..5` brand colours; amber/orange/teal use black text, violet white), plus `red` (destructive, `red-500`) and `green` (success, `green-500`); Badge also has `main` (brand blue). Keep `neutral` for quiet secondary actions (Cancel, Close) and the odd placeholder badge.
  - Button meaning: `default` (blue) main action, `teal` go/join/open, `violet` view/more/send, `amber` reset/materials/refresh, `orange` log out/remove, `red` destructive/delete, `green` confirm/success. Link buttons: `render={<Link href=... />} nativeButton={false}`.
  - Badge meaning: `teal` done/saved/access/100%, `amber` in progress/now playing/unlocks in/reschedule, `violet` languages/booked, `orange` expired/locked, `red` error/failed, `green` success/passed, `main` counts and attended. Use the variant, never `className="bg-chart-N"`. Slot colours live in `student/program/_components/slot-status.ts` (`slotVariant`).
  - Item has colour `variant`s matching Card (`default`, `main`, `amber`, `violet`, `orange`, `teal`), but no `outline`; old `muted` items use `className="bg-secondary-background"` to stay distinct when the default is too close.
  - `AvatarImage src` must not be `null`: pass `image ?? undefined`.
  - Select: pass `items` (`{ value, label }[]`) to `<Select>` and use `null` (not `""`) for no value, so the placeholder shows.
- Known kit gaps (ask before changing the kit): `CardFooter` has no gap (call sites add `gap-2`/`gap-3`); `SelectTrigger` is `bg-main` instead of input-white; `attachment` has no `lg` size or 16:9 `thumbnail` media (video thumbnails use `orientation="horizontal"` + `AttachmentMedia variant="image" className="aspect-video w-40"`, which crops).

## Imports inside `components/`

- Import other design files with **`#/*`**, never `@/`: `import { Button } from "#/ui/button"`. `#/*` is a package-scoped alias (`imports` in `package.json`, same targets as `exports`), so it resolves to `design/components` whichever app compiles the file. `@/` would resolve to `frontend/src` when the frontend compiles it and silently load the wrong file.
- `cn` comes from the `cn` package: `import { cn } from "cn"` (shadcn's compiled clsx + tailwind-merge, same as the frontend). There is no `lib/utils`.
- `#/` needs TypeScript 6 (`"typescript": "catalog:"`); TypeScript 5 cannot resolve it.
- Import types with `type` (`import { cva, type VariantProps } from "class-variance-authority"`). The frontend compiles these files with `verbatimModuleSyntax`, so a plain type import fails `bun run --filter frontend check` even when `design` passes. Registry files sometimes miss this (`sidebar.tsx` did).
- `@/` is fine only in `app/` (playground).

## Adding a component (always from `design/`, never against `frontend`)

1. Install from the registry (`@neo` is configured in `components.json`):

   ```sh
   cd design
   bunx --bun shadcn@latest add @neo/<name> -y
   ```

   - Skip the `n*` items (`nbutton`, `ncard`, `ndialog`, `ninput`, `nlabel`, `nsheet`, `nskeleton`, `ntooltip`, `ntoggle`, `ntextarea`): they are byte-identical copies of the plain ones.
   - Skip `form` (react-hook-form); the frontend uses TanStack Form.
   - shadcn prompts before overwriting an existing file and `-y` does not answer it. To add a component whose registry dependencies already exist (most depend on `button`), move `components/ui/*` aside, run with `--overwrite`, then copy the originals back so local customisations survive.
2. Fix imports in the new files:
   - `from "@/lib/utils"` -> `from "cn"`
   - `from "@/components/..."` -> `from "#/..."`
   - `components.json` still writes hooks to `@/hooks` (outside `components/`). Move any new hook into `components/hooks/` and import it as `#/hooks/<name>`.
3. Animate it (see next section).
4. Format: `bunx @biomejs/biome format --write components` (tabs, double quotes, like the rest of the repo).
5. Verify: `bunx tsc --noEmit -p .` in `design` and `bun run --filter frontend check`. Both must pass.
6. Add it to the `/design` showcase and update the component list below.

## Animation (Animate UI)

- Every component that has an Animate UI primitive **must** use it. Run the CLI after every add:

  ```sh
  bunx @animate-ui/cli@latest animate <name> --dry-run   # preview
  bunx @animate-ui/cli@latest animate <name>             # or: animate all
  ```

  It swaps `@base-ui/react/<x>` (and `embla-carousel-react`, `input-otp`, `@shadcn/react/questionnaire`) for `@animate-ui/react/primitives/...` and deletes the CSS animation classes Motion replaces.
- After the CLI, remove leftover CSS transitions that fight Motion. Example: the accordion panel kept `transition-[height] duration-200 ease-out`, which was deleted by hand.
- Currently animated: accordion, alert-dialog, carousel, checkbox, collapsible, context-menu, dialog, drawer, dropdown-menu, hover-card, input-otp, menubar, navigation-menu, popover, progress, questionnaire, radio-group, select, sheet, slider, switch, tabs, toast, toggle, toggle-group, tooltip.
- No Animate UI primitive yet, so they stay on Base UI: avatar, direction, scroll-area. Re-run `animate all` after upgrading `@animate-ui/react` to pick up new ones.
- Do not add `tw-animate-css` enter/exit classes (`data-open:animate-in`, `fade-in-0`, `zoom-in-95`, `slide-in-from-*`) to animated components; Motion owns those transitions. Decorative CSS motion (marquee, spin, hover press) is fine.
- Respect reduced motion: CSS motion gets `motion-reduce:animate-none` / `motion-reduce:transition-none`.
- Versions: `@animate-ui/react` and `motion` must match the frontend's (`^2.4.6`, `^14.14.0`).

## CSS (`components/globals.css`) and conflicts with the frontend

- The file is self-contained: `@import "tailwindcss"`, `@import "tw-animate-css"`, `@source "./"` (so Tailwind scans `design/components` no matter which app compiles it), the neo `@theme`, `:root` tokens and base styles.
- The frontend loads it with `import "design/globals.css"` in `frontend/src/app/(student)/layout.tsx` (CSS and the toast/tooltip providers, no gate), so every `(student)` route, including `/login`, has the neo tokens. `(student)/design/layout.tsx` only adds page spacing. It does **not** go in `frontend/src/index.css`.
- Brand palette: `--main`, `--secondary` (amber, `bg-secondary`) and `--chart-1..5` are copied verbatim from the old frontend theme (`frontend/src/index.css` `--primary`, `--secondary`, `--chart-1..5`). `--main-foreground` is white to match the old `--primary-foreground`. If the brand colours change, update both files. `--background` (page tint) is still the neo sky tint.
- Dark mode: a `.dark` block follows `:root` (classic neobrutalism dark). It flips the surfaces (`--background` dark blue-grey, `--secondary-background` darker, `--foreground` near-white), keeps `--main`/`--secondary`/`--chart-1..5` unchanged, keeps `--border` pure black and `--shadow` black, switches `--chart-active-dot` to `#fff`, and sets `color-scheme: dark` for native inputs. Because this file loads after `frontend/src/index.css`, its `:root`/`.dark` win in the `(student)` area; add any new theme-varying token to both blocks here.
- Known conflicts (current state, fix before shipping student screens; ask the developer which scope to use):
  - **Token collisions.** `--background`, `--foreground`, `--border`, `--ring`, `--overlay`, `--shadow` and `--chart-*` also exist in the frontend. The neo values are set on `:root`, and Next keeps CSS loaded after client navigation, so other pages can pick them up until a full reload. Fix: split the file into (a) new names that are safe globally (`--color-main`, `--color-main-foreground`, `--color-secondary-background`, `--shadow-shadow`, `--radius-base`, `--font-weight-base`, `--spacing-boxShadowX/Y`, `--spacing-reverseBoxShadowX/Y`) and (b) the colliding values scoped under a selector such as `:root:has([data-neo])` (works for portals: dialogs, popovers, toasts) or a `.neo` wrapper class (simpler, but portals escape it).
  - **Two Tailwind instances.** Both `frontend/src/index.css` and this file `@import "tailwindcss"`, so preflight and utilities are emitted twice. Fix together with the split: keep only the theme and tokens here and let the frontend's Tailwind generate the classes (with an `@source` pointing at `design/components`).
  - **Base styles.** `body { font-weight }`, `h1..h6 { font-weight }` and the scrollbar rules are global; scope them with the tokens.
  - **`font-heading`.** The frontend defines `--font-heading` (font family) and this kit defines `--font-weight-heading` (weight). Both generate `font-heading`; check the output before relying on it.
- Known mistakes in the current tokens (ask before changing):
  - `--spacing-reverseBoxShadowX: --2px;` is invalid; with a `-2px` X shadow the reverse is `2px`.
  - The `@theme` block keeps the registry defaults (4px/5px) followed by the overrides; only the overrides are needed.
- Never hardcode colours in student screens. Use the neo classes below so a theme change flows everywhere.

## Consistency rules for student screens

- Build student UI from `design/ui/*` first. If a piece is missing, add it here (registry or custom) rather than styling raw elements in the frontend.
- Customise components here, not with long `className` overrides at call sites. Small layout classes (`w-48`, `gap-4`) at call sites are fine.
- `main` (brand blue) is only for interactive things. Decoration uses `chart-2..5`.
- Every surface is outlined (`border-2 border-border`) with a hard shadow (`shadow-shadow`) and `rounded-base`.
- Follow "The design language" below for tilt, stickers, stars, press and motion details.

## Tokens

| Class | Token | Meaning |
| --- | --- | --- |
| `bg-main` / `text-main-foreground` | `--main` | The one "interactive" colour (brand blue, white text). Buttons, active tabs, accordion triggers. |
| `bg-background` | `--background` | Page tint (light sky). |
| `bg-secondary-background` | `--secondary-background` | White surfaces: cards, inputs, panels. |
| `border-border` | `--border` | Pure black. Every outline, every shadow. |
| `shadow-shadow` | `--shadow` | Hard offset shadow, no blur: `-2px 4px 0 0 var(--border)`. |
| `rounded-base` | `--radius-base` | 15px. |
| `font-base` / `font-heading` | `--font-weight-base/heading` | 500 / 700 weights (not families). |
| `translate-x-boxShadowX` etc. | `--spacing-boxShadowX/Y`, `--spacing-reverseBoxShadowX/Y` | The press/lift distance; must mirror `--shadow`'s offset. |
| `bg-chart-1..5` | `--chart-*` | Decoration palette: 1 blue, 2 amber, 3 violet, 4 orange, 5 teal. |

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

- `main` is reserved for things you can click. Decoration and tags rotate through `chart-2..5`. The templates still treat `chart-3` as the highlight/sticker colour (it is now violet); amber `chart-2` is the closer match to the old yellow.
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

## Components

All 60 files in `components/ui` (import as `design/ui/<file>`):

- **Actions:** button, button-group, toggle, toggle-group, badge, kbd, spinner.
- **Forms:** field, label, input, input-group, input-otp, textarea, checkbox, radio-group, switch, slider, select, native-select, questionnaire.
- **Overlays:** dialog, alert-dialog, sheet, drawer, popover, hover-card, tooltip, dropdown-menu, context-menu, menubar, command, toast.
- **Display:** card, alert, accordion, collapsible, tabs, progress, avatar, skeleton, empty, item, marker, attachment, bubble, message, message-scroller, image-card (default export), marquee (default export).
- **Data and navigation:** table, chart (recharts), calendar (react-day-picker), carousel, pagination, breadcrumb, navigation-menu, sidebar, resizable, scroll-area, direction.
- **Stepper:** `design/reui/stepper` (`Stepper`, `StepperNav`, `StepperItem`, `StepperTrigger`, `StepperIndicator`, `StepperSeparator`, `StepperTitle`, `StepperDescription`, `StepperPanel`, `StepperContent`, `StepperProgress`). It is Base UI/ReUI, not the registry set: active and completed indicators are `bg-main`/`text-main-foreground`, inactive ones `bg-secondary-background`, separators `bg-foreground/25`. `StepperProgress` draws one whole track split into `segments` (default 10) with a gap between every segment; it fills `bg-main` by `(activeStep - 1) / stepsCount`, so `3.5` in a 10-step stepper fills 2.5 segments (2 whole plus half of the third). `value` (0-1) overrides the context-derived fill. `StepperItem`, `StepperTrigger` and `StepperContent` floor the value, so a fractional step still marks its step active and shows that panel. The `/design` showcase renders the standalone rail `SegmentProgress` (`frontend/src/app/(student)/_components/segment-progress.tsx`): no `Stepper`/`StepperPanel`/`StepperContent`, no step handling, just `segments` and `progress` plus the style props. Course pages also use `SegmentProgress`, driven by `student.getCourseStepper`, whose `modules[].videoCount` becomes the segment sizes. The stepper-wrapped `ProgressStepper` (`_components/progress-stepper.tsx`) adds `onProgressChange`, `ariaLabel` and `children` around the same rail, but nothing imports it right now. Both take `segments: number[]` and `progress: number`: each segment renders `segments[i]` small grey tick pills, and tall vertical dividers appear only past the fill point (one before each pending segment plus one closing the track), so a divider never cuts across the solid bar. `progress` is 1-based, so `1.5` with `[10, 10, 5, 6, 1]` lays the solid `bg-main` bar over the first 5 marks of segment 1, and `4.0` fills segments 1-3 while leaving segment 4 at zero; the rest of the active segment stays ticked. A `SparkleIcon` badge sits at the bar's end (at the track's end once everything is filled), and a `Slider` plus Reset/Complete buttons in the showcase scrub the value. The showcase passes `[10, 10, 5, 6, 1]` and `1.5` with shipment sample data; the course stepper passes each module's real `videoCount` from the API. Style props: `icon`, `iconWrapperClassName` (the badge), `pendingClassName` (grey ticks), `completedClassName` (solid bar) and `dividerClassName` (the tall divider).
- **Heatmaps:** `heatmap/calendar-heatmap` and `heatmap/weekday-heatmap` (import from `design/heatmap/<name>`), vendored from [`rutopio/shadcn-heatmap`](https://github.com/rutopio/shadcn-heatmap). They are not registry items: install by copying `src/components/heatmap/<name>.tsx`, fixing imports to `cn` + `#/ui/*`, then Biome-formatting. The calendar heatmap shows dates across weeks; the weekday heatmap is a 7-row × 24-hour activity pattern and needs data shaped as `{ weekday, hour, value }`. Both support optional built-in neo cell tooltips; the showcase uses the teal ramp, faint foreground-mix empty cells and `opacity-70` labels. Both constrain intrinsic SVG width inside their root and scroll the grid inside the component on narrow screens. `weekday-heatmap` renders a 7-row × 24-hour pattern. The `/design` showcase uses the date heatmap for the previous two calendar months plus the full current month, with one daily cell and weekday rows; days after today have zero activity. The student progress `ActivityHeatmap` uses the same range and layout with real daily watch-time rows. Both set 24px cells and 4px gaps.

Notes on the ones you reach for most:

- `Button`: variants `default` (main + press), `noShadow`, `neutral` (white + press), `amber`/`violet`/`orange`/`teal` (chart-2..5 + press), `red` (destructive) / `green` (success) (Tailwind `red-500`/`green-500` + press), `reverse` (lift); sizes `xs | sm | default | lg | icon | icon-xs | icon-sm | icon-lg`.
- `Card` (+ `CardHeader/Title/Description/Action/Content/Footer`): `variant` `default` (white) / `main` / `amber` / `violet` / `orange` / `teal` (same colours and text colours as Button; `cardVariants` is exported); `size="sm"` shrinks `--card-spacing` from 6 to 4.
- `Badge`: `default` (tint) / `neutral` (white) / `main` / `amber` / `violet` / `orange` / `teal` / `red` / `green`; sizes `sm | default | lg`; `render` prop for links.
- `Attachment`: root `variant="main"` / `"main-muted"` sets the main surface and matching foreground; `"main-inverted"` / `"main-muted-inverted"` hide the background and border and colour the text `main` (the muted one at 40%); `orientation="thumbnail"` pairs with `<AttachmentMedia variant="thumbnail">` for a 16:9 image and positioned status badge.
- `Progress`: `ProgressLabel` and `ProgressValue` children render inside the track, overlaid on the bar (`absolute inset-0`, `text-xs`, pointer-events off), so the track stays `h-4`. Keep the text short; it clips at the track edge.
- `Alert`: `default` / `destructive` (black). `Empty`/`ItemMedia`: `variant="icon"` for the boxed icon. `Item`: `variant` `default` (page tint) / `neutral` (white, same surface as a `default` Card) / `main` / `amber` / `violet` / `orange` / `teal` (same colours as Card), plus `size` and `orientation` (`horizontal` default / `vertical` stacks media above content).
- `Accordion`: each item is its own shadowed card; trigger is `bg-main`, panel is white; Motion animates the height. Space items with `space-y-4`.
- `Avatar`: outlined with `outline-2`; `size` `sm | default | lg`; `AvatarBadge`, `AvatarGroup`, `AvatarGroupCount`.
- `Checkbox`: slightly rounded (`rounded-sm`) in the kit itself, so every checkbox matches; don't round it again at the call site.
- `Tabs`: `TabsList` variants `default` (boxed) / `line` (underline via `after:`).
- `Select`: pass `items` to `Select` so `SelectValue` shows the label.
- `Tooltip`: renders the Base UI `Arrow` inside the popup, drawn as a clipped rotated square (`before:`) with `border-2 border-border` and `bg-secondary-background` so the triangle carries the neo outline. The popup has no `overflow-hidden` (the arrow protrudes); do not add it back.
- `Toast`: render `Toaster` once around the tree, call `toast.add(...)`.
- `CalendarHeatmap`: compose `CalendarHeatmap` > `CalendarHeatmapBody` (render prop) > `CalendarHeatmapBlock`, optionally with `CalendarHeatmapFooter` > `CalendarHeatmapStat`/`CalendarHeatmapLegend`. Cells take `tooltip={(activity) => ...}` for the built-in neo tooltip (no manual `Tooltip` wrapping). Colours go through `colors={{ scale: "var(--color-chart-5)" }}`; empty cells default to a faint `--color-foreground` mix, not `--color-secondary` (amber). Labels use `opacity-70` (not a muted colour) so they inherit `currentColor` and stay readable on colour `Card` variants. It is width-responsive out of the box: the root is `w-full min-w-0` with `[contain:inline-size]`, so the grid never widens the page; on narrow screens `CalendarHeatmapBody` scrolls horizontally inside the card. The default cell size is 12px; set `blockSize` and `blockMargin` to match another grid when needed (the `/design` three-month preview uses 24px cells and 4px gaps to match `WeekdayHeatmap`). Do not remove the containment or the page will grow to the grid's intrinsic width on mobile.

## Housekeeping

- `design` is a submodule; its own `.gitignore` applies.
- Formatting follows the repo Biome config (tabs, double quotes). Run Biome after every shadcn add.
- The templates in `components/templates/saas` use `useEffect` and hardcoded down-right shadows; treat them as visual reference, not code to copy into the frontend.
