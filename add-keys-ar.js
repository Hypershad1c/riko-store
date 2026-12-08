const fs = require("fs");
const path = "src/i18n/messages/ar.ts";
let content = fs.readFileSync(path, "utf8");

const insertPoint = content.indexOf("    hardDelete:");
if (insertPoint === -1) {
  console.log("Could not find insertion point");
  process.exit(1);
}

const lineEnd = content.indexOf("\n", insertPoint);
const newKeys = `    hardDelete: "حذف نهائي",
    // Service Status
    serviceStatus: "حالة الخدمات",
    serviceStatusDescription: "تحديث الصحة والاتصال للخدمات المتكاملة.",
    serviceName: "الخدمة",
    serviceStatusHealthy: "سالمة",
    serviceStatusDegraded: "متدنية",
    serviceStatusDown: "تعطلة",
    serviceStatusNotConfigured: "غير معدلة",
    serviceLastChecked: "الاختبار الأخير",
    serviceLatency: "التأخير",
    serviceError: "خطأ",
    cloudinary: "Cloudinary",
    cloudinaryDescription: "خدمة تخزين الصور والملفات",
    database: "قاعدة البيانات",
    databaseDescription: "مخزن البيانات الأساسي",
    email: "البريد الإلكتروني",
    emailDescription: "خدمة البريد المعاملات",
    refresh: "تحديث",
    checking: "جاري التحقق...",
    secretsNotExposed: "لن تعرض مفاتيا� الأجهزة والأسرار هنا."`;

content = content.substring(0, lineEnd + 1) + newKeys + "\n" + content.substring(lineEnd + 1);

fs.writeFileSync(path, content);
console.log("Added keys to ar.ts");
