const fs=require('fs');
const p=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
console.log('nodemailer in deps:', p.dependencies?.nodemailer ? 'yes' : 'no');
console.log('nodemailer in packages:', p.packages?.['node_modules/nodemailer'] ? 'yes' : 'no');
