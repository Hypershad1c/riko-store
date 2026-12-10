import nodemailer, { Transporter } from "nodemailer";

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

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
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

export async function sendEmail(to: string, subject: string, html: string, text?: string) {
  const transporter: Transporter | null = getTransporter();
  if (!transporter || !from) {
    console.warn("[email] Skipping send - missing Gmail credentials or EMAIL_FROM");
    return;
  }

  try {
    await transporter.sendMail({
      from: `Riko Store <${from}>`,
      to,
      subject,
      html,
      text,
    });
  } catch (error) {
    console.error("[email] Gmail SMTP send failed:", error instanceof Error ? error.message : String(error));
    throw new Error("Failed to send email");
  }
}

export function verificationEmailContent(name: string | null, link: string) {
  const recipient = name?.trim() || "there";
  const safeRecipient = escapeHtml(recipient);
  const safeLink = escapeHtml(link);
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>Verify your Riko Store email</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f7fb;color:#182230;font-family:Arial,Helvetica,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">One quick step to activate your Riko Store account.</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:#f4f7fb;">
      <tr>
        <td align="center" style="padding:36px 16px;">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background-color:#ffffff;border:1px solid #e5eaf0;border-radius:18px;overflow:hidden;">
            <tr>
              <td style="height:6px;background-color:#087f5b;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:30px 36px 8px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td align="center" valign="middle" style="width:36px;height:36px;border-radius:10px;background-color:#087f5b;color:#ffffff;font-size:18px;font-weight:700;">R</td>
                    <td style="padding-left:10px;color:#182230;font-size:17px;font-weight:700;letter-spacing:.02em;">RIKO <span style="color:#087f5b;">STORE</span></td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 36px 36px;">
                <p style="margin:0 0 12px;color:#087f5b;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;">Account security</p>
                <h1 style="margin:0 0 18px;color:#182230;font-size:28px;line-height:1.25;font-weight:700;">Confirm your email</h1>
                <p style="margin:0 0 14px;color:#263548;font-size:16px;line-height:1.65;">Hi ${safeRecipient},</p>
                <p style="margin:0 0 24px;color:#59687c;font-size:15px;line-height:1.7;">Thanks for creating a Riko Store account. Confirm your email address to activate your account and keep your orders secure.</p>
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px;">
                  <tr>
                    <td align="center" bgcolor="#087f5b" style="border-radius:10px;background-color:#087f5b;">
                      <a href="${safeLink}" style="display:inline-block;padding:14px 24px;border:1px solid #087f5b;border-radius:10px;color:#ffffff;font-size:15px;font-weight:700;line-height:1.2;text-decoration:none;">Verify email address</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 24px;color:#59687c;font-size:13px;line-height:1.65;">For your security, this link expires in 24 hours and can only be used once.</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-top:1px solid #e8edf2;">
                  <tr>
                    <td style="padding-top:20px;color:#59687c;font-size:12px;line-height:1.7;">
                      Button not working? Copy and paste this address into your browser:<br>
                      <a href="${safeLink}" style="color:#087f5b;word-break:break-all;">${safeLink}</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 36px;background-color:#f8fafc;color:#66758a;font-size:12px;line-height:1.65;">
                You received this email because an account was created with this address. If you did not request it, you can safely ignore this message.
              </td>
            </tr>
          </table>
          <p style="margin:18px 0 0;color:#8793a3;font-size:11px;line-height:1.5;">© Riko Store</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
  const text = [
    `Hi ${recipient},`,
    "",
    "Thanks for creating a Riko Store account. Confirm your email address to activate your account and keep your orders secure.",
    "",
    `Verify your email: ${link}`,
    "",
    "For your security, this link expires in 24 hours and can only be used once.",
    "",
    "If you did not create this account, you can safely ignore this message.",
    "",
    "Riko Store",
  ].join("\n");

  return { html, text };
}

