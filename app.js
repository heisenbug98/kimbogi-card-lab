(() => {
const catalog = window.KBG_CATALOG;
if (!catalog?.diagnostics?.valid) {
  catalog?.showFailure?.();
  return;
}

const card = document.querySelector("#card");
const cardWrap = document.querySelector("#cardWrap");
const cardImage = document.querySelector("#cardImage");
const resetButton = document.querySelector("#resetButton");
const cardSwitcher = document.querySelector("#cardSwitcher");
const imageLoadError = document.querySelector("#imageLoadError");
const liveMessage = document.querySelector("#liveMessage");

const cards = Object.fromEntries(window.KBG_CATALOG.cards.map((item) => [item.labKey, item]));
window.KBG_CATALOG.cards.forEach((item) => {
  const button = document.createElement("button");
  const badge = document.createElement("span");
  button.type = "button";
  button.dataset.card = item.labKey;
  button.setAttribute("role", "radio");
  button.setAttribute("aria-checked", "false");
  button.tabIndex = -1;
  badge.textContent = item.rarity;
  button.append(document.createTextNode(`${item.navLabel || item.title} `), badge);
  cardSwitcher.appendChild(button);
});
const switchButtons = [...cardSwitcher.querySelectorAll("[data-card]")];

let frame;
let targetX = 0.5;
let targetY = 0.5;
let currentX = 0.5;
let currentY = 0.5;
let activePointerId = null;
let interactionRect = null;
let touchResetTimer;
let touchStartX = 0;
let touchStartY = 0;
let touchLastX = 0;
let touchLastY = 0;
let touchIntent = "idle";
let selectionRequest = 0;
let imageGhost = null;

const touchIntentThreshold = 11;
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const preparedImages = new Map();

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function announce(message) {
  liveMessage.textContent = "";
  window.requestAnimationFrame(() => { liveMessage.textContent = message; });
}

function waitForImage(image) {
  if (image.complete) {
    return image.naturalWidth > 0 ? Promise.resolve(image) : Promise.reject(new Error("Image failed to load"));
  }

  return new Promise((resolve, reject) => {
    image.addEventListener("load", () => resolve(image), { once: true });
    image.addEventListener("error", () => reject(new Error("Image failed to load")), { once: true });
  });
}

async function loadAndDecode(image) {
  try {
    if (typeof image.decode === "function") await image.decode();
    else await waitForImage(image);
  } catch {
    await waitForImage(image);
  }
  return image;
}

function prepareCardImage(key) {
  const selected = cards[key];
  if (!selected) return Promise.resolve(null);
  if (preparedImages.has(key)) return preparedImages.get(key);

  const image = new Image();
  image.decoding = "async";
  image.src = selected.image;
  const ready = loadAndDecode(image).catch(() => null);
  preparedImages.set(key, ready);
  return ready;
}

function render() {
  if (motionPreference.matches) {
    currentX = 0.5;
    currentY = 0.5;
    targetX = 0.5;
    targetY = 0.5;
    card.style.setProperty("--mx", "50%");
    card.style.setProperty("--my", "50%");
    card.style.setProperty("--pointer-x", "0.5");
    card.style.setProperty("--pointer-y", "0.5");
    card.style.transform = "none";
    return;
  }

  currentX += (targetX - currentX) * 0.16;
  currentY += (targetY - currentY) * 0.16;

  const rotateY = (currentX - 0.5) * 24;
  const rotateX = (0.5 - currentY) * 18;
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
  card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.012, 1.012, 1.012)`;

  if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
    frame = requestAnimationFrame(render);
  }
}

function updateTargetAt(clientX, clientY, rect = cardWrap.getBoundingClientRect()) {
  if (motionPreference.matches) return;
  targetX = clamp((clientX - rect.left) / rect.width);
  targetY = clamp((clientY - rect.top) / rect.height);
  card.classList.add("is-active");
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(render);
}

function captureTouchPointer(pointerId) {
  try {
    card.setPointerCapture(pointerId);
  } catch {
    // Older mobile browsers can still use the gesture without pointer capture.
  }
}

function handlePointerDown(event) {
  if (event.pointerType === "mouse" || !event.isPrimary || activePointerId !== null) return;

  activePointerId = event.pointerId;
  interactionRect = cardWrap.getBoundingClientRect();
  touchStartX = touchLastX = event.clientX;
  touchStartY = touchLastY = event.clientY;
  touchIntent = "pending";
  clearTimeout(touchResetTimer);
}

function handlePointerMove(event) {
  if (event.pointerType === "mouse") {
    updateTargetAt(event.clientX, event.clientY);
    return;
  }

  if (event.pointerId !== activePointerId) return;
  touchLastX = event.clientX;
  touchLastY = event.clientY;

  if (touchIntent === "pending") {
    const deltaX = touchLastX - touchStartX;
    const deltaY = touchLastY - touchStartY;
    const horizontalDistance = Math.abs(deltaX);
    const verticalDistance = Math.abs(deltaY);

    if (Math.hypot(deltaX, deltaY) < touchIntentThreshold) return;

    if (verticalDistance > horizontalDistance * 1.08) {
      touchIntent = "scroll";
      return;
    }

    if (horizontalDistance >= touchIntentThreshold && horizontalDistance > verticalDistance * 1.08) {
      touchIntent = "tilt";
      card.classList.add("is-touching");
      captureTouchPointer(event.pointerId);
    } else {
      return;
    }
  }

  if (touchIntent !== "tilt") return;
  if (event.cancelable) event.preventDefault();
  updateTargetAt(event.clientX, event.clientY, interactionRect);
}

function finishTouch(event) {
  if (event.pointerType === "mouse" || event.pointerId !== activePointerId) return;

  const completedIntent = touchIntent;
  const wasTap = completedIntent === "pending"
    && event.type !== "pointercancel"
    && Math.hypot(touchLastX - touchStartX, touchLastY - touchStartY) < touchIntentThreshold;

  if (completedIntent === "tilt" && event.cancelable) event.preventDefault();
  card.classList.remove("is-touching");
  const pointerId = activePointerId;
  activePointerId = null;
  interactionRect = null;
  touchIntent = "idle";

  try {
    if (card.hasPointerCapture(pointerId)) card.releasePointerCapture(pointerId);
  } catch {
    // Releasing an already-lost capture is harmless.
  }

  if (wasTap && !motionPreference.matches) {
    const rect = cardWrap.getBoundingClientRect();
    let tapX = clamp((touchLastX - rect.left) / rect.width);
    let tapY = clamp((touchLastY - rect.top) / rect.height);
    if (Math.abs(tapX - 0.5) < 0.1) tapX = 0.62;
    if (Math.abs(tapY - 0.5) < 0.1) tapY = 0.42;
    updateTargetAt(rect.left + tapX * rect.width, rect.top + tapY * rect.height, rect);
    touchResetTimer = window.setTimeout(resetCard, 340);
  } else if (completedIntent === "tilt") {
    touchResetTimer = window.setTimeout(resetCard, 360);
  }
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

function handleCardKeydown(event) {
  const step = 0.14;
  let handled = true;

  switch (event.key) {
    case "ArrowLeft":
      targetX = clamp(targetX - step);
      break;
    case "ArrowRight":
      targetX = clamp(targetX + step);
      break;
    case "ArrowUp":
      targetY = clamp(targetY - step);
      break;
    case "ArrowDown":
      targetY = clamp(targetY + step);
      break;
    case "Escape":
    case "Home":
      resetCard();
      break;
    default:
      handled = false;
  }

  if (!handled) return;
  event.preventDefault();
  if (event.key === "Escape" || event.key === "Home" || motionPreference.matches) return;
  card.classList.add("is-active");
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(render);
}

async function swapCardImage(key, selected, requestId) {
  const prepared = await prepareCardImage(key);
  if (requestId !== selectionRequest) return;

  if (!prepared) {
    imageLoadError.hidden = false;
    announce(`${selected.title} 카드 이미지를 불러오지 못했습니다.`);
    return;
  }

  imageLoadError.hidden = true;

  if (cardImage.getAttribute("src") === selected.image) {
    cardImage.alt = selected.alt;
    return;
  }

  cardImage.getAnimations().forEach((animation) => animation.cancel());
  cardImage.style.opacity = "";
  if (imageGhost) imageGhost.remove();

  const ghost = cardImage.cloneNode(false);
  ghost.removeAttribute("id");
  ghost.classList.add("card-image-ghost");
  ghost.alt = "";
  ghost.setAttribute("aria-hidden", "true");
  cardImage.after(ghost);
  imageGhost = ghost;

  const useMotion = !motionPreference.matches && typeof cardImage.animate === "function";
  if (useMotion) cardImage.style.opacity = "0";
  cardImage.src = selected.image;
  cardImage.alt = selected.alt;

  if (prepared) {
    try {
      if (typeof cardImage.decode === "function") await cardImage.decode();
    } catch {
      // The preloaded image is already available; decoding can still reject on some WebViews.
    }
  }

  if (requestId !== selectionRequest) {
    ghost.remove();
    if (imageGhost === ghost) imageGhost = null;
    cardImage.style.opacity = "";
    return;
  }

  if (!useMotion) {
    ghost.remove();
    imageGhost = null;
    cardImage.style.opacity = "";
    return;
  }

  const incoming = cardImage.animate(
    [{ opacity: 0, filter: "brightness(.84)" }, { opacity: 1, filter: "brightness(1)" }],
    { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
  const outgoing = ghost.animate(
    [{ opacity: 1, filter: "brightness(1)" }, { opacity: 0, filter: "brightness(1.12)" }],
    { duration: 220, easing: "ease-out" }
  );

  await Promise.allSettled([incoming.finished, outgoing.finished]);
  if (requestId === selectionRequest) cardImage.style.opacity = "";
  ghost.remove();
  if (imageGhost === ghost) imageGhost = null;
}

function selectCard(key) {
  const selected = cards[key];
  if (!selected) return;
  const requestId = ++selectionRequest;

  document.body.dataset.rarity = selected.theme;
  document.title = `${selected.title} ${selected.rarity} — Holo Lab`;
  document.querySelector("#cardTitle").textContent = selected.title;
  document.querySelector("#rarityTitle").textContent = selected.rarity;
  document.querySelector("#eyebrow").textContent = `KIMBOGI CARD LAB / ${selected.code}`;
  document.querySelector("#rarityValue").textContent = selected.rarityLabel;
  document.querySelector("#foilValue").textContent = selected.foil;
  document.querySelector("#setValue").textContent = selected.set;
  document.querySelector("#statusText").textContent = selected.status || `${selected.rarity} HOLO ACTIVE`;
  card.setAttribute("aria-label", `${selected.title} ${selected.rarity} 홀로그램 카드. 마우스나 터치로 기울이거나 키보드 방향키로 빛을 움직일 수 있습니다.`);
  swapCardImage(key, selected, requestId);

  const url = new URL(window.location.href);
  url.searchParams.set("card", key);
  window.history.replaceState(null, "", url);

  switchButtons.forEach((button) => {
    const isSelected = button.dataset.card === key;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-checked", String(isSelected));
    button.tabIndex = isSelected ? 0 : -1;
    if (isSelected) {
      button.scrollIntoView({
        behavior: motionPreference.matches ? "auto" : "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  });
  announce(`${selected.title} ${selected.rarity} 카드가 선택되었습니다.`);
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
card.addEventListener("keydown", handleCardKeydown);
resetButton.addEventListener("click", resetCard);
switchButtons.forEach((button) => {
  const preload = () => prepareCardImage(button.dataset.card);
  button.addEventListener("pointerenter", preload, { passive: true });
  button.addEventListener("focus", preload);
  button.addEventListener("click", () => selectCard(button.dataset.card));
  button.addEventListener("keydown", (event) => {
    const currentIndex = switchButtons.indexOf(button);
    let nextIndex = currentIndex;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (currentIndex - 1 + switchButtons.length) % switchButtons.length;
    else if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (currentIndex + 1) % switchButtons.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = switchButtons.length - 1;
    else return;
    event.preventDefault();
    const nextButton = switchButtons[nextIndex];
    selectCard(nextButton.dataset.card);
    nextButton.focus({ preventScroll: true });
  });
});

if (typeof motionPreference.addEventListener === "function") {
  motionPreference.addEventListener("change", resetCard);
} else {
  motionPreference.addListener(resetCard);
}

const requestedCard = new URLSearchParams(window.location.search).get("card");
const defaultCardKey = window.KBG_CATALOG.cards.at(-1)?.labKey || window.KBG_CATALOG.cards[0]?.labKey;
selectCard(cards[requestedCard] ? requestedCard : defaultCardKey);
})();
