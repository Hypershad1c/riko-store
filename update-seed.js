const fs = require('fs');
const newContent = require('fs').readFileSync('prisma/seed.template', 'utf8');
fs.writeFileSync('prisma/seed.ts', newContent);
console.log('seed.ts updated from template');
