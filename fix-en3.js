const fs = require('fs');
let en = fs.readFileSync('src/i18n/messages/en.ts', 'utf8');
// The issue: first softDelete has no comma, second has comma
// Find the exact pattern and replace
en = en.replace('softDelete: "Soft delete"\n    softDelete: "Soft delete",', 'softDelete: "Soft delete",');
fs.writeFileSync('src/i18n/messages/en.ts', en);
console.log('Fixed en.ts');
