const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

const apiKey = process.env.BREVO_API_KEY;
const from = process.env.EMAIL_FROM;

if (!apiKey) {
  console.warn("[email] BREVO_API_KEY not set - emails will not be sent");
}

if (!from) {
  console.warn("[email] EMAIL_FROM not set - emails will not be sent");
}

export async function sendEmail(to: string, subject: string, html: string) {
  if (!apiKey || !from) {
    console.warn("[email] Skipping send - missing BREVO_API_KEY or EMAIL_FROM");
    return;
  }

  const body = {
    sender: { email: from, name: "Your Store" },
    to: [{ email: to }],
    subject,
    htmlContent: html,
  };

  try {
    const res = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      console.error("[email] Brevo API error:", error);
      throw new Error(error.message || `HTTP ${res.status}`);
    }
  } catch (error: any) {
    console.error("[email] Brevo send failed:", error.message);
    throw new Error("Failed to send email");
  }
}

export function actionLink(path: string, token: string) {
  const base = process.env.APP_URL;
  if (!base) throw new Error("Set APP_URL before sending email.");
  return new URL(`${path}?token=${encodeURIComponent(token)}`, base).toString();
}
