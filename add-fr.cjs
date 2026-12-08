const fs = require("fs");
const content = fs.readFileSync("src/i18n/messages/fr.ts", "utf8");
const newContent = content.replace(
  "hardDelete: \"Supprimer dÃ©finitivement\",",
  "hardDelete: \"Supprimer dÃ©finitivement\",\n    activityTimeline: \"Chronologie d\\'activitÃ©\",\n    noActivity: \"Aucune activitÃ© enregistrÃ©e.\",\n    changedStatusFrom: \"a changÃ© le statut de\",\n    to: \"vers\",\n    changedPaymentFrom: \"a changÃ© le paiement de\",\n    actionBy: \"Action par\",\n    notSet: \"Non dÃ©fini\",\n    fileUploaded: \"Fichier tÃ©lÃ©chargÃ©\",\n    orderPlaced: \"Commande passÃ©e\","
);
fs.writeFileSync("src/i18n/messages/fr.ts", newContent);
console.log("French translations added");
