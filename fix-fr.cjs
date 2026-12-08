const fs = require("fs");
const c = fs.readFileSync("src/i18n/messages/fr.ts", "utf8");
const s = 'hardDelete: "Supprimer définitivement",';
const r = 'hardDelete: "Supprimer définitivement",\n    activityTimeline: "Chronologie d\'activité",\n    noActivity: "Aucune activité enregistrée.",\n    changedStatusFrom: "a changé le statut de",\n    to: "vers",\n    changedPaymentFrom: "a changé le paiement de",\n    actionBy: "Action par",\n    notSet: "Non défini",\n    fileUploaded: "Fichier téléchargé",\n    orderPlaced: "Commande passée",';
const n = c.replace(s, r);
fs.writeFileSync("src/i18n/messages/fr.ts", n);
console.log("French added:", c.includes(s));
