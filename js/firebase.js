// Firebase 初始化設定
// 請將 Firebase Console「設定 > 你的應用程式 > SDK 設定與配置 > Config」
// 顯示的值填入下方。不要把服務帳戶私密金鑰放在前端。

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAO2DWLWJk51C2ShU_ijuzB7WTFxuAsf3Y",
  authDomain: "small-game-park.firebaseapp.com",
  projectId: "small-game-park",
  storageBucket: "small-game-park.firebasestorage.app",
  messagingSenderId: "1017158546077",
  appId: "1:1017158546077:web:e3beeaa954c43ba3ab9a74"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
