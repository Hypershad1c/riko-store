const fs = require('fs');
let en = fs.readFileSync('src/i18n/messages/en.ts', 'utf8');
// Both have commas, with CRLF between them
en = en.replace('softDelete: \"Soft delete\",\r\n    softDelete: \"Soft delete\",', 'softDelete: \"Soft delete\",');
fs.writeFileSync('src/i18n/messages/en.ts', en);
console.log('Fixed en.ts');
