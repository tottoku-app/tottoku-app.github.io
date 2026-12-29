// サーバー（supabase/functions/risu）に1枚だけ見せて、判定を受けとる。お試しページでは design/trials/keep-or-throw/trial.js に差しかわる
"use strict";
const TRIAL = false, HOME = "https://tottoku-app.jp/risu/";
const API = "https://ckdlguqmscqhveuoeljf.supabase.co/functions/v1/risu";

async function ask(blob) {
  const r = await fetch(API, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob, signal: AbortSignal.timeout(60000) });
  const a = await r.json().catch(() => ({}));
  if (!r.ok) throw a;
  return a;
}
function count(what) { navigator.sendBeacon?.(`${API}?n=${what}`); } // 日ごとの合計だけを数える
