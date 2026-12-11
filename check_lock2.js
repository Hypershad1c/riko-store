const fs=require('fs');
const p=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
console.log('dependencies keys with nodemailer:', Object.keys(p.dependencies || {}).filter(k => k.includes('nodemailer')));
console.log('optionalDependencies keys:', Object.keys(p.optionalDependencies || {}).filter(k => k.includes('nodemailer')));
console.log('packages keys with nodemailer:', Object.keys(p.packages || {}).filter(k => k.includes('nodemailer')));
