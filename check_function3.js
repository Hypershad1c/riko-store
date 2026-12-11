const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let idx=c.indexOf('export function newOrderAdminEmailContent');
let endIdx=c.indexOf('export function', idx+1);
console.log(c.substring(idx, endIdx).substring(500, 1500));
