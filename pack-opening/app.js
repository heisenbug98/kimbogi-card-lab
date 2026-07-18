(() => {
const catalog = window.KBG_CATALOG;
if (!catalog?.diagnostics?.valid) {
  catalog?.showFailure?.();
  return;
}

const body = document.body;
const pageTitle = document.querySelector("#pageTitle");
const actionSurface = document.querySelector("#actionSurface");
const cinemaTap = document.querySelector("#cinemaTap");
const topHud = document.querySelector(".top-hud");
const controlDeck = document.querySelector(".control-deck");
const protocol = document.querySelector(".protocol");
const protocolValue = document.querySelector("#protocolValue");
const protocolSegments = [...document.querySelectorAll("#protocolTrack i")];
const phaseCode = document.querySelector("#phaseCode");
const phaseTitle = document.querySelector("#phaseTitle");
const phaseDescription = document.querySelector("#phaseDescription");
const nextCue = document.querySelector("#nextCue strong");
const hintOne = document.querySelector("#hintOne");
const hintTwo = document.querySelector("#hintTwo");
const hintThree = document.querySelector("#hintThree");
const rarityGlyph = document.querySelector("#rarityGlyph");
const rarityWord = document.querySelector("#rarityWord");
const fakeoutRank = document.querySelector("#fakeoutRank");
const revealedCard = document.querySelector("#revealedCard");
const revealScene = document.querySelector("#revealScene");
const walker = document.querySelector("#walker");
const cardFrame = document.querySelector("#cardFrame");
const acquireBadge = document.querySelector("#acquireBadge");
const acquireKicker = document.querySelector("#acquireKicker");
const acquireValue = document.querySelector("#acquireValue");
const resultSeries = document.querySelector("#resultSeries");
const resultName = document.querySelector("#resultName");
const resultFlavor = document.querySelector("#resultFlavor");
const particles = document.querySelector("#particles");
const liveMessage = document.querySelector("#liveMessage");
const cardSpread = document.querySelector("#cardSpread");
const cardGrid = document.querySelector("#cardGrid");
const remainingCount = document.querySelector("#remainingCount");
const spreadGuide = document.querySelector("#spreadGuide");
const packSummary = document.querySelector("#packSummary");
const summaryTitle = document.querySelector("#summaryTitle");
const summarySaveStatus = document.querySelector("#summarySaveStatus");
const summaryCards = document.querySelector("#summaryCards");
const bestRarity = document.querySelector("#bestRarity");
const ownedTotal = document.querySelector("#ownedTotal");
const ownedUnique = document.querySelector("#ownedUnique");
const collectionPanel = document.querySelector("#collectionPanel");
const collectionGrid = document.querySelector("#collectionGrid");
const emptyCollection = document.querySelector("#emptyCollection");
const collectionBadge = document.querySelector("#collectionBadge");
const collectionOwned = document.querySelector("#collectionOwned");
const collectionCompletion = document.querySelector("#collectionCompletion");
const collectionPacks = document.querySelector("#collectionPacks");
const packCollectionLabel = document.querySelector("#packCollectionLabel");
const packMark = document.querySelector("#packMark");
const packTagline = document.querySelector("#packTagline");
const packCardCount = document.querySelector("#packCardCount");
const packLobbyLink = document.querySelector("#packLobbyLink");
const packLobbyBrand = document.querySelector("#packLobbyBrand");
const eventOverlay = document.querySelector("#eventOverlay");
const eventEyebrow = document.querySelector("#eventEyebrow");
const eventTitle = document.querySelector("#eventTitle");
const eventSubtitle = document.querySelector("#eventSubtitle");
const eventCount = document.querySelector("#eventCount");
const soundToggle = document.querySelector("#soundToggle");
const eventModeButton = document.querySelector("#eventModeButton");
const resetButton = document.querySelector("#resetButton");
const collectionButton = document.querySelector("#collectionButton");
const summaryCollectionButton = document.querySelector("#summaryCollectionButton");
const closeCollectionButton = document.querySelector("#closeCollectionButton");
const exportCollectionButton = document.querySelector("#exportCollectionButton");
const importCollectionButton = document.querySelector("#importCollectionButton");
const importCollectionInput = document.querySelector("#importCollectionInput");
const openAgainButton = document.querySelector("#openAgainButton");
const modeButtons = [...document.querySelectorAll("[data-mode]")];

const rarityMeta = window.KBG_CATALOG.rarities;
const cardPools = Object.fromEntries(
  Object.keys(rarityMeta).map((rarity) => [rarity, window.KBG_CATALOG.cards.filter((card) => card.rarity === rarity)]),
);
const allCards = window.KBG_CATALOG.cards.map((card) => ({ ...card }));
const cardsById = new Map(allCards.map((card) => [card.id, card]));
const packCatalog = Object.fromEntries(window.KBG_CATALOG.packs.map((pack) => [pack.id, pack]));
const urlParams = new URLSearchParams(window.location.search);
const defaultPack = window.KBG_CATALOG.packs[0];
const requestedPackId = urlParams.get("pack") || defaultPack.id;
const activePack = packCatalog[requestedPackId] || defaultPack;
const activeRules = activePack.rules || window.KBG_CATALOG.packRules;
const packSize = activeRules.cardCount;
const STORAGE_KEY = "kbg-card-collection-v2";
const LEGACY_STORAGE_KEY = "kbg-card-collection-v1";
const PENDING_PACK_KEY = "kbg-pending-pack-v1";
const PREFERENCES_KEY = "kbg-preferences-v1";
const MAX_STORED_COUNT = 1_000_000;
const MAX_IMPORT_BYTES = 2_000_000;
const MAX_ARCHIVED_ITEMS = 2_000;
const MAX_SOURCE_PACKS = 100;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const eventModes = ["random", "fakeout", "double-ur", "god-pack"];
const eventModeLabels = { random: "RANDOM", fakeout: "FAKEOUT", "double-ur": "2X UR", "god-pack": "GOD" };
const requestedEventMode = urlParams.get("event");
const isDevelopmentHost = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
const debugRequested = urlParams.get("debug") === "1" || eventModes.includes(requestedEventMode);
const debugMode = isDevelopmentHost && debugRequested;
const initialEventMode = debugMode && eventModes.includes(requestedEventMode) ? requestedEventMode : "random";
body.dataset.debug = String(debugMode);
const MOTION = Object.freeze({
  packOpen: 860,
  eventIntro: 1680,
  cardSelect: 330,
  quickN: 520,
  quickSR: 790,
  walkoutEntry: 520,
  walkoutReveal: 920,
  hold: 680,
  fakeConfirm: 1080,
  fakeCollapse: 460,
  fakeCharge: 520,
});
const RARE_STAGE_LOCK = 1820;
const RARE_SPREAD_LOCK = Object.freeze({ SR: 1780, UR: 2020 });

const state = {
  flow: "pack",
  phase: "ready",
  mode: "random",
  eventMode: initialEventMode,
  packEvent: null,
  revealToken: 0,
  rarity: "UR",
  pack: [],
  activeIndex: null,
  result: null,
  locked: false,
  summarySaved: false,
  summaryPersisted: true,
  sound: loadPreferences().sound,
  audio: null,
  sequenceId: 0,
  timers: new Set(),
  holdTimer: null,
  holdPointer: null,
  holdStartX: 0,
  holdStartY: 0,
  holdComplete: false,
  inspectPointer: null,
  inspectStartX: 0,
  inspectStartY: 0,
  inspectMoved: false,
  suppressClick: false,
  collection: loadCollection(),
  collectionReturnFocus: null,
};

function nextSequence() {
  state.sequenceId += 1;
  return state.sequenceId;
}

function armTimer(timer) {
  if (timer.cancelled || timer.id !== null || document.hidden) return;
  timer.startedAt = performance.now();
  timer.id = window.setTimeout(() => {
    timer.id = null;
    state.timers.delete(timer);
    if (timer.sequence !== state.sequenceId || timer.cancelled) return;
    timer.callback();
  }, Math.max(0, timer.remaining));
}

function setTimer(callback, delay, sequence = state.sequenceId) {
  const timer = {
    callback,
    sequence,
    remaining: delay,
    startedAt: 0,
    id: null,
    cancelled: false,
  };
  state.timers.add(timer);
  armTimer(timer);
  return timer;
}

function pauseTimers() {
  const now = performance.now();
  state.timers.forEach((timer) => {
    if (timer.id === null) return;
    window.clearTimeout(timer.id);
    timer.id = null;
    timer.remaining = Math.max(0, timer.remaining - (now - timer.startedAt));
  });
}

function resumeTimers() {
  state.timers.forEach(armTimer);
}

function clearTimers() {
  state.timers.forEach((timer) => {
    timer.cancelled = true;
    if (timer.id !== null) window.clearTimeout(timer.id);
  });
  state.timers.clear();
  window.clearTimeout(state.holdTimer);
  state.holdTimer = null;
}

function announce(message) {
  liveMessage.textContent = "";
  window.requestAnimationFrame(() => { liveMessage.textContent = message; });
}

function vibrate(pattern) {
  if (reducedMotion.matches || !("vibrate" in navigator)) return;
  navigator.vibrate(pattern);
}

function ensureAudio() {
  if (!state.sound) return null;
  if (!state.audio) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    state.audio = new AudioContext();
  }
  if (state.audio.state === "suspended") state.audio.resume();
  return state.audio;
}

function tone(startFrequency, endFrequency, duration, type = "sine", volume = 0.07, delay = 0) {
  const audio = ensureAudio();
  if (!audio) return;
  const now = audio.currentTime + delay;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(startFrequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.04);
}

function noise(duration = 0.25, volume = 0.05, delay = 0) {
  const audio = ensureAudio();
  if (!audio) return;
  const length = Math.floor(audio.sampleRate * duration);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / length);
  const source = audio.createBufferSource();
  const gain = audio.createGain();
  const filter = audio.createBiquadFilter();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = 1300;
  filter.Q.value = 0.7;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start(audio.currentTime + delay);
}

