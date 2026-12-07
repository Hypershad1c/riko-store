# TODO

## Completed

- [x] Rebuild the storefront and account UI with responsive layouts, theme-aware light/dark colors, and restrained motion.
- [x] Rebuild the dashboard workspace shell and overview with role-aware navigation, responsive layouts, theme-aware styling, and reduced-motion support.
- [x] Add live product/order/pending-order metrics and a recent-orders view to the dashboard overview.

## Next up

### 1. Improve order discovery ✅

- [x] Add order search by order ID, customer name, or email.
- [x] Add filters for order status, payment state, and date range.
- [x] Add pagination or cursor-based loading so the order list remains fast as it grows.
- [x] Preserve selected filters in the URL so filtered views can be bookmarked and shared.

### 2. Add useful store reporting

- [ ] Add sales and order-volume trends with selectable date ranges.
- [ ] Keep totals grouped by currency; do not combine unlike currencies.
- [ ] Show clear definitions for paid, unpaid, cancelled, and completed totals.
- [ ] Add CSV export for the currently filtered order list.

### 3. Surface delivery work that needs attention

- [ ] Highlight orders awaiting confirmation and orders that have not been delivered.
- [ ] Make unread customer messages and missing delivery files easy to spot.
- [ ] Add an at-risk or overdue view with configurable timing rules.
- [ ] Keep alerts actionable: each alert should link directly to the order that needs attention.

### 4. Add customer context

- [ ] Show a customerâ€™s order history and lifetime order count from order details.
- [ ] Identify returning customers without exposing unnecessary personal information.
- [ ] Add customer-level filtering to order search and reporting.

## Quality checks for future dashboard changes

- [ ] Verify seller/admin/superadmin permissions for every new action and data view.
- [ ] Test light and dark themes, mobile layouts, keyboard navigation, and reduced motion.
- [ ] Add or update tests for filtering, pagination, exports, and order-status edge cases.
- [ ] Run the production build, targeted lint, and security tests before merging.
