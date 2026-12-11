const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let idx=c.indexOf('const html');
console.log(c.substring(idx, idx+100));
