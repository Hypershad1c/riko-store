const fs = require('fs');
let content = fs.readFileSync('src/components/dashboard-shell.tsx', 'utf8');

// Find the settings entry and add service-status after it
const searchStr = 'href: "/dashboard/settings", key: "settings", min: "ADMIN"';
const replaceStr = 'href: "/dashboard/settings", key: "settings", min: "ADMIN"';

// Add new entry after the settings entry (find the closing }, of settings and add after)
const settingsEnd = settingsEntryEnd = content.indexOf('},', content.indexOf('href: "/dashboard/settings", key: "settings", min: "ADMIN"')) + 2;
const before = content.substring(0, settingsEnd);
const after = content.substring(settingsEnd);
const newEntry = '\n  { href: "/dashboard/service-status", key: "serviceStatus", min: "ADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg> },';
content = before + newEntry + after;

fs.writeFileSync('src/components/dashboard-shell.tsx', content);
console.log('Fixed dashboard-shell.tsx');
