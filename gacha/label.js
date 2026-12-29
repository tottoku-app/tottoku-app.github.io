"use strict";
// 1タップで「食品表示」のラベルが出る。写真は後から1枚だけ貼れる。写真も回答も、保存・送信しない。
const $ = id => document.getElementById(id);
const pick = a => a[Math.floor(Math.random() * a.length)];
const KINDS = {
  shop: { chip: "行きたい店", amount: "1軒（行った数 0）",
    names: ["行ったことない名店", "予約しようと思ってた店", "友だちに送っただけの店", "いつか行くラーメン屋", "近くまで行って忘れた店"],
    parts: ["深夜の食欲、友だちの「ここ絶対いいよ」", "湯気の写真、駅から12分、行列への不安", "チーズがのびる動画、来週の私への期待", "だれかのストーリー、「今度行こうね」"],
    keep: ["保存しただけで、行った気にならないこと", "土曜の昼に思い出してください", "お腹がすく前に開けてください"] },
  cook: { chip: "作りたいレシピ", amount: "1品（作った数 0）",
    names: ["作る気はあった晩ごはん", "材料が3つ足りない料理", "見ただけで満腹のレシピ", "来週から作る作りおき", "早送りで見たごちそう"],
    parts: ["「3分でできる」の文字、早送りの手元", "やる気（解凍ずみ）、家にないスパイス", "「無限に食べられる」の言葉、油", "きれいな台所、うちにはない皿"],
    keep: ["スーパーに着く前に見ること", "冷蔵庫の前で開けてください", "お腹がすくと、作らずに出前になります"] },
  buy: { chip: "欲しいもの", amount: "1点（買った数 0）",
    names: ["見ただけで満足した物", "色で迷って半年の品", "セール待ちのままの品", "カートの奥のぬし", "もう持ってる気がする物"],
    parts: ["「残りわずか」の文字、送料、ためらい", "口コミ127件、色ちがい4色、迷い", "深夜の決断力、朝の冷静さ", "「これ神」の一言、似た物が家に1つ"],
    keep: ["値段を見る前に深呼吸すること", "家に似た物がないか確かめること", "給料日の前は開けないこと"] },
  watch: { chip: "観たい作品", amount: "1作（観た数 0）",
    names: ["1話だけ見たドラマ", "みんなが見てた時の映画", "予告だけ5回見た作品", "開始5分で寝た名作", "配信が終わってた作品"],
    parts: ["「絶対泣ける」の一言、金曜の夜", "友だちの熱弁40分、途中までの記憶", "予告のいい所ぜんぶ、眠気", "全10話の重み、「今日は遅いし」"],
    keep: ["配信が終わる前に開けること", "ネタバレの当たらない所に置くこと", "布団に入ってから開けないこと"] },
  trip: { chip: "行きたい旅", amount: "1泊2日（決まった日 なし）",
    names: ["来年こそ行く温泉", "行き先だけ決まった旅", "ひとの写真で見た絶景", "有休待ちの小旅行", "グループ名だけある旅行"],
    parts: ["だれかの絶景、朝食バイキング", "有休（未使用）、「落ち着いたら行こう」", "青い海、安い日の航空券、勢い", "友だち4人の「いいね！」、日程調整"],
    keep: ["「いつか」に入れず、予定に入れること", "日程調整の前に、熱いうちにどうぞ", "天気予報を見る前に決めること"] },
  what: { chip: "謎のスクショ", amount: "1枚（意味 不明）",
    names: ["何だっけ、これ", "押すつもりなかった画面", "たぶん大事だった何か", "充電12％の証拠", "だれの話か分からない会話"],
    parts: ["親指のすべり、充電12％", "「あとで調べる」、調べてない", "その時だけ大事だった気持ち", "途中で切れた文字、消し忘れ"],
    keep: ["消す前に、5秒だけ思い出すこと", "人に見せる前に、もう一度見ること", "意味は、撮った人も分かりません"] }
};
const MAKERS = ["深夜1時の私", "布団の中の私", "会議中の私", "電車で立ってた私", "元気だったころの私", "お腹がすいてた私", "レジに並んでた私", "テスト前の私"];
// w＝出やすさ（合計100）。日付は遊んだ日から数える
const ENDS = [
  { w: 27, stamp: "期限切れ", day: -1, say: "きのうまでだった" },
  { w: 21, stamp: "ギリギリ", day: [1, 3], say: "あと少しだった" },
  { w: 27, stamp: "食べごろ", day: [9, 45], say: "まだ大丈夫だった" },
  { w: 13, stamp: "長もち", day: [90, 170], say: "意外と先だった" },
  { w: 7, stamp: "化石", text: "なし（もう化石）", say: "もう化石だった" },
  { w: 5, stamp: "即・切れ", text: "撮った1秒後", say: "撮った1秒後だった" }
];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const got = new Set(), landing = "https://tottoku-app.jp/gacha/#f";
let kind = "", label = null, photo = null, hidden = false, busy = false, stamped = false, ticket = 0;
const art = { main: load("main.png") };
function load(src) { const i = new Image(); i.src = src; return i; }

