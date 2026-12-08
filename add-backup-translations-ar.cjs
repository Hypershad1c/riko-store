const fs = require("fs");
const content = fs.readFileSync("src/i18n/messages/ar.ts", "utf8");
const newContent = content.replace(
  "noNotifications: \"لم يتم إرسال إشعارات بعد\",",
  "noNotifications: \"لم يتم إرسال إشعارات بعد\",\n    backupAndRestore: \"النسخ الاحتياطي والاستعادة\",\n    createBackup: \"إنشاء نسخة احتياطية\",\n    backupCreated: \"تم إنشاء النسخة الاحتياطية بنجاح\",\n    backupFailed: \"فشل إنشاء النسخة الاحتياطية\",\n    restoreBackup: \"استعادة النسخة الاحتياطية\",\n    restoreSuccess: \"تم استعادة النسخة الاحتياطية بنجاح\",\n    restoreFailed: \"فشل استعادة النسخة الاحتياطية\",\n    backupFiles: \"ملفات النسخ الاحتياطي\",\n    noBackups: \"لم يتم العثور على ملفات نسخ احتياطي\",\n    downloadBackup: \"تحميل\",\n    deleteBackup: \"حذف\",\n    confirmDeleteBackup: \"حذف هذه النسخة الاحتياطية؟\",\n    backupDescription: \"توثيق واختبار كيفية النسخ الاحتياطي واستعادة بيانات المتجر، بما في ذلك فحص الاسترداد في بيئة الاختبار.\",\n    pgDumpRequired: \"أمر pg_dump غير موجود. يرجى تثبيت أدوات عميل PostgreSQL.\",\n    pgRestoreRequired: \"أمر pg_restore غير موجود. يرجى تثبيت أدوات عميل PostgreSQL.\""
);
fs.writeFileSync("src/i18n/messages/ar.ts", newContent);
console.log("Added AR backup translations");
