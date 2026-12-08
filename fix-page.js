const fs = require('fs');
let content = fs.readFileSync('src/app/dashboard/service-status/page.tsx', 'utf8');

// Add interface after imports
const importBlock = 'import { redirect } from "next/navigation";\nimport { Role } from "@prisma/client";\nimport { currentUser, hasRole } from "@/lib/auth";\nimport { prisma } from "@/lib/prisma";\nimport { PageHeading } from "@/components/dashboard-shell";\nimport { getDictionary, getLocale } from "@/i18n/config";\nimport { checkCloudinaryHealth } from "@/lib/cloudinary";';

const newImportBlock = importBlock + '\n\ninterface ServiceHealth {\n  configured: boolean;\n  available: boolean;\n  latencyMs?: number;\n  lastChecked: string;\n  error?: string;\n}';

content = content.replace(importBlock, newImportBlock);

// Fix databaseHealth type annotation
content = content.replace('let databaseHealth = { configured: true, available: false, lastChecked: new Date().toISOString(), error: "" };', 'let databaseHealth: ServiceHealth = { configured: true, available: false, lastChecked: new Date().toISOString(), error: "" };');

// Fix emailHealth type annotation
content = content.replace('let emailHealth = { configured: true, available: false, lastChecked: new Date().toISOString(), error: "" };', 'let emailHealth: ServiceHealth = { configured: true, available: false, lastChecked: new Date().toISOString(), error: "" };');

// Fix the undefined error to empty string
content = content.replace('error: response.ok || response.status === 400 || response.status === 401 || response.status === 422 ? undefined : HTTP ,', 'error: response.ok || response.status === 400 || response.status === 401 || response.status === 422 ? "" : HTTP ,');

fs.writeFileSync('src/app/dashboard/service-status/page.tsx', content);
console.log('Fixed page.tsx');
