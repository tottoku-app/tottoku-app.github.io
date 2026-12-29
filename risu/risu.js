// 見せる → リスが見る → 判定とひとこと → たまに缶が動く → あけるとオマケ → シェアすると、缶をもう1回
"use strict";
const $ = id => document.getElementById(id);
const ctx = id => $(id).getContext("2d");
const LOOKS = ["じーっ", "くんくん", "ふむ", "んー", "ほう", "じーっ"];

// だれかを傷つけるかもしれない場面では、AIの文を使わず、人が書いた言葉だけを出す
const WORDS = {
  "人": ["人は、みんな／とっとく", "リスは、人を／すてません", "缶より、／となりがいい", "来年も、／よろしくね", "だれひとり、／すてません"],
  "静かに": ["いちばん上に、／とっとく", "来年も、／そばに", "だいじに、／とっとく", "缶のまんなか、／あけてある"],
  "手紙": ["読まずに、／とっとく", "中身は聞かずに、／とっとく"],
  "個人": ["リスは、口が／かたいです", "見なかった／ことにします", "ここだけの話に／しておきます"],
  "発信": ["リスは、そっと／しておきます", "これは、リスが／決めません"],
  "確認": ["わかる人に、／聞いてみて"],
  "とっとく": ["缶の席、／あけといた", "リスが、／ひと目ぼれした"],
  "すてる": ["ここまで、／ありがとう", "あとは、／リスにまかせて"],
  "家宝": ["床の間、／あけといて", "桐の箱、／買っといて", "孫の孫まで、／よろしく", "末代まで、／よろしく", "国宝より先に、／うちの宝"],
  "家宝の子": ["家の宝です、／以上", "末代まで、／じまんします"],
  "でも": ["席は、／あけてあった", "それは、／知らなかった", "いちばん上に、／入れとくね", "特等席、／どうぞ"],
};
const HOLD = ["個人", "確認", "発信"], QUIET = [...HOLD, "静かに", "手紙"]; // QUIET では、缶もシールも出さない
// AIの文に混ざっていたら使わない言葉
const HURT = /汚|よごれ|きたな|古[いびく]|ぼろ|ボロ|壊|こわれ|欠け|ごみ|ゴミ|くさい|臭|太(?!陽|鼓)|デブ|でぶ|痩|ハゲ|はげ(?!ま|む|み)|老|年寄|死|亡|遺|葬|病|貧|安物|下手|へた|負け|失敗|ばか|バカ|馬鹿|あほ|アホ|きも[いち]|キモ|嫌|無駄|いらな|用済|手遅れ|寝て|起きな|動かな|地震|津波|震災|災害|台風|洪水|火事|事故|戦争|被害/;
const ASK = /(さん|先生|家族|の人).*(聞|に$|へ$)/; // 「確認」のひとことは、だれに聞くかが書いてある時だけ使う

const EXAMPLES = [
  { photo: "ex-1.webp", verdict: "すてる", line: "6つとも、／定時で帰った", seal: "功労賞" },
  { photo: "ex-2.webp", verdict: "とっとく", line: "黄身同士、／ちらちら見てくる" },
  { photo: "ex-3.webp", verdict: "とっとく", line: "ペンだけ、／作戦会議中", seal: "皆勤賞" },
];
const SPOTS = [{ x: 822, y: 238, turn: .16 }, { x: 250, y: 226, turn: -.13 }]; // 2枚目は、シェアのあとのシール
const APP = "https://apps.apple.com/redeem?ctx=offercodes&id=6839922621&code=";
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const wait = ms => new Promise(r => setTimeout(r, calm.matches ? Math.min(ms, 200) : ms));
const any = a => a[Math.floor(Math.random() * a.length)];
const phone = () => $("phone")?.value || (/Android/i.test(navigator.userAgent) ? "Android" : /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent) ? "iPhone" : "PC");
const fonts = Promise.all([document.fonts.load(`90px ${DELA}`, "すてる年"), document.fonts.load(`700 31px ${ZEN}`, "リスが決める")]).catch(() => {});
const BUTTONS = ["open", "claim", "gift", "post", "send", "perk", "nets", "tools", "again", "picks", "app"];
let turn = 0;     // 進むたびに増やす。古い動きは、ここが変わっていたら止まる
let now = null;   // いまの1枚

