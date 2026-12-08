const fs = require("fs");
const content = fs.readFileSync("src/i18n/messages/ar.ts", "utf8");
const newContent = content.replace(
  "hardDelete: \"حذف نهائي\",",
  "hardDelete: \"حذف نهائي\",\n    notificationTesting: \"اختبار الإشعارات\",\n    sendTestEmail: \"إرسال بريد اختبار\",\n    testEmailSent: \"تم إرسال بريد الاختبار بنجاح\",\n    testEmailFailed: \"فشل إرسال بريد الاختبار\",\n    emailDeliveryStatus: \"حالة تسليم البريد\",\n    emailConfigured: \"خدمة البريد مهيأة\",\n    emailNotConfigured: \"خدمة البريد غير مهيأة\",\n    notificationHistory: \"تاريخ الإشعارات\",\n    noNotifications: \"لم يتم إرسال إشعارات بعد\","
);
fs.writeFileSync("src/i18n/messages/ar.ts", newContent);
console.log("Added AR notification translations");