function soundOpen() {
  tone(74, 38, 0.42, "sine", 0.15);
  tone(280, 920, 0.52, "triangle", 0.055, 0.06);
  noise(0.34, 0.085, 0.03);
}

function soundStep() {
  tone(92, 58, 0.18, "sine", 0.1);
  tone(390, 540, 0.24, "triangle", 0.035, 0.06);
}

function soundLock() {
  tone(118, 118, 0.26, "square", 0.035);
  tone(236, 472, 0.38, "sine", 0.045, 0.06);
}

function soundReveal(rarity = "N") {
  if (rarity !== "N") noise(rarity === "UR" ? 0.42 : 0.22, rarity === "UR" ? 0.045 : 0.025);
  const chord = rarity === "UR" ? [98, 147, 220, 330] : rarity === "SR" ? [147, 220, 294] : [174, 261];
  chord.forEach((frequency, index) => tone(frequency, frequency * 1.28, rarity === "UR" ? 0.88 : 0.46, index % 2 ? "triangle" : "sine", rarity === "UR" ? 0.034 : 0.025, index * 0.055));
}

function soundError() {
  noise(0.24, 0.045);
  tone(132, 49, 0.42, "sine", 0.075);
  tone(620, 310, 0.18, "triangle", 0.018, 0.09);
}

function soundPackEvent(eventName) {
  if (eventName === "god-pack") {
    tone(55, 82, 1.28, "sine", 0.11);
    [196, 294, 392, 587].forEach((frequency, index) => tone(frequency, frequency * 1.18, 0.82, "sine", 0.026, 0.14 + index * 0.075));
    noise(0.58, 0.022, 0.1);
    return;
  }
  tone(72, 54, 0.38, "sine", 0.105);
  tone(72, 54, 0.38, "sine", 0.105, 0.19);
  tone(294, 440, 0.54, "triangle", 0.025, 0.26);
}

function setFlow(flow) {
  state.flow = flow;
  body.dataset.flow = flow;
  syncFakeoutRankVisibility();
  const spreadActive = flow === "spread";
  const summaryActive = flow === "summary";
  const revealActive = flow === "quick" || flow === "walkout" || flow === "fakeout";
  const modalOpen = body.classList.contains("collection-open");
  cardSpread.setAttribute("aria-hidden", String(flow !== "spread"));
  packSummary.setAttribute("aria-hidden", String(flow !== "summary"));
  revealScene.setAttribute("aria-hidden", String(modalOpen || !revealActive));
  cardSpread.inert = modalOpen || !spreadActive;
  packSummary.inert = modalOpen || !summaryActive;
  revealScene.inert = modalOpen || !revealActive;
  cinemaTap.disabled = modalOpen || spreadActive || summaryActive;
}

function focusCinemaControl() {
  setTimer(() => {
    if (!body.classList.contains("collection-open") && !cinemaTap.disabled) cinemaTap.focus({ preventScroll: true });
  }, 40);
}

function setPhase(phase, { locked = false } = {}) {
  state.phase = phase;
  state.locked = locked;
  body.dataset.phase = phase;
  syncFakeoutRankVisibility();
  cinemaTap.setAttribute("aria-disabled", String(locked));
}

function syncFakeoutRankVisibility() {
  const decoyRankVisible = state.flow === "fakeout" && (state.phase === "fakeout-n" || state.phase === "fakeout-crack");
  fakeoutRank.hidden = !decoyRankVisible;
  fakeoutRank.style.display = decoyRankVisible ? "" : "none";
  fakeoutRank.setAttribute("aria-hidden", "true");
}

function setProgress(percent) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  protocolSegments.forEach((segment, index) => segment.classList.toggle("is-on", index < Math.ceil(clamped / 25)));
  protocolValue.textContent = `${String(clamped).padStart(2, "0")}%`;
  protocol?.setAttribute("aria-valuenow", String(clamped));
}

function setCaption(code, title, description, cue) {
  phaseCode.textContent = code;
  phaseTitle.textContent = title;
  phaseDescription.textContent = description;
  nextCue.textContent = cue;
  cinemaTap.setAttribute("aria-label", `${title}. ${cue}`);
}

function applyTheme(card, rarity = card.rarity) {
  body.dataset.rarity = rarity;
  body.style.setProperty("--accent", card.accent);
  body.style.setProperty("--accent-rgb", card.accentRgb);
  body.style.setProperty("--accent-2", card.accent2);
}

function applyPackTheme() {
  body.dataset.pack = activePack.id;
  body.style.setProperty("--accent", activePack.accent);
  body.style.setProperty("--accent-rgb", activePack.accentRgb);
  body.style.setProperty("--accent-2", activePack.accent2);
}

function configurePack() {
  document.title = `${activePack.name} — KBG WALKOUT`;
  pageTitle.textContent = `${activePack.name} 카드팩 개봉`;
  packCollectionLabel.textContent = activePack.label;
  packMark.textContent = activePack.mark;
  packTagline.textContent = activePack.tagline;
  packCardCount.textContent = `${packSize} FRIEND CARDS`;
  body.style.setProperty("--pack-art", `url("${activePack.artwork}")`);
  packLobbyLink.href = `../pack-lobby/?pack=${encodeURIComponent(activePack.id)}`;
  packLobbyBrand.href = `../pack-lobby/?pack=${encodeURIComponent(activePack.id)}`;
}

function clearTheme() {
  body.style.removeProperty("--accent");
  body.style.removeProperty("--accent-rgb");
  body.style.removeProperty("--accent-2");
}

function restartHit() {
  actionSurface.classList.remove("is-hit");
  void actionSurface.offsetWidth;
  actionSurface.classList.add("is-hit");
  setTimer(() => actionSurface.classList.remove("is-hit"), 460);
}

function createParticles(rarity = "UR") {
  particles.replaceChildren();
  if (reducedMotion.matches) return;
  const fragment = document.createDocumentFragment();
  const amount = rarity === "UR" ? 28 : rarity === "SR" ? 17 : 8;
  for (let index = 0; index < amount; index += 1) {
    const particle = document.createElement("i");
    const angle = rarity === "N" ? -Math.PI / 2 + (Math.random() - .5) * 1.45 : Math.random() * Math.PI * 2;
    const distance = 75 + Math.pow(Math.random(), 0.58) * (rarity === "UR" ? 370 : rarity === "SR" ? 245 : 150);
    const type = rarity === "N" ? "mote" : index % 5 === 0 ? "glint" : index % 3 === 0 ? "streak" : "mote";
    particle.className = `particle-${type}`;
    particle.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
    particle.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
    particle.style.setProperty("--s", `${1 + Math.random() * (type === "glint" ? 4 : 2.8)}px`);
    particle.style.setProperty("--trail", `${10 + Math.random() * 24}px`);
    particle.style.setProperty("--r", `${angle * 180 / Math.PI + 90}deg`);
    particle.style.setProperty("--alpha", `${0.44 + Math.random() * 0.48}`);
    particle.style.setProperty("--d", `${0.62 + Math.random() * 0.48}s`);
    particle.style.setProperty("--delay", `${Math.random() * 0.14}s`);
    fragment.appendChild(particle);
  }
  particles.appendChild(fragment);
}

function pickFrom(rarity) {
  return { ...window.KBG_CATALOG.engine.drawCard(activePack, rarity), rarity };
}

function weightedRarity(options) {
  return window.KBG_CATALOG.engine.weightedRarity(Object.fromEntries(options));
}

function standardPackPulls() {
  return window.KBG_CATALOG.engine.drawPack(activePack).map((card) => ({ ...card }));
}

function fixedPackPulls(endingRarities) {
  const sequence = [
    ...Array.from({ length: Math.max(0, packSize - endingRarities.length) }, () => "N"),
    ...endingRarities,
  ].slice(-packSize);
  return sequence.map(pickFrom);
}

function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[target]] = [copy[target], copy[index]];
  }
  return copy;
}

function makeInstanceId(index) {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `${Date.now()}-${state.sequenceId}-${index}-${Math.random().toString(36).slice(2, 8)}`;
}

function classifyPackEvent(cards, forcedEvent = null) {
  const urCards = cards.filter((card) => card.rarity === "UR");
  const allHighRarity = cards.every((card) => card.rarity === "SR" || card.rarity === "UR");
  let primary = forcedEvent || "standard";

  if (!forcedEvent && state.mode === "random") {
    if (allHighRarity) primary = "god-pack";
    else if (urCards.length >= 2) primary = "double-ur";
    else if (urCards.length === 1 && Math.random() < 0.34) primary = "fakeout";
  }

  const packEvent = {
    primary,
    forced: Boolean(forcedEvent),
    urCount: urCards.length,
    flags: {
      fakeout: primary === "fakeout",
      doubleUr: urCards.length >= 2,
      godPack: allHighRarity,
    },
    fakeoutInstanceId: null,
  };

  if (packEvent.flags.fakeout && urCards.length) {
    const target = urCards[Math.floor(Math.random() * urCards.length)];
    target.reveal = { kind: "fakeout", decoy: pickFrom("N") };
    packEvent.fakeoutInstanceId = target.instanceId;
  }

  return packEvent;
}

function generatePack() {
  let pulls;
  const forcedEvent = state.eventMode === "random" ? null : state.eventMode;

  if (forcedEvent === "fakeout") {
    pulls = fixedPackPulls(["SR", "UR"]);
  } else if (forcedEvent === "double-ur") {
    pulls = fixedPackPulls(["SR", "UR", "UR"]);
  } else if (forcedEvent === "god-pack") {
    pulls = Array.from({ length: Math.max(0, packSize - 1) }, () => pickFrom(weightedRarity([["SR", 0.72], ["UR", 0.28]])));
    pulls.push(pickFrom("UR"));
  } else if (state.mode === "N") {
    pulls = fixedPackPulls([]);
  } else if (state.mode === "SR") {
    pulls = fixedPackPulls(["SR"]);
  } else if (state.mode === "UR") {
    pulls = fixedPackPulls(["SR", "UR"]);
  } else {
    pulls = standardPackPulls();
  }

  const cards = shuffle(pulls).map((card, index) => ({
    ...card,
    instanceId: makeInstanceId(index),
    revealed: false,
    reveal: card.reveal || { kind: "normal", decoy: null },
    acquisition: null,
  }));
  const packEvent = classifyPackEvent(cards, forcedEvent);
  return { cards, packEvent };
}

