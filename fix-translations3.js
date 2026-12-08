const fs = require("fs");

// Fix en.ts - completely rewrite the dashboard section
let en = fs.readFileSync("src/i18n/messages/en.ts", "utf8");

// Find and replace the problematic section
const oldEn = `    softDelete: "Soft delete",
    hardDelete: "Delete permanently",
    // Service Status
    serviceStatus: "Service Status",
    serviceStatusDescription: "Monitor the health and connectivity of integrated services.",
    serviceName: "Service",
    serviceStatusHealthy: "Healthy",
    serviceStatusDegraded: "Degraded",
    serviceStatusDown: "Down",
    serviceStatusNotConfigured: "Not Configured",
    serviceLastChecked: "Last checked",
    serviceLatency: "Latency",
    serviceError: "Error",
    cloudinary: "Cloudinary",
    cloudinaryDescription: "Image and file storage service",
    database: "Database",
    databaseDescription: "Primary data store",
    email: "Email",
    emailDescription: "Transactional email service",
    refresh: "Refresh",
    checking: "Checking...",
    secretsNotExposed: "API keys and secrets are never displayed here."
    hardDelete: "Delete permanently",
  },`;

const newEn = `    softDelete: "Soft delete",
    hardDelete: "Delete permanently",
    // Service Status
    serviceStatus: "Service Status",
    serviceStatusDescription: "Monitor the health and connectivity of integrated services.",
    serviceName: "Service",
    serviceStatusHealthy: "Healthy",
    serviceStatusDegraded: "Degraded",
    serviceStatusDown: "Down",
    serviceStatusNotConfigured: "Not Configured",
    serviceLastChecked: "Last checked",
    serviceLatency: "Latency",
    serviceError: "Error",
    cloudinary: "Cloudinary",
    cloudinaryDescription: "Image and file storage service",
    database: "Database",
    databaseDescription: "Primary data store",
    email: "Email",
    emailDescription: "Transactional email service",
    refresh: "Refresh",
    checking: "Checking...",
    secretsNotExposed: "API keys and secrets are never displayed here.",
  },`;

en = en.replace(oldEn, newEn);
fs.writeFileSync("src/i18n/messages/en.ts", en);
console.log("Fixed en.ts");

// Fix fr.ts
let fr = fs.readFileSync("src/i18n/messages/fr.ts", "utf8");
const oldFr = `    softDelete: "Suppression logique",
    hardDelete: "Supprimer définitivement",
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
    secretsNotExposed: "Les clés API et secrets ne sont jamais affichés ici."
    hardDelete: "Supprimer définitivement",
  },`;

const newFr = `    softDelete: "Suppression logique",
    hardDelete: "Supprimer définitivement",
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
    secretsNotExposed: "Les clés API et secrets ne sont jamais affichés ici.",
  },`;

fr = fr.replace(oldFr, newFr);
fs.writeFileSync("src/i18n/messages/fr.ts", fr);
console.log("Fixed fr.ts");

// Fix ar.ts
let ar = fs.readFileSync("src/i18n/messages/ar.ts", "utf8");
const oldAr = `    softDelete: "??? ????",
    hardDelete: "??? ?????",
    hardDelete: "??? ?????",
    // Service Status
    serviceStatus: "???? ???????",
    serviceStatusDescription: "????? ????? ???????? ??????? ?????????.",
    serviceName: "??????",
    serviceStatusHealthy: "?????",
    serviceStatusDegraded: "??????",
    serviceStatusDown: "??????",
    serviceStatusNotConfigured: "??? ????",
    serviceLastChecked: "??? ???",
    serviceLatency: "???????",
    serviceError: "???",
    cloudinary: "Cloudinary",
    cloudinaryDescription: "???? ????? ????? ????????",
    database: "????? ????????",
    databaseDescription: "???? ???????? ???????",
    email: "?????? ??????????",
    emailDescription: "???? ?????? ?????????? ?????????",
    refresh: "?????",
    checking: "???? ??????...",
    secretsNotExposed: "?? ???? ?????? API ???????? ???."
    hardDelete: "??? ?????",
  },`;

const newAr = `    softDelete: "??? ????",
    hardDelete: "??? ?????",
    // Service Status
    serviceStatus: "???? ???????",
    serviceStatusDescription: "????? ????? ???????? ??????? ?????????.",
    serviceName: "??????",
    serviceStatusHealthy: "?????",
    serviceStatusDegraded: "??????",
    serviceStatusDown: "??????",
    serviceStatusNotConfigured: "??? ????",
    serviceLastChecked: "??? ???",
    serviceLatency: "???????",
    serviceError: "???",
    cloudinary: "Cloudinary",
    cloudinaryDescription: "???? ????? ????? ????????",
    database: "????? ????????",
    databaseDescription: "???? ???????? ???????",
    email: "?????? ??????????",
    emailDescription: "???? ?????? ?????????? ?????????",
    refresh: "?????",
    checking: "???? ??????...",
    secretsNotExposed: "?? ???? ?????? API ???????? ???.",
  },`;

ar = ar.replace(oldAr, newAr);
fs.writeFileSync("src/i18n/messages/ar.ts", ar);
console.log("Fixed ar.ts");
