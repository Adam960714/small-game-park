// 首頁摩天輪：從所有遊戲中隨機挑選六款放入車廂。
// 車廂會跟著摩天輪旋轉，面板則保持水平。
const wheelCars = document.querySelector("#wheelCars");

if (wheelCars && Array.isArray(GAMES) && GAMES.length) {
  const shuffledGames = [...GAMES].sort(() => Math.random() - 0.5);
  const selectedGames = shuffledGames.slice(0, 6);

  selectedGames.forEach((game, i) => {
    const angle = (360 / selectedGames.length) * i;
    const car = document.createElement("div");
    const face = document.createElement("a");

    car.className = "wheel-car";
    car.style.setProperty("--angle", `${angle}deg`);
    face.className = "wheel-car-face";
    face.href = `play.html?id=${encodeURIComponent(game.id)}`;
    face.textContent = `${game.icon} ${game.title}`;
    face.setAttribute("aria-label", `開始遊玩${game.title}`);

    car.appendChild(face);
    wheelCars.appendChild(car);
  });
}
