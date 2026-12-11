const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
c=c.replace(/` < /g, '`<');
fs.writeFileSync('src/lib/email.ts', c);
console.log('Fixed');
