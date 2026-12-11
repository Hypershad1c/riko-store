const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
// Fix the transporter type
c=c.replace('let transporter = null;', 'let transporter = null;\nconst TransporterType = require("nodemailer").Transporter;');
// Fix the sendEmail function signature
c=c.replace('export async function sendEmail(to, subject, html, text) {', 'export async function sendEmail(to: string, subject: string, html: string, text?: string) {');
// Fix the getTransporter return type
c=c.replace('function getTransporter() {', 'function getTransporter(): TransporterType | null {');
// Fix the transporter variable type
c=c.replace('const transporter = getTransporter();', 'const transporter: TransporterType | null = getTransporter();');
fs.writeFileSync('src/lib/email.ts', c);
console.log('Fixed email.ts');
