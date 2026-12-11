const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let idx=c.indexOf('const html = ');
console.log('Char at idx+14:', c.charCodeAt(idx+14));
console.log('Char at idx+15:', c.charCodeAt(idx+15));
console.log('Char at idx+16:', c.charCodeAt(idx+16));
console.log('Substring:', c.substring(idx+14, idx+20));
