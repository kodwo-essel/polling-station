import fs from "fs";
import path from "path";

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else {
      if (fullPath.endsWith(".tsx") || fullPath.endsWith(".ts")) {
        results.push(fullPath);
      }
    }
  });
  return results;
}

const files = walk("./app");
files.forEach(file => {
  let content = fs.readFileSync(file, "utf8");
  let modified = false;
  
  // Replace blue-900 (the old slate-800) with blue-800
  if (content.includes("blue-900")) {
    content = content.replace(/blue-900/g, "blue-800");
    modified = true;
  }
  // Replace blue-950 (the old slate-900) with blue-900
  if (content.includes("blue-950")) {
    content = content.replace(/blue-950/g, "blue-900");
    modified = true;
  }
  
  // Also check for any slate-800 or slate-900 we missed
  if (content.includes("slate-900")) {
    content = content.replace(/slate-900/g, "blue-900");
    modified = true;
  }
  if (content.includes("slate-800")) {
    content = content.replace(/slate-800/g, "blue-800");
    modified = true;
  }
  
  if (modified) {
    fs.writeFileSync(file, content);
    console.log("Updated", file);
  }
});
