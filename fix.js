const fs = require("fs");
const path = "src/app/dashboard/orders/page.tsx";
let content = fs.readFileSync(path, "utf8");

content = content.replace("{t.dashboard.overdue || \"Overdue\"} (>14d): <b> {overdueCount}</b>", "{t.dashboard.overdue || \"Overdue\"} (\\u003E14d): <b> {overdueCount}</b>");

fs.writeFileSync(path, content);
console.log("Fixed");
