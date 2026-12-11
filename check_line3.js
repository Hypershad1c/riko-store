const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let idx=c.indexOf('const html = ');
for(let i=13; i<20; i++) {
  console.log(`idx+${i}: code=${c.charCodeAt(idx+i)}, char="${c[idx+i]}"`);
}
