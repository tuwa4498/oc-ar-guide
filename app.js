window.addEventListener("DOMContentLoaded", async () => {
  const statusBanner = document.getElementById("status-banner");
  const categoryEl = document.getElementById("category");
  const titleEl = document.getElementById("title");
  const descEl = document.getElementById("description");
  const hintEl = document.getElementById("next-hint");
  const boardEl = document.getElementById("ar-board");
  const modelContainer = document.getElementById("ar-model-container");
  const sceneEl = document.getElementById("ar-scene");

  function showStatus(msg, isError = false) {
    statusBanner.textContent = msg;
    statusBanner.className = isError ? "error" : "info";
  }

  function hideStatus() {
    statusBanner.className = "";
    statusBanner.textContent = "";
  }

  window.addEventListener("error", (e) => {
    showStatus(`エラー: ${e.message || "読み込みに失敗しました"}`, true);
  });

  window.addEventListener("unhandledrejection", (e) => {
    const reason = e.reason?.message || String(e.reason || "不明なエラー");
    showStatus(`通信/初期化エラー: ${reason}`, true);
  });

  async function fileExists(url) {
    if (!url) return false;
    try {
      const res = await fetch(url, { method: "HEAD" });
      return res.ok;
    } catch {
      return false;
    }
  }

  // spots.json 読み込み
  try {
    const params = new URLSearchParams(window.location.search);
    const spotKey = params.get("spot");
    const res = await fetch("./spots.json");
    if (res.ok) {
      const spots = await res.json();
      const currentSpot = spots[spotKey] || Object.values(spots)[0];
      if (currentSpot) {
        categoryEl.textContent = currentSpot.category || "";
        titleEl.textContent = currentSpot.title || "";
        descEl.textContent = currentSpot.description || "";
        hintEl.textContent = currentSpot.nextHint || "";

        if (currentSpot.boardImg && (await fileExists(currentSpot.boardImg))) {
          boardEl.setAttribute("src", currentSpot.boardImg);
          boardEl.setAttribute("visible", "true");
        }

        if (currentSpot.model && (await fileExists(currentSpot.model))) {
          const modelEl = document.createElement("a-gltf-model");
          modelEl.setAttribute("src", currentSpot.model);
          modelEl.setAttribute("scale", currentSpot.modelScale || "0.5 0.5 0.5");
          modelContainer.appendChild(modelEl);
        }
      }
    }
  } catch (err) {
    showStatus(`spots.json 読み込みエラー: ${err.message}`, true);
  }

  // targets.mind の存在確認
  const hasTargets = await fileExists("./targets.mind");
  if (!hasTargets) {
    showStatus(
      "targets.mind がまだリポジトリにありません。カメラ起動テストのみ行います。",
      false
    );
  }

  sceneEl.addEventListener("arReady", () => {
    if (hasTargets) {
      hideStatus();
    }
  });

  sceneEl.addEventListener("arError", (e) => {
    const detail = e.detail?.error || "カメラまたはARの起動に失敗しました";
    showStatus(`AR起動エラー: ${detail}`, true);
  });

  // 起動後しばらくしても video ストリームが無い場合は getUserMedia を直接確認
  setTimeout(async () => {
    const videoEl = document.querySelector("video");
    if (!videoEl || !videoEl.srcObject) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false
        });
        stream.getTracks().forEach((t) => t.stop());
      } catch (err) {
        showStatus(
          `カメラ取得エラー (${err.name}): ブラウザのカメラ許可とHTTPS接続を確認してください。`,
          true
        );
      }
    }
  }, 2500);
});