function cardStyle(card) {
  return `--card-accent:${card.accent};--card-glow:rgba(${card.accentRgb},.62);--front-foil:${rarityMeta[card.rarity].foil}`;
}

function cardLabKey(card) {
  return card.labKey || card.id;
}

function settleImage(image, timeout = 6500) {
  if (image.complete) return Promise.resolve(image.naturalWidth > 0);
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      image.removeEventListener("load", finish);
      image.removeEventListener("error", finish);
      resolve(image.naturalWidth > 0);
    };
    const timer = window.setTimeout(finish, timeout);
    image.addEventListener("load", finish, { once: true });
    image.addEventListener("error", finish, { once: true });
  });
}

function preloadImageSource(source) {
  if (!source) return Promise.resolve(false);
  const image = new Image();
  image.src = source;
  return settleImage(image);
}

async function loadPackCardArtwork(index, card) {
  const image = cardGrid.querySelector(`[data-index="${index}"] .pack-card-front img`);
  if (!image) return false;
  if (image.dataset.loaded === "true") return image.naturalWidth > 0;
  image.dataset.loaded = "true";
  image.src = card.image;
  const loaded = await settleImage(image);
  image.closest(".pack-card")?.classList.toggle("is-image-error", !loaded);
  return loaded;
}

function renderPackCards() {
  cardGrid.replaceChildren();
  state.pack.forEach((card, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pack-card";
    button.dataset.index = String(index);
    button.dataset.rarity = card.rarity;
    button.setAttribute("aria-label", `${index + 1}번째 미공개 카드`);
    button.setAttribute("aria-pressed", "false");
    button.style.cssText = `${cardStyle(card)};--deal-delay:${index * 75}ms`;
    button.innerHTML = `
      <span class="rare-energy" aria-hidden="true">
        <i class="rare-energy-aura"></i>
        <i class="rare-energy-spokes"></i>
        <i class="rare-energy-ring rare-energy-ring-one"></i>
        <i class="rare-energy-ring rare-energy-ring-two"></i>
        <i class="rare-energy-sparks"></i>
      </span>
      <span class="pack-card-inner">
        <span class="pack-card-face pack-card-back"><b>${activePack.mark}</b><small>FRIEND CARD</small></span>
        <span class="pack-card-face pack-card-front">
          <img decoding="async" alt="" aria-hidden="true" />
          <span class="pack-card-rarity">${card.rarity}</span>
          <span class="pack-card-acquire" hidden></span>
        </span>
      </span>`;
    button.addEventListener("click", () => selectPackCard(index));
    cardGrid.appendChild(button);
  });
}

function updateSpreadStatus() {
  const revealed = state.pack.filter((card) => card.revealed).length;
  const left = state.pack.length - revealed;
  remainingCount.textContent = `${left} / ${state.pack.length}`;
  setProgress(20 + revealed * (80 / Math.max(1, state.pack.length)));
  spreadGuide.innerHTML = left > 0
    ? "<i></i> 궁금한 카드를 터치하면 공개됩니다."
    : "<i></i> 모든 카드 공개 완료 — 결과를 정리합니다.";
}

function setSpreadIntroLock(locked, rarity = "SR") {
  cardSpread.setAttribute("aria-busy", String(locked));
  cardGrid.querySelectorAll(".pack-card:not(.is-revealed)").forEach((button) => {
    button.disabled = locked;
  });
  if (locked) {
    spreadGuide.innerHTML = `<i></i> ${rarity} 레어 신호 전개 중 — 잠시만 기다리세요.`;
    announce(`${rarity} 레어 신호가 전개 중입니다.`);
  } else {
    updateSpreadStatus();
  }
}

function showPackEvent(sequence) {
  const isGodPack = state.packEvent?.primary === "god-pack";
  eventEyebrow.textContent = isGodPack ? `PACK ANOMALY // ${String(packSize).padStart(2, "0")}` : "RARITY TRACE // DUAL";
  eventTitle.textContent = isGodPack ? "IMPOSSIBLE" : "DUAL SIGNAL";
  eventSubtitle.textContent = isGodPack
    ? state.packEvent.flags.doubleUr ? "ALL SLOTS SR+  ·  MULTIPLE UR TRACES" : "ALL SLOTS RETURNED HIGH-RARITY SIGNALS"
    : "TWO ULTRA-RARITY TRACES ARE RESPONDING";
  eventCount.textContent = isGodPack ? `SR+ // ${packSize} SLOTS` : `UR TRACE // ×${state.packEvent.urCount}`;
  eventOverlay.setAttribute("aria-hidden", "false");
  setPhase("pack-event", { locked: true });
  setProgress(18);
  soundPackEvent(state.packEvent.primary);
  vibrate(isGodPack ? [45,35,70,35,110] : [35,28,55,28,72]);
  announce(isGodPack ? "갓팩이 감지되었습니다. 모든 카드가 에스알 등급 이상입니다." : `더블 유알 팩입니다. 유알 카드 ${state.packEvent.urCount}장이 감지되었습니다.`);
  setTimer(() => showSpread({ focusFirst: true }), reducedMotion.matches ? 900 : MOTION.eventIntro, sequence);
}

function beginPackOpening() {
  if (state.locked || state.flow !== "pack" || state.phase !== "ready") return;
  const sequence = nextSequence();
  const generated = generatePack();
  state.pack = generated.cards;
  state.packEvent = generated.packEvent;
  state.revealToken += 1;
  body.dataset.packEvent = state.packEvent.primary;
  state.summarySaved = false;
  state.activeIndex = null;
  state.result = null;
  renderPackCards();
  persistPendingPack();
  setFlow("pack");
  setPhase("opening", { locked: true });
  setProgress(10);
  setCaption("PACK 01 / BREACH", `${activePack.name} 팩 개봉`, `카드 ${packSize}장이 봉인에서 해제됩니다.`, "카드를 준비하는 중");
  restartHit();
  soundOpen();
  vibrate([28, 35, 55]);
  announce(`${activePack.name} 팩을 개봉합니다. 카드 ${packSize}장을 준비합니다.`);

  if (state.packEvent.primary === "god-pack" || state.packEvent.primary === "double-ur") {
    setTimer(() => showPackEvent(sequence), reducedMotion.matches ? 180 : 620, sequence);
  } else {
    setTimer(() => showSpread({ focusFirst: true }), reducedMotion.matches ? 180 : MOTION.packOpen, sequence);
  }
}

function showSpread({ focusFirst = false } = {}) {
  eventOverlay.setAttribute("aria-hidden", "true");
  applyPackTheme();
  setFlow("spread");
  setPhase("cards");
  updateSpreadStatus();
  announce(`카드 ${packSize}장이 도착했습니다. 궁금한 카드를 선택하세요.`);
  if (focusFirst) {
    setTimer(() => {
      if (!body.classList.contains("collection-open")) cardGrid.querySelector(".pack-card:not(.is-revealed)")?.focus({ preventScroll: true });
    }, 120);
  }
}

function selectPackCard(index) {
  if (state.locked || state.flow !== "spread") return;
  const card = state.pack[index];
  if (!card || card.revealed) return;
  const revealToken = ++state.revealToken;
  state.activeIndex = index;
  state.result = card;
  state.rarity = card.rarity;
  state.locked = true;
  const button = cardGrid.querySelector(`[data-index="${index}"]`);
  const artworkReady = Promise.all([
    loadPackCardArtwork(index, card),
    card.reveal?.kind === "fakeout" ? preloadImageSource(card.reveal.decoy?.image) : Promise.resolve(),
  ]);
  button?.classList.add("is-flipping");
  soundStep();
  vibrate(card.rarity === "UR" ? [24, 22, 34] : 18);
  announce(`${index + 1}번째 카드를 확인합니다.`);

  setTimer(async () => {
    await artworkReady;
    if (revealToken !== state.revealToken || state.result?.instanceId !== card.instanceId) return;
    if (card.reveal?.kind === "fakeout") startFakeout(card, index, revealToken);
    else if (card.rarity === "UR") {
      markRevealed(index);
      startWalkout(card);
    }
    else {
      markRevealed(index);
      startQuickReveal(card);
    }
  }, reducedMotion.matches ? 80 : MOTION.cardSelect);
}

function annotateAcquisition(index) {
  const card = state.pack[index];
  if (!card || card.acquisition) return card?.acquisition;
  const storedCount = Number(state.collection.items?.[card.id]?.count) || 0;
  const revealedInPack = state.pack.filter((item, itemIndex) => itemIndex !== index && item.revealed && item.id === card.id).length;
  const previousCount = storedCount + revealedInPack;
  const isPractice = state.mode !== "random" || state.eventMode !== "random" || Boolean(state.packEvent?.forced);
  card.acquisition = {
    isPractice,
    isNew: !isPractice && previousCount === 0,
    isDuplicate: !isPractice && previousCount > 0,
    copyNumber: previousCount + 1,
  };
  return card.acquisition;
}

function acquisitionLabel(acquisition) {
  if (acquisition?.isPractice) return "연출 테스트, 보관함에 저장되지 않음";
  return acquisition?.isNew ? "첫 획득" : `보유 수량 ${acquisition?.copyNumber || 1}장`;
}

