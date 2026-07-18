(() => {
  let statusTimer;
  const localSecureHost = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
  const supported = "serviceWorker" in navigator && (window.location.protocol === "https:" || localSecureHost);

  function readyRegistration() {
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error("오프라인 저장 기능 준비 시간이 초과되었습니다.")), 15000);
      navigator.serviceWorker.ready.then((registration) => {
        window.clearTimeout(timer);
        resolve(registration);
      }, (error) => {
        window.clearTimeout(timer);
        reject(error);
      });
    });
  }

  function requestWorker(type, urls, onProgress) {
    if (!supported) return Promise.reject(new Error("이 브라우저에서는 오프라인 저장을 사용할 수 없습니다."));
    return readyRegistration().then((registration) => new Promise((resolve, reject) => {
      const worker = registration.active || navigator.serviceWorker.controller || registration.waiting;
      if (!worker) {
        reject(new Error("오프라인 저장 기능이 아직 준비되지 않았습니다."));
        return;
      }

      const channel = new MessageChannel();
      const timeout = window.setTimeout(() => reject(new Error("오프라인 저장 응답 시간이 초과되었습니다.")), 90000);
      channel.port1.onmessage = (event) => {
        const message = event.data || {};
        if (message.type === "progress") {
          onProgress?.(message);
          return;
        }
        window.clearTimeout(timeout);
        channel.port1.close();
        if (message.type === "complete") resolve(message);
        else reject(new Error(message.message || "오프라인 저장에 실패했습니다."));
      };
      worker.postMessage({ type, urls }, [channel.port2]);
    }));
  }

  window.KBG_OFFLINE = {
    supported,
    status: (urls) => requestWorker("KBG_OFFLINE_STATUS", urls),
    cacheAssets: (urls, onProgress) => requestWorker("KBG_CACHE_ASSETS", urls, onProgress),
  };
  window.dispatchEvent(new CustomEvent("kbg-offline-api-ready"));

  function showStatus(message, { persistent = false, tone = "info" } = {}) {
    let status = document.querySelector("#kbgNetworkStatus");
    if (!status) {
      status = document.createElement("div");
      status.id = "kbgNetworkStatus";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      status.style.cssText = "position:fixed;z-index:99999;left:50%;bottom:max(18px,env(safe-area-inset-bottom));max-width:calc(100vw - 28px);padding:10px 14px;border:1px solid rgba(255,255,255,.18);border-radius:999px;color:#fff;background:rgba(7,9,13,.94);box-shadow:0 10px 32px rgba(0,0,0,.4);font:700 12px/1.35 system-ui,sans-serif;letter-spacing:.01em;transform:translateX(-50%);backdrop-filter:blur(14px)";
      document.body.appendChild(status);
    }
    window.clearTimeout(statusTimer);
    status.dataset.tone = tone;
    status.style.borderColor = tone === "warning" ? "rgba(255,190,82,.55)" : "rgba(117,235,255,.42)";
    status.textContent = message;
    status.hidden = false;
    if (!persistent) statusTimer = window.setTimeout(() => { status.hidden = true; }, 3200);
  }

  window.addEventListener("offline", () => showStatus("오프라인 모드 · 이전에 불러온 화면과 카드를 사용합니다.", { persistent: true, tone: "warning" }));
  window.addEventListener("online", () => showStatus("연결이 복구되었습니다."));
  if (!navigator.onLine) showStatus("오프라인 모드 · 일부 새 카드 이미지는 연결 후 표시됩니다.", { persistent: true, tone: "warning" });

  if (!supported) return;
  const workerUrl = new URL("./sw.js", document.currentScript?.src || window.location.href);
  const scopeUrl = new URL("./", workerUrl);
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(workerUrl.href, { scope: scopeUrl.href })
      .then((registration) => {
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          worker?.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) {
              showStatus("새 버전이 준비되었습니다. 다음 새로고침부터 적용됩니다.");
            }
          });
        });
      })
      .catch((error) => {
        console.warn("KBG offline support unavailable", error);
        showStatus("오프라인 저장 기능을 준비하지 못했습니다.", { tone: "warning" });
      });
  }, { once: true });
})();
