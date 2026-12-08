const fs = require("fs");
const path = "src/i18n/messages/en.ts";
let content = fs.readFileSync(path, "utf8");

// Find the end of dashboard section (before "  },")
const insertPoint = content.indexOf("    softDelete: \"Soft delete\",");
if (insertPoint === -1) {
  console.log("Could not find insertion point");
  process.exit(1);
}

// Find the line end
const lineEnd = content.indexOf("\n", insertPoint);
const newKeys = `    softDelete: "Soft delete",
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
    secretsNotExposed: "API keys and secrets are never displayed here."`;

content = content.substring(0, lineEnd + 1) + newKeys + "\n" + content.substring(lineEnd + 1);

fs.writeFileSync(path, content);
console.log("Added keys to en.ts");
