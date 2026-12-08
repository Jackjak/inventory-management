# Design tokens

Paste this into the global stylesheet (`:root`), then **map the brand**:

- Replace the `--color-*` values with the app's existing colors.
- Find the app's main dark text color, muted text color, border color and accent color. These are usually the most frequent hex values in the global CSS:
  `grep -rhoE "#[0-9a-fA-F]{6}" src | sort | uniq -c | sort -rn | head`
- Keep the semantic names, so components never reference raw hex.

```css
:root {
  /* Spacing: 4px scale */
  --space-1: 0.25rem;   /* 4  */
  --space-2: 0.5rem;    /* 8  */
  --space-3: 0.75rem;   /* 12 */
  --space-4: 1rem;      /* 16 */
  --space-5: 1.25rem;   /* 20 */
  --space-6: 1.5rem;    /* 24 */
  --space-8: 2rem;      /* 32 */
  --space-10: 2.5rem;   /* 40 */
  --space-12: 3rem;     /* 48 */

  /* Radius */
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 10px;
  --radius-full: 999px;

  /* Type scale */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 0.9375rem;
  --text-lg: 1.125rem;
  --text-xl: 1.375rem;
  --text-2xl: 1.75rem;
  --leading-tight: 1.25;
  --leading-normal: 1.5;

  /* Colors (semantic, so map the brand here) */
  --color-bg: #f8fafc;            /* app background */
  --color-surface: #ffffff;       /* cards, top bar */
  --color-surface-muted: #f1f5f9; /* hover fills, table headers */
  --color-border: #e2e8f0;
  --color-border-strong: #cbd5e1;
  --color-text: #0f172a;
  --color-text-secondary: #334155;
  --color-text-muted: #64748b;
  --color-accent: #2563eb;
  --color-accent-soft: #eff6ff;
  --color-success: #059669;
  --color-warning: #d97706;
  --color-danger: #dc2626;
  --color-focus: rgba(37, 99, 235, 0.35);

  /* Sidebar (dark rail; for a light sidebar use surface/border values instead) */
  --sidebar-bg: #0f172a;
  --sidebar-text: #94a3b8;
  --sidebar-text-active: #ffffff;
  --sidebar-item-hover: rgba(255, 255, 255, 0.06);
  --sidebar-item-active: rgba(255, 255, 255, 0.10);
  --sidebar-accent: #60a5fa;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);
  --shadow-lg: 0 12px 32px rgba(15, 23, 42, 0.16);

  /* Layout */
  --sidebar-width: 248px;
  --sidebar-width-collapsed: 68px;
  --topbar-height: 60px;
  --content-max-width: 1440px;
  --content-padding-x: var(--space-8);
  --content-padding-y: var(--space-6);

  /* Z-index scale (low -> high) */
  --z-base: 1;
  --z-sticky: 100;     /* sticky sub-bars (filters) */
  --z-topbar: 110;
  --z-sidebar: 200;
  --z-overlay: 300;    /* mobile drawer backdrop */
  --z-drawer: 310;     /* mobile sidebar */
  --z-dropdown: 1000;
  --z-modal: 2000;
  --z-toast: 3000;

  /* Motion */
  --transition-fast: 120ms ease;
  --transition-base: 200ms ease;
}

@media (max-width: 1023px) {
  :root { --content-padding-x: var(--space-4); --content-padding-y: var(--space-4); }
}

@media (prefers-reduced-motion: reduce) {
  :root { --transition-fast: 0ms; --transition-base: 0ms; }
}

/* Shared focus ring */
:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }
```

## Choosing between a light and a dark sidebar

- **Dark sidebar** (default above): the strongest "SaaS" look, and it fits slate or navy brands.
- **Light sidebar**: better when the brand is light or colorful. Use these values:
  - `--sidebar-bg: var(--color-surface)`
  - `--sidebar-text: var(--color-text-muted)`
  - `--sidebar-text-active: var(--color-accent)`
  - `--sidebar-item-active: var(--color-accent-soft)`
  - a `1px solid var(--color-border)` right border

## Existing z-index values

Map each literal to the nearest token by role, not by number. A dropdown at `z-index: 50` becomes `var(--z-dropdown)`.