function roll() {
  const k = KINDS[kind], prev = label;
  let n = Math.random() * 100, end = ENDS[0];
  for (const e of ENDS) { end = e; if ((n -= e.w) < 0) break; }
  let when = end.text;
  if (!when) {
    const add = Array.isArray(end.day) ? end.day[0] + Math.floor(Math.random() * (end.day[1] - end.day[0] + 1)) : end.day;
    const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + add);
    when = d.getFullYear() + "." + (d.getMonth() + 1) + "." + d.getDate();
  }
  const fresh = key => pick(k[key].filter(x => !prev || !Object.values(prev).includes(x)));
  label = { name: fresh("names"), parts: fresh("parts"), keep: fresh("keep"), amount: k.amount, when, end,
    maker: pick(MAKERS.filter(m => m !== prev?.maker)) };
}

const c = $("card").getContext("2d");
function round(x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function fit(text, font, size, width) {
  do { c.font = font.replace("%", size); if (c.measureText(text).width <= width) break; } while (--size > 20);
}
function lines(text, width) {
  const out = [""];
  // 「、」「。」や閉じかっこが行の頭に来ないように折る
  for (const ch of text) {
    if (c.measureText(out.at(-1) + ch).width > width && !"、。」）".includes(ch)) out.push(ch);
    else out[out.length - 1] += ch;
  }
  return out;
}
// 写真の無い画面では枠のボタンが重なるので、リスは共有する画像にだけ描く
function draw(withStamp, forShare) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = "#1F4A3C"; c.fillRect(0, 0, 1080, 1350);
  c.textBaseline = "alphabetic"; c.textAlign = "left";
  // 写真（なければリス）
  c.save(); c.translate(540, 370); c.rotate(-.035);
  const pw = photo ? 760 : 778, ph = photo ? 760 : 560, top = photo ? -330 : -280;
  round(-pw / 2, top, pw, ph, 36); c.clip();
  c.fillStyle = "#285646"; c.fillRect(-pw / 2, top, pw, ph);
  if (photo) {
    const s = Math.max(pw / photo.width, ph / photo.height), w = photo.width * s, h = photo.height * s;
    // 縦長のスクショは、上のほうに名前や写真があることが多いので、上寄りを見せる
    const y = top - (h - ph) * .22, x = -w / 2;
    if (hidden) {
      const t = document.createElement("canvas"); t.width = 18; t.height = Math.max(1, Math.round(18 * photo.height / photo.width));
      t.getContext("2d").drawImage(photo, 0, 0, t.width, t.height);
      c.imageSmoothingEnabled = false; c.drawImage(t, x, y, w, h); c.imageSmoothingEnabled = true;
    } else c.drawImage(photo, x, y, w, h);
  } else if (forShare && art.main.naturalWidth) c.drawImage(art.main, -190, -250, 380, 380);
  else if (!forShare) { c.strokeStyle = "#F6EFE1"; c.lineWidth = 10; c.setLineDash([22, 18]); round(-pw / 2, top, pw, ph, 36); c.stroke(); c.setLineDash([]); }
  c.restore();
  // 食品表示のラベル
  c.save(); c.translate(540, 905); c.rotate(.014);
  c.fillStyle = "#F6EFE1"; round(-490, -300, 980, 640, 14); c.fill();
  c.strokeStyle = "#1F4A3C"; c.lineWidth = 5; c.strokeRect(-464, -274, 928, 588);
  const L = -440, V = -232, right = 440, zen = '700 %px Zen';
  const rule = y => { c.lineWidth = 3; c.beginPath(); c.moveTo(-464, y); c.lineTo(464, y); c.stroke(); };
  const head = (t, y) => { c.fillStyle = "#4C6B5F"; c.font = "700 36px Zen"; c.fillText(t, L, y); c.fillStyle = "#1B1B1A"; };
  head("名称", -208); fit(label.name, '400 %px Dela', 62, right - V); c.fillText(label.name, V, -199); rule(-172);
  head("原材料名", -122); c.font = "700 40px Zen";
  lines(label.parts, right - V).slice(0, 2).forEach((t, i) => c.fillText(t, V, -121 + i * 50)); rule(-46);
  head("内容量", 1); c.font = "700 40px Zen"; c.fillText(label.amount, V, 2); rule(24);
  head("賞味期限", 96); c.fillStyle = "#CF3F2A"; fit(label.when, '400 %px Dela', 88, right - V); c.fillText(label.when, V, 108); rule(140);
  head("保存方法", 190); c.font = "700 40px Zen";
  const keep = lines(label.keep, right - V).slice(0, 2);
  keep.forEach((t, i) => c.fillText(t, V, (keep.length > 1 ? 180 : 198) + i * 46)); rule(248);
  head("製造者", 294); fit(label.maker, zen, 40, right - V); c.fillText(label.maker, V, 296);
  c.restore();
  // 結果のハンコ
  if (withStamp) {
    c.save(); c.translate(890, photo ? 190 : 172); c.rotate(-.2);
    c.fillStyle = "#F0644C"; c.beginPath(); c.arc(0, 0, 142, 0, 7); c.fill();
    c.strokeStyle = "#F6EFE1"; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 124, 0, 7); c.stroke();
    c.fillStyle = "#F6EFE1"; c.textAlign = "center"; fit(label.end.stamp, '400 %px Dela', 74, 214);
    const m = c.measureText(label.end.stamp); c.fillText(label.end.stamp, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    c.restore();
  }
  c.fillStyle = "#F6EFE1"; c.font = "700 38px Zen"; c.fillText("とっとくの「あとでガチャ」", 60, 1320);
  c.textAlign = "right"; c.fillStyle = "#B7C7BD"; c.font = "700 34px Zen"; c.fillText("tottoku-app.jp/gacha", 1020, 1319);
}
const wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms));
function replay(cls) { const s = $("sheet"); s.classList.remove("in", "thud"); void s.offsetWidth; s.classList.add(cls); }
async function reveal() {
  const id = ++ticket; stamped = false;
  await Promise.all([document.fonts.load("400 60px Dela", label.name + label.when + label.end.stamp), document.fonts.load("700 40px Zen", label.parts + label.keep), art.main.decode().catch(() => {})]);
  if (id !== ticket) return;
  draw(false); replay("in");
  await wait(620); if (id !== ticket) return;
  draw(true); stamped = true; replay("thud");
  const text = `${label.name}。賞味期限 ${label.when}。${label.end.stamp}。`;
  $("card").setAttribute("aria-label", text); $("live").textContent = text;
  got.add(label.end.stamp); collect();
}
// 出たハンコはこのページにいる間だけ数える。端末には残さない
function collect() {
  $("found-title").textContent = got.size === ENDS.length ? "ハンコ、ぜんぶ集まった" : `ハンコあつめ ${got.size}／${ENDS.length}`;
  $("found").replaceChildren(...ENDS.map(e => {
    const li = document.createElement("li"), has = got.has(e.stamp);
    li.textContent = has ? e.stamp : "？"; li.className = has ? "got" : ""; if (!has) li.setAttribute("aria-label", "まだ出ていないハンコ");
    return li;
  }));
}
function sync() {
  const p = !!photo;
  $("slot").hidden = $("paste").hidden = $("hint").hidden = $("share2").hidden = p;
  $("share").hidden = $("swap").hidden = $("mosaic").hidden = $("shown").hidden = !p;
  $("mosaic").setAttribute("aria-pressed", hidden); $("mosaic").textContent = hidden ? "モザイクを外す" : "モザイクにする";
  $("state").textContent = ""; $("posts").hidden = true;
  if ($("saved").src) { URL.revokeObjectURL($("saved").src); $("saved").removeAttribute("src"); }
  $("saved").hidden = true;
}
async function spin(first) {
  if (busy) return; busy = true;
  if (first) { $("machine").classList.add("spin"); await wait(1050); $("machine").classList.remove("spin"); $("start").hidden = true; $("result").hidden = false; scrollTo(0, 0); }
  roll(); sync(); await reveal(); busy = false;
}
for (const [id, k] of Object.entries(KINDS)) {
  const b = document.createElement("button"); b.textContent = k.chip; b.dataset.kind = id;
  b.onclick = () => { if (busy) return; kind = id; label = null; spin(true); };
  $("chips").append(b);
}
$("paste").onclick = $("slot").onclick = $("swap").onclick = () => { if (!busy) $("picker").click(); };
$("picker").onchange = async e => {
  const file = e.target.files[0]; e.target.value = ""; if (!file) return;
  const url = URL.createObjectURL(file), img = new Image(); img.src = url;
  try {
    await img.decode();
    // 大きな写真のままだと重いので、使う大きさまで縮めて、元はすぐ手放す
    const s = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), t = document.createElement("canvas");
    t.width = Math.max(1, Math.round(img.naturalWidth * s)); t.height = Math.max(1, Math.round(img.naturalHeight * s));
    t.getContext("2d").drawImage(img, 0, 0, t.width, t.height);
    photo = t; hidden = false; sync(); scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); await reveal();
  } catch { $("state").textContent = "この写真は開けませんでした。別の1枚で試してね。"; }
  finally { URL.revokeObjectURL(url); }
};
$("mosaic").onclick = () => { hidden = !hidden; sync(); draw(stamped); };
$("again").onclick = () => spin(false);
$("back").onclick = () => { ticket++; busy = false; photo = null; hidden = false; label = null; $("result").hidden = true; $("start").hidden = false; scrollTo(0, 0); };
function words() { return `私の「${label.name}」の賞味期限、${label.end.say}。\nあなたのスクショは？\n#あとでガチャ`; }
async function share(only) {
  if (busy || !stamped) return;
  sync(); draw(true, true);
  const blob = await new Promise(r => $("card").toBlob(r, "image/png"));
  draw(true);
  const file = new File([blob], "atode-gacha.png", { type: "image/png" }), text = words() + "\n" + landing;
  try {
    if (navigator.canShare?.({ files: [file] })) { await navigator.share(only ? { files: [file] } : { files: [file], text }); return; }
  } catch (e) { if (e.name === "AbortError") return; }
  // 共有の画面を出せないブラウザ（SNSの中のブラウザやPC）は、画像を長押しか保存で受け取ってもらう
  $("saved").src = URL.createObjectURL(blob); $("saved").alt = $("card").getAttribute("aria-label"); $("saved").hidden = false; $("slot").hidden = true;
  const touch = matchMedia("(pointer: coarse)").matches;
  if (!touch) { const a = document.createElement("a"); a.href = $("saved").src; a.download = file.name; a.click(); }
  let copied = false;
  if (!only) try { await navigator.clipboard.writeText(text); copied = true; } catch {}
  $("state").textContent = (touch ? "上の画像を長押しすると保存できます。" : "画像を保存しました。") + (copied ? "投稿の文はコピーしました。" : "");
  if (only) return;
  $("to-x").href = "https://x.com/intent/post?" + new URLSearchParams({ text: words(), url: landing });
  $("to-threads").href = "https://www.threads.com/intent/post?" + new URLSearchParams({ text });
  $("to-line").href = "https://line.me/R/share?" + new URLSearchParams({ text });
  $("posts").hidden = false; $("state").scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" });
}
$("share").onclick = $("share2").onclick = () => share(false);
$("only").onclick = () => share(true);
$("open-app").hidden = !/iPhone|iPod|iPad/.test(navigator.userAgent);
if (location.hash === "#f") $("store").href = $("store").href.replace("gacha26_label", "gacha26_label_friend");
addEventListener("pagehide", () => { photo = null; });
