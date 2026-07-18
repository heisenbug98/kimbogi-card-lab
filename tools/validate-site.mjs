import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const notes = [];

function fail(message) {
  failures.push(message);
}

function cleanLocalReference(value) {
  if (!value || /^(?:https?:|data:|mailto:|tel:|#)/i.test(value)) return null;
  return value.split("#")[0].split("?")[0];
}

function resolveLocalReference(htmlFile, value) {
  const clean = cleanLocalReference(value);
  if (!clean) return null;
  if (clean.startsWith("/kimbogi-card-lab/")) return join(root, clean.slice("/kimbogi-card-lab/".length));
  if (clean === "/kimbogi-card-lab" || clean === "/kimbogi-card-lab/") return join(root, "index.html");
  const resolved = resolve(dirname(htmlFile), clean);
  return clean.endsWith("/") ? join(resolved, "index.html") : resolved;
}

function readCatalog() {
  const catalogFile = join(root, "catalog.js");
  const sandbox = {
    URL,
    console,
    document: { currentScript: { src: pathToFileURL(catalogFile).href } },
    window: {},
  };
  vm.createContext(sandbox);
  new vm.Script(readFileSync(catalogFile, "utf8"), { filename: catalogFile }).runInContext(sandbox);
  return sandbox.window.KBG_CATALOG;
}

function readWebpDimensions(file) {
  const buffer = readFileSync(file);
  if (buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") return null;
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const type = buffer.toString("ascii", offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (type === "VP8X" && data + 10 <= buffer.length) {
      return {
        width: 1 + buffer.readUIntLE(data + 4, 3),
        height: 1 + buffer.readUIntLE(data + 7, 3),
      };
    }
    if (type === "VP8 " && data + 10 <= buffer.length && buffer[data + 3] === 0x9d && buffer[data + 4] === 0x01 && buffer[data + 5] === 0x2a) {
      return { width: buffer.readUInt16LE(data + 6) & 0x3fff, height: buffer.readUInt16LE(data + 8) & 0x3fff };
    }
    if (type === "VP8L" && data + 5 <= buffer.length && buffer[data] === 0x2f) {
      const bits = buffer.readUInt32LE(data + 1);
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
    offset = data + size + (size % 2);
  }
  return null;
}

function readPngDimensions(file) {
  const buffer = readFileSync(file);
  if (buffer.length < 24 || buffer.toString("ascii", 1, 4) !== "PNG") return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

const catalog = readCatalog();
if (!catalog?.diagnostics?.valid) {
  (catalog?.diagnostics?.errors || ["카탈로그를 불러오지 못했습니다."]).forEach((error) => fail(`catalog: ${error}`));
}

function expectInvalidCatalog(label, candidate) {
  const result = catalog?.validate?.(candidate);
  if (!result || result.valid) fail(`catalog negative fixture: ${label} 설정을 오류로 판정하지 못했습니다.`);
}

if (catalog?.validate && catalog.cards.length && catalog.packs.length) {
  const basePack = catalog.packs[0];
  const exclusivePack = catalog.packs.find((pack) => pack.poolMode === "exclusive") || basePack;
  expectInvalidCatalog("empty cards", { cards: [] });
  expectInvalidCatalog("empty packs", { packs: [] });
  expectInvalidCatalog("missing featuredCopy", { packs: [{ ...basePack, featuredCopy: "" }] });
  expectInvalidCatalog("malformed odds", {
    packs: [{ ...basePack, rules: { cardCount: 1, slots: [{ count: 1, odds: { N: "oops" } }] } }],
  });
  expectInvalidCatalog("missing exclusive rarity pool", {
    packs: [{ ...exclusivePack, pools: { ...exclusivePack.pools, SR: [] } }],
  });
  expectInvalidCatalog("duplicate pool id", {
    packs: [{ ...exclusivePack, pools: { ...exclusivePack.pools, N: [exclusivePack.pools.N[0], exclusivePack.pools.N[0]] } }],
  });
  expectInvalidCatalog("unsafe card text", {
    cards: [{ ...catalog.cards[0], name: "<img src=x onerror=alert(1)>" }, ...catalog.cards.slice(1)],
  });
  expectInvalidCatalog("unsafe pack id", {
    packs: [{ ...basePack, id: "bad pack/id" }, ...catalog.packs.slice(1)],
  });
  expectInvalidCatalog("out-of-range rgb", {
    cards: [{ ...catalog.cards[0], accentRgb: "999, 0, 0" }, ...catalog.cards.slice(1)],
  });
  expectInvalidCatalog("invalid rarity metadata", {
    rarities: { ...catalog.rarities, SR: { ...catalog.rarities.SR, foil: 1.5 } },
  });

  const rolls = [0, 0, 0, 0, 0, 0, 0, 0, 0.9, 0];
  const deterministicPack = catalog.engine.drawPack(basePack, () => rolls.shift() ?? 0);
  if (deterministicPack.length !== basePack.rules.cardCount) fail("draw engine: 카드 장수가 규칙과 다릅니다.");
  if (deterministicPack.at(-1)?.rarity !== "UR") fail("draw engine: final-slot UR 경계값을 지키지 못했습니다.");
  const exclusiveDraw = catalog.engine.drawPack(exclusivePack, () => 0);
  const configuredIds = new Set(Object.values(exclusivePack.pools).flat());
  if (exclusiveDraw.some((card) => !configuredIds.has(card.id))) fail("draw engine: exclusive 팩에서 외부 카드가 추첨되었습니다.");

  let seed = 0x1a2b3c4d;
  const seededRandom = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  for (const pack of catalog.packs) {
    for (let index = 0; index < 100; index += 1) {
      const draw = catalog.engine.drawPack(pack, seededRandom);
      if (draw.length !== pack.rules.cardCount) fail(`draw engine: ${pack.id} 팩 장수가 규칙과 다릅니다.`);
      for (const card of draw) {
        const eligible = catalog.engine.eligibleCards(pack, card.rarity);
        if (!eligible.some((candidate) => candidate.id === card.id)) fail(`draw engine: ${pack.id} 팩에서 풀 밖의 ${card.id}가 나왔습니다.`);
      }
    }
  }
}

const imageUrls = [
  ...catalog.cards.map((card) => [card.id, card.image]),
  ...catalog.packs.map((pack) => [`pack:${pack.id}`, pack.artwork]),
];
for (const [owner, url] of imageUrls) {
  let file;
  try {
    file = fileURLToPath(url);
  } catch {
    fail(`${owner}: 로컬 이미지 URL이 아닙니다 (${url})`);
    continue;
  }
  if (!existsSync(file)) {
    fail(`${owner}: 이미지가 없습니다 (${relative(root, file)})`);
    continue;
  }
  const isPackArtwork = owner.startsWith("pack:");
  if (isPackArtwork && statSync(file).size > 200_000) fail(`${owner}: 팩 썸네일이 200KB를 넘습니다 (${relative(root, file)})`);
  if (!isPackArtwork && statSync(file).size > 1_200_000) fail(`${owner}: 서비스용 이미지가 1.2MB를 넘습니다 (${relative(root, file)})`);
  const dimensions = readWebpDimensions(file);
  if (!dimensions) {
    fail(`${owner}: WebP 크기를 읽을 수 없습니다 (${relative(root, file)})`);
    continue;
  }
  const ratio = dimensions.width / dimensions.height;
  const minimumRatio = isPackArtwork ? 0.5 : 0.56;
  const maximumRatio = isPackArtwork ? 0.9 : 0.78;
  if (ratio < minimumRatio || ratio > maximumRatio) {
    fail(`${owner}: 카드 비율이 범위를 벗어났습니다 (${dimensions.width}x${dimensions.height}, ${ratio.toFixed(3)})`);
  }
}

const htmlFiles = ["index.html", "404.html", "pack-lobby/index.html", "pack-opening/index.html"].map((file) => join(root, file));
for (const htmlFile of htmlFiles) {
  const source = readFileSync(htmlFile, "utf8");
  const relativeHtml = relative(root, htmlFile).replaceAll("\\", "/");
  const ids = [...source.matchAll(/\bid=["']([^"']+)["']/gi)].map((match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicates.length) fail(`${relative(root, htmlFile)}: 중복 id ${[...new Set(duplicates)].join(", ")}`);

  for (const match of source.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)) {
    const target = resolveLocalReference(htmlFile, match[1]);
    if (target && !existsSync(target)) fail(`${relative(root, htmlFile)}: 참조 파일이 없습니다 (${match[1]})`);
  }

  if (!/<html\b[^>]*\blang=["']ko["']/i.test(source)) fail(`${relativeHtml}: html lang must be ko.`);
  if (!/<h1\b/i.test(source)) fail(`${relativeHtml}: one page-level h1 is required.`);
  if (!/<meta\b[^>]*name=["']viewport["']/i.test(source)) fail(`${relativeHtml}: viewport metadata is required.`);
  if (relativeHtml === "404.html") {
    if (!/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(source)) fail("404.html: noindex metadata is required.");
  } else {
    const requiredPatterns = [
      ["description", /<meta\b[^>]*name=["']description["']/i],
      ["content security policy", /<meta\b[^>]*http-equiv=["']Content-Security-Policy["']/i],
      ["canonical URL", /<link\b[^>]*rel=["']canonical["']/i],
      ["web manifest", /<link\b[^>]*rel=["']manifest["']/i],
      ["Apple touch icon", /<link\b[^>]*rel=["']apple-touch-icon["']/i],
      ["Open Graph type", /<meta\b[^>]*property=["']og:type["']/i],
      ["Open Graph image alt", /<meta\b[^>]*property=["']og:image:alt["']/i],
      ["Twitter card", /<meta\b[^>]*name=["']twitter:card["']/i],
    ];
    requiredPatterns.forEach(([label, pattern]) => { if (!pattern.test(source)) fail(`${relativeHtml}: ${label} is required.`); });
    if (!/sw-register\.js\?v=8/.test(source)) fail(`${relativeHtml}: current service-worker registration bundle must be referenced.`);
  }
  for (const match of source.matchAll(/<button\b([^>]*)>/gi)) {
    if (!/\btype=["']button["']/i.test(match[1])) fail(`${relativeHtml}: every static button must declare type="button".`);
  }
}

try {
  const manifest = JSON.parse(readFileSync(join(root, "manifest.webmanifest"), "utf8"));
  const icons = Array.isArray(manifest.icons) ? manifest.icons : [];
  for (const icon of icons) {
    const file = resolve(root, icon.src);
    if (!existsSync(file)) fail(`manifest: 아이콘이 없습니다 (${icon.src})`);
    else {
      const expected = String(icon.sizes || "").match(/^(\d+)x(\d+)$/);
      const actual = readPngDimensions(file);
      if (!expected || !actual || actual.width !== Number(expected[1]) || actual.height !== Number(expected[2])) {
        fail(`manifest: icon dimensions do not match ${icon.sizes} (${icon.src}).`);
      }
    }
  }
  const anySizes = new Set(icons.filter((icon) => String(icon.purpose || "any").split(/\s+/).includes("any")).map((icon) => icon.sizes));
  const maskableSizes = new Set(icons.filter((icon) => String(icon.purpose || "").split(/\s+/).includes("maskable")).map((icon) => icon.sizes));
  if (!anySizes.has("192x192") || !anySizes.has("512x512")) fail("manifest: any 용도의 192x192, 512x512 아이콘이 필요합니다.");
  if (!maskableSizes.has("192x192") || !maskableSizes.has("512x512")) fail("manifest: maskable 용도의 192x192, 512x512 아이콘이 필요합니다.");
  if (manifest.lang !== "ko" || manifest.display !== "standalone" || !manifest.start_url || !manifest.scope) fail("manifest: lang, display, start_url and scope are required.");
} catch (error) {
  fail(`manifest: JSON을 읽을 수 없습니다 (${error.message})`);
}

const appleIcon = join(root, "assets/icons/apple-touch-icon.png");
const appleDimensions = existsSync(appleIcon) ? readPngDimensions(appleIcon) : null;
if (!appleDimensions || appleDimensions.width !== 180 || appleDimensions.height !== 180) fail("Apple touch icon must be 180x180 PNG.");

const serviceWorkerSource = readFileSync(join(root, "sw.js"), "utf8");
const appShellBlock = serviceWorkerSource.match(/const APP_SHELL = \[([\s\S]*?)\];/)?.[1] || "";
const appShellEntries = [...appShellBlock.matchAll(/["']([^"']+)["']/g)].map((match) => match[1]);
if (!appShellEntries.length) fail("service worker: APP_SHELL must not be empty.");
appShellEntries.forEach((entry) => {
  const target = resolve(root, entry.replace(/^\.\//, ""));
  const file = entry === "./" ? join(root, "index.html") : entry.endsWith("/") ? join(target, "index.html") : target;
  if (!existsSync(file)) fail(`service worker: missing APP_SHELL entry ${entry}`);
});
for (const required of ["KBG_OFFLINE_STATUS", "KBG_CACHE_ASSETS", "fetchWithTimeout"]) {
  if (!serviceWorkerSource.includes(required)) fail(`service worker: ${required} support is required.`);
}

const scriptFiles = ["catalog.js", "app.js", "pack-lobby/app.js", "pack-opening/app.js", "sw-register.js", "sw.js"];
for (const script of scriptFiles) {
  try {
    execFileSync(process.execPath, ["--check", join(root, script)], { stdio: "pipe" });
  } catch (error) {
    fail(`${script}: JavaScript 문법 오류\n${String(error.stderr || error.message)}`);
  }
}

const cssFiles = ["style.css", "pack-lobby/style.css", "pack-opening/style.css"];
for (const css of cssFiles) {
  const source = readFileSync(join(root, css), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const opening = (source.match(/{/g) || []).length;
  const closing = (source.match(/}/g) || []).length;
  if (opening !== closing) fail(`${css}: 중괄호 수가 맞지 않습니다 (${opening}/${closing})`);
}

const optimizedImages = catalog.cards.filter((card) => extname(new URL(card.image).pathname).toLowerCase() !== ".webp");
if (optimizedImages.length) notes.push(`WebP가 아닌 카드 이미지: ${optimizedImages.map((card) => card.id).join(", ")}`);

if (failures.length) {
  console.error(`\nKBG site check failed (${failures.length})`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exitCode = 1;
} else {
  console.log(`KBG site check passed: ${catalog.cards.length} cards, ${catalog.packs.length} packs, ${htmlFiles.length} pages`);
}
notes.forEach((message) => console.log(`Note: ${message}`));
