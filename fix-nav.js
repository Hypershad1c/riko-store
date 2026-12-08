const fs = require('fs');
let content = fs.readFileSync('src/components/dashboard-shell.tsx', 'utf8');

// Add service-status to nav array after settings
const settingsEntry = { href: "/dashboard/settings", key: "settings", min: "ADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a7 7 0 0 1-1.3.7l-.3 1.8h-2.8l-.3-1.8a7 7 0 0 1-1.3-.7l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.5l-1.4-1.1 1.4-2.4 1.7.7a7 7 0 0 1 1.3-.7l.3-1.8h2.8l.3 1.8a7 7 0 0 1 1.3.7l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.5Z" /></svg> },;

const newEntry = settingsEntry + \n  { href: "/dashboard/service-status", key: "serviceStatus", min: "ADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg> },;

content = content.replace(settingsEntry, newEntry);

fs.writeFileSync('src/components/dashboard-shell.tsx', content);
console.log('Fixed dashboard-shell.tsx');
