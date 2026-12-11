# TODO

## Completed

- [x] Rebuild the storefront and account UI with responsive layouts, theme-aware light/dark colors, and restrained motion.
- [x] Rebuild the dashboard workspace shell and overview with role-aware navigation, responsive layouts, theme-aware styling, and reduced-motion support.
- [x] Add live product/order/pending-order metrics and a recent-orders view to the dashboard overview.

## Next up

### 1. Improve order discovery ?

- [x] Add order search by order ID, customer name, or email.
- [x] Add filters for order status, payment state, and date range.
- [x] Add pagination or cursor-based loading so the order list remains fast as it grows.
- [x] Preserve selected filters in the URL so filtered views can be bookmarked and shared.

### 2. Add useful store reporting

- [x] Add sales and order-volume trends with selectable date ranges.
- [x] Keep totals grouped by currency; do not combine unlike currencies.
- [x] Show clear definitions for paid, unpaid, cancelled, and completed totals.
- [x] Add CSV export for the currently filtered order list.

### 3. Surface delivery work that needs attention

- [x] Highlight orders awaiting confirmation and orders that have not been delivered.
- [x] Make unread customer messages and missing delivery files easy to spot.
- [x] Add an at-risk or overdue view with configurable timing rules.
- [x] Keep alerts actionable: each alert should link directly to the order that needs attention.

### 4. Add customer context

- [x] Show a customer order history and lifetime order count from order details.
- [x] Identify returning customers without exposing unnecessary personal information.
- [x] Add customer-level filtering to order search and reporting.

## Quality checks for future dashboard changes

- [x] Verify seller/admin/superadmin permissions for every new action and data view.
- [x] Test light and dark themes, mobile layouts, keyboard navigation, and reduced motion.
- [x] Add or update tests for filtering, pagination, exports, and order-status edge cases.
- [x] Run the production build, targeted lint, and security tests before merging.

## Additional requested work

### 5. Add a verified client test user

- [x] Create a dedicated verified `CLIENT` account for manual end-to-end testing.
- [x] Use the account to manually test client-facing flows without storing its password in the repository.

### 6. Add an admin service-status page

- [x] Add an admin-only page showing the health/status of each configured service, starting with Cloudinary.
- [x] Show availability, last-checked time, and useful diagnostic details without exposing API keys or other secrets.

### 7. Add a safe staging test environment (DONE)

- [x] Create an isolated non-production environment with sample orders across every status and both paid/unpaid states.
- [x] Keep test data and actions isolated from production customer and order data.

### 8. Add an end-to-end order test checklist (DONE)

- [x] Document and manually test the client-to-seller flow: place an order, confirm it, deliver it, record payment, and verify the customer-facing updates.

### 9. Add an order activity timeline (DONE)

- [x] Show order status changes, payment updates, messages, and the team member responsible for each event.

### 10. Check notification delivery (DONE)

- [x] Add a safe way to test order emails and customer notifications and show delivery failures clearly.

### 11. Verify backups and restoration (DONE)

- [x] Document and test how to back up and restore store data, including a recovery check in the staging environment.

### 12. Add order email notifications (DONE)

- [x] Email `spox618@gmail.com` whenever a customer places an order, with the order details and a direct admin link.
- [x] Email each customer whenever their order is updated, with a summary of the change and a link to view the order.

### 13. Plan and build a cross-platform PWA (DONE)

**Architecture:** Extend the existing Next.js App Router storefront as one responsive PWA for Android and iOS, rather than maintaining separate mobile codebases. Add a web app manifest and a maintained Next.js-compatible service worker. Cache the app shell and public static assets with an offline fallback; keep authentication, sessions, cart, checkout, payment, and private order APIs network-only. Use Web Push for supported installed PWAs, with email or in-app notifications as a fallback.

- [x] Add the web app manifest, app icons (including maskable icons), theme/background colors, standalone display mode, start URL, and scope.
- [x] Add a service worker with versioned asset caching, an offline page, and a clear update/reload flow.
- [x] Add iOS/iPadOS support: Apple touch icons, standalone metadata, safe-area layouts, and instructions to install through Safari’s Add to Home Screen flow.
- [x] Add Android support: verify Chrome installability, the browser install prompt, standalone launch, and app shortcuts if useful.
- [x] If push notifications are enabled, add secure Web Push subscriptions and delivery with server-side VAPID keys. Support Android and eligible iOS/iPadOS Home Screen installations (iOS/iPadOS 16.4+), and provide a graceful fallback where push is unavailable or declined.
- [x] Test installation, launches, updates, deep links, offline behavior, and notification permissions on real iOS Safari and Android Chrome devices.

### 14. Add verified-purchase reviews

- [ ] Ask customers for a review after a matching order is completed or delivered.
- [ ] Allow reviews only for products in the customer’s completed orders, label them as verified purchases, and prevent duplicate reviews for the same order.
- [ ] Add an admin moderation queue to approve, reject, or hide reviews; show only approved reviews publicly.
- [ ] Test purchase eligibility, duplicate prevention, moderation permissions, and review visibility.

### 15. Add opted-in abandoned-cart reminders

- [ ] Send reminders only to customers who have opted in to marketing emails.
- [ ] Add a configurable delay and a secure link that restores the customer’s cart without exposing payment details.
- [ ] Stop reminders after purchase or opt-out, provide an unsubscribe path, and cap reminder frequency.
- [ ] Test consent, unsubscribe, purchase suppression, and resume-checkout behavior.

### 16. Add an order support inbox

- [ ] Let customers start and continue support conversations from their order pages.
- [ ] Add an admin/seller inbox linked to each order, with unread indicators and read/unread state.
- [ ] Enforce customer order ownership and staff permissions for every conversation and reply.
- [ ] Test message delivery, access control, unread counts, and conversation history.

### 17. Add sales insights

- [x] Track privacy-conscious funnel events from product discovery through cart, checkout, and completed order.
- [x] Show conversion, repeat customers, top products, and checkout drop-off stages for a selectable date range.
- [x] Define each metric clearly and keep sales totals separated by currency.
- [x] Test metric calculations, date filters, permissions, and currency handling.

### 18. Add PWA push notifications (DONE)

- [x] Notify admins about new orders and unread support messages, and notify customers about order updates and support replies.
- [x] Add per-user opt-in and opt-out controls, store push subscriptions securely, and keep VAPID keys server-side.
- [x] Support Android Chrome and eligible installed iOS/iPadOS PWAs; fall back to email or in-app notices where push is unavailable or declined.
- [x] Test notification permissions, delivery, unsubscribe, stale subscriptions, and deep links on real iOS and Android devices.
