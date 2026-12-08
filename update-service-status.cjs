const fs = require("fs");
const content = fs.readFileSync("src/app/dashboard/service-status/page.tsx", "utf8");
const newContent = content
  .replace(
    'import { checkCloudinaryHealth } from "@/lib/cloudinary";',
    'import { checkCloudinaryHealth } from "@/lib/cloudinary";\nimport { NotificationTesting } from "@/components/notification-testing";'
  )
  .replace(
    '      <div className="mt-6 rounded-xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-4 text-sm text-[var(--color-muted)]">\n        <p>{t.dashboard.secretsNotExposed}</p>\n      </div>\n    </>',
    '      <div className="mt-6 rounded-xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-4 text-sm text-[var(--color-muted)]">\n        <p>{t.dashboard.secretsNotExposed}</p>\n      </div>\n      <NotificationTesting dictionary={t} />\n    </>'
  );
fs.writeFileSync("src/app/dashboard/service-status/page.tsx", newContent);
console.log("Updated service-status page");
