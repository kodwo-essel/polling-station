import fs from "fs";
import path from "path";

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith(".tsx") || file.endsWith(".ts")) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk("./app");
files.forEach(file => {
  let content = fs.readFileSync(file, "utf8");
  let modified = false;
  
  if (content.includes("slate-900")) {
    content = content.replace(/slate-900/g, "blue-950");
    modified = true;
  }
  if (content.includes("slate-800")) {
    content = content.replace(/slate-800/g, "blue-900");
    modified = true;
  }
  
  if (modified) {
    fs.writeFileSync(file, content);
    console.log("Updated", file);
  }
});
