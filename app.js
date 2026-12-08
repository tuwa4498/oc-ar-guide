window.addEventListener("DOMContentLoaded", async () => {
  const statusBanner = document.getElementById("status-banner");
  const categoryEl = document.getElementById("category");
  const titleEl = document.getElementById("title");
  const descEl = document.getElementById("description");
  const hintEl = document.getElementById("next-hint");
  const board3dEl = document.getElementById("ar-3d-board");
  const boardTextureImg = document.getElementById("board-texture-img");
  const boardEl = document.getElementById("ar-board");
  const modelContainer = document.getElementById("ar-model-container");
  const sceneEl = document.getElementById("ar-scene");
  const target0El = document.getElementById("target-0");

  function showStatus(msg, isError = false) {
    statusBanner.textContent = msg;
    statusBanner.className = isError ? "error" : "info";
  }

  function hideStatus() {
    statusBanner.className = "";
    statusBanner.textContent = "";
  }

  // 3Dボード用の文字テクスチャを <img> にセットする関数
  function applyBoardText(text) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.lineWidth = 14;
    ctx.strokeStyle = "#38bdf8";
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 76px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);

    const dataUrl = canvas.toDataURL("image/png");

    if (boardTextureImg && board3dEl) {
      boardTextureImg.onload = () => {
        board3dEl.setAttribute("material", {
          src: "#board-texture-img",
          shader: "flat",
          side: "double",
          transparent: true
        });
      };
      boardTextureImg.src = dataUrl;
    }
  }

  applyBoardText("読み取れてるよ！");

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

  // マーカー認識時・ロスト時に3Dボードを切り替える
  if (target0El && board3dEl) {
    target0El.addEventListener("targetFound", () => {
      board3dEl.setAttribute("visible", "true");
      showStatus("マーカーを認識しました！", false);
    });

    target0El.addEventListener("targetLost", () => {
      board3dEl.setAttribute("visible", "false");
      hideStatus();
    });
  }

  sceneEl.addEventListener("arError", (e) => {
    const detail = e.detail?.error || "カメラまたはARの起動に失敗しました";
    showStatus(`AR起動エラー: ${detail}`, true);
  });
});