function markRevealed(index) {
  const card = state.pack[index];
  if (!card || card.revealed) return;
  const acquisition = annotateAcquisition(index);
  card.revealed = true;
  const button = cardGrid.querySelector(`[data-index="${index}"]`);
  button?.classList.remove("is-flipping");
  button?.classList.add("is-revealed");
  button?.setAttribute("aria-pressed", "true");
  button?.setAttribute("aria-label", `${card.name} ${card.rarity} 카드, ${acquisitionLabel(acquisition)}`);
  if (button) {
    button.disabled = true;
    const image = button.querySelector(".pack-card-front img");
    if (image) {
      image.alt = `${card.name} ${card.rarity} 카드`;
      image.removeAttribute("aria-hidden");
    }
  }
  const badge = button?.querySelector(".pack-card-acquire");
  if (badge) {
    badge.hidden = false;
    badge.textContent = acquisition.isPractice ? "DEMO" : acquisition.isNew ? "NEW" : `×${acquisition.copyNumber}`;
    badge.classList.toggle("is-new", acquisition.isNew || acquisition.isPractice);
  }
  updateSpreadStatus();
  persistPendingPack();
}

function triggerSpreadRareIntro(index) {
  const card = state.pack[index];
  const button = cardGrid.querySelector(`[data-index="${index}"]`);
  if (!card || !button || card.rarity === "N" || reducedMotion.matches) return false;
  button.classList.remove("is-rare-intro");
  void button.offsetWidth;
  button.classList.add("is-rare-intro");
  setTimer(() => button.classList.remove("is-rare-intro"), RARE_SPREAD_LOCK[card.rarity] || 1780);
  return true;
}

function renderAcquisitionBadge(card, showAcquisition = true) {
  const acquisition = card.acquisition;
  acquireBadge.hidden = !showAcquisition || !acquisition;
  acquireBadge.setAttribute("aria-hidden", String(!showAcquisition || !acquisition));
  if (!showAcquisition || !acquisition) return;
  acquireBadge.classList.toggle("is-new", acquisition.isNew);
  acquireBadge.classList.toggle("is-duplicate", acquisition.isDuplicate);
  acquireKicker.textContent = acquisition.isPractice ? "REVEAL TEST" : acquisition.isNew ? "FIRST DROP" : "COLLECTION COPY";
  acquireValue.textContent = acquisition.isPractice ? "DEMO" : acquisition.isNew ? "NEW" : `×${acquisition.copyNumber}`;
}

function prepareReveal(card, { showAcquisition = true } = {}) {
  applyTheme(card);
  walker.style.setProperty("--walker-image", `url("${card.image.replace(/"/g, "\\\"")}")`);
  cardFrame.classList.remove("is-image-error");
  revealedCard.src = card.image;
  concealRevealedArtwork();
  resultSeries.textContent = rarityMeta[card.rarity].series;
  resultName.textContent = card.name;
  resultFlavor.textContent = card.flavor;
  hintOne.textContent = card.hints[0];
  hintTwo.textContent = card.hints[1];
  hintThree.textContent = card.hints[2];
  rarityGlyph.textContent = card.rarity;
  rarityWord.textContent = rarityMeta[card.rarity].label;
  renderAcquisitionBadge(card, showAcquisition);
}

function concealRevealedArtwork() {
  revealedCard.alt = "";
  revealedCard.setAttribute("aria-hidden", "true");
}

function exposeRevealedArtwork(card) {
  revealedCard.alt = `${card.name} ${card.rarity} 카드`;
  revealedCard.removeAttribute("aria-hidden");
}

function startFakeout(card, index, revealToken) {
  const decoy = card.reveal?.decoy || pickFrom("N");
  prepareReveal(decoy, { showAcquisition: false });
  exposeRevealedArtwork(decoy);
  setFlow("fakeout");
  focusCinemaControl();
  setPhase("fakeout-n", { locked: true });
  setProgress(35);
  setCaption("CARD / VERIFIED", "일반 등급 확인", decoy.name, "판정 완료");
  soundReveal("N");
  vibrate(22);
  announce(`일반 등급 ${decoy.name} 카드입니다.`);

  setTimer(() => {
    if (revealToken !== state.revealToken || state.result?.instanceId !== card.instanceId) return;
    setPhase("fakeout-crack", { locked: true });
    setCaption("SYSTEM / SIGNAL LOST", "등급 신호 붕괴", "잠금된 카드 신호가 다시 움직입니다.", "재동기화 중");
    restartHit();
    soundError();
    vibrate([28,18,45,18,65]);
    announce("등급 판정 오류. 카드가 다시 진화합니다.");

    setTimer(() => {
      if (revealToken !== state.revealToken || state.result?.instanceId !== card.instanceId) return;
      markRevealed(index);
      applyTheme(card);
      renderAcquisitionBadge(card, false);
      concealRevealedArtwork();
      setPhase("fakeout-upgrade", { locked: true });
      setProgress(48);
      tone(58, 116, 0.52, "sine", 0.08);
      vibrate([45,30,85]);
      announce("신호가 고등급 반응으로 전환됩니다.");

      setTimer(() => {
        if (revealToken !== state.revealToken || state.result?.instanceId !== card.instanceId) return;
        startWalkout(card);
      }, reducedMotion.matches ? 220 : MOTION.fakeCharge);
    }, reducedMotion.matches ? 220 : MOTION.fakeCollapse);
  }, reducedMotion.matches ? 520 : MOTION.fakeConfirm);
}

function startQuickReveal(card) {
  prepareReveal(card);
  setFlow("quick");
  focusCinemaControl();
  setPhase("revealing", { locked: true });
  createParticles(card.rarity);
  setCaption("CARD / REVEAL", card.rarity === "SR" ? "특수 신호 확인" : "일반 카드 확인", card.name, "공개 중");
  soundReveal(card.rarity);
  vibrate(card.rarity === "SR" ? [32, 22, 48] : 24);

  setTimer(() => {
    const rareIntro = card.rarity !== "N" && !reducedMotion.matches;
    exposeRevealedArtwork(card);
    setPhase("revealed", { locked: rareIntro });
    setCaption("CARD / REVEALED", `${card.rarity} · ${card.name}`, card.flavor, rareIntro ? "레어 신호 전개 중" : "터치하여 카드 목록으로");
    announce(`${card.rarity} 등급 ${card.name} 카드가 공개되었습니다.${acquisitionAnnouncement(card)}`);
    if (rareIntro) {
      setTimer(() => {
        if (state.phase !== "revealed" || state.result?.instanceId !== card.instanceId) return;
        state.locked = false;
        cinemaTap.setAttribute("aria-disabled", "false");
        nextCue.textContent = "터치하여 카드 목록으로";
        cinemaTap.setAttribute("aria-label", `${card.rarity} 등급 ${card.name}. 터치하면 카드 목록으로 돌아갑니다.`);
      }, RARE_STAGE_LOCK);
    }
  }, reducedMotion.matches ? 160 : card.rarity === "SR" ? MOTION.quickSR : MOTION.quickN);
}

function startWalkout(card) {
  prepareReveal(card);
  setFlow("walkout");
  focusCinemaControl();
  setPhase("silhouette", { locked: true });
  setProgress(45);
  setCaption("WALKOUT 01 / ENTRY", "미확인 카드 입장", "첫 번째 신호가 확인되었습니다.", "대상 접근 중");
  soundStep();
  vibrate([20, 30]);
  announce(`UR 워크아웃이 시작됩니다. 첫 번째 단서 ${card.hints[0]}`);
  setTimer(() => {
    if (state.flow !== "walkout" || state.phase !== "silhouette") return;
    setPhase("silhouette");
    setCaption("WALKOUT 01 / ENTRY", "미확인 카드 입장", "첫 번째 신호가 확인되었습니다.", "터치하여 다음 단서 확인");
  }, reducedMotion.matches ? 80 : MOTION.walkoutEntry);
}

function showIntel() {
  setPhase("intel", { locked: true });
  setProgress(65);
  setCaption("WALKOUT 02 / ANALYSIS", "이상행동 분석 중", "두 번째 단서와 위험 신호를 대조합니다.", "분석 중");
  restartHit();
  soundStep();
  vibrate([18, 30]);
  announce(`두 번째 단서, ${state.result.hints[1]}`);

  setTimer(() => {
    setPhase("intel");
    setCaption("WALKOUT 02 / ANALYSIS", "대상 특정 완료", "마지막 단서를 확인하면 등급이 잠깁니다.", "터치하여 최종 단서 확인");
  }, reducedMotion.matches ? 90 : 520);
}

function showLock() {
  setPhase("lock", { locked: true });
  setProgress(82);
  document.documentElement.style.setProperty("--hold", "0%");
  setCaption("WALKOUT 03 / SYNC", "UR 신호 동기화", `마지막 단서: ${state.result.hints[2]}`, "잠금 신호 확인 중");
  restartHit();
  soundLock();
  vibrate([30, 35, 50]);
  announce(`최종 단서 ${state.result.hints[2]}. 공개 신호를 동기화합니다.`);
  setTimer(() => {
    setPhase("lock");
    setCaption("WALKOUT 03 / LOCKED", "UR 신호 잠금", `마지막 단서: ${state.result.hints[2]}`, reducedMotion.matches ? "터치하여 정체 공개" : "길게 눌러 정체 공개");
    vibrate(8);
  }, reducedMotion.matches ? 90 : 380);
}

function revealWalkout() {
  if (!state.result || state.phase === "revealing" || state.phase === "revealed") return;
  clearTimers();
  cancelHold(false);
  createParticles("UR");
  setPhase("revealing", { locked: true });
  setProgress(96);
  setCaption("WALKOUT / AUTHORIZED", "오늘의 문제 인물", "정체 공개가 승인되었습니다.", "공개 중");
  soundReveal("UR");
  vibrate([55, 40, 90]);
  announce(`UR 등급 ${state.result.name} 카드가 등장합니다.`);

  setTimer(() => {
    const revealedInstanceId = state.result?.instanceId;
    exposeRevealedArtwork(state.result);
    setPhase("revealed", { locked: !reducedMotion.matches });
    setCaption("WALKOUT / REVEALED", `UR · ${state.result.name}`, state.result.flavor, reducedMotion.matches ? "터치하여 카드 목록으로" : "울트라 신호 전개 중");
    announce(`UR 등급 ${state.result.name} 카드가 공개되었습니다.${acquisitionAnnouncement(state.result)}`);
    if (!reducedMotion.matches) {
      setTimer(() => {
        if (state.phase !== "revealed" || state.result?.instanceId !== revealedInstanceId) return;
        state.locked = false;
        cinemaTap.setAttribute("aria-disabled", "false");
        nextCue.textContent = "터치하여 카드 목록으로";
        cinemaTap.setAttribute("aria-label", `UR 등급 ${state.result.name}. 터치하면 카드 목록으로 돌아갑니다.`);
      }, RARE_STAGE_LOCK);
    }
  }, reducedMotion.matches ? 180 : MOTION.walkoutReveal);
}

