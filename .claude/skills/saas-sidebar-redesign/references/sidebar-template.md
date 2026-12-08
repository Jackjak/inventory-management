# Sidebar reference implementation

This is a starting point, not something to paste blindly. Adapt it to the host project:

- `setup()` versus `<script setup>`
- the i18n function, if any (replace `t(...)` with plain strings when there is no i18n)
- the brand
- the route list

## `navigation.js`: nav items, defined once

```js
// Each item: route path, i18n key (or plain label), icon key, and `exact` for routes like '/'
// that would otherwise prefix-match every page.
export const navItems = [
  { to: '/', label: 'nav.overview', icon: 'dashboard', exact: true },
  { to: '/inventory', label: 'nav.inventory', icon: 'box' }
  // ...one entry per routed page, in the order they should appear
]

// Optional grouping: [{ label: 'nav.groupOperations', items: [...] }, ...]

export function isNavItemActive(item, path) {
  return item.exact ? path === item.to : path === item.to || path.startsWith(item.to + '/')
}
```

## `composables/useSidebar.js`: shared state

```js
import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'sidebar-collapsed'

// Breakpoints must match the media queries in AppSidebar.vue and the shell CSS.
const TABLET_QUERY = '(min-width: 768px) and (max-width: 1279px)'
const MOBILE_QUERY = '(max-width: 767px)'

// Module-level refs make this a singleton: the sidebar and the top bar share one state.
const collapsed = ref(localStorage.getItem(STORAGE_KEY) === 'true') // desktop preference, persisted
const peek = ref(false)       // tablet: rail temporarily expanded over content
const mobileOpen = ref(false) // phone: drawer open

const tabletMq = window.matchMedia(TABLET_QUERY)
const mobileMq = window.matchMedia(MOBILE_QUERY)
const tier = ref(mobileMq.matches ? 'mobile' : tabletMq.matches ? 'tablet' : 'desktop')

// Crossing a breakpoint resets transient states so nothing stays open in the wrong mode.
const syncTier = () => {
  tier.value = mobileMq.matches ? 'mobile' : tabletMq.matches ? 'tablet' : 'desktop'
  peek.value = false
  mobileOpen.value = false
}
tabletMq.addEventListener('change', syncTier)
mobileMq.addEventListener('change', syncTier)

watch(collapsed, (value) => localStorage.setItem(STORAGE_KEY, String(value)))

export function useSidebar() {
  // What is actually on screen: rail on tablet unless peeking, user choice on desktop.
  const isRail = computed(() =>
    tier.value === 'tablet' ? !peek.value : tier.value === 'desktop' && collapsed.value
  )

  // One toggle, tier-aware: tablet peeks (transient), desktop collapses (persisted).
  const toggle = () => {
    if (tier.value === 'tablet') peek.value = !peek.value
    else collapsed.value = !collapsed.value
  }

  const openMobile = () => { mobileOpen.value = true }
  const closeOverlays = () => { peek.value = false; mobileOpen.value = false }

  return { collapsed, peek, mobileOpen, tier, isRail, toggle, openMobile, closeOverlays }
}
```

## `components/AppSidebar.vue`

