import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = join(root, "dist");
const maxArtifactBytes = 15 * 1024 * 1024;

if (dirname(output) !== root || basename(output) !== "dist") {
  throw new Error(`Refusing to clean unexpected output path: ${output}`);
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

const files = [
  ".nojekyll",
  "404.html",
  "app.js",
  "catalog.js",
  "favicon.svg",
  "index.html",
  "manifest.webmanifest",
  "style.css",
  "sw-register.js",
  "sw.js",
  "pack-lobby/index.html",
  "pack-lobby/app.js",
  "pack-lobby/style.css",
  "pack-opening/index.html",
  "pack-opening/app.js",
  "pack-opening/style.css",
];

const directories = ["assets/optimized", "assets/thumbs", "assets/icons"];

for (const file of files) {
  const source = join(root, file);
  if (!existsSync(source)) throw new Error(`Missing production file: ${file}`);
  const destination = join(output, file);
  mkdirSync(dirname(destination), { recursive: true });
  cpSync(source, destination);
}

for (const directory of directories) {
  const source = join(root, directory);
  if (!existsSync(source)) continue;
  cpSync(source, join(output, directory), { recursive: true });
}

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

const artifactFiles = walk(output);
const totalBytes = artifactFiles.reduce((sum, file) => sum + statSync(file).size, 0);
const rawPngs = artifactFiles.filter((file) => file.toLowerCase().endsWith(".png") && !file.includes(`${join("assets", "icons")}`));
if (rawPngs.length) throw new Error(`Unexpected raw PNG files in Pages artifact: ${rawPngs.join(", ")}`);
if (totalBytes > maxArtifactBytes) throw new Error(`Pages artifact is ${(totalBytes / 1024 / 1024).toFixed(2)} MiB; budget is 15 MiB.`);

console.log(`Pages artifact ready: ${artifactFiles.length} files, ${(totalBytes / 1024 / 1024).toFixed(2)} MiB`);
