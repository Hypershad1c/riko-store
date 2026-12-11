const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let lines = c.split('\n');
// Check line 174 backtick
let line174 = lines[173];
let backtickIdx = line174.indexOf('`');
console.log('Backtick at index:', backtickIdx);
console.log('Char code:', line174.charCodeAt(backtickIdx));
console.log('Next 10 chars:', [...line174.substring(backtickIdx, backtickIdx+10)].map(ch => `${ch.charCodeAt(0)}:${ch}`).join(' '));
