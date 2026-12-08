const fs = require("fs");
let content = fs.readFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\user-manager.tsx", "utf8");
content = content.replace(
  "onChange={(event) => void change(user, event.target.value)}",
  "onChange={(event) => void change(user, event.target.value as Role)}"
);
fs.writeFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\user-manager.tsx", content, "utf8");
console.log("Fixed user-manager.tsx");
