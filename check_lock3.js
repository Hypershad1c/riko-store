const fs=require('fs');
const p=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
console.log('dependencies nodemailer:', p.dependencies?.nodemailer);
console.log('dependencies @types/nodemailer:', p.dependencies?.['@types/nodemailer']);
console.log('');
console.log('packages nodemailer:', p.packages?.['node_modules/nodemailer']);
console.log('packages @types/nodemailer:', p.packages?.['node_modules/@types/nodemailer']);
