import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const outputDirectory = new URL("../dist/", import.meta.url);
const assetsDirectory = new URL("../dist/assets/", import.meta.url);
const serviceWorkerPath = new URL("../dist/sw.js", import.meta.url);

async function listAssets(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const assets = [];
  for (const entry of entries) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      assets.push(...await listAssets(fullPath));
    } else if (entry.isFile() && /\.(js|css|woff2?|ttf)$/.test(entry.name)) {
      assets.push(fullPath);
    }
  }
  return assets;
}

const assets = await listAssets(fileURLToPath(assetsDirectory));
const assetPaths = assets.map((asset) =>
  "/" + relative(fileURLToPath(outputDirectory), asset).split(sep).join("/")
).sort();
const source = await readFile(serviceWorkerPath, "utf8");
const indexHtml = await readFile(new URL("../dist/index.html", import.meta.url));
const version = createHash("sha256")
  .update(indexHtml)
  .update(assetPaths.join("|"))
  .digest("hex")
  .slice(0, 12);

const precache = ["/", "/index.html", "/offline.html", "/manifest.json", "/knitty-icon-192.png", "/knitty-icon-512.png", ...assetPaths];
const output = source
  .replace('const CACHE_NAME = "knitty-pwa-v1";', `const CACHE_NAME = "knitty-pwa-${version}";`)
  .replace(/const PRECACHE_URLS = \[.*?\];/, `const PRECACHE_URLS = ${JSON.stringify(precache)};`);
if (output === source) throw new Error("Service worker build markers not found");
await writeFile(serviceWorkerPath, output);
console.log(`KNITTY PWA cached assets: ${assetPaths.length}`);
