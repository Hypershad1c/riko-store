const fs = require("fs");
const content = fs.readFileSync("src/i18n/messages/en.ts", "utf8");
const newContent = content.replace(
  "hardDelete: \"Delete permanently\",",
  "hardDelete: \"Delete permanently\",\n    notificationTesting: \"Notification Testing\",\n    sendTestEmail: \"Send Test Email\",\n    testEmailSent: \"Test email sent successfully\",\n    testEmailFailed: \"Failed to send test email\",\n    emailDeliveryStatus: \"Email Delivery Status\",\n    emailConfigured: \"Email service is configured\",\n    emailNotConfigured: \"Email service not configured\",\n    notificationHistory: \"Notification History\",\n    noNotifications: \"No notifications sent yet\","
);
fs.writeFileSync("src/i18n/messages/en.ts", newContent);
console.log("Added EN notification translations");
