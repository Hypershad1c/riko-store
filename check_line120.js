const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let lines = c.split('\n');
for(let i=120; i<135; i++) {
  console.log(`Line ${i+1}: ${lines[i]}`);
}
