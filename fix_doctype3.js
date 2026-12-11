const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
c=c.replace(/`\s*<!doctype html>/g, '`<!doctype html>');
c=c.replace(/const html = `\s*<!doctype html>/g, 'const html = `<!doctype html>');
fs.writeFileSync('src/lib/email.ts', c);
console.log('Fixed');
