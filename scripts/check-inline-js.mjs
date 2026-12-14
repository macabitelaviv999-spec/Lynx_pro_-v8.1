import { readFileSync } from "node:fs";
import vm from "node:vm";

const files = ["index.html", "app.html"];
const errors = [];

for (const file of files) {
  const html = readFileSync(file, "utf8");
  const scripts = html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi);
  let index = 0;

  for (const [, attributes, source] of scripts) {
    index += 1;
    if (/\bsrc\s*=/i.test(attributes)) continue;

    const type = (attributes.match(/\btype\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (type && !/^(?:text|application)\/(?:java|ecma)script$/i.test(type)) continue;

    try {
      new vm.Script(source, { filename: `${file}#inline-${index}` });
    } catch (error) {
      errors.push(`${file} inline script ${index}: ${error.message}`);
    }
  }
}

if (errors.length) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else {
  console.log("Inline JavaScript in both app pages parses successfully.");
}
