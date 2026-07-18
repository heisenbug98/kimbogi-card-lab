(() => {
const catalog = window.KBG_CATALOG;
if (!catalog?.diagnostics?.valid) {
  catalog?.showFailure?.();
  return;
}

const packs = window.KBG_CATALOG.packs;
const cards = window.KBG_CATALOG.cards;
const COLLECTION_KEY = "kbg-card-collection-v2";
const LEGACY_COLLECTION_KEY = "kbg-card-collection-v1";
const packById = new Map(packs.map((pack) => [pack.id, pack]));
const body = document.body;
const packStage = document.querySelector("#packStage");
const booster = document.querySelector("#booster");
const packArtwork = document.querySelector("#packArtwork");
const packNumber = document.querySelector("#packNumber");
const packTotal = document.querySelector("#packTotal");
const packSeries = document.querySelector("#packSeries");
const packTitle = document.querySelector("#packTitle");
const packDescription = document.querySelector("#packDescription");
const featuredName = document.querySelector("#featuredName");
const featuredCopy = document.querySelector("#featuredCopy");
const packMicro = document.querySelector("#packMicro");
const packMark = document.querySelector("#packMark");
const packTagline = document.querySelector("#packTagline");
const dockPackName = document.querySelector("#dockPackName");
const launchButton = document.querySelector("#launchButton");
const launchLabel = document.querySelector("#launchLabel");
const archiveLink = document.querySelector("#archiveLink");
const previousPack = document.querySelector("#previousPack");
const nextPack = document.querySelector("#nextPack");
const ownedCount = document.querySelector("#ownedCount");
const liveMessage = document.querySelector("#liveMessage");
const packTabsContainer = document.querySelector("#packTabs");
const packListCount = document.querySelector("#packListCount");
const packCountRule = document.querySelector("#packCountRule");
const guaranteeRule = document.querySelector("#guaranteeRule");
const upgradeRule = document.querySelector("#upgradeRule");
const oddsDisclosure = document.querySelector("#oddsDisclosure");
const oddsGrid = document.querySelector("#oddsGrid");
const offlinePackButton = document.querySelector("#offlinePackButton");
const offlinePackState = document.querySelector("#offlinePackState");
const offlineAssets = [...new Set([
  ...cards.map((card) => card.image),
  ...packs.map((pack) => pack.artwork),
])];
let offlineTaskRunning = false;

function updateOfflineControl(result) {
  const complete = result?.total > 0 && result.cached >= result.total;
  offlinePackButton.hidden = false;
  offlinePackButton.dataset.state = complete ? "ready" : "available";
  offlinePackButton.setAttribute("aria-label", complete
    ? `오프라인 카드 ${result.total}개 저장 완료`
    : `현재 카드 ${result?.total || offlineAssets.length}개를 오프라인용으로 저장`);
  offlinePackState.textContent = complete ? "완료" : "준비";
}

async function refreshOfflineControl() {
  if (!offlinePackButton || !window.KBG_OFFLINE?.supported || offlineTaskRunning) return;
  offlinePackButton.hidden = false;
  try {
    updateOfflineControl(await window.KBG_OFFLINE.status(offlineAssets));
  } catch {
    offlinePackButton.dataset.state = "unavailable";
    offlinePackState.textContent = "대기";
  }
}

async function prepareOfflineCards() {
  if (offlineTaskRunning || !window.KBG_OFFLINE?.supported) return;
  offlineTaskRunning = true;
  offlinePackButton.disabled = true;
  offlinePackButton.setAttribute("aria-busy", "true");
  offlinePackButton.dataset.state = "working";
  offlinePackState.textContent = "0%";
  announce("현재 카드 이미지를 오프라인용으로 저장합니다.");
  try {
    const result = await window.KBG_OFFLINE.cacheAssets(offlineAssets, ({ completed, total }) => {
      offlinePackState.textContent = `${Math.round((completed / Math.max(1, total)) * 100)}%`;
    });
    updateOfflineControl(result);
    announce(result.failed?.length
      ? `${result.cached}개를 저장했고 ${result.failed.length}개는 연결 후 다시 시도할 수 있습니다.`
      : `현재 카드 ${result.cached}개를 오프라인에서도 볼 수 있게 저장했습니다.`);
  } catch (error) {
    offlinePackButton.dataset.state = "unavailable";
    offlinePackState.textContent = "재시도";
    announce(error?.message || "오프라인 저장에 실패했습니다.");
  } finally {
    offlineTaskRunning = false;
    offlinePackButton.disabled = false;
    offlinePackButton.removeAttribute("aria-busy");
  }
}

function packCardIds(pack) {
  const configured = Object.values(pack.pools || {}).flat();
  return configured.length ? [...new Set(configured)] : cards.map((card) => card.id);
}

function resolvePackCopy(pack) {
  return pack.featuredCopy.replace("{count}", String(packCardIds(pack).length));
}

function renderPackTitle(lines) {
  const nodes = [];
  lines.forEach((line, index) => {
    if (index) nodes.push(document.createElement("br"));
    nodes.push(document.createTextNode(index ? ` ${line}` : line));
  });
  packTitle.replaceChildren(...nodes);
}

function describeGuarantee(rules) {
  const rarityRegistry = window.KBG_CATALOG.rarities;
  const candidates = rules.slots.map((slot) => {
    const possible = Object.keys(slot.odds).filter((rarity) => slot.odds[rarity] > 0);
    const minimum = possible.sort((a, b) => rarityRegistry[a].score - rarityRegistry[b].score)[0];
    return { rarity: minimum, score: rarityRegistry[minimum].score, count: slot.count };
  });
  const baseline = Math.min(...Object.values(rarityRegistry).map((rarity) => rarity.score));
  const guaranteedScore = Math.max(...candidates.map((candidate) => candidate.score));
  if (guaranteedScore <= baseline) return "STANDARD ODDS";
  const guaranteed = candidates.filter((candidate) => candidate.score >= guaranteedScore);
  const count = guaranteed.reduce((sum, candidate) => sum + candidate.count, 0);
  return `${guaranteed[0].rarity}+ ${count} CARD`;
}

function describeUpgrade(rules) {
  const finalSlot = rules.slots.at(-1);
  const rarityRegistry = window.KBG_CATALOG.rarities;
  const [rarity, chance] = Object.entries(finalSlot.odds)
    .sort(([a], [b]) => rarityRegistry[b].score - rarityRegistry[a].score)[0];
  return `${(chance * 100).toLocaleString("ko-KR", { maximumFractionDigits: 2 })}% ${rarity} FINAL SLOT`;
}

function replaceRuleValue(element, value) {
  const [highlight, ...rest] = String(value).trim().split(/\s+/);
  const strong = document.createElement("b");
  strong.textContent = highlight;
  element.replaceChildren(strong, document.createTextNode(rest.length ? ` ${rest.join(" ")}` : ""));
}

function renderOdds(rules) {
  oddsGrid.replaceChildren();
  let firstSlot = 1;
  rules.slots.forEach((slot) => {
    const lastSlot = firstSlot + slot.count - 1;
    const row = document.createElement("div");
    const label = document.createElement("span");
    const values = document.createElement("p");
    label.textContent = slot.count === 1 && lastSlot === rules.cardCount
      ? "FINAL SLOT"
      : slot.count === 1
        ? `SLOT ${String(firstSlot).padStart(2, "0")}`
        : `SLOT ${String(firstSlot).padStart(2, "0")}–${String(lastSlot).padStart(2, "0")}`;
    Object.entries(slot.odds).forEach(([rarity, chance]) => {
      const item = document.createElement("b");
      item.dataset.rarity = rarity;
      item.textContent = `${rarity} ${(chance * 100).toLocaleString("ko-KR", { maximumFractionDigits: 2 })}%`;
      values.appendChild(item);
    });
    row.append(label, values);
    oddsGrid.appendChild(row);
    firstSlot = lastSlot + 1;
  });
  oddsDisclosure.open = false;
}

packs.forEach((pack, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("role", "option");
  button.dataset.pack = pack.id;
  button.setAttribute("aria-selected", "false");
  button.innerHTML = `
    <span class="tab-index">${String(index + 1).padStart(2, "0")}</span>
    <img src="${pack.artwork}" alt="" loading="lazy" decoding="async" />
    <span><small>${pack.mark}</small><b>${pack.name}</b><em>${resolvePackCopy(pack)}</em></span>
    <i>AVAILABLE</i>`;
  packTabsContainer.appendChild(button);
});
packListCount.textContent = String(packs.length).padStart(2, "0");
const packTabs = [...packTabsContainer.querySelectorAll("[data-pack]")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let selectedIndex = 0;
let dragStart = null;
let launching = false;

function announce(message) {
  liveMessage.textContent = "";
  window.requestAnimationFrame(() => { liveMessage.textContent = message; });
}

function loadOwnedCount() {
  const read = (key) => {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  };
  const current = read(COLLECTION_KEY);
  const legacy = read(LEGACY_COLLECTION_KEY);
  const collection = current?.items && typeof current.items === "object" ? current : legacy;
  const total = Object.values(collection?.items || {}).reduce((sum, item) => sum + Math.max(0, Number(item?.count) || 0), 0);
  ownedCount.textContent = String(total);
}

function setTheme(pack) {
  body.dataset.pack = pack.id;
  document.documentElement.style.setProperty("--accent", pack.accent);
  document.documentElement.style.setProperty("--accent-rgb", pack.accentRgb);
  document.documentElement.style.setProperty("--accent-2", pack.accent2);
}

function updateUrl(packId) {
  const url = new URL(window.location.href);
  url.searchParams.set("pack", packId);
  window.history.replaceState(null, "", url);
}

function selectPack(packId, { animate = true, focusTab = false } = {}) {
  const pack = packById.get(packId) || packs[0];
  selectedIndex = packs.indexOf(pack);
  setTheme(pack);

  packNumber.textContent = String(selectedIndex + 1).padStart(2, "0");
  packTotal.textContent = String(packs.length).padStart(2, "0");
  packSeries.textContent = pack.series;
  renderPackTitle(pack.titleLines);
  packDescription.textContent = pack.description;
  featuredName.textContent = pack.featured;
  featuredCopy.textContent = resolvePackCopy(pack);
  packMicro.textContent = pack.micro;
  packMark.textContent = pack.mark;
  packTagline.textContent = pack.tagline;
  dockPackName.textContent = `${pack.name} 선택됨`;
  launchLabel.textContent = pack.launch;
  launchButton.href = `../pack-opening/?pack=${encodeURIComponent(pack.id)}`;
  archiveLink.href = `../pack-opening/?pack=${encodeURIComponent(pack.id)}&collection=1`;
  packArtwork.src = pack.artwork;
  const rules = pack.rules || window.KBG_CATALOG.packRules;
  replaceRuleValue(packCountRule, `${rules.cardCount} CARDS`);
  replaceRuleValue(guaranteeRule, describeGuarantee(rules));
  replaceRuleValue(upgradeRule, describeUpgrade(rules));
  renderOdds(rules);
  preloadAround(selectedIndex);

  packTabs.forEach((tab) => {
    const selected = tab.dataset.pack === pack.id;
    tab.classList.toggle("is-selected", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    const stateLabel = tab.querySelector(":scope > i");
    if (stateLabel) stateLabel.textContent = selected ? "SELECTED" : "AVAILABLE";
  });

  updateUrl(pack.id);
  document.title = `${pack.name} — KBG BOOSTER VAULT`;

  if (animate && !reducedMotion.matches) {
    booster.classList.remove("is-changing");
    void booster.offsetWidth;
    booster.classList.add("is-changing");
    window.setTimeout(() => booster.classList.remove("is-changing"), 960);
    booster.animate(
      [
        { opacity: .24, transform: "rotateX(-2deg) rotateY(-18deg) translateY(1%) scale(.92)", filter: "brightness(.5) blur(2px)" },
        { opacity: 1, transform: "rotateX(-2deg) rotateY(7deg) translateY(-2%) scale(1.02)", filter: "brightness(1) blur(0)" },
      ],
      { duration: 470, easing: "cubic-bezier(.2,.8,.2,1)" }
    );
  }

  if (focusTab) {
    const selectedTab = packTabs.find((tab) => tab.dataset.pack === pack.id);
    selectedTab?.focus({ preventScroll: true });
    if (window.innerWidth <= 1050) selectedTab?.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "nearest", inline: "center" });
  }

  announce(`${pack.name} 팩이 선택되었습니다. ${pack.featured}`);
}

function moveSelection(direction, focusTab = false) {
  const nextIndex = (selectedIndex + direction + packs.length) % packs.length;
  selectPack(packs[nextIndex].id, { focusTab });
}

function resetTilt() {
  document.documentElement.style.setProperty("--rx", "-2deg");
  document.documentElement.style.setProperty("--ry", "7deg");
  document.documentElement.style.setProperty("--mx", "50%");
  document.documentElement.style.setProperty("--my", "50%");
}

function updateTilt(event) {
  if (event.pointerType !== "mouse" || launching) return;
  const rect = packStage.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
  document.documentElement.style.setProperty("--rx", `${(0.5 - y) * 9 - 2}deg`);
  document.documentElement.style.setProperty("--ry", `${(x - 0.5) * 18 + 5}deg`);
  document.documentElement.style.setProperty("--mx", `${x * 100}%`);
  document.documentElement.style.setProperty("--my", `${y * 100}%`);
}

function beginSwipe(event) {
  if (event.pointerType === "mouse" || event.target.closest("button") || launching) return;
  dragStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  try { packStage.setPointerCapture(event.pointerId); } catch { /* optional */ }
}

function endSwipe(event) {
  if (!dragStart || dragStart.id !== event.pointerId) return;
  const deltaX = event.clientX - dragStart.x;
  const deltaY = event.clientY - dragStart.y;
  dragStart = null;
  try { packStage.releasePointerCapture(event.pointerId); } catch { /* optional */ }
  if (Math.abs(deltaX) >= 44 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15) moveSelection(deltaX < 0 ? 1 : -1);
}

packTabs.forEach((tab) => {
  tab.addEventListener("click", () => selectPack(tab.dataset.pack));
  tab.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      moveSelection(-1, true);
    } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      moveSelection(1, true);
    }
  });
});

