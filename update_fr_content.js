const fs = require('fs');
const content = fs.readFileSync('fr-content.txt', 'utf8');
const newKeys = '\n    findStartingPoint: \"Trouvez votre point de d\u00e9part\",\n    exploreByCategory: \"Explorer par cat\u00e9gorie\",\n    exploreServices: \"Explorer les services \u2192\",\n    account: \"Compte\",\n    signIn: \"Se connecter\",\n';
const updated = content.replace('checkBackSoon: \"Revenez bient\u00f4t pour voir ce qui est disponible\",', 'checkBackSoon: \"Revenez bient\u00f4t pour voir ce qui est disponible\",' + newKeys);
fs.writeFileSync('fr-content.txt', updated, 'utf8');
console.log('French content updated');