function completeCurrentReveal() {
  if (state.phase !== "revealed") return;
  const completedIndex = state.activeIndex;
  resetCardTilt();
  particles.replaceChildren();
  setProgress(20 + state.pack.filter((card) => card.revealed).length * 16);
  const allRevealed = state.pack.every((card) => card.revealed);
  if (allRevealed) {
    setFlow("spread");
    setPhase("cards", { locked: true });
    updateSpreadStatus();
    const playedRareIntro = triggerSpreadRareIntro(completedIndex);
    announce("모든 카드를 공개했습니다. 결과를 정리합니다.");
    setTimer(showSummary, reducedMotion.matches ? 120 : playedRareIntro ? 1820 : 620);
  } else {
    state.activeIndex = null;
    state.result = null;
    showSpread();
    const playedRareIntro = triggerSpreadRareIntro(completedIndex);
    const next = cardGrid.querySelector(".pack-card:not(.is-revealed)");
    if (playedRareIntro) {
      const completedRarity = state.pack[completedIndex]?.rarity || "SR";
      const introDuration = RARE_SPREAD_LOCK[completedRarity] || RARE_SPREAD_LOCK.SR;
      setPhase("cards", { locked: true });
      setSpreadIntroLock(true, completedRarity);
      setTimer(() => {
        if (state.flow !== "spread") return;
        setSpreadIntroLock(false);
        setPhase("cards");
        if (!body.classList.contains("collection-open")) next?.focus({ preventScroll: true });
      }, introDuration);
    } else {
      setTimer(() => {
        if (!body.classList.contains("collection-open")) next?.focus({ preventScroll: true });
      }, 120);
    }
  }
}

function advanceCinema() {
  if (state.locked) return;
  if (state.flow === "pack" && state.phase === "ready") {
    beginPackOpening();
    return;
  }
  if (state.flow === "quick" && state.phase === "revealed") {
    completeCurrentReveal();
    return;
  }
  if (state.flow !== "walkout") return;
  if (state.phase === "silhouette") showIntel();
  else if (state.phase === "intel") showLock();
  else if (state.phase === "revealed") completeCurrentReveal();
}

function startHold(event) {
  if (state.flow !== "walkout" || state.phase !== "lock" || state.locked || reducedMotion.matches) return;
  if (state.holdPointer !== null) return;
  event.preventDefault();
  state.holdPointer = event.pointerId;
  state.holdStartX = event.clientX;
  state.holdStartY = event.clientY;
  state.holdComplete = false;
  body.classList.add("is-holding");
  document.documentElement.style.setProperty("--hold", "0%");
  window.requestAnimationFrame(() => document.documentElement.style.setProperty("--hold", "100%"));
  setCaption("WALKOUT 03 / AUTHORIZING", "정체 공개 승인 중", "손을 떼지 마세요.", "계속 누르기");
  tone(90, 520, 0.62, "sine", 0.04);
  try { cinemaTap.setPointerCapture(event.pointerId); } catch { /* optional */ }
  state.holdTimer = window.setTimeout(() => {
    state.holdComplete = true;
    state.holdTimer = null;
    revealWalkout();
  }, MOTION.hold);
}

function moveHold(event) {
  if (state.holdPointer !== event.pointerId || state.holdComplete) return;
  if (Math.hypot(event.clientX - state.holdStartX, event.clientY - state.holdStartY) > 36) cancelHold(true);
}

function cancelHold(showHint = true) {
  if (state.holdTimer) window.clearTimeout(state.holdTimer);
  state.holdTimer = null;
  state.holdPointer = null;
  body.classList.remove("is-holding");
  if (!state.holdComplete && state.flow === "walkout" && state.phase === "lock") {
    document.documentElement.style.setProperty("--hold", "0%");
    if (showHint) {
      setCaption("WALKOUT 03 / LOCKED", "UR 신호 잠금", "조금 더 길게 눌러야 정체가 공개됩니다.", "길게 누르기");
      vibrate(12);
    }
  }
}

async function showSummary() {
  if (!state.pack.length) return;
  const isPractice = state.mode !== "random" || state.eventMode !== "random" || Boolean(state.packEvent?.forced);
  if (!state.summarySaved) {
    state.summarySaved = true;
    state.summaryPersisted = isPractice ? true : await savePackToCollection();
    clearPendingPack();
  }
  setFlow("summary");
  setPhase("summary");
  setProgress(100);
  renderSummary();
  summarySaveStatus.textContent = isPractice
    ? "연출 테스트 결과입니다. 실제 보관함과 개봉 횟수에는 저장되지 않습니다."
    : state.summaryPersisted
    ? `${state.pack.length}장의 카드가 기기 내 보관함에 안전하게 저장되었습니다.`
    : "브라우저 저장 공간을 사용할 수 없어 이번 화면에서만 임시 보관됩니다.";
  summarySaveStatus.classList.toggle("is-error", !isPractice && !state.summaryPersisted);
  announce(isPractice
    ? "연출 테스트 팩이 완료되었습니다. 이 결과는 보관함에 저장되지 않습니다."
    : state.summaryPersisted
    ? `팩 개봉이 완료되었습니다. 카드 ${state.pack.length}장이 보관함에 저장되었습니다.`
    : "팩 개봉이 완료되었습니다. 이번 실행의 임시 보관함에 카드가 추가되었습니다.");
  setTimer(() => {
    if (!body.classList.contains("collection-open")) openAgainButton.focus({ preventScroll: true });
  }, 120);
}

function renderSummary() {
  summaryCards.replaceChildren();
  const summaryHeadings = {
    "god-pack": "갓팩 개봉 완료",
    "double-ur": "더블 UR 개봉 완료",
    fakeout: "페이크아웃 성공",
    standard: "이번 팩에서 획득한 카드",
  };
  summaryTitle.textContent = summaryHeadings[state.packEvent?.primary] || summaryHeadings.standard;
  const bestScore = Math.max(...state.pack.map((card) => rarityMeta[card.rarity].score));
  const bestIndex = state.pack.findIndex((card) => rarityMeta[card.rarity].score === bestScore);
  state.pack.forEach((card, index) => {
    const article = document.createElement("a");
    article.className = "summary-card";
    article.href = `../?card=${encodeURIComponent(cardLabKey(card))}`;
    article.setAttribute("aria-label", `${card.name} ${card.rarity} 카드 상세 보기`);
    article.dataset.rarity = card.rarity;
    const isBestRare = index === bestIndex && card.rarity !== "N";
    article.classList.toggle("is-best-pull", isBestRare);
    article.style.cssText = `${cardStyle(card)};--summary-delay:${index * 70}ms`;
    const acquisitionText = card.acquisition?.isPractice ? "DEMO" : card.acquisition?.isNew ? "NEW" : `×${card.acquisition?.copyNumber || 1}`;
    article.innerHTML = `<span class="rare-energy" aria-hidden="true"><i class="rare-energy-aura"></i><i class="rare-energy-spokes"></i><i class="rare-energy-ring rare-energy-ring-one"></i><i class="rare-energy-ring rare-energy-ring-two"></i><i class="rare-energy-sparks"></i></span><img src="${card.image}" loading="lazy" decoding="async" alt="${card.name} ${card.rarity} 카드" /><span class="summary-rarity">${card.rarity}</span><span class="summary-acquire ${card.acquisition?.isNew || card.acquisition?.isPractice ? "is-new" : ""}">${acquisitionText}</span><b>${card.name}</b>`;
    summaryCards.appendChild(article);
  });
  if (!reducedMotion.matches && bestIndex >= 0 && state.pack[bestIndex]?.rarity !== "N") {
    const bestArticle = summaryCards.children[bestIndex];
    const introDelay = 220 + bestIndex * 70;
    setTimer(() => bestArticle?.classList.add("is-rare-intro"), introDelay);
    setTimer(() => bestArticle?.classList.remove("is-rare-intro"), introDelay + 2050);
  }
  const best = [...state.pack].sort((a, b) => rarityMeta[b.rarity].score - rarityMeta[a.rarity].score)[0];
  const stats = collectionStats();
  bestRarity.textContent = best?.rarity || "N";
  ownedTotal.textContent = `${stats.total}장`;
  ownedUnique.textContent = `${stats.unique}종`;
}

function emptyCollectionState() {
  return { version: 2, revision: 0, totalPacks: 0, items: {}, archivedItems: {}, history: [] };
}

function safeStorageId(value) {
  return typeof value === "string" && /^[a-z0-9-]{1,80}$/.test(value) ? value : null;
}

function safeStoredDate(value) {
  if (typeof value !== "string" || value.length > 64 || !Number.isFinite(Date.parse(value))) return null;
  return new Date(value).toISOString();
}

function normalizeSourcePacks(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).slice(0, MAX_SOURCE_PACKS)
    .filter(([packId]) => safeStorageId(packId))
    .map(([packId, count]) => [packId, Math.min(MAX_STORED_COUNT, Math.max(0, Math.floor(Number(count) || 0)))])
    .filter(([, count]) => count > 0));
}

