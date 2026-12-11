const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
// Fix the import and types
c=c.replace('import nodemailer from "nodemailer";', 'import nodemailer, { Transporter } from "nodemailer";');
// Remove the TransporterType line
c=c.replace(/let transporter = null;[\s\S]*?const TransporterType = require\("nodemailer"\)\.Transporter;/, 'let transporter: Transporter | null = null;');
// Fix getTransporter return type
c=c.replace('function getTransporter(): TransporterType | null {', 'function getTransporter(): Transporter | null {');
// Fix transporter variable type
c=c.replace('const transporter: TransporterType | null = getTransporter();', 'const transporter: Transporter | null = getTransporter();');
fs.writeFileSync('src/lib/email.ts', c);
console.log('Fixed email.ts');
