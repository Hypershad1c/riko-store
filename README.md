# Digital services store

A Next.js App Router foundation for a cash-only digital services shop. PostgreSQL is accessed only through Prisma using `DATABASE_URL`, so the hosted database can be changed without changing application code. Online payment providers are intentionally not included.

## Requirements

- Node.js 20.9 or newer
- npm
- A PostgreSQL database (Supabase works)
- A Resend account and verified sender for email flows

## Local setup

1. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `APP_URL`, `SESSION_SECRET`, `RESEND_API_KEY`, and `EMAIL_FROM`. `SESSION_SECRET` should be a random value with at least 32 characters. The Cloudinary values are used by later image and delivery features.
2. Set `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD` (12+ characters), and optionally `SUPERADMIN_NAME` for the initial administrator.
3. Install packages and generate the Prisma client:

   ```bash
   npm install
   npm run db:generate
   ```

4. Apply database migrations and create the first superadmin:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

   Seeding refuses to promote an existing non-superadmin account. The seed also inserts default store settings.

5. Start the development server:

   ```bash
   npm run dev
   ```

   Open <http://localhost:3000>. Register a client account to receive an email verification link. The local reset and verification links use `APP_URL`.

## Useful commands

```bash
npm run dev          # development server
npm run build        # generate Prisma client and build for production
npm run start        # serve the production build
npm run lint         # ESLint
npm test             # permission and append-only audit contract tests
npm run db:generate  # generate Prisma client
npm run db:migrate   # apply committed migrations
npm run db:seed      # create the initial superadmin and default settings
```

For a disposable local database, `npm run db:push` syncs the schema directly. Use migrations for shared or production databases.

## Supabase and Vercel deployment

1. Create a Supabase PostgreSQL project and copy its connection string into `DATABASE_URL`. Use the connection string suitable for the environment (pooled for application traffic; direct connection for schema migration if your Supabase settings provide both).
2. Create a Vercel project from this Git repository. Set the environment variables from `.env.example` for Preview and Production. Use the public deployed origin for `APP_URL`, and set `SESSION_SECRET` to a strong unique random value.
3. Before the first deployment, apply migrations against the production database from a trusted local environment with production `DATABASE_URL`:

   ```bash
   npm run db:migrate
   ```

4. Seed the first superadmin once with the production database URL and the `SUPERADMIN_*` variables set:

   ```bash
   npm run db:seed
   ```

5. Deploy through Vercel. The build script generates Prisma Client before running `next build`. Do not put secrets in `NEXT_PUBLIC_*` variables.

## Foundation included

- Four roles and server-side role utilities, including the admin role-change boundary.
- Hashed passwords, email verification, password-reset tokens, HTTP-only secure session cookies, same-origin checks, and database-backed login/reset rate limits.
- Resend delivery integration and action-link helpers.
- Prisma models for users, sessions, catalog, coupons, orders, messages, reviews, wishlists, settings, and audit history.
- Audit event writer that records actor, role, snapshots, forwarded IP, user agent, and time. PostgreSQL trigger blocks audit-log updates and deletes.
- Store settings with default brand palette and CSS variables loaded on each request.
- `.env.example`, Prisma migrations, and an environment-driven superadmin seed.
- Seller and admin dashboard at `/dashboard` for product image upload, catalog management, coupons, role controls, and live store settings. Only superadmins can open `/dashboard/logs`.
- Storefront at `/services` with search, category and price filters, service detail pages, a browser-persisted bag, database-priced coupon quoting, and cash-only checkout. Orders are created as `NOT_CONFIRMED` and unpaid; checkout never collects online payment.
- Checkout ignores client-supplied prices, snapshots current product names/prices/delivery estimates and currency, checks coupon expiry/use rules inside a serializable transaction, and writes its order and coupon-redemption audit entries with the transaction.
- Customer accounts show owned order history and details, support cancellation only while an order is `NOT_CONFIRMED`, allow a fresh-price reorder into the bag, and provide a generated PDF invoice.
- Sellers, admins, and superadmins can see all orders and customer details, set order status, separately mark cash as paid, and attach delivered files. Delivered files are stored as authenticated Cloudinary assets and are only served to the purchasing client or staff after a server-side ownership check; download links expire after five minutes.
- Status changes send order emails through Resend when configured. File uploads are limited to 50 MB. The `20261205000000_order_delivery` migration adds private delivery file records.
- Clients and staff can exchange messages on an order; messages are scoped to the purchasing client or staff and refresh while the conversation is open. Clients can submit one 1–5 star review per delivered order item. Reviews display on the service page.
- Clients can maintain a wishlist, export their account data as JSON, and permanently delete their account after password confirmation. Past orders are kept with buyer identity and project requirements anonymized; messages and coupon-redemption records are retained with the deleted user reference cleared.
- i18n scaffolding starts in English under `src/i18n`. Add a locale dictionary and include its locale code in `supportedLocales`; `getDirection` is ready to set RTL direction for Arabic, Persian, Hebrew, or Urdu.
- The `20261206000000_account_extras` migration makes order-message authors and coupon-redemption users nullable so account deletion can preserve those historical records.

When `.env` still contains the example database URL, public pages render an empty catalog preview without waiting for a database connection. Set a real PostgreSQL URL and apply migrations to browse products or place orders.

## Security review and deployment readiness

See [SECURITY_REVIEW.md](./SECURITY_REVIEW.md) for the Phase 6 findings, deployment prerequisites, and checks. Vercel deployment requires a project linked to this repository and configured Preview/Production secrets; apply database migrations and seed the first superadmin before serving real orders.
