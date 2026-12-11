const fs=require('fs');
let c=fs.readFileSync('src/lib/email.ts','utf8');
const newStart=`import nodemailer from "nodemailer";

const from = process.env.EMAIL_FROM;
const appUrl = process.env.APP_URL;
const gmailUser = process.env.GMAIL_USER;
const gmailPass = process.env.GMAIL_APP_PASSWORD;

if (!from) {
  console.warn("[email] EMAIL_FROM not set - emails will not be sent");
}

if (!appUrl) {
  console.warn("[email] APP_URL not set - verification links will not work");
}

if (!gmailUser || !gmailPass) {
  console.warn("[email] GMAIL_USER or GMAIL_APP_PASSWORD not set - emails will not be sent");
}

let transporter = null;

function getTransporter() {
  if (!transporter && gmailUser && gmailPass) {
    transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });
  }
  return transporter;
}

export async function sendEmail(to, subject, html, text) {
  const transporter = getTransporter();
  if (!transporter || !from) {
    console.warn("[email] Skipping send - missing Gmail credentials or EMAIL_FROM");
    return;
  }

  try {
    await transporter.sendMail({
      from: \`Riko Store <\${from}>\`,
      to,
      subject,
      html,
      text,
    });
  } catch (error) {
    console.error("[email] Gmail SMTP send failed:", error instanceof Error ? error.message : String(error));
    throw new Error("Failed to send email");
  }
}`;
c=c.replace(/const BREVO_API_URL[\s\S]*?export async function sendEmail[\s\S]*?\}\s*\}\s*export function verificationEmailContent/, newStart + '\n\nexport function verificationEmailContent');
fs.writeFileSync('src/lib/email.ts', c);
console.log('Done');
