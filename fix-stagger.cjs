const fs = require("fs");
const content = fs.readFileSync("src/components/order-activity-timeline.tsx", "utf8");
const newContent = content.replace(
  'animations.classes.slideUp + " " + animations.stagger[index % 10] as string',
  'animations.classes.slideUp + " " + (animations.stagger as Record<number, string>)[index % 10]'
);
fs.writeFileSync("src/components/order-activity-timeline.tsx", newContent);
console.log("Fixed stagger type");