```vue
<template>
  <aside
    id="app-sidebar"
    class="sidebar"
    :class="{ 'is-collapsed': collapsed, 'is-peek': peek, 'is-open': mobileOpen }"
  >
    <div class="sidebar-brand">
      <span class="brand-mark" aria-hidden="true">{{ brandInitial }}</span>
      <div class="brand-text">
        <span class="brand-name">{{ t('nav.companyName') }}</span>
        <span class="brand-sub">{{ t('nav.subtitle') }}</span>
      </div>
    </div>

    <nav class="sidebar-nav" :aria-label="t('nav.primary')">
      <router-link
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        :class="{ 'is-active': isNavItemActive(item, route.path) }"
        :aria-current="isNavItemActive(item, route.path) ? 'page' : undefined"
        :title="isRail ? t(item.label) : undefined"
        :aria-label="isRail ? t(item.label) : undefined"
      >
        <svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path :d="icons[item.icon]" />
        </svg>
        <span class="nav-label">{{ t(item.label) }}</span>
      </router-link>
    </nav>

    <div class="sidebar-footer">
      <button
        type="button"
        class="nav-item collapse-btn"
        :aria-expanded="String(!isRail)"
        aria-controls="app-sidebar"
        :aria-label="isRail ? t('nav.expand') : t('nav.collapse')"
        :title="isRail ? t('nav.expand') : undefined"
        @click="toggle"
      >
        <svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path :d="icons.chevronLeft" />
        </svg>
        <span class="nav-label">{{ isRail ? t('nav.expand') : t('nav.collapse') }}</span>
      </button>
    </div>
  </aside>

  <!-- Backdrop for the tablet peek and the phone drawer -->
  <div v-if="peek || mobileOpen" class="sidebar-overlay" aria-hidden="true" @click="closeOverlays"></div>
</template>

<script>
import { computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { navItems, isNavItemActive } from '../navigation'
import { useSidebar } from '../composables/useSidebar'
import { useI18n } from '../composables/useI18n'

// 24x24 stroke icons (single path each). Add more as needed; keep the stroke style consistent.
const icons = {
  dashboard: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  wallet: 'M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  chart: 'M4 20V10M10 20V4M16 20v-7M2 20h20',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  chevronLeft: 'M15 18l-6-6 6-6',
  menu: 'M4 6h16M4 12h16M4 18h16'
}

export default {
  name: 'AppSidebar',
  setup() {
    const route = useRoute()
    const { t } = useI18n()
    const { collapsed, peek, mobileOpen, isRail, toggle, closeOverlays } = useSidebar()

    const brandInitial = computed(() => t('nav.companyName').charAt(0))

    // Close the tablet peek / phone drawer whenever navigation happens
    watch(() => route.fullPath, closeOverlays)

    const onKeydown = (e) => {
      if (e.key === 'Escape' && (peek.value || mobileOpen.value)) closeOverlays()
    }
    onMounted(() => document.addEventListener('keydown', onKeydown))
    onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))

    return { route, t, navItems, isNavItemActive, icons, collapsed, peek, mobileOpen, isRail, toggle, closeOverlays, brandInitial }
  }
}
</script>

<style scoped>
.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--sidebar-bg);
  color: var(--sidebar-text);
  z-index: var(--z-sidebar);
  overflow: hidden;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: var(--topbar-height);
  padding: 0 var(--space-4);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
}
.brand-mark {
  width: 32px; height: 32px; flex-shrink: 0;
  display: grid; place-items: center;
  border-radius: var(--radius-md);
  background: var(--color-accent); color: #fff;
  font-weight: 700; font-size: var(--text-sm);
}
.brand-text { display: flex; flex-direction: column; min-width: 0; line-height: var(--leading-tight); }
.brand-name { color: var(--sidebar-text-active); font-weight: 600; font-size: var(--text-sm); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.brand-sub { font-size: var(--text-xs); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.sidebar-nav { flex: 1; overflow-y: auto; padding: var(--space-4) var(--space-3); display: flex; flex-direction: column; gap: var(--space-1); }
.sidebar-footer { padding: var(--space-3); border-top: 1px solid rgba(255, 255, 255, 0.06); }

.nav-item {
  position: relative;
  display: flex; align-items: center; gap: var(--space-3);
  height: 40px; padding: 0 var(--space-3);
  border-radius: var(--radius-md);
  color: var(--sidebar-text);
  font: 500 var(--text-sm) var(--font-sans);
  text-decoration: none; white-space: nowrap;
  background: none; border: 0; width: 100%; cursor: pointer; text-align: left;
  transition: background var(--transition-fast), color var(--transition-fast);
}
.nav-item:hover { background: var(--sidebar-item-hover); color: var(--sidebar-text-active); }
.nav-item.is-active { background: var(--sidebar-item-active); color: var(--sidebar-text-active); }
.nav-item.is-active::before {
  content: ''; position: absolute; left: calc(-1 * var(--space-3)); top: 8px; bottom: 8px;
  width: 3px; border-radius: 0 3px 3px 0; background: var(--sidebar-accent);
}
.nav-item:focus-visible { outline: 2px solid var(--sidebar-accent); outline-offset: -2px; }

.nav-icon { width: 20px; height: 20px; flex-shrink: 0; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.collapse-btn .nav-icon { transition: transform var(--transition-base); }

/* Icon rail: labels hidden via CSS (not v-if) so the right state paints before JS runs.
   Desktop (>= 1280): rail only when the user collapsed it.
   Tablet (768-1279): rail by default, unless peeking. */
@media (min-width: 1280px) {
  .sidebar.is-collapsed .brand-text,
  .sidebar.is-collapsed .nav-label { display: none; }
  .sidebar.is-collapsed .sidebar-brand,
  .sidebar.is-collapsed .nav-item { justify-content: center; padding: 0; }
  .sidebar.is-collapsed .collapse-btn .nav-icon { transform: rotate(180deg); }
}
@media (min-width: 768px) and (max-width: 1279px) {
  .sidebar:not(.is-peek) .brand-text,
  .sidebar:not(.is-peek) .nav-label { display: none; }
  .sidebar:not(.is-peek) .sidebar-brand,
  .sidebar:not(.is-peek) .nav-item { justify-content: center; padding: 0; }
  .sidebar:not(.is-peek) .collapse-btn .nav-icon { transform: rotate(180deg); }

  /* Peek floats over content at full width; the grid column stays rail-sized so nothing reflows */
  .sidebar.is-peek {
    position: fixed; left: 0; top: 0;
    width: var(--sidebar-width);
    z-index: var(--z-drawer);
    box-shadow: var(--shadow-lg);
  }
}

/* Phone (< 768): off-canvas drawer */
@media (max-width: 767px) {
  .sidebar {
    position: fixed; left: 0; top: 0;
    width: var(--sidebar-width);
    transform: translateX(-100%);
    transition: transform var(--transition-base);
    z-index: var(--z-drawer);
    box-shadow: var(--shadow-lg);
  }
  .sidebar.is-open { transform: translateX(0); }
  .sidebar-footer { display: none; } /* the drawer is always full width */
}

.sidebar-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45); z-index: var(--z-overlay); }
@media (min-width: 1280px) { .sidebar-overlay { display: none; } }
</style>
```

