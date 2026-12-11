const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let lines=c.split('\n');
for(let i=0;i<50;i++) console.log(`${i+1}: ${lines[i]}`);