previousPack.addEventListener("click", () => moveSelection(-1));
nextPack.addEventListener("click", () => moveSelection(1));
packStage.addEventListener("pointermove", updateTilt);
packStage.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") resetTilt(); });
packStage.addEventListener("pointerdown", beginSwipe);
packStage.addEventListener("pointerup", endSwipe);
packStage.addEventListener("pointercancel", () => { dragStart = null; });
packStage.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    moveSelection(-1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    moveSelection(1);
  }
});

launchButton.addEventListener("click", (event) => {
  event.preventDefault();
  if (launching) return;
  launching = true;
  body.classList.add("is-launching");
  announce(`${packs[selectedIndex].name} 개봉실로 이동합니다.`);
  const destination = launchButton.href;
  window.setTimeout(() => window.location.assign(destination), reducedMotion.matches ? 80 : 620);
});

document.addEventListener("visibilitychange", () => {
  body.classList.toggle("is-paused", document.hidden);
});

window.addEventListener("pageshow", loadOwnedCount);
window.addEventListener("kbg-offline-api-ready", refreshOfflineControl);
window.addEventListener("storage", (event) => {
  if (event.key === COLLECTION_KEY || event.key === LEGACY_COLLECTION_KEY) loadOwnedCount();
});

const preloadedPacks = new Set();
function preloadAround(index) {
  [index, (index - 1 + packs.length) % packs.length, (index + 1) % packs.length].forEach((packIndex) => {
    const pack = packs[packIndex];
    if (!pack || preloadedPacks.has(pack.id)) return;
    preloadedPacks.add(pack.id);
    const image = new Image();
    image.decoding = "async";
    image.src = pack.artwork;
  });
}

loadOwnedCount();
offlinePackButton?.addEventListener("click", prepareOfflineCards);
refreshOfflineControl();
const requestedPack = new URLSearchParams(window.location.search).get("pack");
selectPack(packById.has(requestedPack) ? requestedPack : packs[0].id, { animate: false });
})();
