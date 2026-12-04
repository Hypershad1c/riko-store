import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendEmail(to: string, subject: string, html: string) {
  if (!resend) throw new Error("Email delivery is not configured. Set RESEND_API_KEY.");
  const from = process.env.EMAIL_FROM;
  if (!from) throw new Error("Email delivery is not configured. Set EMAIL_FROM.");
  const result = await resend.emails.send({ from, to, subject, html });
  if (result.error) throw new Error(result.error.message);
}

export function actionLink(path: string, token: string) {
  const base = process.env.APP_URL;
  if (!base) throw new Error("Set APP_URL before sending email.");
  return new URL(`${path}?token=${encodeURIComponent(token)}`, base).toString();
}
