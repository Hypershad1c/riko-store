const fs = require("fs");
const path = "src/i18n/messages/fr.ts";
let content = fs.readFileSync(path, "utf8");

const insertPoint = content.indexOf("    hardDelete: \"Supprimer d");
if (insertPoint === -1) {
  console.log("Could not find insertion point");
  process.exit(1);
}

const lineEnd = content.indexOf("\n", insertPoint);
const newKeys = `    hardDelete: "Supprimer définitivement",
    // Service Status
    serviceStatus: "État des services",
    serviceStatusDescription: "Surveillez la santé et la connectivité des services intégrés.",
    serviceName: "Service",
    serviceStatusHealthy: "Sain",
    serviceStatusDegraded: "Dégradé",
    serviceStatusDown: "Hors service",
    serviceStatusNotConfigured: "Non configuré",
    serviceLastChecked: "Dernière vérification",
    serviceLatency: "Latence",
    serviceError: "Erreur",
    cloudinary: "Cloudinary",
    cloudinaryDescription: "Service de stockage d'images et de fichiers",
    database: "Base de données",
    databaseDescription: "Stockage de données principal",
    email: "E-mail",
    emailDescription: "Service d'email transactionnel",
    refresh: "Actualiser",
    checking: "Vérification...",
    secretsNotExposed: "Les clés API et secrets ne sont jamais affichés ici."`;

content = content.substring(0, lineEnd + 1) + newKeys + "\n" + content.substring(lineEnd + 1);

fs.writeFileSync(path, content);
console.log("Added keys to fr.ts");
