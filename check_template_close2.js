const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let lines = c.split('\n');
// Count total backticks in the file
let totalBackticks = 0;
for(let i=0; i<lines.length; i++) {
  let count = (lines[i].match(/`/g) || []).length;
  if(count > 0) {
    totalBackticks += count;
    console.log(`Line ${i+1}: ${count} backticks`);
  }
}
console.log(`Total backticks: ${totalBackticks}`);
