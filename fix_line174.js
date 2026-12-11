const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let lines = c.split('\n');
for(let i=0; i<lines.length; i++) {
  if(lines[i].includes('const html = `') && lines[i].includes('<')) {
    lines[i] = lines[i].replace('` <', '`<');
    console.log(`Fixed line ${i+1}: ${lines[i].substring(0, 50)}`);
  }
}
c = lines.join('\n');
fs.writeFileSync('src/lib/email.ts', c);
console.log('Done');