function normalizeStoredItem(id, item) {
  const safeId = safeStorageId(id);
  if (!safeId || !item || typeof item !== "object" || Array.isArray(item)) return null;
  const count = Math.min(MAX_STORED_COUNT, Math.max(0, Math.floor(Number(item.count) || 0)));
  if (!count) return null;
  return {
    id: safeId,
    count,
    firstAcquired: safeStoredDate(item.firstAcquired),
    lastAcquired: safeStoredDate(item.lastAcquired) || safeStoredDate(item.firstAcquired),
    sourcePacks: normalizeSourcePacks(item.sourcePacks),
  };
}

function mergeStoredItem(target, incoming) {
  if (!target) return incoming;
  const sourcePacks = { ...target.sourcePacks };
  Object.entries(incoming.sourcePacks).forEach(([packId, count]) => {
    sourcePacks[packId] = Math.min(MAX_STORED_COUNT, (Number(sourcePacks[packId]) || 0) + count);
  });
  return {
    ...target,
    count: Math.min(MAX_STORED_COUNT, target.count + incoming.count),
    firstAcquired: target.firstAcquired || incoming.firstAcquired,
    lastAcquired: incoming.lastAcquired || target.lastAcquired,
    sourcePacks,
  };
}

function normalizeHistoryEntry(entry) {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
  const id = safeStorageId(entry.id);
  const packId = safeStorageId(entry.packId);
  const openedAt = safeStoredDate(entry.openedAt);
  if (!id || !packId || !openedAt) return null;
  const event = safeStorageId(entry.event) || "standard";
  const cards = Array.isArray(entry.cards) ? entry.cards.slice(0, 100).map((card) => ({
    id: safeStorageId(card?.id),
    rarity: typeof card?.rarity === "string" && rarityMeta[card.rarity] ? card.rarity : null,
    isNew: Boolean(card?.isNew),
  })).filter((card) => card.id && card.rarity) : [];
  return { id, packId, openedAt, event, cards };
}

function normalizeCollection(value) {
  if (!value || (value.version !== 1 && value.version !== 2) || !value.items || typeof value.items !== "object" || Array.isArray(value.items)) return null;
  const items = {};
  const archivedItems = {};
  Object.entries(value.items).slice(0, allCards.length + MAX_ARCHIVED_ITEMS).forEach(([id, item]) => {
    const canonicalId = window.KBG_CATALOG.cardAliases?.[id] || id;
    const normalized = normalizeStoredItem(canonicalId, item);
    if (!normalized) return;
    if (cardsById.has(canonicalId)) items[canonicalId] = mergeStoredItem(items[canonicalId], normalized);
    else archivedItems[id] = normalizeStoredItem(id, item);
  });
  const archivedSource = value.archivedItems && typeof value.archivedItems === "object" && !Array.isArray(value.archivedItems) ? value.archivedItems : {};
  Object.entries(archivedSource).slice(0, MAX_ARCHIVED_ITEMS).forEach(([id, item]) => {
    const canonicalId = window.KBG_CATALOG.cardAliases?.[id] || id;
    const normalized = normalizeStoredItem(canonicalId, item);
    if (!normalized) return;
    if (cardsById.has(canonicalId)) items[canonicalId] = mergeStoredItem(items[canonicalId], normalized);
    else archivedItems[id] = normalizeStoredItem(id, item);
  });
  return {
    version: 2,
    revision: Math.min(MAX_STORED_COUNT, Math.max(0, Math.floor(Number(value.revision) || 0))),
    totalPacks: Math.min(MAX_STORED_COUNT, Math.max(0, Math.floor(Number(value.totalPacks) || 0))),
    items,
    archivedItems,
    history: Array.isArray(value.history) ? value.history.map(normalizeHistoryEntry).filter(Boolean).slice(0, 50) : [],
  };
}

function readStoredJson(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

function loadPreferences() {
  try {
    const preferences = JSON.parse(localStorage.getItem(PREFERENCES_KEY));
    return { sound: preferences?.sound !== false };
  } catch {
    return { sound: true };
  }
}

function persistPreferences() {
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify({ version: 1, sound: state.sound }));
  } catch {
    // 환경설정 저장이 막혀도 현재 세션의 설정은 유지합니다.
  }
}

function loadCollection() {
  const current = normalizeCollection(readStoredJson(STORAGE_KEY));
  if (current) return current;
  const legacy = normalizeCollection(readStoredJson(LEGACY_STORAGE_KEY));
  if (legacy) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy)); } catch { /* migration is best effort */ }
    return legacy;
  }
  return emptyCollectionState();
}

function persistCollection(collection = state.collection) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collection));
    return true;
  } catch {
    announce("브라우저 저장 공간을 사용할 수 없어 이번 실행에서만 보관됩니다.");
    return false;
  }
}

function withCollectionLock(callback) {
  if (navigator.locks?.request) return navigator.locks.request("kbg-card-collection-v2", { mode: "exclusive" }, callback);
  return Promise.resolve().then(callback);
}

function pendingPackPayload() {
  return {
    version: 1,
    catalogVersion: window.KBG_CATALOG?.version || 1,
    packId: activePack.id,
    savedAt: Date.now(),
    packEvent: state.packEvent,
    cards: state.pack.map((card) => ({
      id: card.id,
      rarity: card.rarity,
      instanceId: card.instanceId,
      revealed: card.revealed,
      acquisition: card.acquisition,
      reveal: card.reveal,
    })),
  };
}

function persistPendingPack() {
  if (!state.pack.length) return false;
  try {
    localStorage.setItem(PENDING_PACK_KEY, JSON.stringify(pendingPackPayload()));
    return true;
  } catch {
    return false;
  }
}

function clearPendingPack() {
  try { localStorage.removeItem(PENDING_PACK_KEY); } catch { /* optional local recovery */ }
}

function readPendingPack() {
  try {
    const pending = JSON.parse(localStorage.getItem(PENDING_PACK_KEY));
    if (pending?.version !== 1 || pending.packId !== activePack.id || !Array.isArray(pending.cards)) return null;
    if (pending.catalogVersion !== (window.KBG_CATALOG?.version || 1)) {
      clearPendingPack();
      return null;
    }
    if (Date.now() - Number(pending.savedAt || 0) > 24 * 60 * 60 * 1000) {
      clearPendingPack();
      return null;
    }
    return pending;
  } catch {
    clearPendingPack();
    return null;
  }
}

function restoreRevealedButton(card, index) {
  const button = cardGrid.querySelector(`[data-index="${index}"]`);
  if (!button || !card.revealed) return Promise.resolve(false);
  const acquisition = card.acquisition || annotateAcquisition(index);
  const artwork = loadPackCardArtwork(index, card);
  button.classList.add("is-revealed");
  button.disabled = true;
  button.setAttribute("aria-pressed", "true");
  button.setAttribute("aria-label", `${card.name} ${card.rarity} 카드, ${acquisitionLabel(acquisition)}`);
  const image = button.querySelector(".pack-card-front img");
  if (image) {
    image.alt = `${card.name} ${card.rarity} 카드`;
    image.removeAttribute("aria-hidden");
  }
  const badge = button.querySelector(".pack-card-acquire");
  if (badge) {
    badge.hidden = false;
    badge.textContent = acquisition?.isPractice ? "DEMO" : acquisition?.isNew ? "NEW" : `×${acquisition?.copyNumber || 1}`;
    badge.classList.toggle("is-new", Boolean(acquisition?.isNew || acquisition?.isPractice));
  }
  return artwork;
}

function restorePendingPack() {
  const pending = readPendingPack();
  if (!pending) return false;
  const restoredCards = pending.cards.map((stored) => {
    const base = cardsById.get(stored.id);
    if (!base || !rarityMeta[stored.rarity]) return null;
    return {
      ...base,
      rarity: stored.rarity,
      instanceId: stored.instanceId || makeInstanceId(0),
      revealed: Boolean(stored.revealed),
      acquisition: stored.acquisition || null,
      reveal: stored.reveal || { kind: "normal", decoy: null },
    };
  }).filter(Boolean);
  if (restoredCards.length !== packSize) {
    clearPendingPack();
    return false;
  }

  state.pack = restoredCards;
  state.packEvent = pending.packEvent || classifyPackEvent(restoredCards);
  state.activeIndex = null;
  state.result = null;
  state.summarySaved = false;
  body.dataset.packEvent = state.packEvent.primary;
  const restoreSequence = state.sequenceId;
  const restoredInstances = restoredCards.map((card) => card.instanceId).join("|");
  renderPackCards();
  const restoredArtwork = state.pack.map(restoreRevealedButton);
  const completed = state.pack.every((card) => card.revealed);
  showSpread({ focusFirst: !completed });
  if (completed) {
    setPhase("cards", { locked: true });
    Promise.allSettled(restoredArtwork).then(() => {
      const currentInstances = state.pack.map((card) => card.instanceId).join("|");
      if (state.sequenceId === restoreSequence && currentInstances === restoredInstances && state.pack.every((card) => card.revealed) && state.flow === "spread") {
        setTimer(showSummary, reducedMotion.matches ? 80 : 420);
      }
    });
  }
  announce(completed
    ? `${activePack.name} 팩의 개봉 결과를 복원했습니다.`
    : `${activePack.name} 팩의 미완료 개봉을 복원했습니다.`);
  return true;
}

