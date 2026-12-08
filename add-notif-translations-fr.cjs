const fs = require("fs");
const content = fs.readFileSync("src/i18n/messages/fr.ts", "utf8");
const newContent = content.replace(
  "hardDelete: \"Supprimer définitivement\",",
  "hardDelete: \"Supprimer définitivement\",\n    notificationTesting: \"Test de notification\",\n    sendTestEmail: \"Envoyer un email de test\",\n    testEmailSent: \"Email de test envoyé avec succès\",\n    testEmailFailed: \"Échec de l'envoi de l'email de test\",\n    emailDeliveryStatus: \"État de livraison des emails\",\n    emailConfigured: \"Service email configuré\",\n    emailNotConfigured: \"Service email non configuré\",\n    notificationHistory: \"Historique des notifications\",\n    noNotifications: \"Aucune notification envoyée\","
);
fs.writeFileSync("src/i18n/messages/fr.ts", newContent);
console.log("Added FR notification translations");
