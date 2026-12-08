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

// 24x24 stroke icons (single path each); keep the stroke style consistent when adding more
const icons = {
  dashboard: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  wallet: 'M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  chart: 'M4 20V10M10 20V4M16 20v-7M2 20h20',
  chevronLeft: 'M15 18l-6-6 6-6'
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

    return {
      route,
      t,
      navItems,
      isNavItemActive,
      icons,
      collapsed,
      peek,
      mobileOpen,
      isRail,
      toggle,
      closeOverlays,
      brandInitial
    }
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
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: var(--radius-md);
  background: var(--color-accent);
  color: #fff;
  font-weight: 700;
  font-size: var(--text-sm);
}

.brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: var(--leading-tight);
}

.brand-name {
  color: var(--sidebar-text-active);
  font-weight: 600;
  font-size: var(--text-sm);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.brand-sub {
  font-size: var(--text-xs);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-4) var(--space-3);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.sidebar-footer {
  padding: var(--space-3);
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: 40px;
  padding: 0 var(--space-3);
  border-radius: var(--radius-md);
  color: var(--sidebar-text);
  font: 500 var(--text-sm) var(--font-sans);
  text-decoration: none;
  white-space: nowrap;
  background: none;
  border: 0;
  width: 100%;
  cursor: pointer;
  text-align: left;
  transition: background var(--transition-fast), color var(--transition-fast);
}

.nav-item:hover {
  background: var(--sidebar-item-hover);
  color: var(--sidebar-text-active);
}

.nav-item.is-active {
  background: var(--sidebar-item-active);
  color: var(--sidebar-text-active);
}

.nav-item.is-active::before {
  content: '';
  position: absolute;
  left: calc(-1 * var(--space-3));
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--sidebar-accent);
}

.nav-item:focus-visible {
  outline: 2px solid var(--sidebar-accent);
  outline-offset: -2px;
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.collapse-btn .nav-icon {
  transition: transform var(--transition-base);
}

/* Icon rail: labels hidden via CSS (not v-if) so the right state paints before JS runs.
   Desktop (>= 1280): rail only when the user collapsed it.
   Tablet (768-1279): rail by default, unless peeking. */
@media (min-width: 1280px) {
  .sidebar.is-collapsed .brand-text,
  .sidebar.is-collapsed .nav-label {
    display: none;
  }

  .sidebar.is-collapsed .sidebar-brand,
  .sidebar.is-collapsed .nav-item {
    justify-content: center;
    padding: 0;
  }

  .sidebar.is-collapsed .collapse-btn .nav-icon {
    transform: rotate(180deg);
  }
}

@media (min-width: 768px) and (max-width: 1279px) {
  .sidebar:not(.is-peek) .brand-text,
  .sidebar:not(.is-peek) .nav-label {
    display: none;
  }

  .sidebar:not(.is-peek) .sidebar-brand,
  .sidebar:not(.is-peek) .nav-item {
    justify-content: center;
    padding: 0;
  }

  .sidebar:not(.is-peek) .collapse-btn .nav-icon {
    transform: rotate(180deg);
  }

  /* Peek floats over content at full width; the grid column stays rail-sized so nothing reflows */
  .sidebar.is-peek {
    position: fixed;
    left: 0;
    top: 0;
    width: var(--sidebar-width);
    z-index: var(--z-drawer);
    box-shadow: var(--shadow-lg);
  }
}

/* Phone (< 768): off-canvas drawer */
@media (max-width: 767px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    width: var(--sidebar-width);
    transform: translateX(-100%);
    /* visibility keeps off-screen links out of the tab order; it flips after the slide-out ends */
    visibility: hidden;
    transition: transform var(--transition-base), visibility 0s linear var(--transition-base);
    z-index: var(--z-drawer);
    box-shadow: var(--shadow-lg);
  }

  .sidebar.is-open {
    transform: translateX(0);
    visibility: visible;
    transition: transform var(--transition-base), visibility 0s;
  }

  /* The drawer is always full width */
  .sidebar-footer {
    display: none;
  }
}

.sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  z-index: var(--z-overlay);
}

@media (min-width: 1280px) {
  .sidebar-overlay {
    display: none;
  }
}
</style>
