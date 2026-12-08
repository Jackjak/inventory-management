# Verification checklist

Run the app and check each item. Use a browser automation tool (for example Playwright) if one is available, and take screenshots at 1440x900, 1024x768 and 375x812. Report any item that could not be verified.

## Layout
- [ ] Sidebar on the left, full height, with the brand at the top and collapse at the bottom.
- [ ] No old top nav is left over. The top bar holds the hamburger (mobile only), the title or breadcrumb, and the utility widgets.
- [ ] Content is aligned to the same left edge and padding on every page.
- [ ] No horizontal scrollbar at 1440, 1024 or 375 widths.
- [ ] Sticky sub-bars (filters) sit directly under the top bar while scrolling, with no gap or overlap.

## Navigation
- [ ] Every route in the router has a sidebar item, unless it was deliberately hidden before.
- [ ] Clicking each item loads the right page.
- [ ] Exactly one item is active per page. `/` is not active on other pages.
- [ ] The active item has `aria-current="page"`.
- [ ] A browser back or forward updates the active state.

## Collapse (desktop)
- [ ] Collapsing gives an icon rail. Labels show as tooltips (`title`) and the content column widens.
- [ ] The collapsed state survives a page reload (localStorage).
- [ ] The toggle button has `aria-expanded` and a translated label.

## Tablet icon rail (768–1279px, check at 1024)
- [ ] The sidebar shows icons only by default, even when desktop collapse is saved as off.
- [ ] Hovering an icon shows its label (`title`); screen readers announce it (`aria-label`).
- [ ] The toggle expands the sidebar over the content with an overlay, and the content does not shift or reflow.
- [ ] Esc, a click on the overlay, and choosing a nav item each return it to the rail.
- [ ] Peeking does not change the saved desktop preference (check in localStorage).
- [ ] Resizing from 1440 to 1024 and back gives the right mode each way, and nothing stays open.

## Phone drawer (< 768px)
- [ ] The sidebar is hidden by default and the hamburger is visible.
- [ ] The hamburger opens the drawer, and an overlay dims the page.
- [ ] A click on the overlay, the Esc key, and choosing a nav item each close the drawer.
- [ ] The drawer shows full labels even if desktop collapse is on.
- [ ] The top bar fits on one line at 375: utility widgets drop their text labels (icon or avatar only) and the section title isn't truncated.

## Stacking
- [ ] Modals opened from inside pages cover the sidebar and the top bar.
- [ ] Dropdowns (profile, language) open above the page content and the sticky sub-bars.
- [ ] Every `z-index` in `src/` uses a token, or is intentionally local (`z-index: 1` inside a component).

## Visual consistency
- [ ] Page headers have the same size, weight and spacing on every page.
- [ ] Cards share one radius, border and padding. Grid gaps match.
- [ ] Buttons and inputs share one height, one radius and one focus ring.
- [ ] No raw hex colors remain in the shell or shared global classes.

## Accessibility
- [ ] Tab order: skip to or reach the nav, then the top bar actions, then the content. The focus ring is visible everywhere.
- [ ] Icons are `aria-hidden`, and icon-only buttons have `aria-label`.
- [ ] Text contrast on the sidebar is at least 4.5:1 for labels.
- [ ] With `prefers-reduced-motion: reduce`, there are no slide or width transitions.

## i18n and regression
- [ ] Switching locale translates every sidebar and top bar string. No raw keys like `nav.reports` appear.
- [ ] Data, filters and interactions behave exactly as before. Spot-check one filter and one modal per page.
- [ ] The browser console has no new errors or warnings.
- [ ] The production build passes (`npm run build` or the project's equivalent).
- [ ] Existing test suites still pass.