function move(el, frames, ms, easing = "ease-out") {
  return calm.matches ? Promise.resolve() : el.animate(frames, { duration: ms, easing }).finished.catch(() => {});
}
const say = text => { $("say").textContent = text; };
const show = (id, on = true) => { $(id).hidden = !on; };
const only = (...ids) => BUTTONS.forEach(id => show(id, ids.includes(id)));
function layer(id, parts, it) {
  const c = ctx(id);
  c.clearRect(0, 0, W, H);
  if (parts) drawCard(c, it, parts);
}
function clear(it) {
  for (const id of ["done", "rays", "gata"]) show(id, false);
  document.querySelectorAll(".seal").forEach(el => el.remove());
  document.body.dataset.shape = "";
  layer("line"); layer("verdict");
  $("risu").className = "";
  layer("under", "photo floor", it);
}
function apart(it) { // 焼きつけた1枚を、動かせる部品に戻す
  layer("under", "photo floor", it); layer("line", "line", it); layer("verdict", "verdict", it);
  document.body.dataset.shape = ""; show("done", false);
}

async function slam(name) { // 判定の札を、上からたたきつける
  layer("verdict", "verdict", { verdict: name });
  $("verdict").style.transformOrigin = "28% 66%";
  await move($("verdict"), [{ transform: "scale(2.6)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], 190, "cubic-bezier(.5,0,1,.6)");
  move($("stage"), [{ transform: "none" }, { transform: "translateY(5px) rotate(-.6deg)" }, { transform: "translateY(-2px) rotate(.3deg)" }, { transform: "none" }], 190);
}
async function speak(text) {
  layer("line", "line", { line: text });
  await move($("line"), [{ opacity: 0, transform: "translateY(2%)" }, { opacity: 1, transform: "none" }], 180);
}
async function swap(name, line) { // 札が飛んで、別の札に変わる
  layer("line");
  await move($("verdict"), [{ transform: "none", opacity: 1 }, { transform: "translate(-30%,-14%) rotate(-32deg)", opacity: 0 }], 260, "ease-in");
  Object.assign(now, { verdict: name, line });
  await slam(name); await wait(300); await speak(line);
}
function place(s) {
  s.el.style.left = `${s.x / W * 100}%`; s.el.style.top = `${s.y / H * 100}%`; s.el.style.rotate = `${s.turn}rad`;
}
async function stick(s) { // 缶から飛び出して、写真に貼りつく
  const el = s.el = sheet(SEAL, SEAL), c = el.getContext("2d"), wide = $("stage").clientWidth / W;
  c.translate(SEAL / 2, SEAL / 2); drawSeal(c, s.name);
  el.className = "seal"; el.onpointerdown = e => drag(e, s); place(s); $("stage").append(el);
  const dx = (RISU_AT.x + 245 - s.x) * wide, dy = (RISU_AT.y + 170 - s.y) * wide;
  await move(el, [
    { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(-260deg)` },
    { transform: `translate(${dx * .4}px, ${dy * .1 - 40}px) scale(1.5) rotate(-60deg)`, offset: .62 },
    { transform: "scale(1.42) rotate(8deg)", offset: .8 },
    { transform: "scale(.94)", offset: .92 }, { transform: "none" }], 720, "ease-in-out");
}
function drag(e, s) { // シールは指で動かせる。離した所で、シェア用の1枚も描き直す
  if (document.body.dataset.at !== "done" || !now?.seals.includes(s)) return;
  e.preventDefault();
  const k = W / $("stage").clientWidth, from = { x: e.clientX - s.x / k, y: e.clientY - s.y / k };
  apart(now); s.el.setPointerCapture(e.pointerId);
  s.el.onpointermove = m => {
    s.x = Math.max(60, Math.min(W - 60, (m.clientX - from.x) * k));
    s.y = Math.max(60, Math.min(H - 60, (m.clientY - from.y) * k));
    place(s);
  };
  s.el.onpointerup = s.el.onpointercancel = () => { s.el.onpointermove = s.el.onpointerup = s.el.onpointercancel = null; bake(); };
}

// 始めの画面：本当にAIが返した3つの例を、同じ動きで見せる
async function demo() {
  const t = ++turn, risu = $("risu");
  await Promise.all([fonts, risu.decode().catch(() => {})]);
  for (let i = 0; t === turn; i = (i + 1) % EXAMPLES.length) {
    const e = EXAMPLES[i];
    e.image ??= await load(e.photo);
    if (t !== turn) return;
    clear({ photo: e.image });
    if (calm.matches) { layer("line", "line", e); layer("verdict", "verdict", e); return; }
    speak(LOOKS[0]); risu.className = "look"; await wait(900); if (t !== turn) return;
    risu.className = ""; layer("line"); await slam(e.verdict); if (t !== turn) return;
    await wait(180); if (t !== turn) return;
    await speak(e.line); await wait(700); if (t !== turn) return;
    if (e.seal) await stick({ name: e.seal, ...SPOTS[0] });
    await wait(2300);
  }
}
async function load(src) { const i = new Image(); i.src = src; await i.decode(); return i; }

async function open(file) { // 大きすぎる写真は縮めてから持つ。元のファイルはどこにも残さない
  const url = URL.createObjectURL(file);
  try {
    const i = await load(url), k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight));
    const c = sheet(Math.max(1, Math.round(i.naturalWidth * k)), Math.max(1, Math.round(i.naturalHeight * k)));
    c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
    return c;
  } finally { URL.revokeObjectURL(url); }
}
function small(photo) { // AIに渡すのは、長い辺768pxのJPEGだけ（位置情報なども消える）
  const k = Math.min(1, 768 / Math.max(photo.width, photo.height)), c = sheet(Math.round(photo.width * k), Math.round(photo.height * k));
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(photo, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, "image/jpeg", .82));
}

function settle(a) { // AIの返事を、出してよい形に決める
  const g = a.group, quiet = QUIET.includes(g), alive = g === "人" || g === "動物";
  if (g === "見せられない") throw { say: "この画像は、リスには見せられません。\n別の写真かスクショでどうぞ。", stop: true };
  const verdict = HOLD.includes(g) ? "ほりゅう" : (g === "物" || g === "画面") && a.verdict === "すてる" ? "すてる" : "とっとく";
  let line = g === "確認" || !WORDS[g] ? a.line : any(WORDS[g]);
  if (!line || HURT.test(line.replace("病院", "")) || g === "確認" && !ASK.test(line.replace("／", ""))) line = any(WORDS[g] ?? WORDS[verdict]);
  const names = Object.keys(SEALS).filter(n => n !== "金のどんぐり" && (!alive || SEALS[n].people));
  return { group: g, verdict, line, alive, blur: a.hide || ["個人", "手紙", "発信"].includes(g), seals: [],
    seal: names.includes(a.seal) ? a.seal : any(names), names, extra: quiet ? null : a.extra, bonus: quiet ? null : a.bonus, code: a.code };
}

async function look(photo) {
  const t = ++turn, risu = $("risu");
  if (now?.url) URL.revokeObjectURL(now.url);
  $("done").removeAttribute("src");
  $("post-text").value = "";
  for (const id of ["x", "threads", "line-app", "facebook", "save"]) $(id).removeAttribute("href");
  now = { photo, risu, seals: [] };
  document.body.dataset.at = "look"; only(); say("リスが見ています"); scrollTo({ top: 0 });
  await fonts; if (t !== turn) return;
  clear(now); risu.className = "look";
  let going = true, got;
  (async () => { for (let i = 0; going && t === turn; i++) { speak(LOOKS[i % LOOKS.length]); await wait(1300); } })();
  const from = performance.now();
  try { got = settle(await ask(await small(photo))); }
  catch (e) {
    going = false; if (t !== turn) return;
    risu.className = ""; layer("line"); await speak(e?.rest ? "また、／あした" : e?.stop ? "別のを、／見せて" : "もう1回、／見せて");
    document.body.dataset.at = "done"; say(e?.say || "リスが答えられませんでした。");
    only("picks", "again", ...(e?.stop || e?.rest ? [] : ["open"])); $("again").textContent = "別の画像を見せる"; small2();
    $("open").textContent = "同じ画像で、もう1回"; $("open").onclick = () => look(photo); return;
  }
  await wait(900 - (performance.now() - from)); // 早すぎると、見てもらった気がしない
  going = false; if (t !== turn) return;
  risu.className = ""; layer("line"); Object.assign(now, got);
  if (now.blur) layer("under", "photo floor", now);
  await slam(now.verdict); await wait(260); if (t !== turn) return;
  await speak(now.line); await wait(350); if (t !== turn) return;
  document.body.dataset.at = "done"; $("again").textContent = "もう1枚、見せる";
  if (now.extra) { await wait(500); if (t === turn) shake(t, now.extra, "缶が、なんか動いてる。"); return; }
  finish(now.blur ? "中身が見えないように、\nぼかしました。" : now.group === "人" ? "人が写っている画像は、\n本人に聞いてからシェアしてね。" : "");
}

function shake(t, extra, text) { // オマケ：缶が動いて、あけるまで中身は分からない
  scrollTo({ top: 0, behavior: "smooth" });
  $("risu").className = "shake"; show("gata"); $("gata").className = "shake";
  only("open"); say(text); $("open").textContent = "缶をあける";
  $("open").onclick = () => t === turn && opened(t, extra);
}
async function opened(t, extra) {
  const risu = $("risu");
  only(); show("gata", false); risu.className = ""; say("");
  await move(risu, [{ transform: "none" }, { transform: "scale(1.12,.8)" }, { transform: "translateY(-22%) scale(.94,1.1)" }, { transform: "none" }], 420);
  if (t !== turn) return;
  if (extra === "家宝" && now.verdict !== "家宝") {
    await speak("……まって。"); await wait(900); if (t !== turn) return;
    await swap("家宝", any(WORDS[now.alive ? "家宝の子" : "家宝"])); if (t !== turn) return;
    return finish("めったに出ない「家宝」です。");
  }
  const gold = extra === "金のどんぐり", used = now.seals.map(s => s.name);
  const s = { name: gold ? extra : used.includes(now.seal) ? any(now.names.filter(n => !used.includes(n))) : now.seal, ...SPOTS[now.seals.length % 2] };
  now.seals.push(s);
  await stick(s); if (t !== turn) return;
  if (!gold) return finish(`オマケは「${s.name}」のシール。\n指で、好きな所に動かせます。`);
  now.gold = true; if (now.code) ticket(now.code); shine(t, s);
  finish(phone() === "Android" ? "金のどんぐり！ 1か月無料です。\nAndroid版は、いま準備中です。\niPhoneの人に、あげられます。" : "金のどんぐり！\nとっとく＋が、1か月無料です。");
}
async function shine(t, { x, y }) { // 金の線は、金のどんぐりの時だけ
  if (calm.matches) return;
  const c = ctx("rays"), from = performance.now();
  show("rays");
  while (t === turn && performance.now() - from < 1500) {
    const p = (performance.now() - from) / 1500;
    c.clearRect(0, 0, W, H); c.strokeStyle = INK.gold; c.lineCap = "round"; c.globalAlpha = 1 - p * p;
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * 2 * i / 26, near = 200 + 420 * p, far = near + (i % 2 ? 70 : 150) * (1 - p * .5);
      c.lineWidth = i % 2 ? 9 : 14; c.beginPath(); c.moveTo(x + Math.cos(a) * near, y + Math.sin(a) * near); c.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far); c.stroke();
    }
    await new Promise(requestAnimationFrame);
  }
  show("rays", false);
}

const ticket = code => { try { return code === undefined ? localStorage.don : code ? localStorage.don = code : localStorage.removeItem("don"); } catch { return null; } };

const small2 = () => { $("take").textContent = "撮る"; $("pick").textContent = "選ぶ"; };
async function finish(text) {
  const it = now;
  await bake();
  if (it !== now) return;
  small2();
  only("post", "tools", "again", "picks", "app", ...(TRIAL ? [] : ["nets"]), ...(now.bonus ? ["perk"] : []), ...(now.gold ? ["gift", ...(phone() === "Android" ? [] : ["claim"])] : []));
  show("keep", now.verdict === "すてる");
  $("blur").textContent = now.blur ? "ぼかさない" : "ぼかす";
  $("tall").textContent = "縦長にする";
  say(text || "");
  $("post-text").value = it.draft ?? caption(it);
  updatePost();
}
async function bake() { // 画面と同じ1枚と、縦長の1枚を、シェア用のJPEGにする
  const it = now, tall = document.body.dataset.shape === "tall";
  const c = sheet(W, tall ? TALL : H);
  // 連続でぼかしや形を変えた時、古い画像の送信と遅れて終わった描画を防ぐ
  const revision = it.revision = (it.revision || 0) + 1;
  it.file = null; $("send").disabled = true; $("save").removeAttribute("href");
  (tall ? drawTall : drawCard)(c.getContext("2d"), it);
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", .92));
  if (it !== now || revision !== it.revision) return;
  if (it.url) URL.revokeObjectURL(it.url);
  if (!blob) { show("done", false); show("save", false); say("画像を作れませんでした。"); return; }
  it.url = URL.createObjectURL(blob);
  $("done").src = it.url;
  await $("done").decode().catch(() => {});
  if (it !== now || revision !== it.revision) return;
  it.file = new File([blob], "tottoku-suteru.jpg", { type: "image/jpeg" });
  $("save").href = it.url; show("save");
  if (!$("post").hidden) shareMode();
  $("done").alt = `リスの判定は「${it.verdict}」。${it.line.replace("／", "")}`;
  show("done");
  return true;
}

$("blur").onclick = () => { now.blur = !now.blur; $("blur").textContent = now.blur ? "ぼかさない" : "ぼかす"; bake(); };
$("tall").onclick = async () => {
  const tall = document.body.dataset.shape !== "tall";
  document.body.dataset.shape = tall ? "tall" : ""; $("tall").textContent = tall ? "もとの形" : "縦長にする";
  if (!await bake()) return;
  say(tall ? "ストーリーズやTikTokに、\nちょうどいい縦長です。" : "X・Instagram・LINE・Threadsに、\nちょうどいい形です。");
};
$("keep").onclick = async () => { // 決めるのは人。「すてる」と言われても、とっとける
  const t = turn; count("keep");
  apart(now); only(); say(""); scrollTo({ top: 0, behavior: "smooth" });
  await swap("とっとく", any(WORDS["でも"])); if (t !== turn) return;
  finish("はい。とっとくに変えました。");
};
// 画像の中のひとことと判定から、端末で下書きを作る。贈り物のURLや写真のファイル名は使わない。
function caption(it) {
  const verdict = it.verdict === "家宝" ? "AIのリスに「家宝」認定された。"
    : it.verdict === "ほりゅう" ? "AIのリスも、これは「ほりゅう」。"
    : "AIのリスは「" + it.verdict + "」派。";
  return ["「" + it.line.replaceAll("／", "") + "」", verdict, "#とっとくすてる", HOME].filter(Boolean).join("\n");
}

const draft = $("post-text");
function sizePost() {
  if ($("post").hidden) return;
  draft.style.height = "auto";
  draft.style.height = draft.scrollHeight + "px";
}
window.addEventListener("resize", sizePost);

function shareMode() {
  const hasText = !!draft.value.trim();
  let files = false;
  try { files = !!now.file && !!navigator.canShare?.({ files: [now.file] }); } catch {}
  now.sendFile = files;
  show("send", TRIAL || (typeof navigator.share === "function" && (files || hasText)));
  $("send").disabled = !now.file || !!now.sharing;
  $("send").textContent = !hasText ? "画像だけシェア" : files || TRIAL ? "画像と投稿文をシェア" : "投稿文をシェア";
}

function updatePost() {
  const text = draft.value, edited = text !== caption(now), hasText = !!text.trim();
  // オマケや判定変更時は手書きの文を優先。初期文のままなら新しい結果に合わせる。
  now.draft = edited ? text : null;
  show("reset-post", edited); show("editable", !edited);
  $("post-note").textContent = "";
  $("copy-post").disabled = !hasText;
  sizePost(); shareMode();
  if (TRIAL) return;
  show("intents", hasText); show("attach", hasText);
  const targets = { x: "https://x.com/intent/post", threads: "https://www.threads.com/intent/post", "line-app": "https://line.me/R/share" };
  const query = "?text=" + encodeURIComponent(text);
  for (const [id, target] of Object.entries(targets)) {
    if (hasText) $(id).href = target + query;
    else $(id).removeAttribute("href");
  }
  $("facebook").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(HOME);
}
draft.oninput = updatePost;
$("reset-post").onclick = () => { draft.value = caption(now); updatePost(); };
$("copy-post").onclick = async () => {
  const it = now, text = draft.value;
  if (!text.trim()) return;
  try {
    await navigator.clipboard.writeText(text);
    if (it === now && draft.value === text) $("post-note").textContent = "コピーしました。投稿欄に貼り付けてね。";
  } catch {
    if (it !== now || draft.value !== text) return;
    draft.focus(); draft.select(); draft.setSelectionRange(0, text.length);
    $("post-note").textContent = "選択した投稿文を長押ししてコピーしてね。";
  }
};
for (const id of ["x", "threads", "line-app", "facebook"]) {
  $(id).onclick = () => { if ($(id).hasAttribute("href")) setTimeout(shared, 600, now); };
}
$("send").onclick = async () => {
  const it = now, text = draft.value;
  if (!it.file || it.sharing) return;
  it.sharing = true; $("send").disabled = true; $("post-note").textContent = "";
  try {
    if (TRIAL && !it.sendFile) {
      say("見本なので、シェアしたことにします。"); await wait(1600);
    } else {
      const data = text.trim() ? { text } : {};
      if (it.sendFile) data.files = [it.file];
      await navigator.share(data);
    }
    shared(it);
  } catch (e) {
    if (it === now && e?.name !== "AbortError") {
      $("post-note").textContent = text.trim() ? "共有できませんでした。投稿文をコピーして画像を添付してね。" : "画像を長押しして保存してね。";
    }
  } finally {
    it.sharing = false;
    if (it === now && !$("post").hidden) shareMode();
  }
};
function shared(it) { // シェアのお礼。缶がもう1回動いて、かならず何か出る
  if (it !== now || $("post").hidden) return;
  count("share");
  if (!it.bonus) return;
  const extra = it.bonus; it.bonus = null;
  apart(it); shake(turn, extra, "シェア、ありがとう。\n缶が、また動いてる。");
}

// 金のどんぐり：自分で受けとるか、iPhoneの人にあげる
$("claim").onclick = () => {
  if (!now.code) return say("見本なので、ここまでです。\n本番では、App Storeで受けとれます。");
  count("claim"); ticket(null); location.assign(APP + now.code);
};
$("gift").onclick = async () => {
  if (!now.code) return got(""); // お試しページでは、もらった人の画面を見せる
  const text = `金のどんぐりが当たったので、あげます。\niPhoneアプリ「とっとく」の＋が、1か月無料になります。\n${HOME}?d=${now.code}`;
  try { await navigator.share({ text }); }
  catch (e) { if (e.name === "AbortError") return; await navigator.clipboard.writeText(text); say("文とリンクをコピーしました。\nLINEなどに貼ってください。"); }
  count("gift"); ticket(null);
};
async function got(code, mine) { // もらった人の画面と、前に当たった券を持っている人の画面
  const t = ++turn, android = phone() === "Android";
  await fonts; if (t !== turn) return;
  now = { photo: acornPhoto(), risu: $("risu"), seals: [], code, verdict: "とっとく", line: mine ? "まだ缶に、／入ってます" : "友だちから、／届きました" };
  document.body.dataset.at = "done"; clear(now); only();
  await slam("とっとく"); await speak(now.line); if (t !== turn) return;
  say(android ? "iPhoneアプリ「とっとく」の＋が、\n1か月無料です。\nAndroid版は、いま準備中です。" : "iPhoneアプリ「とっとく」の＋が、\n1か月無料です。");
  only(...(android ? [] : ["claim"]), ...(android || mine ? ["gift"] : []), "again", "picks"); $("again").textContent = "リスに、なにか見せる"; small2();
}

$("take").onclick = () => $("cam").click();
$("pick").onclick = () => $("lib").click();
$("cam").onchange = $("lib").onchange = async e => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try { await look(await open(file)); }
  catch { say("この画像は開けませんでした。\n別の画像で試してください。"); }
};
if (phone() === "Android") { $("app").removeAttribute("href"); $("appnote").textContent = "iPhoneアプリ「とっとく」\nAndroid版は、準備中です。"; }
$("app").onclick = () => count("app");
count("open");
const gifted = new URLSearchParams(location.search).get("d"), held = ticket(), code = gifted || held || "";
/^[A-Za-z0-9]{6,64}$/.test(code) ? got(code, code === held) : demo();
