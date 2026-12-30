// サーバー（supabase/functions/risu）に1枚だけ見せて、判定を受けとる。お試しページでは design/trials/keep-or-throw/trial.js に差しかわる
"use strict";
const TRIAL = false, HOME = "https://tottoku-app.jp/risu/";
const API = "https://ckdlguqmscqhveuoeljf.supabase.co/functions/v1/risu";

// 許可した入口の名前だけ。URL、自由なパラメーター、写真の名前、紹介者の情報は渡さない。
const RISU_SOURCE = (() => {
  const source = new URLSearchParams(location.search).get("from");
  if (!source) return "direct";
  return ["direct", "other", "x_post", "x_ad", "x_photo", "x_cat", "x_carrot", "x_ramen", "x_dog", "x_coupon", "x_share", "share", "threads", "instagram", "line", "tiktok", "web"].includes(source) ? source : "other";
})();
const RISU_ACTIONS = new Set(["open", "take", "pick", "selected", "replay", "read_fail", "seen", "share_tap", "share", "share_cancel", "share_fail", "keep", "copy_text", "copy_image", "save_image", "app", "claim", "gift", "x_prepare", "x_open", "x_tap"]);

async function ask(blob) {
  const r = await fetch(API + "?from=" + RISU_SOURCE, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob, signal: AbortSignal.timeout(60000) });
  const a = await r.json().catch(() => ({}));
  if (!r.ok) throw a;
  return a;
}
function count(what) {
  if (!RISU_ACTIONS.has(what)) return;
  const dest = API + "?n=" + what + "&from=" + RISU_SOURCE;
  try { if (navigator.sendBeacon?.(dest)) return; } catch {}
  try {
    fetch(dest, { method: "POST", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer" }).catch(() => {});
  } catch {} // 集計できなくても、遊びと共有は止めない。
}
