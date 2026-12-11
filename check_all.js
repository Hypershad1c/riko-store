const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let count = 0;
let idx = c.indexOf('`<!');
while(idx !== -1) {
  count++;
  console.log(`Found at ${idx}: "${c.substring(idx, idx+20)}"`);
  idx = c.indexOf('`<!', idx+1);
}
console.log(`Total: ${count}`);
