const fs = require("fs");

// Fix en.ts - find and fix the specific lines
let en = fs.readFileSync("src/i18n/messages/en.ts", "utf8");

// Find the last hardDelete in the dashboard section and remove it
// Also add comma after secretsNotExposed
const lines = en.split("\n");
let newLines = [];
let inDashboard = false;
let foundHardDelete = false;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  // Track if we are in dashboard section
  if (line.includes("dashboard: {")) {
    inDashboard = true;
  }
  
  // Skip the duplicate hardDelete (the second one)
  if (inDashboard && line.trim().startsWith("hardDelete:") && foundHardDelete) {
    console.log("Skipping duplicate hardDelete at line", i+1);
    continue;
  }
  
  if (inDashboard && line.trim().startsWith("hardDelete:")) {
    foundHardDelete = true;
  }
  
  // Add comma after secretsNotExposed if missing
  if (inDashboard && line.includes("secretsNotExposed:") && !line.endsWith(",")) {
    newLines.push(line + ",");
    continue;
  }
  
  // End of dashboard section
  if (inDashboard && line.trim() === "},") {
    inDashboard = false;
    foundHardDelete = false;
  }
  
  newLines.push(line);
}

fs.writeFileSync("src/i18n/messages/en.ts", newLines.join("\n"));
console.log("Fixed en.ts");

// Fix fr.ts
fr = fs.readFileSync("src/i18n/messages/fr.ts", "utf8");
lines = fr.split("\n");
newLines = [];
inDashboard = false;
foundHardDelete = false;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  if (line.includes("dashboard: {")) {
    inDashboard = true;
  }
  
  if (inDashboard && line.trim().startsWith("hardDelete:") && foundHardDelete) {
    continue;
  }
  
  if (inDashboard && line.trim().startsWith("hardDelete:")) {
    foundHardDelete = true;
  }
  
  if (inDashboard && line.includes("secretsNotExposed:") && !line.endsWith(",")) {
    newLines.push(line + ",");
    continue;
  }
  
  if (inDashboard && line.trim() === "},") {
    inDashboard = false;
    foundHardDelete = false;
  }
  
  newLines.push(line);
}

fs.writeFileSync("src/i18n/messages/fr.ts", newLines.join("\n"));
console.log("Fixed fr.ts");

// Fix ar.ts
ar = fs.readFileSync("src/i18n/messages/ar.ts", "utf8");
lines = ar.split("\n");
newLines = [];
inDashboard = false;
foundHardDelete = false;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  if (line.includes("dashboard: {")) {
    inDashboard = true;
  }
  
  if (inDashboard && line.trim().startsWith("hardDelete:") && foundHardDelete) {
    continue;
  }
  
  if (inDashboard && line.trim().startsWith("hardDelete:")) {
    foundHardDelete = true;
  }
  
  if (inDashboard && line.includes("secretsNotExposed:") && !line.endsWith(",")) {
    newLines.push(line + ",");
    continue;
  }
  
  if (inDashboard && line.trim() === "},") {
    inDashboard = false;
    foundHardDelete = false;
  }
  
  newLines.push(line);
}

fs.writeFileSync("src/i18n/messages/ar.ts", newLines.join("\n"));
console.log("Fixed ar.ts");
