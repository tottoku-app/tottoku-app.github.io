// iPhoneのXの中のブラウザーは、App Storeへ移るのを止めている（押すと真っ白のまま残る）。最初のApp Storeのリンクの下に、
// 検索で見つける方法を出す。押された時は、Safariで開くことをためし、だめなら開きなおす手順に変える
"use strict";
(() => {
  const ua = navigator.userAgent;
  const inX = /Twitter/i.test(ua) || !/Safari\//.test(ua) && /^https:\/\/(t\.co|x\.com|twitter\.com)\//.test(document.referrer);
  if (!/iPhone|iPad|iPod/.test(ua) || !inX) return;
  const lang = document.documentElement.lang.toLowerCase();
  const [search, steps] = lang.startsWith("ja") ? ["ひらかない時は、App Storeで\n「とっとく」と検索してください。", "Xの中からは、App Storeへ進めません。\n1. 画面の下の「⋮」を押す\n2.「Safariで開く」を押す\n3. もう一度、このボタンを押す"]
    : lang.startsWith("ko") ? ["열리지 않으면 App Store에서\nTottoku를 검색해 주세요.", "X 안에서는 App Store가 열리지 않아요.\n1. 화면 아래의 ⋮ 누르기\n2. ‘Safari에서 열기’ 누르기\n3. 이 버튼을 다시 누르기"]
    : /^zh-(hant|tw|hk)/.test(lang) ? ["如果打不開，請在 App Store\n搜尋 Tottoku。", "在 X 裡無法打開 App Store。\n1. 點畫面下方的 ⋮\n2. 點「在 Safari 中打開」\n3. 再點一次這個按鈕"]
    : lang.startsWith("zh") ? ["如果打不开，请在 App Store\n搜索 Tottoku。", "在 X 里无法打开 App Store。\n1. 点屏幕下方的 ⋮\n2. 点“在 Safari 中打开”\n3. 再点一次这个按钮"]
    : ["If it doesn't open, search for\nTottoku in the App Store.", "The App Store can't open inside X.\n1. Tap ⋮ at the bottom\n2. Tap “Open in Safari”\n3. Tap this button again"];
  const links = 'a[href^="https://apps.apple.com/"]';
  const note = document.createElement("p");
  note.id = "x-note"; note.textContent = search; note.setAttribute("role", "status");
  const put = link => {
    const gap = parseFloat(getComputedStyle(link.parentElement).rowGap) || 0;
    note.style.cssText = `margin:${gap ? 0 : 8}px 0 0;font-size:13px;line-height:1.6;white-space:pre-line;opacity:.85;flex-basis:100%`;
    link.after(note);
  };
  const first = [...document.querySelectorAll(links)].find(a => !a.closest("header") && a.getClientRects().length);
  if (first) put(first);
  document.addEventListener("click", e => {
    const link = e.target.closest?.(links);
    if (!link) return;
    e.preventDefault();
    location.href = "x-safari-https://" + link.href.slice(8);
    setTimeout(() => {
      if (document.hidden) return;
      put(link.closest("header") && first || link);
      note.textContent = steps; note.style.fontSize = "15px"; note.style.opacity = "1";
      note.scrollIntoView({ block: "center" });
    }, 900);
  });
})();
