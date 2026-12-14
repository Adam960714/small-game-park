// 全站共用遊戲資料與小工具
const GAMES = [
  { id: "game-01", title: "打地鼠", description: "在時間內點擊冒出來的地鼠，挑戰最高分！", type: "html", icon: "🐹" },
  { id: "game-02", title: "記憶翻牌", description: "翻開卡片，找出所有相同的圖案配對。", type: "html", icon: "🃏" },
  { id: "game-03", title: "反應力測試", description: "等待畫面變色，看看你的反應有多快。", type: "html", icon: "⚡" },
  { id: "game-04", title: "打磚塊", description: "移動擋板讓球反彈，打碎所有磚塊！", type: "html", icon: "🧱" },
  { id: "game-05", title: "水果接接樂", description: "左右移動籃子，接住從天而降的水果。", type: "html", icon: "🍎" },
  { id: "game-06", title: "貪食蛇", description: "吃掉食物讓蛇變長，小心不要撞到自己！", type: "html", icon: "🐍" },
  { id: "game-07", title: "彈珠檯", description: "發射彈珠，運用擋板與彈跳挑戰高分！", type: "html", icon: "🎱" }
];

function getGameById(id) {
  return GAMES.find(game => game.id === id) || GAMES[0];
}
function getSelectedGame() {
  const params = new URLSearchParams(window.location.search);
  return getGameById(params.get("id"));
}

// 提供給使用 ES Module 的頁面使用
window.GAMES = GAMES;
window.getSelectedGame = getSelectedGame;