export function actionLink(path: string, token: string) {
  const base = process.env.APP_URL;
  if (!base) {
    console.error("[email] APP_URL not set - cannot generate action link");
    return `#${path}?token=${encodeURIComponent(token)}`;
  }
  return new URL(`${path}?token=${encodeURIComponent(token)}`, base).toString();
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export function newOrderAdminEmailContent(
  orderId: string,
  orderDetails: {
    buyerName: string | null;
    buyerEmail: string;
    items: Array<{ productName: string; quantity: number; unitPrice: number; deliveryDays: number }>;
    subtotal: number;
    discount: number;
    total: number;
    currency: string;
    requirements: string | null;
    createdAt: Date;
  },
  adminUrl: string
) {
  const safeBuyerName = escapeHtml(orderDetails.buyerName || "Customer");
  const safeBuyerEmail = escapeHtml(orderDetails.buyerEmail);
  const safeRequirements = escapeHtml(orderDetails.requirements || "—");
  const safeOrderId = escapeHtml(orderId);
  const safeAdminUrl = escapeHtml(adminUrl);
  const currency = orderDetails.currency;

  const itemsHtml = orderDetails.items
    .map(
      (item) =>
        `<tr><td style="padding:12px;border-bottom:1px solid #e8edf2;">${escapeHtml(item.productName)}</td><td style="padding:12px;border-bottom:1px solid #e8edf2;text-align:center;">${item.quantity}</td><td style="padding:12px;border-bottom:1px solid #e8edf2;text-align:right;">${currency} ${item.unitPrice.toFixed(2)}</td><td style="padding:12px;border-bottom:1px solid #e8edf2;text-align:center;">${item.deliveryDays}d</td></tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>New Order ${safeOrderId}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f7fb;color:#182230;font-family:Arial,Helvetica,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">New order received: ${safeOrderId}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:#f4f7fb;">
      <tr>
        <td align="center" style="padding:36px 16px;">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background-color:#ffffff;border:1px solid #e5eaf0;border-radius:18px;overflow:hidden;">
            <tr>
              <td style="height:6px;background-color:#087f5b;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:30px 36px 8px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td align="center" valign="middle" style="width:36px;height:36px;border-radius:10px;background-color:#087f5b;color:#ffffff;font-size:18px;font-weight:700;">R</td>
                    <td style="padding-left:10px;color:#182230;font-size:17px;font-weight:700;letter-spacing:.02em;">RIKO <span style="color:#087f5b;">STORE</span></td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 36px 36px;">
                <p style="margin:0 0 12px;color:#087f5b;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;">New Order</p>
                <h1 style="margin:0 0 18px;color:#182230;font-size:28px;line-height:1.25;font-weight:700;">Order ${safeOrderId} received</h1>
                <p style="margin:0 0 14px;color:#263548;font-size:16px;line-height:1.65;">A new cash order has been placed and is awaiting confirmation.</p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;margin:0 0 24px;">
                  <tr>
                    <td style="padding:16px;background-color:#f8fafc;border-radius:10px;border:1px solid #e8edf2;">
                      <p style="margin:0 0 8px;color:#59687c;font-size:14px;line-height:1.5;"><strong>Customer:</strong> ${safeBuyerName} (${safeBuyerEmail})</p>
                      <p style="margin:0;color:#59687c;font-size:14px;line-height:1.5;"><strong>Placed:</strong> ${orderDetails.createdAt.toLocaleString()}</p>
                    </td>
                  </tr>
                </table>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;margin:0 0 24px;border:1px solid #e8edf2;border-radius:10px;overflow:hidden;">
                  <tr style="background-color:#f0f4f8;">
                    <th style="padding:12px;text-align:left;border-bottom:1px solid #e8edf2;color:#182230;font-size:13px;font-weight:700;">Service</th>
                    <th style="padding:12px;text-align:center;border-bottom:1px solid #e8edf2;color:#182230;font-size:13px;font-weight:700;">Qty</th>
                    <th style="padding:12px;text-align:right;border-bottom:1px solid #e8edf2;color:#182230;font-size:13px;font-weight:700;">Unit Price</th>
                    <th style="padding:12px;text-align:center;border-bottom:1px solid #e8edf2;color:#182230;font-size:13px;font-weight:700;">Delivery</th>
                  </tr>
                  ${itemsHtml}
                  <tr>
                    <td colspan="3" style="padding:12px;text-align:right;border-top:2px solid #087f5b;color:#182230;font-weight:700;">Subtotal</td>
                    <td style="padding:12px;border-top:2px solid #087f5b;text-align:right;color:#182230;font-weight:700;">${currency} ${orderDetails.subtotal.toFixed(2)}</td>
                  </tr>
                  ${orderDetails.discount > 0 ? `<tr><td colspan="3" style="padding:12px;text-align:right;color:#59687c;">Discount</td><td style="padding:12px;text-align:right;color:#59687c;">${currency} ${orderDetails.discount.toFixed(2)}</td></tr>` : ""}
                  <tr>
                    <td colspan="3" style="padding:12px;text-align:right;border-top:2px solid #087f5b;color:#182230;font-size:16px;font-weight:700;">Total</td>
                    <td style="padding:12px;border-top:2px solid #087f5b;text-align:right;color:#182230;font-size:16px;font-weight:700;">${currency} ${orderDetails.total.toFixed(2)}</td>
                  </tr>
                </table>

                <p style="margin:0 0 8px;color:#263548;font-size:14px;line-height:1.5;"><strong>Customer requirements:</strong></p>
                <p style="margin:0 0 24px;color:#59687c;font-size:14px;line-height:1.6;background-color:#f8fafc;padding:16px;border-radius:10px;border:1px solid #e8edf2;">${safeRequirements}</p>

                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px;">
                  <tr>
                    <td align="center" bgcolor="#087f5b" style="border-radius:10px;background-color:#087f5b;">
                      <a href="${safeAdminUrl}" style="display:inline-block;padding:14px 24px;border:1px solid #087f5b;border-radius:10px;color:#ffffff;font-size:15px;font-weight:700;line-height:1.2;text-decoration:none;">View Order in Dashboard</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 36px;background-color:#f8fafc;color:#66758a;font-size:12px;line-height:1.65;">
                This is an automated notification from Riko Store.
              </td>
            </tr>
          </table>
          <p style="margin:18px 0 0;color:#8793a3;font-size:11px;line-height:1.5;">© Riko Store</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `New Order: ${orderId}`,
    "",
    `Customer: ${orderDetails.buyerName || "Customer"} (${orderDetails.buyerEmail})`,
    `Placed: ${orderDetails.createdAt.toLocaleString()}`,
    "",
    "Items:",
    ...orderDetails.items.map(
      (item) =>
        `  - ${item.productName} x${item.quantity} @ ${currency} ${item.unitPrice.toFixed(2)} (${item.deliveryDays}d delivery)`
    ),
    "",
    `Subtotal: ${currency} ${orderDetails.subtotal.toFixed(2)}`,
    ...(orderDetails.discount > 0 ? [`Discount: ${currency} ${orderDetails.discount.toFixed(2)}`] : []),
    `Total: ${currency} ${orderDetails.total.toFixed(2)}`,
    "",
    `Requirements: ${orderDetails.requirements || "—"}`,
    "",
    `View order: ${adminUrl}`,
    "",
    "Riko Store",
  ].join("\n");

  return { html, text };
}

export function orderUpdateCustomerEmailContent(
  customerName: string | null,
  orderId: string,
  status: string,
  paid: boolean,
  customerUrl: string
) {
  const safeCustomerName = escapeHtml(customerName || "there");
  const safeOrderId = escapeHtml(orderId);
  const safeStatus = escapeHtml(status.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()));
  const safeCustomerUrl = escapeHtml(customerUrl);

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>Order ${safeOrderId} Updated</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f7fb;color:#182230;font-family:Arial,Helvetica,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">Your order ${safeOrderId} has been updated.</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:#f4f7fb;">
      <tr>
        <td align="center" style="padding:36px 16px;">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background-color:#ffffff;border:1px solid #e5eaf0;border-radius:18px;overflow:hidden;">
            <tr>
              <td style="height:6px;background-color:#087f5b;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:30px 36px 8px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td align="center" valign="middle" style="width:36px;height:36px;border-radius:10px;background-color:#087f5b;color:#ffffff;font-size:18px;font-weight:700;">R</td>
                    <td style="padding-left:10px;color:#182230;font-size:17px;font-weight:700;letter-spacing:.02em;">RIKO <span style="color:#087f5b;">STORE</span></td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 36px 36px;">
                <p style="margin:0 0 12px;color:#087f5b;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;">Order Update</p>
                <h1 style="margin:0 0 18px;color:#182230;font-size:28px;line-height:1.25;font-weight:700;">Your order status has changed</h1>
                <p style="margin:0 0 14px;color:#263548;font-size:16px;line-height:1.65;">Hi ${safeCustomerName},</p>
                <p style="margin:0 0 24px;color:#59687c;font-size:15px;line-height:1.7;">Your order <strong>${safeOrderId}</strong> has been updated.</p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;margin:0 0 24px;">
                  <tr>
                    <td style="padding:16px;background-color:#f8fafc;border-radius:10px;border:1px solid #e8edf2;">
                      <p style="margin:0 0 8px;color:#59687c;font-size:14px;line-height:1.5;"><strong>New Status:</strong> ${safeStatus}</p>
                      <p style="margin:0;color:#59687c;font-size:14px;line-height:1.5;"><strong>Payment:</strong> ${paid ? "Paid" : "Unpaid"}</p>
                    </td>
                  </tr>
                </table>

                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px;">
                  <tr>
                    <td align="center" bgcolor="#087f5b" style="border-radius:10px;background-color:#087f5b;">
                      <a href="${safeCustomerUrl}" style="display:inline-block;padding:14px 24px;border:1px solid #087f5b;border-radius:10px;color:#ffffff;font-size:15px;font-weight:700;line-height:1.2;text-decoration:none;">View Order Details</a>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 24px;color:#59687c;font-size:13px;line-height:1.65;">For your security, you can always check the latest status in your account dashboard.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 36px;background-color:#f8fafc;color:#66758a;font-size:12px;line-height:1.65;">
                You received this email because you placed an order with Riko Store.
              </td>
            </tr>
          </table>
          <p style="margin:18px 0 0;color:#8793a3;font-size:11px;line-height:1.5;">© Riko Store</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `Hi ${customerName || "there"},`,
    "",
    `Your order ${orderId} has been updated.`,
    "",
    `New Status: ${safeStatus}`,
    `Payment: ${paid ? "Paid" : "Unpaid"}`,
    "",
    `View order details: ${customerUrl}`,
    "",
    "Riko Store",
  ].join("\n");

  return { html, text };
}
