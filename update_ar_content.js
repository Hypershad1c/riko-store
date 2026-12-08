const fs = require('fs');
const content = fs.readFileSync('ar-content.txt', 'utf8');
const newKeys = '\n    findStartingPoint: \"ابحث عن نقطة البداية\",\n    exploreByCategory: \"استكشف حسب الفئة\",\n    exploreServices: \"استكشف الخدمات \u2192\",\n    account: \"الحساب\",\n    signIn: \"تسجيل الدخول\",\n';
const updated = content.replace('checkBackSoon: \"عد لاحقاً لرؤية ما هو متاح\",', 'checkBackSoon: \"عد لاحقاً لرؤية ما هو متاح\",' + newKeys);
fs.writeFileSync('ar-content.txt', updated, 'utf8');
console.log('Arabic content updated');