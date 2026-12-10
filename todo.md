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

### 11. Verify backups and restoration

- [ ] Document and test how to back up and restore store data, including a recovery check in the staging environment.

### 12. Add order email notifications

- [ ] Email `spox618@gmail.com` whenever a customer places an order, with the order details and a direct admin link.
- [ ] Email each customer whenever their order is updated, with a summary of the change and a link to view the order.
