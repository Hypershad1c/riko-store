const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
let idx=c.indexOf('const html = `<!doctype html>');
console.log(c.substring(Math.max(0,idx-100), idx+100));
