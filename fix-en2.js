const fs = require('fs');

// Fix en.ts - the first softDelete is missing a comma
let en = fs.readFileSync('src/i18n/messages/en.ts', 'utf8');
en = en.replace('    softDelete: \"Soft delete\"\n    softDelete: \"Soft delete\",', '    softDelete: \"Soft delete\",');
fs.writeFileSync('src/i18n/messages/en.ts', en);
console.log('Fixed en.ts');
