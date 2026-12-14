const list = document.querySelector("#gameList");
const params = new URLSearchParams(window.location.search);
const keyword = (params.get("q") || "").trim().toLowerCase();
const visibleGames = GAMES.filter(game =>
  `${game.title} ${game.description}`.toLowerCase().includes(keyword)
);
list.innerHTML = visibleGames.map(game => `
  <article class="game-card">
    <a class="game-card-image" href="play.html?id=${game.id}" aria-label="開始${game.title}">
      <span class="game-card-icon">${game.icon}</span>
      <span class="game-card-play">PLAY</span>
    </a>
    <h2>${game.title}</h2>
    <p>${game.description}</p>
    <div class="card-actions">
      <a href="play.html?id=${game.id}">開始遊玩</a>
      <a href="comments.html?id=${game.id}">評論 →</a>
    </div>
  </article>
`).join("");
if (!visibleGames.length) list.innerHTML = "<p>找不到符合的遊戲。</p>";
