const fs = require("fs");

// Fix en.ts
let en = fs.readFileSync("src/i18n/messages/en.ts", "utf8");
// Remove duplicate hardDelete
en = en.replace(/    hardDelete: "Delete permanently",\n    \/\/ Service Status/, `    // Service Status`);
fs.writeFileSync("src/i18n/messages/en.ts", en);
console.log("Fixed en.ts");

// Fix fr.ts
let fr = fs.readFileSync("src/i18n/messages/fr.ts", "utf8");
fr = fr.replace(/    hardDelete: "Supprimer d.finitivement",\n    \/\/ Service Status/, `    // Service Status`);
fs.writeFileSync("src/i18n/messages/fr.ts", fr);
console.log("Fixed fr.ts");

// Fix ar.ts
let ar = fs.readFileSync("src/i18n/messages/ar.ts", "utf8");
ar = ar.replace(/    hardDelete: ".+",\n    hardDelete: ".+",\n    \/\/ Service Status/, `    // Service Status`);
fs.writeFileSync("src/i18n/messages/ar.ts", ar);
console.log("Fixed ar.ts");