async function savePackToCollection() {
  const commit = () => {
    const now = new Date().toISOString();
    const latest = loadCollection();
    const nextCollection = {
      version: 2,
      revision: Math.min(MAX_STORED_COUNT, (latest.revision || 0) + 1),
      totalPacks: Math.min(MAX_STORED_COUNT, (latest.totalPacks || 0) + 1),
      items: Object.fromEntries(Object.entries(latest.items || {}).map(([id, item]) => [id, { ...item, sourcePacks: { ...(item.sourcePacks || {}) } }])),
      archivedItems: Object.fromEntries(Object.entries(latest.archivedItems || {}).map(([id, item]) => [id, { ...item, sourcePacks: { ...(item.sourcePacks || {}) } }])),
      history: [...(latest.history || [])],
    };
    state.pack.forEach((card) => {
      const existing = nextCollection.items[card.id];
      if (existing) {
        existing.count = Math.min(MAX_STORED_COUNT, (Number(existing.count) || 0) + 1);
        existing.lastAcquired = now;
        existing.sourcePacks[activePack.id] = Math.min(MAX_STORED_COUNT, (Number(existing.sourcePacks[activePack.id]) || 0) + 1);
      } else {
        nextCollection.items[card.id] = {
          id: card.id,
          count: 1,
          firstAcquired: now,
          lastAcquired: now,
          sourcePacks: { [activePack.id]: 1 },
        };
      }
    });
    nextCollection.history.unshift({
      id: makeInstanceId(nextCollection.totalPacks),
      packId: activePack.id,
      openedAt: now,
      event: state.packEvent?.primary || "standard",
      cards: state.pack.map((card) => ({ id: card.id, rarity: card.rarity, isNew: Boolean(card.acquisition?.isNew) })),
    });
    nextCollection.history = nextCollection.history.slice(0, 50);
    const persisted = persistCollection(nextCollection);
    state.collection = nextCollection;
    updateCollectionBadge();
    return persisted;
  };

  return withCollectionLock(commit);
}

function collectionStats() {
  const items = Object.values(state.collection.items || {}).filter((item) => cardsById.has(item.id));
  return { total: items.reduce((sum, item) => sum + item.count, 0), unique: items.length };
}

function updateCollectionBadge() {
  collectionBadge.textContent = String(collectionStats().total);
}

function renderCollection() {
  collectionGrid.replaceChildren();
  const stats = collectionStats();
  const items = state.collection.items || {};
  const cards = [...allCards].sort((a, b) => rarityMeta[b.rarity].score - rarityMeta[a.rarity].score || a.name.localeCompare(b.name, "ko"));
  emptyCollection.hidden = stats.total > 0;
  collectionOwned.textContent = `${stats.total}장`;
  collectionCompletion.textContent = `${stats.unique} / ${allCards.length}종`;
  collectionPacks.textContent = `${state.collection.totalPacks || 0}팩`;
  exportCollectionButton.disabled = stats.total === 0 && !Object.keys(state.collection.archivedItems || {}).length;
  cards.forEach((card) => {
    const item = items[card.id];
    const article = document.createElement(item ? "a" : "article");
    article.className = `collection-card${item ? "" : " is-locked"}`;
    article.dataset.rarity = card.rarity;
    if (item) article.href = `../?card=${encodeURIComponent(cardLabKey(card))}`;
    article.setAttribute("aria-label", item ? `${card.name} ${card.rarity} 카드 상세 보기, ${item.count}장 보유` : `미획득 ${card.rarity} 카드`);
    article.style.cssText = cardStyle(card);
    article.innerHTML = item
      ? `<div class="collection-card-image"><img src="${card.image}" loading="lazy" decoding="async" alt="${card.name} ${card.rarity} 카드" /><span>×${item.count}</span></div><b>${card.name}</b><small>${card.rarity} · ${rarityMeta[card.rarity].label}</small>`
      : `<div class="collection-card-image"><span class="collection-card-back" aria-hidden="true"><i>?</i><b>KBG</b></span></div><b>미획득 카드</b><small>${card.rarity} · ${rarityMeta[card.rarity].label}</small>`;
    collectionGrid.appendChild(article);
  });
}

function dateBoundary(first, second, preference) {
  const values = [first, second].filter(Boolean).sort();
  if (!values.length) return null;
  return preference === "latest" ? values.at(-1) : values[0];
}

function mergeBackupItem(current, incoming) {
  if (!current) return { ...incoming, sourcePacks: { ...incoming.sourcePacks } };
  const sourcePacks = { ...current.sourcePacks };
  Object.entries(incoming.sourcePacks || {}).forEach(([packId, count]) => {
    sourcePacks[packId] = Math.min(MAX_STORED_COUNT, Math.max(Number(sourcePacks[packId]) || 0, Number(count) || 0));
  });
  return {
    ...current,
    count: Math.max(current.count, incoming.count),
    firstAcquired: dateBoundary(current.firstAcquired, incoming.firstAcquired, "earliest"),
    lastAcquired: dateBoundary(current.lastAcquired, incoming.lastAcquired, "latest"),
    sourcePacks,
  };
}

function mergeCollectionBackup(current, imported) {
  const merged = {
    version: 2,
    revision: Math.min(MAX_STORED_COUNT, Math.max(current.revision || 0, imported.revision || 0) + 1),
    totalPacks: Math.min(MAX_STORED_COUNT, Math.max(current.totalPacks || 0, imported.totalPacks || 0)),
    items: {},
    archivedItems: {},
    history: [],
  };
  for (const source of [current.items || {}, imported.items || {}]) {
    Object.entries(source).forEach(([id, item]) => { merged.items[id] = mergeBackupItem(merged.items[id], item); });
  }
  for (const source of [current.archivedItems || {}, imported.archivedItems || {}]) {
    Object.entries(source).forEach(([id, item]) => { merged.archivedItems[id] = mergeBackupItem(merged.archivedItems[id], item); });
  }
  const history = [...(current.history || []), ...(imported.history || [])];
  const uniqueHistory = new Map();
  history.forEach((entry) => {
    if (!entry || typeof entry !== "object") return;
    const key = entry.id || `${entry.packId || "pack"}:${entry.openedAt || "unknown"}:${(entry.cards || []).map((card) => card.id).join(",")}`;
    if (!uniqueHistory.has(key)) uniqueHistory.set(key, entry);
  });
  merged.history = [...uniqueHistory.values()]
    .sort((a, b) => String(b.openedAt || "").localeCompare(String(a.openedAt || "")))
    .slice(0, 50);
  return merged;
}

