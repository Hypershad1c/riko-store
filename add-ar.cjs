const fs = require("fs");
const content = fs.readFileSync("src/i18n/messages/ar.ts", "utf8");
const newContent = content.replace(
  "hardDelete: \"حذف نهائي\"",
  "hardDelete: \"حذف نهائي\",\n    activityTimeline: \"النشاط الزمني\",\n    noActivity: \"لا يوجد نشاط مسجل.\",\n    changedStatusFrom: \"غير الحالة من\",\n    to: \"إلى\",\n    changedPaymentFrom: \"غير الدفع من\",\n    actionBy: \"الإجراء بواسطة\",\n    notSet: \"غير محدد\",\n    fileUploaded: \"تم رفع ملف\",\n    orderPlaced: \"تم تقديم الطلب\""
);
fs.writeFileSync("src/i18n/messages/ar.ts", newContent);
console.log("Arabic translations added");
