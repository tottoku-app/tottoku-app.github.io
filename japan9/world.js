// 「My Japan 9」：海外むけの「9つの絵」。言葉と場所の一覧をととのえて、動きの元（../9/app.js）に渡す
"use strict";
const Japan9 = (() => {
const local = typeof module !== "undefined";
const WORDS = local ? require("./words.js") : Japan9Words;
const { CLASSICS, FIRST, TOWN_KO, ZH, HAN } = local ? require("../9/core.js") : NineCore;
const ZEN = ["en", "fr", "es", "de", "it", "pt", "nl", "ca", "da", "nb", "sv", "fi", "id", "ms", "fil", "el", "ru"]; // Zen Maru に字がそろう言葉。ほかは端末の書体で書く
const RTL = ["ar", "he", "ur"];
const LINK = "https://tottoku-app.jp/japan9/";
const put = (text, ...v) => text.replace(/\{(\d)\}/g, (_m, i) => v[i]);

// 端末の言葉の札（pt-BR・zh-TW・no など）から、ページにある言葉へ。無ければ空
function langOf(raw) {
  const tag = String(raw ?? "").trim().replace(/_/g, "-").toLowerCase();
  const [base, ...rest] = tag.split("-");
  if (base === "zh" || base === "yue") return !rest.includes("hans") && (base === "yue" || rest.some((x) => ["hant", "tw", "hk", "mo"].includes(x))) ? "zh-Hant" : "zh-Hans";
  const lang = { iw: "he", in: "id", tl: "fil", no: "nb", nn: "nb" }[base] ?? base;
  return Object.keys(WORDS).includes(lang) ? lang : "";
}
// 選んだ言葉（?lang=）→ 端末の言葉を上から → 英語
const choose = (search, list) => {
  const asked = langOf(new URLSearchParams(search).get("lang"));
  return { asked, lang: asked || [...(list ?? [])].map(langOf).find(Boolean) || "en" };
};

// さがすときの字のそろえ方（アプリの nine.ts と同じ）：記号・空白・長音の印は見ない。簡体字・繁体字は、日本の字にそろえる
const loose = (v) => [...v.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()].filter((c) => /[\p{L}\p{M}\p{N}]/u.test(c) && !"のノ之".includes(c)).map((c) => HAN[c] ?? c).join("");
const kana = (v) => /[ぁ-んァ-ヶ]/.test(v);
// 書いた名前の字が、絵の書体に全部あるか。1つでも無ければ、その名前は端末の書体で（1つの語の中で、字の形が混ざらないように）
const drawn = (v) => !/[^ -~ -ÿΆ-ώЁА-яё–-„…　-ヿ㐀-鿿！-ﾟ]/u.test(v);

function build(lang, asked = "") {
  const t = WORDS[lang], ko = lang === "ko", zh = lang.startsWith("zh");
  const colon = lang === "fr" ? " : " : ": ";
  const at = (ja) => CLASSICS.find((x) => x[0] === ja);
  // はじめの8つを先に、残りは東京から順に
  const places = [...FIRST.map(at), ...CLASSICS.filter((x) => !FIRST.includes(x[0]))].map(([name, en, town, townEn, k]) => {
    const read = zh ? ZH[name]?.[lang === "zh-Hans" ? 1 : 0] ?? "" : ko ? k : en;
    const foot = zh ? town : ko ? TOWN_KO[townEn] ?? townEn : townEn;
    return { label: read || name, slot: { c: en }, name, read, foot, text: loose([name, foot, read, en, townEn].join(" ")) };
  });
  const known = new Map(places.map((p) => [p.slot.c, p]));
  const left = (slots) => slots.filter((s) => !s).length;
  return {
    ja: false,
    one: true, // 年や種類で分けない。控えもリンクも1つ
    lang,
    link: LINK,
    store: "https://apps.apple.com/app/apple-store/id6839922621?pt=128590581&ct=japan9&mt=8",
    brand: "Tottoku",
    at: "tottoku-app.jp/japan9",
    tag: "#MyJapan9",
    file: "my-japan-9.png",
    fonts: "../9/font-more.css",
    risu: { main: "../9/risu.png", run: "../9/risu-run.png", stamp: "../9/risu-stamp.png" },
    keepAs: "tottoku.japan9.web.v1",
    query: asked ? "lang=" + asked : "",
    plain: !ZEN.includes(lang),
    long: true, // 場所は全部見せる（書くと、しぼれる）
    first: "next",
    kinds: { next: ["go"], past: ["go"] },
    chip: { next: { go: "" }, past: { go: "" } },
    mode: { next: t.want, past: t.been },
    title: { next: { go: ["{0}", "My Japan 9"] }, past: { go: ["", "My Japan 9"] } },
    later: "",
    done: { go: "行った" }, // どの言葉でも、日本のハンコ
    blank: { next: "?", past: "?" },
    hint: { next: { go: t.hint }, past: { go: t.hint } },
    items: () => places,
    lid: (s) => {
      const p = known.get(s.c);
      if (p) return { name: p.name, read: p.read, foot: p.foot };
      const name = s.n ?? s.c;
      return { name, plain: !drawn(name) || (zh && !kana(name) && /[^\0-\xff]/.test(name)) };
    },
    nameOf: (s) => known.get(s.c)?.label,
    narrow: (list, typed) => {
      const words = typed.split(/\s+/).map(loose).filter(Boolean);
      return list.filter((p) => words.every((w) => p.text.includes(w)));
    },
    // 書いた名前が、一覧の1つとぴったり同じなら、それを入れる（日本語の名前と、読める字が付く）
    find: (list, typed) => {
      const q = loose(typed);
      return q ? list.find((p) => [p.name, p.read, p.slot.c].some((x) => loose(x) === q)) : undefined;
    },
    // 絵のいちばん下の言葉と、共有の文。見た人が、返事をしたくなるように
    callOf: (slots, mode) => (left(slots) === 1 ? t.last : left(slots) ? t.other : mode === "past" ? t.all : t.start),
    note: { sample: t.sample, cleared: t.sample, few: t.tap, more: t.tap, full: t.tap, center: t.ask, pick: t.fill, which: t.where },
    tool: { first: t.mix, auto: t.mix, mix: t.mix, tall: t.tall, post: t.post, clear: t.clear, undo: t.undo, empty: t.empty, cancel: t.cancel },
    lidSay: { spot: t.spot, empty: t.blank, join: ", " },
    put: t.put,
    share: t.share,
    left: "{1} / 3",
    keep: t.image,
    saved: t.saved,
    copy: t.copy + colon + "#MyJapan9",
    copied: t.copied,
    after: { past: t.lead, next: t.name + "\n" + t.sub },
    goNext: t.make,
    app: t.store,
  };
}

// 画面の決まった所に、その言葉を入れる
function dress(page) {
  const { lang } = page, t = WORDS[lang], html = document.documentElement;
  html.lang = lang;
  html.dir = RTL.includes(lang) ? "rtl" : "ltr";
  html.classList.toggle("plain", page.plain);
  document.title = "My Japan 9 · " + t.lead;
  for (const n of document.querySelectorAll("[data-t]")) n.textContent = n.dataset.t === "copy" ? page.copy : t[n.dataset.t];
  for (const n of document.querySelectorAll("[data-label]")) n.setAttribute("aria-label", t[n.dataset.label]);
  const pick = document.getElementById("language");
  for (const [code, name] of [["ja", "日本語"], ...Object.entries(WORDS).map(([code, w]) => [code, w.self])]) {
    const o = new Option(name, code, false, code === lang);
    o.lang = code;
    pick.add(o);
  }
  pick.onchange = () => (pick.value === "ja" ? location.assign("../9/?k=go") : location.assign("?lang=" + pick.value));
  // 日本語の人には、日本語のページへの道を出す
  document.getElementById("ja").hidden = !/^ja\b/i.test(navigator.language ?? "");
  return page;
}
return { WORDS, ZEN, RTL, langOf, choose, build, dress, loose, drawn, put };
})();
const NinePage = typeof document !== "undefined" ? (({ lang, asked }) => Japan9.dress(Japan9.build(lang, asked)))(Japan9.choose(location.search, navigator.languages ?? [navigator.language])) : null;
if (typeof module !== "undefined") module.exports = Japan9;
