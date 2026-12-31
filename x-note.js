// iPhoneのXの中のブラウザーでは、App Storeへ移れないことがある。最初のApp Storeのリンクの下に、検索で見つける方法を出す
"use strict";
(() => {
  const ua = navigator.userAgent;
  const inX = /Twitter/i.test(ua) || !/Safari\//.test(ua) && /^https:\/\/(t\.co|x\.com|twitter\.com)\//.test(document.referrer);
  if (!/iPhone|iPad|iPod/.test(ua) || !inX) return;
  const lang = document.documentElement.lang.toLowerCase();
  const text = lang.startsWith("ja") ? "ひらかない時は、App Storeで\n「とっとく」と検索してください。"
    : lang.startsWith("ko") ? "열리지 않으면 App Store에서\nTottoku를 검색해 주세요."
    : /^zh-(hant|tw|hk)/.test(lang) ? "如果打不開，請在 App Store\n搜尋 Tottoku。"
    : lang.startsWith("zh") ? "如果打不开，请在 App Store\n搜索 Tottoku。"
    : "If it doesn't open, search for\nTottoku in the App Store.";
  const link = [...document.querySelectorAll('a[href*="apps.apple.com"]')].find(a => !a.closest("header") && a.getClientRects().length);
  if (!link) return;
  const note = document.createElement("p");
  note.id = "x-note"; note.textContent = text;
  const gap = parseFloat(getComputedStyle(link.parentElement).rowGap) || 0;
  note.style.cssText = `margin:${gap ? 0 : 8}px 0 0;font-size:13px;line-height:1.6;white-space:pre-line;opacity:.85;flex-basis:100%`;
  link.after(note);
})();
