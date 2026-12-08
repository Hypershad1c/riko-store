const fs = require('fs');

// Fix fr.ts
let fr = fs.readFileSync('src/i18n/messages/fr.ts', 'utf8');
// Remove duplicate serviceName in service status section
fr = fr.replace('\n    serviceName: \"Service\",', '');
fs.writeFileSync('src/i18n/messages/fr.ts', fr);
console.log('Fixed fr.ts');
