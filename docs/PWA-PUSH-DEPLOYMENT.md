# Deploy the PWA and Web Push notifications

Use this runbook to enable push notifications for the Riko Store production deployment. The service worker and subscription endpoints are already in the application. Push delivery stays disabled until the VAPID keys are configured and the database migration is applied.

## 1. Generate a VAPID key pair

From the repository root, run:

```sh
npx web-push generate-vapid-keys --json
```

The command prints `publicKey` and `privateKey` values. Generate the pair once and keep it stable. Store both values in a password manager or another approved secret store. Do not paste the private key into source files, commit it, or send it in chat.

If the VAPID pair is replaced later, existing browser subscriptions may need to be removed and created again. Do not generate a new pair for each deployment.

## 2. Add the VAPID variables to Vercel

Open the Riko Store project in Vercel and go to **Settings → Environment Variables**. Add these variables to **Production**:

| Variable | Value | Handling |
| --- | --- | --- |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | The generated `publicKey` | Public key; it is returned to the browser for subscription. |
| `VAPID_PRIVATE_KEY` | The generated `privateKey` | Keep sensitive and server-only. Never add a `NEXT_PUBLIC_` prefix. |
| `VAPID_SUBJECT` | A monitored contact such as `mailto:you@example.com`, or an HTTPS contact URL | Identifies the application to push services. |

Save the variables before deploying the code. Vercel uses environment variables at build and runtime as appropriate. A deployment is required after changing variables used by the application. Add them to Preview only if preview deployments use a safe test workflow.

## 3. Apply the production database migration

The push-subscription model needs the migration in `prisma/migrations/20261211001200_add_push_subscriptions/`. Apply it before deploying code that uses the new table.

From the linked repository, run the migration using the Production environment variables stored in Vercel:

```sh
npx vercel env run -e production -- npm run db:migrate
```

This command requires the Vercel CLI to be authenticated and the local repository to be linked to the correct Vercel project. It passes the production database URL to Prisma without writing it to a local environment file. Confirm that the linked project and Production database are the intended ones before running it.

The script runs `prisma migrate deploy`. Do not use `prisma db push` for production. The migration adds a `push_subscriptions` table and a cascading foreign key to users; it does not modify existing orders or user records.

## 4. Push and deploy the implementation

After Vercel has the variables and the migration has succeeded, push the implementation branch. Vercel can then build and deploy the PWA with the subscription table available.

The application does not send a notification just because a person visits the site. Each customer or staff member must opt in from a user gesture:

- Customers: sign in and open **Account → Account and data → Install & notifications**.
- Staff: sign in and open **Dashboard → Settings → Install & notifications**.

The app sends staff alerts for new orders and customer order messages. It sends customers alerts for order status/payment changes and staff replies. Each browser/device has its own subscription and can be turned off from the same settings card.

## 5. Install and test on each platform

Use the deployed HTTPS domain. Service workers and Web Push require a secure context; `localhost` is allowed for local development.

**Android:** open the storefront in a current browser such as Chrome. Use the browser’s install prompt when available, or open its menu and choose **Install app** or **Add to Home screen**. Sign in, open Settings, and enable notifications.

**iPhone or iPad:** open the storefront in Safari, tap **Share**, then choose **Add to Home Screen**. Open the installed icon, sign in, and tap **Enable notifications** in Account settings. iOS/iPadOS 16.4 or later is required for Web Push from Home Screen web apps. The permission prompt must follow the user’s tap on the enable button. See [WebKit’s Web Push requirements](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/).

For a safe end-to-end test, use a staging deployment or a controlled test account and test order. Confirm a staff device receives the new-order alert, then confirm the customer device receives an order update or staff-reply alert. Do not use another customer’s live order for testing.

## 6. Check deployment problems

- **Settings says push is not configured:** confirm all three VAPID variables exist in Production and redeploy after saving them.
- **The migration fails:** confirm the linked Vercel project and `DATABASE_URL` environment target. Resolve the Prisma error before deploying the code.
- **The browser does not show a permission prompt:** use HTTPS, enable notifications from the settings button, and check the browser or operating-system notification settings. On iPhone/iPad, open the installed Home Screen app rather than a Safari tab.
- **An old device subscription stops working after key changes:** disable notifications on that device, then enable them again with the current key pair.
