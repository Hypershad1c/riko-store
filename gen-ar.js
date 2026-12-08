const fs = require('fs'); 
const content = require('fs').readFileSync('C:/Users/Shadic/e-commerce-website/ar-content.b64', 'utf8'); 
const decoded = Buffer.from(content, 'base64').toString('utf8'); 
require('fs').writeFileSync('C:/Users/Shadic/e-commerce-website/src/i18n/messages/ar.ts', decoded, 'utf8'); 
