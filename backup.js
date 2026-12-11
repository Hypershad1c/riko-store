const fs=require('fs');
const content=fs.readFileSync('src/lib/email.ts','utf8');
fs.writeFileSync('email_backup.txt', content);
console.log('Backup created');
