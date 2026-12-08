window.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(window.location.search);
  const spotKey = params.get("spot");

  const res = await fetch("./spots.json");
  const spots = await res.json();

  const currentSpot = spots[spotKey] || Object.values(spots)[0];
  if (!currentSpot) return;

  // 下部パネルのテキスト反映
  document.getElementById("category").textContent = currentSpot.category || "";
  document.getElementById("title").textContent = currentSpot.title || "";
  document.getElementById("description").textContent = currentSpot.description || "";
  document.getElementById("next-hint").textContent = currentSpot.nextHint || "";

  // 案内ボード画像があればセット
  const boardEl = document.getElementById("ar-board");
  if (currentSpot.boardImg) {
    boardEl.setAttribute("src", currentSpot.boardImg);
    boardEl.setAttribute("visible", "true");
  }

  // 3Dモデルがあれば追加
  const modelContainer = document.getElementById("ar-model-container");
  if (currentSpot.model) {
    const modelEl = document.createElement("a-gltf-model");
    modelEl.setAttribute("src", currentSpot.model);
    modelEl.setAttribute("scale", currentSpot.modelScale || "0.5 0.5 0.5");
    modelContainer.appendChild(modelEl);
  }

  // ARシーン開始
  const sceneEl = document.getElementById("ar-scene");
  sceneEl.addEventListener("loaded", () => {
    sceneEl.systems["mindar-image-system"].start();
  });
});