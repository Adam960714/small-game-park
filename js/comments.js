// 評論頁：先顯示遊戲介紹，再初始化 Firebase。
// 即使 Firebase 暫時無法載入，遊戲介紹與評論表單仍會正常顯示。
const game = window.getSelectedGame
  ? window.getSelectedGame()
  : { id: "game-01", title: "打地鼠", description: "在時間內點擊冒出來的地鼠，挑戰最高分！" };

const summary = document.querySelector("#gameSummary");
const form = document.querySelector("#commentForm");
const list = document.querySelector("#commentList");
const nicknameInput = document.querySelector("#nickname");
const commentInput = document.querySelector("#commentText");
const submitButton = form.querySelector('button[type="submit"]');

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

// 這段在任何 Firebase 載入之前執行，避免介紹區因模組載入失敗而空白。
summary.innerHTML =
  `<strong>${escapeHTML(game.title)}</strong><p>${escapeHTML(game.description)}</p>`;

function formatTime(timestamp) {
  if (!timestamp || typeof timestamp.toDate !== "function") return "時間未提供";
  return timestamp.toDate().toLocaleString("zh-TW");
}

function showFirebaseError(message) {
  list.innerHTML = `<p>${escapeHTML(message)}</p>`;
}

async function startComments() {
  list.innerHTML = "<p>正在連線並載入評論……</p>";

  try {
    // 延後載入 Firebase：Firebase 出錯不會影響上方遊戲介紹。
    const [{ db }, firestore] = await Promise.all([
      import("./firebase.js"),
      import("https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js")
    ]);
    const {
      addDoc, collection, getDocs, query, serverTimestamp, where
    } = firestore;

    async function renderComments() {
      list.innerHTML = "<p>正在載入評論……</p>";
      const commentsQuery = query(
        collection(db, "comments"),
        where("gameId", "==", game.id)
      );
      const snapshot = await getDocs(commentsQuery);
      const comments = snapshot.docs.map(doc => doc.data());

      comments.sort((a, b) => {
        const aTime = a.createdAt?.toMillis?.() ?? 0;
        const bTime = b.createdAt?.toMillis?.() ?? 0;
        return bTime - aTime;
      });

      list.innerHTML = comments.map(comment => `
        <article class="comment-item">
          <div class="comment-user">
            <strong>${escapeHTML(comment.nickname)}</strong>
            <p>${escapeHTML(formatTime(comment.createdAt))}</p>
          </div>
          <div class="comment-bubble">${escapeHTML(comment.content)}</div>
        </article>
      `).join("") || "<p>目前還沒有評論。</p>";
    }

    form.addEventListener("submit", async event => {
      event.preventDefault();
      const nickname = nicknameInput.value.trim();
      const content = commentInput.value.trim();
      if (!nickname || !content) return;

      if (nickname.length > 20) {
        alert("暱稱最多只能輸入 20 個字。");
        return;
      }
      if (content.length > 500) {
        alert("評論最多只能輸入 500 個字。");
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "送出中……";
      try {
        await addDoc(collection(db, "comments"), {
          gameId: game.id,
          nickname,
          content,
          createdAt: serverTimestamp()
        });
        form.reset();
        await renderComments();
      } catch (error) {
        console.error("新增評論失敗：", error);
        alert("評論送出失敗，請確認 Firebase 設定與 Firestore 安全規則。");
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "送出";
      }
    });

    await renderComments();
  } catch (error) {
    console.error("Firebase 初始化或讀取評論失敗：", error);
    showFirebaseError("目前無法載入雲端評論；遊戲介紹仍可正常查看。請確認網路、Firebase 設定及 Firestore Rules。");
  }
}

startComments();
