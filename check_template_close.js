const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let lines = c.split('\n');
// Find the template literal starting at line 174 (index 173)
let inTemplate = false;
let startLine = -1;
for(let i=173; i<lines.length; i++) {
  let line = lines[i];
  let backtickCount = (line.match(/`/g) || []).length;
  if(backtickCount > 0) {
    console.log(`Line ${i+1}: ${backtickCount} backticks - ${line.substring(0, 80)}`);
    if(!inTemplate && line.includes('const html = `')) {
      inTemplate = true;
      startLine = i;
    } else if(inTemplate && backtickCount % 2 === 1) {
      console.log(`  -> Template likely closes here`);
      break;
    }
  }
}
