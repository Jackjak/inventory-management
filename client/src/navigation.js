// Primary navigation, defined once. The sidebar and the top bar title both read from it.
// Each item: route path, i18n key, icon key, and `exact` for '/' so it does not
// prefix-match every page.
export const navItems = [
  { to: '/', label: 'nav.overview', icon: 'dashboard', exact: true },
  { to: '/inventory', label: 'nav.inventory', icon: 'box' },
  { to: '/orders', label: 'nav.orders', icon: 'list' },
  { to: '/spending', label: 'nav.finance', icon: 'wallet' },
  { to: '/demand', label: 'nav.demandForecast', icon: 'trend' },
  { to: '/reports', label: 'nav.reports', icon: 'chart' }
]

// Exact match for `exact` items, otherwise prefix match so /orders/12 keeps "Orders" active
export function isNavItemActive(item, path) {
  return item.exact ? path === item.to : path === item.to || path.startsWith(item.to + '/')
}