function exportCollection() {
  const collection = normalizeCollection(state.collection);
  if (!collection) return;
  const payload = {
    type: "kbg-card-collection-backup",
    version: 1,
    catalogVersion: window.KBG_CATALOG.version,
    exportedAt: new Date().toISOString(),
    collection,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = `kbg-card-backup-${payload.exportedAt.slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  announce("카드 보관함 백업 파일을 저장했습니다.");
}

async function importCollection(file) {
  if (!file) return;
  try {
    if (file.size > MAX_IMPORT_BYTES) throw new Error("백업 파일은 2MB 이하만 불러올 수 있습니다.");
    const payload = JSON.parse(await file.text());
    if (payload?.type && payload.type !== "kbg-card-collection-backup") throw new Error("지원하지 않는 백업 형식입니다.");
    const imported = normalizeCollection(payload?.collection || payload);
    if (!imported) throw new Error("카드 보관함 데이터가 없습니다.");
    const persisted = await withCollectionLock(() => {
      const merged = mergeCollectionBackup(loadCollection(), imported);
      const saved = persistCollection(merged);
      state.collection = merged;
      return saved;
    });
    updateCollectionBadge();
    renderCollection();
    announce(persisted ? "백업을 현재 보관함과 안전하게 합쳤습니다." : "백업은 불러왔지만 브라우저에 영구 저장하지 못했습니다.");
  } catch (error) {
    announce(`백업을 불러오지 못했습니다. ${error.message}`);
  } finally {
    importCollectionInput.value = "";
  }
}

function openCollection(trigger) {
  const activeElement = document.activeElement;
  state.collectionReturnFocus = trigger || (activeElement && activeElement !== document.body ? activeElement : collectionButton);
  renderCollection();
  body.classList.add("collection-open");
  collectionPanel.setAttribute("aria-hidden", "false");
  collectionPanel.inert = false;
  topHud.inert = true;
  controlDeck.inert = true;
  cardSpread.inert = true;
  packSummary.inert = true;
  revealScene.inert = true;
  revealScene.setAttribute("aria-hidden", "true");
  cinemaTap.disabled = true;
  const focusDialog = () => {
    if (body.classList.contains("collection-open") && document.activeElement !== closeCollectionButton) {
      closeCollectionButton.focus({ preventScroll: true });
    }
  };
  focusDialog();
  window.setTimeout(focusDialog, 450);
}

function closeCollection() {
  body.classList.remove("collection-open");
  collectionPanel.setAttribute("aria-hidden", "true");
  collectionPanel.inert = true;
  topHud.inert = false;
  controlDeck.inert = false;
  setFlow(state.flow);
  const fallbackFocus = state.flow === "summary"
    ? openAgainButton
    : state.flow === "spread"
      ? cardGrid.querySelector(".pack-card:not(.is-revealed)") || collectionButton
      : cinemaTap;
  const returnFocus = state.collectionReturnFocus?.isConnected ? state.collectionReturnFocus : fallbackFocus;
  returnFocus?.focus?.({ preventScroll: true });
  state.collectionReturnFocus = null;
}

function resetOpening({ keepFocus = true, preservePending = false } = {}) {
  nextSequence();
  state.revealToken += 1;
  clearTimers();
  cancelHold(false);
  endTouchInspect(true);
  if (!preservePending) clearPendingPack();
  state.pack = [];
  state.activeIndex = null;
  state.result = null;
  state.rarity = "UR";
  state.packEvent = null;
  state.locked = false;
  state.summarySaved = false;
  state.summaryPersisted = true;
  state.holdComplete = false;
  state.suppressClick = false;
  setFlow("pack");
  setPhase("ready");
  clearTheme();
  applyPackTheme();
  body.dataset.rarity = "UR";
  delete body.dataset.packEvent;
  document.documentElement.style.setProperty("--hold", "0%");
  setProgress(0);
  setCaption("PACK 00 / STANDBY", `${activePack.name} 팩`, `${packSize}장의 친구 카드가 기다리고 있습니다.`, "화면을 터치해 개봉");
  cardGrid.replaceChildren();
  cardSpread.setAttribute("aria-busy", "false");
  summaryCards.replaceChildren();
  particles.replaceChildren();
  acquireBadge.hidden = true;
  acquireBadge.setAttribute("aria-hidden", "true");
  eventOverlay.setAttribute("aria-hidden", "true");
  summaryTitle.textContent = "이번 팩에서 획득한 카드";
  revealedCard.removeAttribute("src");
  concealRevealedArtwork();
  resetCardTilt();
  announce(`새로운 ${activePack.name} 팩이 준비되었습니다.`);
  if (keepFocus) cinemaTap.focus({ preventScroll: true });
}

function selectMode(mode) {
  if (!debugMode) return;
  state.mode = mode;
  modeButtons.forEach((button) => {
    const selected = button.dataset.mode === mode;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  resetOpening({ keepFocus: false });
  announce(state.eventMode === "random"
    ? mode === "random" ? "실제 확률 랜덤 팩 모드" : `${mode} 등급 보장 테스트 팩 모드`
    : `${mode} 등급을 선택했습니다. 현재 팩 이벤트 테스트가 우선 적용됩니다.`);
}

function updateEventModeButton() {
  eventModeButton.textContent = `EVENT · ${eventModeLabels[state.eventMode]}`;
  eventModeButton.classList.toggle("is-event-forced", state.eventMode !== "random");
  eventModeButton.setAttribute("aria-label", `팩 이벤트 테스트 모드: ${eventModeLabels[state.eventMode]}. 누르면 다음 모드로 변경됩니다.`);
}

function selectEventMode(mode) {
  if (!debugMode || !eventModes.includes(mode)) return;
  state.eventMode = mode;
  const url = new URL(window.location.href);
  if (mode === "random") url.searchParams.delete("event");
  else url.searchParams.set("event", mode);
  window.history.replaceState(null, "", url);
  updateEventModeButton();
  resetOpening({ keepFocus: false });
  const messages = {
    random: "자연 확률 이벤트 모드입니다.",
    fakeout: "페이크아웃 강제 테스트입니다. 일반 카드 판정 뒤 유알로 승격합니다.",
    "double-ur": "더블 유알 강제 테스트입니다.",
    "god-pack": "갓팩 강제 테스트입니다. 모든 카드가 에스알 이상입니다.",
  };
  announce(messages[mode]);
}

function cycleEventMode() {
  const currentIndex = eventModes.indexOf(state.eventMode);
  selectEventMode(eventModes[(currentIndex + 1) % eventModes.length]);
}

function acquisitionAnnouncement(card) {
  if (!card?.acquisition) return "";
  if (card.acquisition.isPractice) return " 연출 테스트 카드이며 보관함에는 저장되지 않습니다.";
  return card.acquisition.isNew
    ? " 첫 획득 카드입니다."
    : ` 현재 ${card.acquisition.copyNumber}장을 보유하게 됩니다.`;
}

function updateCardTilt(event) {
  if (event.pointerType !== "mouse" || state.phase !== "revealed" || (state.flow !== "quick" && state.flow !== "walkout")) return;
  setCardTiltFromPoint(event.clientX, event.clientY, 1);
}

function setCardTiltFromPoint(clientX, clientY, intensity = 1) {
  const rect = cardFrame.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
  cardFrame.style.setProperty("--mx", `${x * 100}%`);
  cardFrame.style.setProperty("--my", `${y * 100}%`);
  cardFrame.style.setProperty("--rx", `${(0.5 - y) * 5 * intensity}deg`);
  cardFrame.style.setProperty("--ry", `${(x - 0.5) * 7 * intensity}deg`);
}

function startTouchInspect(event) {
  if ((event.pointerType !== "touch" && event.pointerType !== "pen") || state.phase !== "revealed" || (state.flow !== "quick" && state.flow !== "walkout")) return;
  if (state.inspectPointer !== null) return;
  const rect = cardFrame.getBoundingClientRect();
  const insideCard = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
  if (!insideCard) return;
  state.inspectPointer = event.pointerId;
  state.inspectStartX = event.clientX;
  state.inspectStartY = event.clientY;
  state.inspectMoved = false;
  try { cinemaTap.setPointerCapture(event.pointerId); } catch { /* optional */ }
}

function moveTouchInspect(event) {
  if (state.inspectPointer !== event.pointerId) return;
  const distance = Math.hypot(event.clientX - state.inspectStartX, event.clientY - state.inspectStartY);
  if (!state.inspectMoved && distance < 7) return;
  state.inspectMoved = true;
  event.preventDefault();
  body.classList.add("is-inspecting");
  setCardTiltFromPoint(event.clientX, event.clientY, 0.82);
}

function endTouchInspect(immediate = false) {
  if (state.inspectPointer === null && !body.classList.contains("is-inspecting")) return;
  state.inspectPointer = null;
  state.inspectMoved = false;
  body.classList.remove("is-inspecting");
  if (immediate) resetCardTilt();
  else window.requestAnimationFrame(resetCardTilt);
}

function resetCardTilt() {
  cardFrame.style.setProperty("--mx", "50%");
  cardFrame.style.setProperty("--my", "50%");
  cardFrame.style.setProperty("--rx", "0deg");
  cardFrame.style.setProperty("--ry", "0deg");
}

cinemaTap.addEventListener("click", (event) => {
  if (state.suppressClick) {
    state.suppressClick = false;
    event.preventDefault();
    return;
  }
  if (state.flow === "walkout" && state.phase === "lock") {
    if (event.detail === 0 || reducedMotion.matches) revealWalkout();
    return;
  }
  advanceCinema();
});

cinemaTap.addEventListener("pointerdown", (event) => {
  startTouchInspect(event);
  startHold(event);
});
cinemaTap.addEventListener("pointermove", moveTouchInspect);
cinemaTap.addEventListener("pointermove", moveHold);
cinemaTap.addEventListener("pointerup", (event) => {
  if (state.inspectPointer === event.pointerId) {
    state.suppressClick = state.inspectMoved;
    endTouchInspect();
    if (state.suppressClick) setTimer(() => { state.suppressClick = false; }, 320);
  }
  if (state.holdPointer === event.pointerId && !state.holdComplete) cancelHold(true);
});
cinemaTap.addEventListener("pointercancel", (event) => {
  if (state.inspectPointer === event.pointerId) endTouchInspect();
  if (state.holdPointer === event.pointerId && !state.holdComplete) cancelHold(true);
});
cinemaTap.addEventListener("lostpointercapture", (event) => {
  if (state.inspectPointer === event.pointerId) endTouchInspect();
  if (state.holdPointer === event.pointerId && !state.holdComplete) cancelHold(true);
});
actionSurface.addEventListener("pointermove", updateCardTilt);
actionSurface.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") resetCardTilt(); });

modeButtons.forEach((button) => button.addEventListener("click", () => selectMode(button.dataset.mode)));
eventModeButton.addEventListener("click", cycleEventMode);
resetButton.addEventListener("click", () => resetOpening());
openAgainButton.addEventListener("click", () => resetOpening());
collectionButton.addEventListener("click", () => openCollection(collectionButton));
summaryCollectionButton.addEventListener("click", () => openCollection(summaryCollectionButton));
closeCollectionButton.addEventListener("click", closeCollection);
exportCollectionButton.addEventListener("click", exportCollection);
importCollectionButton.addEventListener("click", () => importCollectionInput.click());
importCollectionInput.addEventListener("change", () => importCollection(importCollectionInput.files?.[0]));
soundToggle.addEventListener("click", () => {
  state.sound = !state.sound;
  soundToggle.textContent = state.sound ? "SOUND ON" : "SOUND OFF";
  soundToggle.setAttribute("aria-pressed", String(state.sound));
  persistPreferences();
  if (state.sound) soundStep();
});

window.addEventListener("keydown", (event) => {
  if (!body.classList.contains("collection-open")) return;
  if (event.key === "Escape") {
    closeCollection();
    return;
  }
  if (event.key === "Tab") {
    const focusable = [...collectionPanel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((element) => !element.hidden && element.offsetParent !== null);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  }
});

revealedCard.addEventListener("load", () => cardFrame.classList.remove("is-image-error"));
revealedCard.addEventListener("error", () => {
  if (!revealedCard.getAttribute("src")) return;
  cardFrame.classList.add("is-image-error");
  announce("카드 이미지를 불러오지 못했습니다. 개봉 기록은 유지됩니다.");
});

document.addEventListener("visibilitychange", () => {
  body.classList.toggle("is-paused", document.hidden);
  if (document.hidden) {
    pauseTimers();
    cancelHold(false);
    endTouchInspect(true);
  } else {
    resumeTimers();
  }
});

function syncCollectionFromStorage() {
  state.collection = loadCollection();
  updateCollectionBadge();
  if (body.classList.contains("collection-open")) renderCollection();
}

window.addEventListener("pageshow", syncCollectionFromStorage);
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY || event.key === LEGACY_STORAGE_KEY) syncCollectionFromStorage();
});

reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches && state.flow === "walkout" && state.phase === "lock") {
    cancelHold(false);
    setCaption("WALKOUT 03 / LOCKED", "UR 신호 잠금", `마지막 단서: ${state.result.hints[2]}`, "터치하여 정체 공개");
  }
  if (reducedMotion.matches && state.phase === "revealed" && state.locked) {
    state.locked = false;
    cinemaTap.setAttribute("aria-disabled", "false");
    nextCue.textContent = "터치하여 카드 목록으로";
  }
  if (reducedMotion.matches && state.flow === "spread" && state.phase === "cards" && state.locked) {
    setSpreadIntroLock(false);
    setPhase("cards");
    cardGrid.querySelector(".pack-card:not(.is-revealed)")?.focus({ preventScroll: true });
  }
});

collectionPanel.inert = true;
modeButtons.forEach((button) => { button.disabled = !debugMode; });
eventModeButton.disabled = !debugMode;
soundToggle.textContent = state.sound ? "SOUND ON" : "SOUND OFF";
soundToggle.setAttribute("aria-pressed", String(state.sound));
configurePack();
updateCollectionBadge();
updateEventModeButton();
resetOpening({ keepFocus: false, preservePending: true });
restorePendingPack();
if (urlParams.get("collection") === "1") openCollection(null);
})();
