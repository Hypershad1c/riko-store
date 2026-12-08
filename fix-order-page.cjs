const fs = require("fs");
const content = fs.readFileSync("src/app/dashboard/orders/[id]/page.tsx", "utf8");
const search = "OrderConversation dictionary={t} orderId={order.id} initialMessages={messageData} />\n    </>";
const replace = "OrderConversation dictionary={t} orderId={order.id} initialMessages={messageData} />\n      <section className=\"mt-8\" aria-labelledby=\"activity-timeline-title\">\n        <h2 id=\"activity-timeline-title\" className=\"mb-4 font-semibold text-[var(--color-ink)]\">{t.dashboard.activityTimeline}</h2>\n        <OrderActivityTimeline orderId={order.id} dictionary={t} locale={locale} />\n      </section>\n    </>";
const newContent = content.replace(search, replace);
fs.writeFileSync("src/app/dashboard/orders/[id]/page.tsx", newContent);
console.log("Replaced:", content.includes(search) ? "YES" : "NO");
