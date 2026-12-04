# Security review — Phase 6

Review date: 2026-12-04

## Controls reviewed

- Server API routes enforce role and order ownership checks; state-changing browser requests use same-origin validation and schema validation.
- Session identifiers are random, stored as HMAC hashes, and sent in HTTP-only, SameSite=Lax cookies. Passwords use bcrypt. Login and reset requests use database-backed throttling with per-identity and per-IP limits.
- Delivered assets use Cloudinary authenticated storage. The download route checks buyer ownership or staff role before issuing a short-lived attachment URL.
- Audit writes use append-only `create` operations. PostgreSQL rejects row updates and deletes with a trigger. Audit access is restricted to superadmins.
- Site responses set `nosniff`, frame, referrer, and permissions headers; HSTS is enabled only in production.
- User-controlled message, review, and name content is rendered as text; order status email names are HTML-escaped.

## Findings and deployment blockers

1. **Production services are not configured in this checkout.** `.env` still targets the example local PostgreSQL database, which is unavailable. Resend and Cloudinary values are templates. The Vercel account has no linked project for this repository; the existing `my-ecommerce-store` project points to a different GitHub repository. A production deployment would not support account, order, email, or delivery-file flows, so none was created.
2. **Prisma CLI transitive advisories are mitigated with tested npm overrides.** The lockfile pins `deepmerge-ts` 8.0.2 and `effect` 3.22.6, which clear the four `npm audit` findings without changing Prisma 6.19.3. The affected deepmerge versions are vulnerable to stack exhaustion on recursive objects ([GitHub advisory](https://github.com/advisories/GHSA-ggr8-5vv4-36mx)); affected Effect versions include a ReDoS ([GitHub advisory](https://github.com/advisories/GHSA-7589-6fvf-x4pw)). Prisma's config only merges the developer-authored CLI config, limiting remote exposure of the deepmerge issue ([Prisma issue analysis](https://github.com/prisma/orm/issues/30052)). `prisma validate`, `prisma generate`, and the production build pass with these overrides. Recheck `npm audit` after dependency updates.
3. **Audit trigger verification needs a live PostgreSQL integration run.** Automated tests verify the audit writer payload and that the committed migration installs an `UPDATE OR DELETE` blocker. The database is unavailable here, so the trigger itself was not exercised against PostgreSQL.
4. **Forwarded IP headers must come from a trusted proxy.** The app uses the first `x-forwarded-for` address for audit attribution and rate limits. Keep the app behind Vercel or another proxy that overwrites this header; do not expose the Node server directly to untrusted clients.
5. **No Content Security Policy is enabled.** A strict policy needs to account for Next.js runtime scripts and Cloudinary images. Configure and test a nonce-based policy before adding one; the other response security headers are enabled now.

## Deployment checklist

1. Link this repository to a new or correctly identified Vercel project; do not reuse the unrelated existing project without confirming ownership and intent.
2. Configure separate Preview and Production values for `DATABASE_URL`, `SESSION_SECRET`, `APP_URL`, `RESEND_API_KEY`, `EMAIL_FROM`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
3. Apply committed Prisma migrations to the intended database, then seed its initial superadmin from environment variables.
4. Deploy a Vercel Preview and exercise registration, verification, role permissions, checkout, order messaging, account export/deletion, and private file downloads against a disposable database.
5. Resolve or explicitly accept the Prisma CLI advisories, then promote only after the Preview checks pass.

See `npm test`, `npm run lint`, `npx tsc --noEmit`, and `npm run build` for the automated checks run for this phase.
