const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
// Find line 174
let lines = c.split('\n');
console.log('Line 173:', JSON.stringify(lines[172]));
console.log('Line 174:', JSON.stringify(lines[173]));
console.log('Line 175:', JSON.stringify(lines[174]));
console.log('Line 176:', JSON.stringify(lines[175]));
