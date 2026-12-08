const fs = require('fs');

// Fix ar.ts
let ar = fs.readFileSync('src/i18n/messages/ar.ts', 'utf8');
ar = ar.replace('hardDelete: "Ø­Ø°Ù Ù†Ù‡Ø§Ø¦ÙŠ"\\', 'hardDelete: "Ø­Ø°Ù Ù†Ù‡Ø§Ø¦ÙŠ",');
ar = ar.replace('\n    serviceName: "Ø§Ù„Ø®Ø¯Ù…Ø©",', '');
fs.writeFileSync('src/i18n/messages/ar.ts', ar);
console.log('Fixed ar.ts');

// Fix en.ts
let en = fs.readFileSync('src/i18n/messages/en.ts', 'utf8');
en = en.replace('    softDelete: "Soft delete",\n    softDelete: "Soft delete",', '    softDelete: "Soft delete",');
en = en.replace('\n    serviceName: "Service",', '');
fs.writeFileSync('src/i18n/messages/en.ts', en);
console.log('Fixed en.ts');

// Fix fr.ts
let fr = fs.readFileSync('src/i18n/messages/fr.ts', 'utf8');
fr = fr.replace('\n    serviceName: "Service",', '');
fs.writeFileSync('src/i18n/messages/fr.ts', fr);
console.log('Fixed fr.ts');
