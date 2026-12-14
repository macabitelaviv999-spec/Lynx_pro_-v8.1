import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifests = [
  { file: "manifest.json", appIcons: false },
  { file: "app-manifest.json", appIcons: true },
];
const requiredSizes = ["192x192", "512x512"];
const validDisplays = new Set(["fullscreen", "standalone", "minimal-ui", "browser"]);
const errors = [];

for (const { file, appIcons } of manifests) {
  const manifestPath = resolve(root, file);
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch (error) {
    errors.push(`${file}: invalid or unreadable JSON (${error.message})`);
    continue;
  }

  for (const field of ["name", "short_name", "start_url"]) {
    if (typeof manifest[field] !== "string" || !manifest[field].trim()) {
      errors.push(`${file}: required field "${field}" must be a non-empty string`);
    }
  }
  if (!validDisplays.has(manifest.display)) {
    errors.push(`${file}: "display" must be a supported PWA display mode`);
  }
  if (!Array.isArray(manifest.icons)) {
    errors.push(`${file}: "icons" must be an array`);
    continue;
  }

  const foundSizes = new Set();
  for (const icon of manifest.icons) {
    if (!icon || typeof icon.src !== "string" || !icon.src.trim()) {
      errors.push(`${file}: each icon must have a non-empty "src"`);
      continue;
    }
    if (icon.type !== "image/png") {
      errors.push(`${file}: icon "${icon.src}" must declare type "image/png"`);
    }
    if (requiredSizes.includes(icon.sizes)) foundSizes.add(icon.sizes);

    const iconName = icon.src.replace(/\\/g, "/").split("/").pop();
    const diskName = appIcons ? iconName.replace(/^icon-/, "app-icon-") : iconName;
    const iconPath = resolve(root, diskName);
    if (!iconPath.startsWith(root + sep) || !existsSync(iconPath)) {
      errors.push(`${file}: referenced icon is missing (${diskName})`);
    }
  }

  for (const size of requiredSizes) {
    if (!foundSizes.has(size)) errors.push(`${file}: missing required ${size} icon`);
  }
}

if (errors.length) {
  for (const error of errors) console.error(`PWA validation: ${error}`);
  process.exitCode = 1;
} else {
  console.log("Both PWA manifests and their required icons are valid.");
}