## Shell (in the layout component)

```vue
<template>
  <div class="app-shell" :class="{ 'is-collapsed': collapsed }">
    <AppSidebar />
    <div class="app-main">
      <header class="topbar">
        <button type="button" class="topbar-menu" :aria-label="t('nav.openMenu')"
                aria-controls="app-sidebar" :aria-expanded="String(mobileOpen)" @click="openMobile">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <div class="topbar-title">{{ currentTitle }}</div>
        <div class="topbar-actions"><!-- existing utility widgets, moved here unchanged --></div>
      </header>
      <!-- optional sticky sub-bar (e.g. filters) with top: var(--topbar-height) -->
      <main class="main-content"><router-view /></main>
    </div>
    <!-- app-level modals stay here -->
  </div>
</template>
```

`currentTitle`: use `route.meta.title` when it exists. Otherwise use `t(navItems.find(i => isNavItemActive(i, route.path))?.label)`.

```css
.app-shell {
  display: grid;
  grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
  min-height: 100vh;
  transition: grid-template-columns var(--transition-base);
}
.app-shell.is-collapsed { grid-template-columns: var(--sidebar-width-collapsed) minmax(0, 1fr); }

/* No z-index/transform/filter here: keeps page modals out of a trapped stacking context */
.app-main { min-width: 0; display: flex; flex-direction: column; }

/* Pin the main column explicitly. When the sidebar turns position: fixed (tablet peek), it leaves
   grid flow, and auto-placement would otherwise drop .app-main into the narrow rail column. */
.app-main { grid-column: 2; }
@media (max-width: 767px) { .app-main { grid-column: 1; } }

.topbar {
  position: sticky; top: 0; z-index: var(--z-topbar);
  height: var(--topbar-height);
  display: flex; align-items: center; gap: var(--space-4);
  padding: 0 var(--content-padding-x);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}
.topbar-title { font-size: var(--text-sm); font-weight: 600; color: var(--color-text-secondary); }
.topbar-actions { margin-left: auto; display: flex; align-items: center; gap: var(--space-3); }
.topbar-menu { display: none; width: 36px; height: 36px; border: 0; border-radius: var(--radius-md); background: none; color: var(--color-text-secondary); cursor: pointer; place-items: center; }
.topbar-menu:hover { background: var(--color-surface-muted); }
.topbar-menu svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; }

.main-content {
  flex: 1; width: 100%;
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: var(--content-padding-y) var(--content-padding-x);
}

/* Desktop collapse only applies at >= 1280; tablet is always rail-width (peek floats over it) */
@media (max-width: 1279px) {
  .app-shell, .app-shell.is-collapsed { grid-template-columns: var(--sidebar-width-collapsed) minmax(0, 1fr); }
}
@media (max-width: 767px) {
  .app-shell, .app-shell.is-collapsed { grid-template-columns: minmax(0, 1fr); }
  .topbar-menu { display: grid; }
}
```

The `.app-shell.is-collapsed` class should be bound to `collapsed`, the saved desktop preference. The media queries make it irrelevant below 1280px.

## i18n keys to add (every locale)

`nav.primary` (nav landmark label), `nav.collapse`, `nav.expand`, `nav.openMenu`, plus a label for any nav item that is currently hardcoded.
