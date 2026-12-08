const fs = require("fs");
const content = fs.readFileSync("src/i18n/messages/en.ts", "utf8");
const newContent = content.replace(
  "noNotifications: \"No notifications sent yet\",",
  "noNotifications: \"No notifications sent yet\",\n    backupAndRestore: \"Backup & Restore\",\n    createBackup: \"Create Backup\",\n    backupCreated: \"Backup created successfully\",\n    backupFailed: \"Failed to create backup\",\n    restoreBackup: \"Restore Backup\",\n    restoreSuccess: \"Backup restored successfully\",\n    restoreFailed: \"Failed to restore backup\",\n    backupFiles: \"Backup Files\",\n    noBackups: \"No backup files found\",\n    downloadBackup: \"Download\",\n    deleteBackup: \"Delete\",\n    confirmDeleteBackup: \"Delete this backup?\",\n    backupDescription: \"Document and test how to back up and restore store data, including a recovery check in the staging environment.\",\n    pgDumpRequired: \"pg_dump command not found. Please install PostgreSQL client tools.\",\n    pgRestoreRequired: \"pg_restore command not found. Please install PostgreSQL client tools.\""
);
fs.writeFileSync("src/i18n/messages/en.ts", newContent);
console.log("Added EN backup translations");
