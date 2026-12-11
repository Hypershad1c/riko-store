const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let idx=c.indexOf('const html = ');
console.log('Full substring:', JSON.stringify(c.substring(idx, idx+30)));
