const fs = require('fs');

// Fix en.ts
let en = fs.readFileSync('src/i18n/messages/en.ts', 'utf8');
// Fix duplicate softDelete - first one missing comma, second has comma
en = en.replace('    softDelete: \"Soft delete\"\n    softDelete: \"Soft delete\",', '    softDelete: \"Soft delete\",');
// Remove duplicate serviceName in service status section
en = en.replace('\n    serviceName: \"Service\",', '');
fs.writeFileSync('src/i18n/messages/en.ts', en);
console.log('Fixed en.ts');
