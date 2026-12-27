// 缶みくじの決まり：1枚をえらぶ・紙の形・シェアの文。ページと、絵を作る道具と、試験で同じものを使う
// 言葉と中身は slips.js（日本語）・en・zh・ko の slips.js。番号と運勢の並びは、どの言葉でも同じ
"use strict";
const makeKan = (S) => {
const { ui } = S;
const BASE = S.lang === "ja" ? "/omikuji/" : `/omikuji/${S.lang}/`; // このサイトの中の場所
const HOME = `https://tottoku-app.jp${BASE}`;
const DIGIT = "〇一二三四五六七八九";
const total = S.list.length;
const get = (no) => S.list[no - 1] ?? null;
const kanji = (n) => (n < 10 ? DIGIT[n] : (n < 20 ? "" : DIGIT[Math.floor(n / 10)]) + "十" + (n % 10 ? DIGIT[n % 10] : ""));
const name = (no) => ui.no(no, kanji);
const flat = (text) => text.replace(/\n/g, "").replace(/\u00a0/g, " ");
// 英語などの文の切れ目。(?<=) は、古いiPhoneのブラウザーで動かないので使わない
const sentences = (text) => text.replace(/([.?!]) /g, "$1\n").split("\n");
// 運勢の名前。英語・韓国語は、漢字の下に、その言葉の名前（means）を付ける
const mean = (no) => S.means?.[get(no).rank] ?? get(no).rank;
const rank = (no) => (S.means ? ui.rank(get(no).rank, mean(no)) : get(no).rank);
const link = (no) => (no ? `${HOME}${no}/` : HOME);
// 1枚ひく。まれな運勢は出にくい。すぐ前と同じ番号は出さない
function draw(rnd = Math.random, not = 0) {
  const odds = S.list.map((s, i) => (i + 1 === not ? 0 : S.odds[s.rank] ?? 1));
  let r = rnd() * odds.reduce((a, b) => a + b, 0);
  for (let i = 0; i < total; i++) if ((r -= odds[i]) < 0) return i + 1;
  return not === total ? total - 1 : total;
}
const tell = (no) => { const s = get(no); return `${S.labels[s.tell]}${ui.colon}${flat(s.items[s.tell])}`; };
// 三が日〜松の内（1月1日〜7日）は、友だちに送る文を新年のあいさつから始める
const newYear = (now) => now.getMonth() === 0 && now.getDate() <= 7;
const words = (no) => ui.post(rank(no), tell(no));
const letter = (no, now) => ui.letter(rank(no), tell(no), link(no), newYear(now));
const note = (no, now) => ui.letter(rank(no), tell(no), "", newYear(now)).trim(); // 端末の共有の画面に渡す文（リンクは別に渡す）
const post = (no) => `https://x.com/intent/post?text=${encodeURIComponent(words(no))}&url=${encodeURIComponent(link(no))}`;
const line = (no, now) => `https://line.me/R/share?text=${encodeURIComponent(letter(no, now))}`;
// https://developers.facebook.com/docs/threads/threads-web-intents/
const threads = (no, tag) => `https://www.threads.com/intent/post?text=${encodeURIComponent(words(no))}&url=${encodeURIComponent(link(no))}${tag ? `&tag=${encodeURIComponent(tag)}` : ""}`;
const br = (text) => text.split("\n").join("<br>");
// 言葉の途中で行を分けない：分けてよい所ごとに囲む。日本語・中国語は、間を空けない
const spans = (parts) => parts.map((w) => `<span>${w}</span>`).join(/^(ja|zh)/.test(ui.html) ? "" : " ");
// 横書き：文が2つあって、どれも1行に入る長さなら、文の切れ目で行を分ける
const cut = (text) => { const all = sentences(text); return all.length > 1 && all.every((t) => t.length <= 30) ? spans(all) : text; };
// 紙。中の文は全部 slips.js のもの（人が書いたものは入らない）。英語・韓国語（means がある）は横書き
const paper = (no) => {
  const s = get(no), ja = S.means ? ' lang="ja"' : "";
  return `<p class="seal" aria-hidden="true"><b>${ui.brand}</b>${S.year}</p><p class="no">${name(no)}</p><h2 class="rank${s.rank.length > 2 ? " long" : ""}"${ja}>${s.rank}</h2>${ja && `<p class="mean">${mean(no)}</p>`}<p class="say">${br(s.say)}</p><dl class="${ja ? "rows" : "cols"}">${s.items
    .map((text, i) => `<div><dt>${S.labels[i]}</dt><dd>${ja ? cut(text) : br(text)}</dd></div>`)
    .join("")}</dl><p class="first"><b>${ui.first}</b><span>${s.first}</span></p>`;
};
return { S, ui, BASE, total, get, kanji, name, flat, sentences, mean, rank, link, draw, tell, words, letter, note, post, line, threads, spans, paper };
};
if (typeof module !== "undefined") {
  const LANGS = ["ja", "en", "zh", "ko"];
  module.exports = Object.assign(makeKan(require("./slips.js")), { LANGS, of: (lang) => makeKan(require(lang === "ja" ? "./slips.js" : `./${lang}/slips.js`)) });
}
