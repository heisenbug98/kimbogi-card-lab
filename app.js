const card = document.querySelector("#card");
const cardWrap = document.querySelector("#cardWrap");
const cardImage = document.querySelector("#cardImage");
const resetButton = document.querySelector("#resetButton");
const switchButtons = document.querySelectorAll("[data-card]");

const cards = {
  kkolchogi: {
    title: "꼴초기",
    rarity: "SR",
    rarityLabel: "SUPER RARE",
    foil: "PRISM SMOKE",
    set: "KBG-01",
    code: "KBG-SR 002",
    image: "./assets/kkolchogi-sr.png",
    alt: "꼴초기 SR 카드",
    theme: "sr",
  },
  evagyu: {
    title: "에바규",
    rarity: "UR",
    rarityLabel: "ULTRA RARE",
    foil: "GOLD EVA PRISM",
    set: "KBG-01",
    code: "KBG-UR 003",
    image: "./assets/evagyu-eva-ex-ur.png",
    alt: "에바규 EVA EX UR 카드",
    theme: "ur",
  },
  plant: {
    title: "식물혁",
    rarity: "SR",
    rarityLabel: "SUPER RARE",
    foil: "BOTANIC PRISM",
    set: "KBG-01",
    code: "KBG-SR 004",
    image: "./assets/sikmulhyuk-sr.png",
    alt: "식물혁 SR 카드",
    theme: "plant",
  },
  cannon: {
    title: "대포혁 EX",
    rarity: "UR",
    rarityLabel: "ULTRA RARE",
    foil: "MICRO GRAIN GOLD",
    set: "KBG-01",
    code: "KBG-UR 005",
    image: "./assets/daepohyuk-ex-ur.png",
    alt: "대포혁 EX UR 카드",
    theme: "cannon",
    status: "UR TEXTURE ACTIVE",
  },
  hakjunsik: {
    title: "학준식 EX",
    rarity: "UR",
    rarityLabel: "ULTRA RARE",
    foil: "SIGNATURE PRISM",
    set: "KBG-01",
    code: "KBG-UR 006",
    image: "./assets/hakjunsik-ex-ur.png",
    alt: "학준식 EX UR 카드",
    theme: "signature",
    status: "UR SIGNATURE ACTIVE",
  },
  trio: {
    title: "최농협 트리오 EX",
    rarity: "SR",
    rarityLabel: "SUPER RARE",
    foil: "TRIPLE AURORA",
    set: "KBG-01",
    code: "KBG-SR 007",
    image: "./assets/choi-nonghyup-trio-ex-sr.png",
    alt: "최농협 트리오 EX SR 카드",
    theme: "trio",
    status: "SR TRIPLE ACTIVE",
  },
  daenohyuk: {
    title: "돼노혁",
    rarity: "N",
    rarityLabel: "NORMAL",
    foil: "NONE / MATTE",
    set: "KBG-01",
    code: "KBG-N 008",
    image: "./assets/daenohyuk-n.png",
    alt: "돼노혁 N 카드",
    theme: "normal",
    status: "N MATTE ACTIVE",
  },
  brainjingu: {
    title: "뇌진구 EX",
    rarity: "UR",
    rarityLabel: "ULTRA RARE",
    foil: "SMOOTH PEARL GLASS",
    set: "KBG-01",
    code: "KBG-UR 009",
    image: "./assets/brainjingu-ex-ur.png",
    alt: "뇌진구 EX UR 카드",
    theme: "smooth",
    status: "UR GLASS ACTIVE",
  },
  bulbogyu: {
    title: "불보규 EX",
    rarity: "SR",
    rarityLabel: "SUPER RARE",
    foil: "INFERNO HOLO",
    set: "KBG-01",
    code: "KBG-SR 010",
    image: "./assets/bulbogyu-ex-sr.png",
    alt: "불보규 EX SR 카드",
    theme: "fire",
    status: "SR INFERNO ACTIVE",
  },
  megaphantom: {
    title: "메가팬텀 EX",
    rarity: "UR",
    rarityLabel: "ULTRA RARE",
    foil: "VOID AMETHYST",
    set: "KBG-01",
    code: "KBG-UR 011",
    image: "./assets/mega-phantom-ex-ur.png",
    alt: "메가팬텀 EX UR 카드",
    theme: "void",
    status: "UR VOID ACTIVE",
  },
  infernohakmin: {
    title: "인페르노 X EX",
    rarity: "N",
    rarityLabel: "NORMAL",
    foil: "NONE / MATTE",
    set: "KBG-01",
    code: "KBG-N 012",
    image: "./assets/leehakmin-inferno-x-n.png",
    alt: "이학민 인페르노 X EX N 카드",
    theme: "normal",
    status: "N MATTE ACTIVE",
  },
  yoohyun: {
    title: "유우현 EX",
    rarity: "UR",
    rarityLabel: "ULTRA RARE",
    foil: "DEVOURER PRISM",
    set: "KBG-01",
    code: "KBG-UR 013",
    image: "./assets/yoohyun-devourer-ex-ur.png",
    alt: "섭식의 지배자 유우현 EX UR 카드",
    theme: "devour",
    status: "UR DEVOUR ACTIVE",
  },
  minjisung: {
    title: "메가 민지성 EX",
    rarity: "UR",
    rarityLabel: "ULTRA RARE",
    foil: "24K GOLD FLASH",
    set: "KBG-01",
    code: "KBG-UR 014",
    image: "./assets/mega-minjisung-ex-ur.png",
    alt: "메가 민지성 EX UR 카드",
    theme: "gold24",
    status: "UR 24K ACTIVE",
  },
  yangjinsu: {
    title: "리즈 양진수 EX",
    rarity: "SR",
    rarityLabel: "SUPER RARE",
    foil: "STAGE LIGHT PRISM",
    set: "KBG-01",
    code: "KBG-SR 015",
    image: "./assets/liz-yangjinsu-ex-sr.png",
    alt: "리즈 양진수 EX SR 카드",
    theme: "stage",
    status: "SR STAGE ACTIVE",
  },
  leehyunggyu: {
    title: "메갈 이형규 EX",
    rarity: "UR",
    rarityLabel: "ULTRA RARE",
    foil: "ROYAL GOLD STARBURST",
    set: "KBG-01",
    code: "KBG-UR 016",
    image: "./assets/mega-leehyunggyu-ex-ur.png",
    alt: "메갈 이형규 EX UR 카드",
    theme: "royalgold",
    status: "UR CROWN ACTIVE",
  },
};

