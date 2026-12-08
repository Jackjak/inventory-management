import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'sidebar-collapsed'

// Breakpoints must match the media queries in AppSidebar.vue and the shell CSS in App.vue.
//   desktop >= 1280: full sidebar, user can collapse to a rail (persisted)
//   tablet 768-1279: icon rail by default; toggle "peeks" the full sidebar over content (not persisted)
//   mobile  < 768:   off-canvas drawer opened from the top-bar hamburger
const TABLET_QUERY = '(min-width: 768px) and (max-width: 1279px)'
const MOBILE_QUERY = '(max-width: 767px)'

// Module-level refs make this a singleton: the sidebar and the top bar share one state.
const collapsed = ref(localStorage.getItem(STORAGE_KEY) === 'true') // desktop preference, persisted
const peek = ref(false)       // tablet: rail temporarily expanded over content
const mobileOpen = ref(false) // phone: drawer open

const tabletMq = window.matchMedia(TABLET_QUERY)
const mobileMq = window.matchMedia(MOBILE_QUERY)
const getTier = () => (mobileMq.matches ? 'mobile' : tabletMq.matches ? 'tablet' : 'desktop')
const tier = ref(getTier())

// Crossing a breakpoint resets transient states so nothing stays open in the wrong mode.
const syncTier = () => {
  tier.value = getTier()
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
