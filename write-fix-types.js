const fs = require("fs");

// Fix audit-log-viewer.tsx
let content = fs.readFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\audit-log-viewer.tsx", "utf8");
content = content.replace(
  "async function reverse(log) {",
  "async function reverse(log: Log) {"
);
content = content.replace(
  "function Snapshot({ label, value }) {",
  "function Snapshot({ label, value }: { label: string; value: unknown }) {"
);
content = content.replace(
  "function Notice({ children, kind = \"success\" }) {",
  "function Notice({ children, kind = \"success\" }: { children: React.ReactNode; kind?: \"success\" | \"error\" }) {"
);
fs.writeFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\audit-log-viewer.tsx", content, "utf8");
console.log("Fixed audit-log-viewer.tsx");

// Fix category-manager.tsx
content = fs.readFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\category-manager.tsx", "utf8");
content = content.replace(
  "function edit(item) {",
  "function edit(item: Category) {"
);
content = content.replace(
  "async function save(event) {",
  "async function save(event: FormEvent) {"
);
content = content.replace(
  "async function remove(item) {",
  "async function remove(item: Category) {"
);
content = content.replace(
  "async function restore(item) {",
  "async function restore(item: Category) {"
);
content = content.replace(
  "function Field({ label, children }) {",
  "function Field({ label, children }: { label: string; children: React.ReactNode }) {"
);
content = content.replace(
  "function Notice({ children, kind = \"success\" }) {",
  "function Notice({ children, kind = \"success\" }: { children: React.ReactNode; kind?: \"success\" | \"error\" }) {"
);
content = content.replace(
  "function Empty({ text }) {",
  "function Empty({ text }: { text: string }) {"
);
fs.writeFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\category-manager.tsx", content, "utf8");
console.log("Fixed category-manager.tsx");

// Fix coupon-manager.tsx
content = fs.readFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\coupon-manager.tsx", "utf8");
content = content.replace(
  "function startEdit(item) {",
  "function startEdit(item: Coupon) {"
);
content = content.replace(
  "async function save(event) {",
  "async function save(event: FormEvent) {"
);
content = content.replace(
  "async function remove(item) {",
  "async function remove(item: Coupon) {"
);
content = content.replace(
  "function Field({ label, children }) {",
  "function Field({ label, children }: { label: string; children: React.ReactNode }) {"
);
content = content.replace(
  "function Notice({ children, kind = \"success\" }) {",
  "function Notice({ children, kind = \"success\" }: { children: React.ReactNode; kind?: \"success\" | \"error\" }) {"
);
content = content.replace(
  "function Empty({ text }) {",
  "function Empty({ text }: { text: string }) {"
);
fs.writeFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\coupon-manager.tsx", content, "utf8");
console.log("Fixed coupon-manager.tsx");

// Fix settings-form.tsx
content = fs.readFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\settings-form.tsx", "utf8");
content = content.replace(
  "async function save(event) {",
  "async function save(event: FormEvent) {"
);
content = content.replace(
  "const colorFields = [",
  "const colorFields: Array<[keyof Settings, string]> = ["
);
content = content.replace(
  "<span>{label}<code className=\"mt-1 block text-xs text-muted\">{settings[key]}</code></span>",
  "<span>{label}<code className=\"mt-1 block text-xs text-muted\">{settings[key as keyof Settings]}</code></span>"
);
content = content.replace(
  "<input type=\"color\" aria-label={label} value={settings[key]} onChange={(event) => setSettings({ ...settings, [key]: event.target.value })} className=\"size-11 cursor-pointer rounded-lg border-0 bg-transparent\" />",
  "<input type=\"color\" aria-label={label} value={settings[key as keyof Settings]} onChange={(event) => setSettings({ ...settings, [key]: event.target.value })} className=\"size-11 cursor-pointer rounded-lg border-0 bg-transparent\" />"
);
content = content.replace(
  "function Field({ label, children }) {",
  "function Field({ label, children }: { label: string; children: React.ReactNode }) {"
);
content = content.replace(
  "function Notice({ children, kind = \"success\" }) {",
  "function Notice({ children, kind = \"success\" }: { children: React.ReactNode; kind?: \"success\" | \"error\" }) {"
);
fs.writeFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\settings-form.tsx", content, "utf8");
console.log("Fixed settings-form.tsx");

// Fix user-manager.tsx
content = fs.readFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\user-manager.tsx", "utf8");
content = content.replace(
  "function allowed(current) {",
  "function allowed(current: Role) {"
);
content = content.replace(
  "async function change(user, role) {",
  "async function change(user: User, role: Role) {"
);
content = content.replace(
  "function Notice({ children, kind = \"success\" }) {",
  "function Notice({ children, kind = \"success\" }: { children: React.ReactNode; kind?: \"success\" | \"error\" }) {"
);
content = content.replace(
  "function Empty({ text }) {",
  "function Empty({ text }: { text: string }) {"
);
fs.writeFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\user-manager.tsx", content, "utf8");
console.log("Fixed user-manager.tsx");

console.log("All files fixed!");