let frame;
let targetX = 0.5;
let targetY = 0.5;
let currentX = 0.5;
let currentY = 0.5;
let activePointerId = null;
let interactionRect = null;
let touchResetTimer;

function render() {
  currentX += (targetX - currentX) * 0.16;
  currentY += (targetY - currentY) * 0.16;

  const rotateY = (currentX - 0.5) * 25;
  const rotateX = (0.5 - currentY) * 21;
  const foil = 0.34 + Math.hypot(currentX - 0.5, currentY - 0.5) * 0.42;

  card.style.setProperty("--mx", `${currentX * 100}%`);
  card.style.setProperty("--my", `${currentY * 100}%`);
  card.style.setProperty("--pointer-x", currentX.toFixed(3));
  card.style.setProperty("--pointer-y", currentY.toFixed(3));
  card.style.setProperty("--foil-opacity", foil.toFixed(3));
  card.style.setProperty("--foil-angle", `${currentX * 120}deg`);
  card.style.setProperty("--shadow-x", `${(currentX - 0.5) * -28}px`);
  card.style.setProperty("--shadow-y", `${(currentY - 0.5) * -28}px`);
  card.style.setProperty("--sparkle-opacity", (0.22 + currentX * 0.18).toFixed(3));
  card.style.setProperty("--grain-x", `${currentX * 30}px`);
  card.style.setProperty("--grain-y", `${currentY * 30}px`);
  card.style.setProperty("--grain-x-neg", `${currentX * -30}px`);
  card.style.setProperty("--grain-y-neg", `${currentY * -30}px`);
  card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.025, 1.025, 1.025)`;

  if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
    frame = requestAnimationFrame(render);
  }
}

function updateTargetAt(clientX, clientY, rect = cardWrap.getBoundingClientRect()) {
  targetX = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  targetY = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
  card.classList.add("is-active");
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(render);
}

function handlePointerDown(event) {
  if (event.pointerType === "mouse" || !event.isPrimary || activePointerId !== null) return;

  activePointerId = event.pointerId;
  interactionRect = cardWrap.getBoundingClientRect();
  clearTimeout(touchResetTimer);
  card.classList.add("is-touching");

  try {
    card.setPointerCapture(event.pointerId);
  } catch {
    // Some older mobile browsers do not expose pointer capture.
  }

  if (event.cancelable) event.preventDefault();
  updateTargetAt(event.clientX, event.clientY, interactionRect);
}

function handlePointerMove(event) {
  if (event.pointerType === "mouse") {
    updateTargetAt(event.clientX, event.clientY);
    return;
  }

  if (event.pointerId !== activePointerId) return;
  if (event.cancelable) event.preventDefault();
  updateTargetAt(event.clientX, event.clientY, interactionRect);
}

function finishTouch(event) {
  if (event.pointerType === "mouse" || event.pointerId !== activePointerId) return;

  if (event.cancelable) event.preventDefault();
  card.classList.remove("is-touching");
  const pointerId = activePointerId;
  activePointerId = null;
  interactionRect = null;

  try {
    if (card.hasPointerCapture(pointerId)) card.releasePointerCapture(pointerId);
  } catch {
    // Releasing an already-lost capture is harmless.
  }

  touchResetTimer = window.setTimeout(resetCard, 420);
}

function handleLostPointerCapture(event) {
  if (event.pointerId === activePointerId) finishTouch(event);
}

function handlePointerLeave(event) {
  if (event.pointerType === "mouse") resetCard();
}

function resetCard() {
  clearTimeout(touchResetTimer);
  activePointerId = null;
  interactionRect = null;
  targetX = 0.5;
  targetY = 0.5;
  card.classList.remove("is-active", "is-touching");
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(render);
}

function selectCard(key) {
  const selected = cards[key];
  if (!selected) return;

  document.body.dataset.rarity = selected.theme;
  document.title = `${selected.title} ${selected.rarity} — Holo Lab`;
  document.querySelector("#cardTitle").textContent = selected.title;
  document.querySelector("#rarityTitle").textContent = selected.rarity;
  document.querySelector("#eyebrow").textContent = `KIMBOGI CARD LAB / ${selected.code}`;
  document.querySelector("#rarityValue").textContent = selected.rarityLabel;
  document.querySelector("#foilValue").textContent = selected.foil;
  document.querySelector("#setValue").textContent = selected.set;
  document.querySelector("#statusText").textContent = selected.status || `${selected.rarity} HOLO ACTIVE`;
  cardImage.src = selected.image;
  cardImage.alt = selected.alt;

  const url = new URL(window.location.href);
  url.searchParams.set("card", key);
  window.history.replaceState(null, "", url);

  switchButtons.forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.card === key);
    button.setAttribute("aria-pressed", String(button.dataset.card === key));
  });

  card.animate(
    [
      { opacity: 0.25, transform: "perspective(1200px) rotateY(-10deg) scale(.96)" },
      { opacity: 1, transform: "perspective(1200px) rotateY(0deg) scale(1.025)" },
    ],
    { duration: 360, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
  resetCard();
}

card.addEventListener("pointerdown", handlePointerDown, { passive: false });
card.addEventListener("pointermove", handlePointerMove, { passive: false });
card.addEventListener("pointerup", finishTouch);
card.addEventListener("pointerleave", handlePointerLeave);
card.addEventListener("pointercancel", finishTouch);
card.addEventListener("lostpointercapture", handleLostPointerCapture);
card.addEventListener("focus", () => card.classList.add("is-active"));
card.addEventListener("blur", resetCard);
resetButton.addEventListener("click", resetCard);
switchButtons.forEach((button) => button.addEventListener("click", () => selectCard(button.dataset.card)));

const requestedCard = new URLSearchParams(window.location.search).get("card");
selectCard(cards[requestedCard] ? requestedCard : "leehyunggyu");
