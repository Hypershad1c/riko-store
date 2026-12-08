const fs = require("fs");

// Fix en.ts
let en = fs.readFileSync("src/i18n/messages/en.ts", "utf8");
let lines = en.split("\n");
let newLines = [];
let inDashboard = false;
let foundHardDelete = false;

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

fs.writeFileSync("src/i18n/messages/en.ts", newLines.join("\n"));
console.log("Fixed en.ts");

// Fix fr.ts
let fr = fs.readFileSync("src/i18n/messages/fr.ts", "utf8");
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
let ar = fs.readFileSync("src/i18n/messages/ar.ts", "utf8");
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
