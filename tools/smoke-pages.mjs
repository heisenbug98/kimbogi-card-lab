import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "dist");
if (!existsSync(join(root, "index.html"))) throw new Error("Run the Pages build before the smoke test.");

const mime = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".webp": "image/webp",
};

function resolveRequest(pathname) {
  const withoutBase = pathname.replace(/^\/kimbogi-card-lab(?=\/|$)/, "") || "/";
  const clean = decodeURIComponent(withoutBase).split("?")[0];
  let file = join(root, clean.replace(/^\/+/, ""));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  const resolved = normalize(file);
  if (resolved !== root && !resolved.startsWith(`${root}${sep}`)) return null;
  return existsSync(resolved) && statSync(resolved).isFile() ? resolved : null;
}

const server = createServer((request, response) => {
  const url = new URL(request.url, "http://127.0.0.1");
  const file = resolveRequest(url.pathname);
  if (!file) {
    response.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    response.end(readFileSync(join(root, "404.html")));
    return;
  }
  response.writeHead(200, { "content-type": mime[extname(file)] || "application/octet-stream" });
  response.end(readFileSync(file));
});

await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
const address = server.address();
const base = `http://127.0.0.1:${address.port}`;

const checks = [
  ["/", 200, "KBG"],
  ["/pack-lobby/", 200, "BOOSTER VAULT"],
  ["/pack-opening/?pack=kimbogi", 200, "WALKOUT"],
  ["/kimbogi-card-lab/", 200, "KBG"],
  ["/kimbogi-card-lab/pack-lobby/", 200, "BOOSTER VAULT"],
  ["/manifest.webmanifest", 200, "KBG Friend Card Lab"],
  ["/assets/optimized/kkolchogi-sr.webp", 200, null],
  ["/missing-route", 404, "카드를 찾을 수 없음"],
];

try {
  for (const [path, expectedStatus, expectedText] of checks) {
    const response = await fetch(`${base}${path}`);
    if (response.status !== expectedStatus) throw new Error(`${path}: expected ${expectedStatus}, received ${response.status}`);
    if (expectedText && !(await response.text()).includes(expectedText)) throw new Error(`${path}: expected text not found`);
  }
  console.log(`Pages smoke test passed: ${checks.length} routes`);
} finally {
  await new Promise((resolveClose, rejectClose) => server.close((error) => error ? rejectClose(error) : resolveClose()));
}
