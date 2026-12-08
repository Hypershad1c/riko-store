const fs = require("fs");
const content = fs.readFileSync("src/i18n/messages/fr.ts", "utf8");
const newContent = content.replace(
  "noNotifications: \"Aucune notification envoyée\",",
  "noNotifications: \"Aucune notification envoyée\",\n    backupAndRestore: \"Sauvegarde et restauration\",\n    createBackup: \"Créer une sauvegarde\",\n    backupCreated: \"Sauvegarde créée avec succès\",\n    backupFailed: \"Échec de la création de la sauvegarde\",\n    restoreBackup: \"Restaurer une sauvegarde\",\n    restoreSuccess: \"Sauvegarde restaurée avec succès\",\n    restoreFailed: \"Échec de la restauration de la sauvegarde\",\n    backupFiles: \"Fichiers de sauvegarde\",\n    noBackups: \"Aucun fichier de sauvegarde trouvé\",\n    downloadBackup: \"Télécharger\",\n    deleteBackup: \"Supprimer\",\n    confirmDeleteBackup: \"Supprimer cette sauvegarde ?\",\n    backupDescription: \"Documenter et tester la sauvegarde et la restauration des données de la boutique, y compris une vérification de récupération dans l'environnement de staging.\",\n    pgDumpRequired: \"Commande pg_dump introuvable. Veuillez installer les outils client PostgreSQL.\",\n    pgRestoreRequired: \"Commande pg_restore introuvable. Veuillez installer les outils client PostgreSQL.\""
);
fs.writeFileSync("src/i18n/messages/fr.ts", newContent);
console.log("Added FR backup translations");
