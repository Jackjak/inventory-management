---
name: saas-sidebar-redesign
description: Redesign a Vue 3 + vue-router application into a modern SaaS-style interface - a vertical navigation sidebar on the left instead of a top nav bar, a slim top bar, design tokens for consistent spacing, and a polished professional look - without changing behavior. Use when asked to redesign, modernize or polish a Vue UI, move a top navigation into a sidebar, make the layout look like a SaaS dashboard, or fix inconsistent spacing across pages.
---

# SaaS Sidebar Redesign (Vue 3)

Turns a Vue 3 app with a top navigation bar into a SaaS layout:

```
+-----------+-------------------------------------------+
| Brand     | Top bar: menu btn · breadcrumb · utilities|
|           +-------------------------------------------+
| Nav item  | (optional sticky sub-bar, e.g. filters)   |
| Nav item  +-------------------------------------------+
| Nav item  |                                           |
|           |   Page content (max-width, token padding) |
|           |                                           |
| Collapse  |                                           |
+-----------+-------------------------------------------+
```

This is a presentation change. Routes, data loading, API calls, component logic and user-visible behavior stay exactly as they are.

## Guardrails

- **No behavior changes.** Don't touch API calls, stores, computed logic or route paths. Template edits are allowed only where the layout needs them.
- **No new dependencies.** Icons are inline SVG and styling is plain CSS. Don't add a UI kit, icon package or CSS framework unless the user asks for one.
- **Follow the host project.** Read its CLAUDE.md files first and obey them, for example rules that require a specific agent for `.vue` edits, "no emojis in UI", or `setup()` versus `<script setup>`. Match the existing component style.
- **Keep i18n complete.** If the app has locale files, every new UI string goes into every locale. Don't hardcode labels.
- **Keep the brand.** Map the app's existing colors onto tokens rather than inventing a new palette, unless the user asks for one.

## Workflow

### 1. Discover (read-only)

Find these and write a short inventory before editing anything:

| What | Where to look |
|---|---|
| Routes | `createRouter(...)` in `main.js` / `router/index.js`: paths, names, `meta` |
| Layout shell | The component that renders `<router-view>` and the nav (usually `App.vue` or `layouts/*.vue`) |
| Nav links | `router-link`s in the shell; how the active state is computed |
| Global styles | Unscoped `<style>` in the shell, `main.css`, `style.css`, imported CSS |
| Utility widgets | Language switcher, profile menu, notifications: components to move, not rewrite |
| Header coupling | Grep for the header height (e.g. `top: 70px`), `calc(100vh - ...)`, `position: sticky` |
| Stacking | Grep `z-index` across `src/`; note modals, dropdowns, sticky bars |
| i18n | Composable or plugin (`useI18n`, `vue-i18n`), and the locale files |
| Conventions | CLAUDE.md, existing composables (singleton refs?), API style |

Useful command: `grep -rn "z-index\|sticky\|100vh\|router-link" src --include=*.vue`

### 2. Tokens

Add CSS custom properties on `:root` in the global stylesheet. Start from [references/design-tokens.md](references/design-tokens.md) and map the app's existing palette onto it. Then replace hardcoded values in the shell and in shared global classes such as page headers, cards, grids, buttons and tables.

The tokens cover:
- a 4px spacing scale
- radius, shadow and type scale
- semantic colors
- layout sizes: `--sidebar-width`, `--sidebar-width-collapsed`, `--topbar-height`, `--content-max-width`
- a z-index scale

### 3. Shell

Follow [references/sidebar-template.md](references/sidebar-template.md):

- **Nav items, defined once.** Put the nav items in one array (`navigation.js` or inside the sidebar) with `to`, label key, icon and an optional `exact` flag. The sidebar and the top bar title both read from it.
- **`AppSidebar` component:**
  - brand at the top
  - nav list, with optional groups
  - collapse toggle at the bottom
  - `<aside>` containing `<nav aria-label>`
  - `aria-current="page"` on the active link
- **Active state.** Use an exact match for `/` and a prefix match for the rest, so `/orders/12` keeps "Orders" active. Never mark `/` active on every page.
- **Top bar.** Holds a hamburger button (shown only below 768px), a muted breadcrumb or section title, and the existing utility widgets, moved there as they are.
  - If pages already render their own large title, keep the top bar text small and muted so the title isn't shown twice.
- **Shell grid.** `grid-template-columns: var(--sidebar-width) minmax(0, 1fr)`. The sidebar is `position: sticky; top: 0; height: 100vh`, and the main column scrolls with the document.
- **Shared sidebar state.** Keep `collapsed`, `peek`, `mobileOpen` and the current tier in a small composable (`useSidebar`) using module-level refs, so the top bar and the sidebar share them.

### 4. Behaviors: three responsive tiers

| Width | Sidebar | Toggle does |
|---|---|---|
| **≥ 1280px** (desktop) | Full width with labels | Collapses to an icon rail. The choice is the user's and is saved in `localStorage` |
| **768–1279px** (tablet, small laptop) | **Icon rail by default**, whatever was saved | "Peek": expands to full width *over* the content (fixed, shadow, overlay) so the page doesn't reflow. Not saved |
| **< 768px** (phone) | Hidden; off-canvas drawer opened from a top-bar hamburger | n/a: the drawer is always full width |

- **Icon rail.** Labels and brand text are hidden with CSS, not `v-if`. Each link carries its label as `title` and `aria-label`, so it still has an accessible name.
- **Toggle logic.** One toggle button. In the middle tier it flips `peek`; on desktop it flips `collapsed`. Detect the tier with `matchMedia`, kept in sync on `change`.
  - `aria-expanded` reflects what is actually shown, not the saved preference.
- **Closing peek and the drawer.** Esc, a click on the overlay, or a route change closes them. Crossing a breakpoint resets `peek` and `mobileOpen`.
- **Layout comes from CSS.** The media queries decide the layout and JS only sets state classes (`is-collapsed`, `is-peek`, `is-open`). This means the first paint is already right, with no flash of the wrong width.
- **Reduced motion.** Under `@media (prefers-reduced-motion: reduce)`, turn transitions off.

### 5. Fix coupling

- Replace hardcoded header offsets with `var(--topbar-height)`, for example a filter bar with `top: 70px`.
- Remove `max-width` containers from the old full-width header that now sit inside the main column.
- Map every `z-index` onto the token scale.
- **Don't create a stacking context on the main column:** no `z-index`, `transform`, `filter` or `opacity < 1` on `.app-main` or `.main-content`.
  - Modals rendered inside pages are `position: fixed`.
  - Inside a stacking context they get trapped below the sidebar no matter how high their z-index is.

### 6. Consistency pass

Change styles only, and only where the values clash with the tokens:

- **Page header.** The same title size, subtitle color and bottom margin on every page.
- **Cards.** `--radius-lg`, `1px solid var(--color-border)`, `--space-5` padding, and a shadow only on hover or for elevation.
- **Grids.** `gap: var(--space-5)`, with the same gap between rows of cards and between sections.
- **Tables.** Header row in `--text-xs` uppercase muted, cells padded `--space-3 --space-4`, row hover tint.
- **Buttons and inputs.** One height (36px), one radius (`--radius-md`) and a consistent `:focus-visible` ring.

Don't restyle page-specific charts or data visualizations beyond spacing and colors.

### 7. Verify

Work through [references/checklist.md](references/checklist.md):

- Check at 1440px, 1024px and 375px.
- Check every route.
- Test collapse and reload, the mobile drawer, modals and dropdowns above the sidebar, a locale switch, and keyboard focus.
- Make sure the production build passes.

Report what changed and any item you couldn't verify.
