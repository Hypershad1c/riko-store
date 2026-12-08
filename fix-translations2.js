const fs = require("fs");

// Fix en.ts
let en = fs.readFileSync("src/i18n/messages/en.ts", "utf8");
// Fix the issue: add comma after secretsNotExposed and remove duplicate hardDelete
en = en.replace(
  'secretsNotExposed: "API keys and secrets are never displayed here."\n    hardDelete: "Delete permanently",\n  },',
  'secretsNotExposed: "API keys and secrets are never displayed here.",\n  },'
);
fs.writeFileSync("src/i18n/messages/en.ts", en);
console.log("Fixed en.ts");

// Fix fr.ts
let fr = fs.readFileSync("src/i18n/messages/fr.ts", "utf8");
fr = fr.replace(
  'secretsNotExposed: "Les clés API et secrets ne sont jamais affichés ici."\n    hardDelete: "Supprimer définitivement",\n  },',
  'secretsNotExposed: "Les clés API et secrets ne sont jamais affichés ici.",\n  },'
);
fs.writeFileSync("src/i18n/messages/fr.ts", fr);
console.log("Fixed fr.ts");

// Fix ar.ts
let ar = fs.readFileSync("src/i18n/messages/ar.ts", "utf8");
ar = ar.replace(
  'secretsNotExposed: "?? ???? ?????? API ???????? ???."\n    hardDelete: "??? ?????",\n  },',
  'secretsNotExposed: "?? ???? ?????? API ???????? ???.",\n  },'
);
fs.writeFileSync("src/i18n/messages/ar.ts", ar);
console.log("Fixed ar.ts");
