const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let lines = c.split('\n');
console.log('Line 174 raw:', JSON.stringify(lines[173]));
console.log('Line 174 chars:', [...lines[173]].map((ch, i) => `${i}:${ch.charCodeAt(0)}:${ch}`).join(', '));
