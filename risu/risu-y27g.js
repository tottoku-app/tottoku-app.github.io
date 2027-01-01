// 見せる → リスが見る → 判定とひとこと → たまに缶が動く → あけるとオマケ → シェアすると、缶をもう1回
"use strict";
const $ = id => document.getElementById(id);
const ctx = id => $(id).getContext("2d");
const LOOKS = ["じーっ", "くんくん", "ふむ", "んー", "ほう", "じーっ"];

// 人・手紙などには手書きの文だけを使う。普通の写真では、AIの案が重なった時のために用意する。
const WORDS = {
  "人": [
    "人は、みんな／とっとく", "リスは、人を／すてません", "写真の横で／リスもにっこり",
    "今日は、／この一枚に一票", "この一枚は／しまわず飾ろう", "リスも、端に／まぜてほしい",
    "この一枚に／小さく拍手", "缶を開けたら／ごあいさつ", "リス、思わず／手を振った",
    "この一枚、／両手でどうぞ", "リスの席なら／ゆずるよ", "この一枚には／花まるを",
  ],
  "静かに": [
    "いちばん上に、／とっとく", "そっと、／ここに", "だいじに、／とっとく",
    "言葉を添えずに／そっと", "急がず、／ゆっくりで", "ここに、／場所をあけたよ",
    "このまま、／そっと", "ふたは、／静かにしめるね", "言葉は、／少しだけで",
  ],
  "手紙": [
    "一通ずつ、／そっとしまうね", "中身は聞かずに／そっと", "お返事は、／あなたにお任せ",
    "封は、／そのままで", "折り目を／増やさないように", "大切な一通、／そっと置くね",
    "ここからは、／あなたの時間", "この先は、／あなたに任せるね", "一文字も／こぼさずに",
  ],
  "個人": [
    "リスは、口が／かたいです", "しっぽの陰に／かくれておくね", "ここは、／ひとりでどうぞ",
    "リス、ここで／後ろを向きます", "耳を、／しまいました", "ここは、／リスも席を外すね",
    "しっぽでそっと／目かくし", "続きは、／あなただけで", "ここからは／リスも入室禁止",
  ],
  "発信": [
    "リスは、そっと／しておきます", "これは、リスが／決めません", "ここは、／聞く側にまわる",
    "リスの判定は／ひと休み", "ここで一度、／手を止めます", "すぐ決めずに／ひと呼吸",
    "この話は、／そっと置くね", "お返事の前に、／お茶にしよう", "ハンコは／ひとまずしまうね",
  ],
  "確認": [
    "わかる人に、／聞いてみて", "詳しい人に／聞いてみよう", "決める前に、／詳しい人に聞こう",
  ],
  "とっとく": [
    "缶の席、／あけといた", "リスが、／ひと目ぼれした", "ふたを開けたら／先に来てた",
    "缶のほうから／手が挙がった", "これは、／窓側の席で", "リスの分の席、／どうぞ",
    "入居届、／もう届いてる", "缶の中で／拍手が起きた", "どんぐりが／一歩つめた",
    "缶に、／表札をつけよう", "旅の荷物に／先に入れた", "ふたの裏にも／席つくっとくね",
  ],
  "すてる": [
    "ここまで、／ありがとう", "あとは、／リスにまかせて", "本日の係は／ここまでです",
    "おつかれさま、／お茶どうぞ", "ここでいったん／一本締め", "出口でリスが／拍手してる",
    "お見送りは／リスの担当", "帰り道は、／リスと一緒に", "今日はここで／お開きです",
    "帰りの支度、／手伝うよ", "帰りの切符、／用意しました", "リス一同、／起立してお礼",
  ],
  "食べ物": [
    "リス、思わず／箸を出した", "写真なのに、／席に着いた", "リスの分の／小皿も出した",
    "缶を開けたら／お腹が鳴った", "ひと口の幅を／考えてる", "見返すたびに／いただきます",
    "次の一食目、／立候補です", "おやつの時間を／早めました", "リス、ここで／おしぼりを要求",
    "写真の前に／お茶を置いた", "しっぽまで／食卓についた", "おかわりは／もう一枚",
  ],
  "動物": [
    "リス、そっと／席をつめた", "この一枚、／撮影係に拍手", "カメラの横で／リスも整列",
    "この一枚に／どんぐり一票", "しっぽでそっと／ごあいさつ", "リス、ここで／声を小さくした",
    "写真の端で／名刺を渡したい", "席は、／お好きなところへ", "缶のふたまで／ほほえんでる",
    "この一枚、／缶の表紙に", "リスの自己紹介／練習してきた", "どんぐり持って／ごあいさつへ",
  ],
  "場所": [
    "リス、先に／靴をはきました", "写真の中に／寄り道したい", "代わりにリスが／下見に行きたい",
    "缶の窓から／この景色がいい", "リスの地図に／丸がついた", "行き先だけ／先に決まった",
    "この先、／寄り道の予感", "リスの足が／先に出発した", "ここで、／深呼吸ひとつ",
    "次の休みに／丸をつけた", "地図の上で／待ち合わせよう", "ここで一枚、／リスも撮りたい",
  ],
  "画面": [
    "リスの指が／ここで止まった", "画面の端に／しおりを一枚", "缶の中から／タップしてる",
    "一枚だけ、／別の窓にどうぞ", "ここ、あとで／また開きたい", "指が戻って／二度見してる",
    "スクロールは／ここでひと休み", "画面に挟める／しおりがほしい", "画面の奥に／席がひとつある",
    "リスの指が／画面に届かない",
  ],
  "家宝": [
    "床の間、／あけといて", "桐の箱、／買っといて", "孫の孫まで、／よろしく",
    "国宝より先に、／うちの宝", "缶ごと、／額に入れよう", "リス、／白い手袋にした",
    "これを見る日は／祝日にします", "うちの博物館、／本日開館", "ふたを開ける前／一礼します",
    "家宝の箱に／入れる箱もいる", "展示は一日／一組までです", "家の歴史、／ここで一ページ",
  ],
  "家宝の子": [
    "家の宝です、／以上", "末代まで、／じまんします", "リス、／両手で拍手です",
    "額縁を、／選んでおきます", "一枚目から／表紙に決定", "この一枚で／展覧会ひらこう",
    "うちの特等席、／こちらです", "拍手の音で／缶がゆれてる", "リスの勲章も／お付けします",
    "この一枚には／金のしおり",
  ],
  "でも": [
    "席は、／あけてあった", "それは、／知らなかった", "いちばん上に、／入れとくね",
    "特等席、／どうぞ", "ハンコ、／押し直しました", "おかえり、／缶はこっちです",
    "決めるのは／やっぱりあなた", "リス、ここで／一票変えます", "了解、ふたは／まだ開いてる",
    "では、／どんぐりの隣へ",
  ],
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
const PITCH = { "食べ物": "レシピの投稿もスクショも、\n食材で探せます。", "場所": "行きたいお店の投稿も、\n店名で探せます。", "画面": "スクショから読み取れた\n言葉で、探せます。" };
const PITCH_ANY = $("pitch").textContent; // それ以外の時
const SPOTS = [{ x: 822, y: 238, turn: .16 }, { x: 250, y: 226, turn: -.13 }]; // 2枚目は、シェアのあとのシール
const APP = "apps.apple.com/redeem?ctx=offercodes&id=6839922621&code=";
// XやInstagramなど、アプリの中のブラウザーでは、Appleのページから先へ移るのを止められて、真っ白のまま残ることがある。そこでは、App Storeをじかに開く
const INSIDE = /iPhone|iPad|iPod/.test(navigator.userAgent) && (!/Safari\//.test(navigator.userAgent) || /Twitter|Line\/|FBA[NV]|Instagram|Barcelona|BytedanceWebview|musical_ly/.test(navigator.userAgent));
// iPhoneのXの中では、App Storeへ移れない（2026-12-31、押した10回で移れたのは0回）。Safariで開きなおしてもらう
const IN_X = INSIDE && (/Twitter/.test(navigator.userAgent) || /^x_/.test(RISU_SOURCE));
const redeem = (code, direct) => (direct ? "itms-apps://" : "https://") + APP + code;
const mineUrl = code => `${location.pathname}?d=${code}&me=1&from=${RISU_SOURCE}`; // Safariで開きなおしても、券がそのまま付いていく
const safari = code => `x-safari-https://${location.host}${mineUrl(code)}`; // XからはApp Storeへ移れないので、Safariで開く。開けない時は、手順を出す
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const wait = ms => new Promise(r => setTimeout(r, calm.matches ? Math.min(ms, 200) : ms));
const any = a => a[Math.floor(Math.random() * a.length)];
const phone = () => $("phone")?.value || (/Android/i.test(navigator.userAgent) ? "Android" : /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent) ? "iPhone" : "PC");
const fonts = Promise.all([document.fonts.load(`90px ${DELA}`, "すてる年"), document.fonts.load(`700 31px ${ZEN}`, "リスが決める")]).catch(() => {});
const BUTTONS = ["open", "claim", "gift", "used", "out", "hand", "x", "x-note", "perk", "mini", "post", "send", "nets", "tools", "again", "picks", "app"];
let turn = 0;     // 進むたびに増やす。古い動きは、ここが変わっていたら止まる
let now = null;   // いまの1枚

function move(el, frames, ms, easing = "ease-out") {
  return calm.matches ? Promise.resolve() : el.animate(frames, { duration: ms, easing }).finished.catch(() => {});
}
const say = text => { $("say").textContent = text; };
const show = (id, on = true) => {
  $(id).hidden = !on;
  if (id === "claim") { // 何のアプリかと「更新日」の説明は、受けとるボタンといっしょに
    for (const more of ["prize", "until"]) $(more).hidden = !on;
    if (on && now?.code) $("claim").href = IN_X ? safari(now.code) : redeem(now.code, INSIDE); else $("claim").removeAttribute("href");
  }
  if (id === "hand" && on) { $("code").textContent = now.code; $("copy-code").textContent = "コードをコピー"; }
};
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
  if (document.body.dataset.at !== "done" || !now?.seals.includes(s) || !now.file || now.sharing || now.copying || $("post").hidden) return;
  e.preventDefault();
  const k = W / $("stage").clientWidth, from = { x: e.clientX - s.x / k, y: e.clientY - s.y / k };
  const it = now;
  s.el.setPointerCapture(e.pointerId);
  it.dragging = true; invalidateImage(it); apart(it);
  s.el.onpointermove = m => {
    s.x = Math.max(60, Math.min(W - 60, (m.clientX - from.x) * k));
    s.y = Math.max(60, Math.min(H - 60, (m.clientY - from.y) * k));
    place(s);
  };
  s.el.onpointerup = s.el.onpointercancel = s.el.onlostpointercapture = () => {
    s.el.onpointermove = s.el.onpointerup = s.el.onpointercancel = s.el.onlostpointercapture = null;
    it.dragging = false;
    if (it === now) bake();
  };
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

// このページを開いている間だけ。写真・個人の識別子・編集された投稿文は使わない。
const recentLines = [];
function lineKey(line) {
  return line.normalize("NFKC").replace(/[\s、。!?,.…「」『』・/〜~]/g, "").replace(/([てで])いる/g, "$1る");
}
function freshLine(pool, candidates = []) {
  const fresh = line => {
    const key = lineKey(line);
    // 主語を入れ替えただけのオチも続けない。
    return !recentLines.some(prev => prev === key || (key.length >= 6 && prev.slice(-6) === key.slice(-6)));
  };
  const options = pool.filter(fresh);
  const line = candidates.find(fresh) || any(options.length ? options : pool.filter(s => lineKey(s) !== recentLines[0]));
  recentLines.unshift(lineKey(line));
  if (recentLines.length > 8) recentLines.pop();
  return line;
}
function chooseLine(a, verdict) {
  const g = a.group;
  if (g === "人" || (QUIET.includes(g) && g !== "確認")) return freshLine(WORDS[g]);
  const safe = s => {
    if (typeof s !== "string" || !s.trim()) return false;
    const text = s.normalize("NFKC");
    if (/[\r\n@#]|https?:/i.test(text) || text.replace(/\D/g, "").length >= 6) return false;
    const key = lineKey(s);
    if (!key || HURT.test(g === "確認" ? key.replace("病院", "") : key)) return false;
    if (g === "確認") return ASK.test(key);
    if (g === "動物" && /もう|最後|眠っ|寝る/.test(key)) return false;
    const rows = s.split("／");
    return rows.length <= 2 && rows.join("").length <= 14 && (rows.length === 1 || rows.every(row => row.trim() && row.length <= 8));
  };
  // 相談先が正しければ、同じ案内でも残す。別案や冗談に置き換えない。
  if (g === "確認") return safe(a.line) ? a.line : freshLine(WORDS["確認"]);
  const pool = verdict === "すてる" ? WORDS["すてる"] : Array.isArray(WORDS[g]) ? WORDS[g] : WORDS["とっとく"];
  return freshLine(pool, (a.hide ? [a.line] : [a.line, a.alt]).filter(safe));
}

function settle(a) { // AIの返事を、出してよい形に決める
  const g = a.group, quiet = QUIET.includes(g), alive = g === "人" || g === "動物";
  if (g === "見せられない") throw { say: "この画像は、リスには見せられません。\n別の写真かスクショでどうぞ。", stop: true };
  const verdict = HOLD.includes(g) ? "ほりゅう" : (g === "物" || g === "画面") && a.verdict === "すてる" ? "すてる" : "とっとく";
  const line = chooseLine(a, verdict);
  const names = Object.keys(SEALS).filter(n => n !== "金のどんぐり" && (!alive || SEALS[n].people));
  return { group: g, verdict, line, alive, blur: a.hide || ["個人", "手紙", "発信"].includes(g), seals: [],
    seal: names.includes(a.seal) ? a.seal : any(names), names, extra: quiet ? null : a.extra, bonus: quiet ? null : a.bonus, code: a.code, card: a.card, cardAt: Date.now() };
}

async function look(photo) {
  const t = ++turn, risu = $("risu");
  if (now?.url) URL.revokeObjectURL(now.url);
  $("done").removeAttribute("src");
  $("post-text").value = "";
  $("share-help").open = false;
  $("share-note").textContent = "";
  $("save").removeAttribute("href");
  $("share-thumb").removeAttribute("src");
  now = { photo, risu, seals: [], year: year() }; // 年は、見せた時のもの。あとで縦長にしても変えない
  document.body.dataset.at = "look"; only(); say("リスが見ています"); scrollTo({ top: 0 });
  await fonts; if (t !== turn) return;
  clear(now); risu.className = "look";
  let going = true, got;
  (async () => { for (let i = 0; going && t === turn; i++) { speak(LOOKS[i % LOOKS.length]); await wait(1300); } })();
  const from = performance.now();
  try {
    const answer = await ask(await small(photo));
    if (t !== turn) return;
    got = settle(answer);
  }
  catch (e) {
    going = false; if (t !== turn) return;
    risu.className = ""; layer("line"); await speak(e?.rest ? "また、／あした" : e?.stop ? "別のを、／見せて" : "もう1回、／見せて");
    document.body.dataset.at = "done"; say(e?.say || "リスが答えられませんでした。");
    only("picks", "again", ...(e?.stop || e?.rest ? [] : ["open"])); $("again").textContent = "別の画像を見せる"; small2();
    $("open").textContent = "同じ画像で、もう1回"; $("open").onclick = () => { count("replay"); look(photo); }; return;
  }
  await wait(900 - (performance.now() - from)); // 早すぎると、見てもらった気がしない
  going = false; if (t !== turn) return;
  risu.className = ""; layer("line"); Object.assign(now, got);
  if (now.blur) layer("under", "photo floor", now);
  await slam(now.verdict); await wait(260); if (t !== turn) return;
  await speak(now.line); await wait(350); if (t !== turn) return;
  document.body.dataset.at = "done"; $("again").textContent = "もう1枚、見せる";
  count("seen");
  if (now.extra) { await wait(500); if (t === turn) shake(t, now.extra, "缶が、なんか動いてる。"); return; }
  finish(now.blur ? "中身が見えないように、\nぼかしました。" : now.group === "人" ? "人が写っている画像は、\n本人に聞いてからシェアしてね。" : "");
}

function shake(t, extra, text) { // オマケ：缶が動いて、あけるまで中身は分からない
  scrollTo({ top: 0, behavior: "smooth" });
  $("risu").className = "shake"; show("gata"); $("gata").className = "shake";
  only("open"); say(text); $("open").textContent = "缶をあける";
  $("open").onclick = () => { if (t === turn) { count("tin"); opened(t, extra); } }; // 缶をあけた人の数（ここで帰る人がいるかを見る）
}
async function opened(t, extra) {
  const risu = $("risu");
  only(); show("gata", false); risu.className = ""; say("");
  await move(risu, [{ transform: "none" }, { transform: "scale(1.12,.8)" }, { transform: "translateY(-22%) scale(.94,1.1)" }, { transform: "none" }], 420);
  if (t !== turn) return;
  if (extra === "家宝" && now.verdict !== "家宝") {
    await speak("……まって。"); await wait(900); if (t !== turn) return;
    await swap("家宝", freshLine(WORDS[now.alive ? "家宝の子" : "家宝"])); if (t !== turn) return;
    return finish("めったに出ない「家宝」です。");
  }
  const gold = extra === "金のどんぐり", used = now.seals.map(s => s.name);
  const s = { name: gold ? extra : used.includes(now.seal) ? any(now.names.filter(n => !used.includes(n))) : now.seal, ...SPOTS[now.seals.length % 2] };
  now.seals.push(s);
  await stick(s); if (t !== turn) return;
  if (!gold) return finish(`オマケは「${s.name}」のシール。\n指で、好きな所に動かせます。`);
  now.gold = true; if (now.code) tickets([...tickets(), now.code]); shine(t, s);
  finish(phone() === "Android" ? "金のどんぐり！ 1か月無料です。\nAndroid版は、いま準備中です。\niPhoneの人に、あげられます。" : "金のどんぐり！\niPhoneアプリ「とっとく」の＋が、\n1か月無料です。");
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

// 当たった券は、使うか、あげるまで端末に残す。「!」が付いた券は、App Storeを一度ひらいた物
function tickets(list) {
  try { if (list) localStorage.don = list.join(" "); return (localStorage.don || "").split(" ").filter(Boolean); } catch { return []; }
}
const drop = code => tickets(tickets().filter(t => t.replace("!", "") !== code));

const small2 = () => { $("take").textContent = "撮る"; $("pick").textContent = "選ぶ"; };
async function finish(text) {
  const it = now;
  const baked = await bake();
  if (it !== now || (!baked && !it.failed)) return;
  small2();
  only("post", "tools", "again", "picks", "app", ...(TRIAL ? [] : ["x", "x-note", "nets"]), ...(now.bonus ? ["perk"] : []), ...(now.gold && !now.given ? ["gift", ...(phone() === "Android" ? [] : ["claim"])] : TRIAL || phone() === "Android" ? [] : ["mini"]));
  show("keep", now.verdict === "すてる");
  $("blur").textContent = now.blur ? "ぼかさない" : "ぼかす";
  $("tall").textContent = "縦長にする";
  say(baked ? text || "" : "画像を作れませんでした。");
  $("post-text").value = it.draft ?? caption(it);
  $("pitch").textContent = PITCH[it.group] ?? PITCH_ANY; // 見せた物に合った、アプリの使い方
  updatePost();
}
// 形・ぼかし・シールを変えた瞬間に古い画像へのすべての入口を閉じる。
function invalidateImage(it) {
  it.revision = (it.revision || 0) + 1;
  it.file = it.wide = null; it.failed = false; it.prepared = false;
  show("done", false); $("done").removeAttribute("src");
  if (it.url) { URL.revokeObjectURL(it.url); it.url = null; }
  $("save").removeAttribute("href");
  $("share-thumb").removeAttribute("src"); show("share-thumb", false);
  $("share-note").textContent = "";
  $("share-help").open = false;
  if (!$("post").hidden) shareMode();
}
async function bake() { // 表示・保存・共有には、同じ描画から作ったJPEGを使う。
  const it = now, tall = document.body.dataset.shape === "tall";
  invalidateImage(it);
  const revision = it.revision;
  let blob, wide;
  try {
    const c = sheet(W, tall ? TALL : H);
    (tall ? drawTall : drawCard)(c.getContext("2d"), it);
    blob = await new Promise(r => c.toBlob(r, "image/jpeg", .92));
    if (it !== now || revision !== it.revision) return;
    if (!blob?.size || blob.type !== "image/jpeg") throw new Error("画像が空です");
    it.url = URL.createObjectURL(blob);
    $("done").src = it.url;
    await $("done").decode();
    if (!TRIAL) wide = await wideImage(it).catch(() => null);
  } catch {
    if (it !== now || revision !== it.revision) return;
    it.failed = true;
    show("done", false); show("save", false); say("画像を作れませんでした。");
    if (!$("post").hidden) shareMode();
    return;
  }
  if (it !== now || revision !== it.revision) return;
  it.wide = wide;
  it.file = new File([blob], "tottoku-suteru.jpg", { type: "image/jpeg" });
  $("share-thumb").src = it.url; show("share-thumb");
  if (!$("post").hidden) shareMode();
  $("done").alt = `リスの判定は「${it.verdict}」。${it.line.replace("／", "")}`;
  show("done");
  return true;
}

$("blur").onclick = () => {
  now.blur = !now.blur;
  $("blur").textContent = now.blur ? "ぼかさない" : "ぼかす";
  layer("under", "photo floor", now);
  bake();
};
$("tall").onclick = async () => {
  const tall = document.body.dataset.shape !== "tall";
  document.body.dataset.shape = tall ? "tall" : ""; $("tall").textContent = tall ? "もとの形" : "縦長にする";
  if (!await bake()) return;
  say(tall ? "ストーリーズやTikTokに、\nちょうどいい縦長です。" : "X・Instagram・LINE・Threadsに、\nちょうどいい形です。");
};
$("keep").onclick = async () => { // 決めるのは人。「すてる」と言われても、とっとける
  const t = turn; count("keep");
  apart(now); only(); say(""); scrollTo({ top: 0, behavior: "smooth" });
  await swap("とっとく", freshLine(WORDS["でも"])); if (t !== turn) return;
  finish("はい。とっとくに変えました。");
};
// 画像の中のひとことと判定から、端末で下書きを作る。当たった時は、そのことを先に書く。贈り物のURLや写真のファイル名は使わない。
function caption(it) {
  const won = it.gold ? "金のどんぐりが当たった！\nアプリ「とっとく」の＋が1か月無料！\n" : "";
  const verdict = it.verdict === "家宝" ? "AIのリスに「家宝」認定された。"
    : it.verdict === "ほりゅう" ? "AIのリスも、これは「ほりゅう」。"
    : "AIのリスは「" + it.verdict + "」派。";
  return [won, "「" + it.line.replaceAll("／", "") + "」", verdict, "#とっとく", HOME + "?from=share"].filter(Boolean).join("\n");
}
// Xは、押すと文の入った投稿画面がひらく。リンクから開く投稿画面に画像は渡せないので、その人の1枚を番号のページ（p/番号/）に
// 1日だけ置き、投稿に大きく出るリンクの絵として見せる。Xは番号ごとに絵を覚えるから、絵が変わったら次の番号を使う。
// 初めてのリンクの絵は、投稿画面にはまだ出ず、投稿したあとに出る（2026-12-30、パソコンのXで確認）。
// 番号が無い時だけ、判定ごとの共通の絵（t・s・h・k・g。tools/risu-og.py で作る）にする。
const CARD = { "とっとく": "t", "すてる": "s", "ほりゅう": "h", "家宝": "k" };
const isSent = it => !!it.file && it.sent?.file === it.file;
const canPut = it => !!it.card && !!it.wide && !isSent(it) && Date.now() - it.cardAt < 2 * 3600_000; // 使わない番号は、3時間でほかの人に回る
function xLink(it, text) {
  const page = HOME + (isSent(it) ? "p/" + it.sent.id : canPut(it) ? "p/" + it.card.slice(0, 4) : it.gold ? "g" : CARD[it.verdict]) + "/";
  const own = /https:\/\/tottoku-app\.jp\/risu\/(\?from=share)?/;
  return "https://x.com/intent/tweet?text=" + encodeURIComponent(own.test(text) ? text.replace(own, page) : (text.trimEnd() + "\n" + page).trimStart()); // リンクを消した文でも、画像は出す
}
async function wideImage(it) { // 62KBまでにして、Xの画面に移ったあとも送り終わるようにする
  const full = sheet(WIDE, LOW);
  drawWide(full.getContext("2d"), it);
  // iPhoneは、同じ画質の数でもずっと重い。細かい写真（料理など）でも、必ずどこかで収まるように、小さい方まで用意する
  for (const [size, quality] of [[1, .86], [1, .76], [1, .66], [1, .56], [1, .46], [.9, .46], [.9, .36], [.8, .36], [.7, .32], [.6, .28], [.5, .24], [.4, .2]]) {
    const c = size === 1 ? full : sheet(WIDE * size, LOW * size);
    if (size !== 1) { const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(full, 0, 0, c.width, c.height); }
    const b = await new Promise(r => c.toBlob(r, "image/jpeg", quality));
    if (b?.type === "image/jpeg" && b.size < 62000) return b.arrayBuffer();
  }
}

const draft = $("post-text");
function sizePost() {
  if ($("post").hidden) return;
  draft.style.height = "auto";
  draft.style.height = draft.scrollHeight + "px";
}
window.addEventListener("resize", sizePost);

// 文字だけを共有できるブラウザもある。ファイル単独で必ず確認し、
// 投稿文を一緒に渡せない場合も、画像を外して送ることはしない。
function payload(file, text) {
  if (!file || typeof navigator.share !== "function") return null;
  const image = { files: [file] };
  try {
    if (!navigator.canShare?.(image)) return null;
  } catch { return null; }
  if (text.trim()) {
    const both = { ...image, text };
    try { if (navigator.canShare(both)) return both; } catch {}
  }
  return image;
}

function canCopyImage() {
  try {
    return !!navigator.clipboard?.write && typeof ClipboardItem === "function" &&
      (!ClipboardItem.supports || ClipboardItem.supports("image/png"));
  } catch { return false; }
}

const mayReopen = it => !!(it.shared || it.toX || it.prepared); // 投稿したかは、こちらでは分からない。あけるかは本人にまかせる
function shareMode() {
  const it = now, data = payload(it.file, draft.value);
  $("x").href = xLink(it, draft.value);
  $("x-note").textContent = it.toX ? "Xがひらかない時は、\n下の画像と投稿文を使ってね。" :
    isSent(it) || canPut(it) ? "投稿すると、この画像が大きく出ます。\nサーバーには、1日だけ置きます。" : "";
  const busy = !!(it.sharing || it.copying), ready = !!it.file && !busy;
  const manual = !!it.file && !data && !TRIAL;
  const mixed = !!data?.text || (TRIAL && !!draft.value.trim());
  show("send", !manual);
  $("send").disabled = !ready && !it.failed;
  $("send-label").textContent = it.failed ? "画像を作り直す" : !it.file ? "画像を準備中" :
    mixed ? "画像と投稿文をシェア" : "画像だけをシェア";
  show("nets", !!it.file && !TRIAL);
  $("nets").classList.toggle("manual", manual);
  $("attach").textContent = manual ? (phone() === "iPhone" ? "画像を長押しで保存して、投稿先で添付してね。" : "画像を保存して、投稿先で添付してね。") :
    !mixed && draft.value.trim() ? "投稿文は上の「コピー」で、投稿先に貼り付けてね。" :
    "LINE・Instagram・Threadsなどは、\nこちらから。";
  show("share-help", mixed && !manual);
  $("image-only").disabled = !ready;
  if (ready) $("save").href = it.url;
  else $("save").removeAttribute("href");
  show("save", !!it.file);
  show("copy-image", canCopyImage()); $("copy-image").disabled = !ready;
  $("copy-post").disabled = busy || !draft.value.trim();
  for (const id of ["keep", "blur", "tall", "take", "pick"]) $(id).disabled = busy || !!it.dragging;
  const more = mayReopen(it);
  show("perk", !!it.bonus && !it.failed);
  show("bonus-hint", !more);
  show("reopen", more); $("reopen").disabled = !ready;
  $("reopen").textContent = it.shared || it.toX ? "缶をもう1回あける" : "シェアしたら缶をあける";
}

function updatePost() {
  const text = draft.value, edited = text !== caption(now);
  // オマケや判定変更時は手書きの文を優先。初期文のままなら新しい結果に合わせる。
  now.draft = edited ? text : null;
  show("reset-post", edited); show("editable", !edited);
  $("post-note").textContent = "";
  sizePost(); shareMode();
}
draft.oninput = updatePost;
$("reset-post").onclick = () => { draft.value = caption(now); updatePost(); };
$("copy-post").onclick = async () => {
  const it = now, text = draft.value;
  if (!text.trim()) return;
  try {
    await navigator.clipboard.writeText(text);
    count("copy_text");
    if (it === now && draft.value === text) $("post-note").textContent = "コピーしました。投稿欄に貼り付けてね。";
  } catch {
    if (it !== now || draft.value !== text) return;
    draft.focus(); draft.select(); draft.setSelectionRange(0, text.length);
    $("post-note").textContent = "選択した投稿文を長押ししてコピーしてね。";
  }
};
// Web Share が使えない時や、投稿先が画像を落とした時の手動添付。
// 保存・コピーは投稿の証拠にならない。シェアの集計にも入れない。
$("save").onclick = e => {
  if (!now.file || now.sharing || now.copying) { e.preventDefault(); return; }
  now.prepared = true;
  count("save_image");
  $("share-note").textContent = "投稿先で、保存した画像を選んでね。";
  shareMode();
};
$("copy-image").onclick = async () => {
  const it = now, file = it.file;
  if (!file || it.sharing || it.copying || !canCopyImage()) return;
  it.copying = true; shareMode();
  try {
    // ぼかしやシールも含めた表示中の画像を使う。Safariのタップ権限を保つため
    // PNGの準備を待つ前に、ユーザーが押したこの処理内で write を呼ぶ。
    const img = $("done"), c = sheet(img.naturalWidth, img.naturalHeight);
    c.getContext("2d").drawImage(img, 0, 0);
    const png = new Promise((resolve, reject) =>
      c.toBlob(b => b?.size ? resolve(b) : reject(new Error("PNG")), "image/png"));
    await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
    count("copy_image");
    if (it !== now || file !== it.file) return;
    it.prepared = true;
    $("share-note").textContent = "画像をコピーしました。投稿先に貼り付けてね。";
  } catch {
    if (it === now) $("share-note").textContent = "画像をコピーできませんでした。「画像を保存」から添付してね。";
  } finally {
    it.copying = false;
    if (it === now && !$("post").hidden) shareMode();
  }
};
$("x").onclick = () => {
  const it = now, card = canPut(it) && it.card;
  $("x").href = xLink(it, draft.value);
  if (card) { // 送るのは、押した時だけ。サーバーは、絵が届くまでXを待たせる
    const sent = it.sent = { file: it.file, id: card.slice(0, 4) };
    it.card = null;
    put(card, it.wide).catch(() => "").then(next => {
      if (next) Object.assign(it, { card: next, cardAt: Date.now() });
      else if (it.sent === sent) it.sent = null;
      if (it === now && !$("post").hidden) shareMode();
    });
  }
  it.toX = true; count("x_tap");
  shareMode();
};
// LINEなどのアプリの中のブラウザーでは、同じ画面のまま移る方が、Xのアプリがひらく。Xのアプリの中だけは、別の画面でひらく（診断メーカーなど、Xの中でよく使われる所と同じ形）
if (phone() !== "PC" && !/Twitter/.test(navigator.userAgent)) $("x").removeAttribute("target");
$("send").onclick = async () => {
  if (now.failed) { if (await bake()) say(""); return; }
  await sendImage(draft.value);
};
$("image-only").onclick = () => sendImage("");
async function sendImage(text) {
  const it = now, file = it.file;
  if (!file || it.sharing || it.copying) return;
  const data = payload(file, text);
  if (!data && !TRIAL) { shareMode(); return; }
  it.sharing = true; shareMode();
  $("post-note").textContent = $("share-note").textContent = "";
  try {
    if (TRIAL && !data) {
      say("見本なので、シェアしたことにします。"); await wait(1600);
    } else {
      count("share_tap");
      await navigator.share(data);
    }
    if (it === now && file === it.file) shared(it);
  } catch (e) {
    count(e?.name === "AbortError" ? "share_cancel" : "share_fail");
    if (it === now && file === it.file) it.prepared = true; // 送っても「やめた」と返す投稿先がある
    if (it === now && e?.name !== "AbortError") {
      $("share-note").textContent = "共有できませんでした。画像を保存して、投稿先で添付してね。";
      if (data?.text) $("share-help").open = true;
    }
  } finally {
    it.sharing = false;
    if (it === now && !$("post").hidden) shareMode();
  }
}
function shared(it) { // 共有メニューから戻っても、投稿の完了は分からない。画像と投稿文を残す。
  if (it !== now || $("post").hidden) return;
  it.shared = true;
  count("share");
  shareMode();
}
$("reopen").onclick = () => {
  const it = now;
  if (!it.file || it.sharing || it.copying || !it.bonus || !mayReopen(it)) return;
  const extra = it.bonus; it.bonus = null;
  apart(it); scrollTo({ top: 0, behavior: "smooth" });
  opened(turn, extra);
};

// 金のどんぐり：自分で受けとるか、iPhoneの人にあげる
function outside() { // アプリの中のブラウザーから、Safariで開きなおす手順
  show("out"); show("bar", IN_X); if (!IN_X) $("dots").textContent = "画面のすみの「…」を押す";
}
let before = () => {}; // 続けて押した時は、前に押した分の見張りをやめる（移れた回数を2回に数えない・開き方を2回入れかえない）
$("claim").onclick = e => {
  const it = now;
  if (!it.code) { e.preventDefault(); return say("見本なので、ここまでです。\n本番では、App Storeで受けとれます。"); }
  before(); count("claim"); tickets(tickets().map(t => t === it.code ? t + "!" : t));
  const out = () => { if (document.hidden) { stop(); count("claim_out"); } }, stop = () => document.removeEventListener("visibilitychange", out);
  document.addEventListener("visibilitychange", out); // 押したあと、別のアプリへ移れた回数
  if (INSIDE) try { history.replaceState(null, "", mineUrl(it.code)); } catch {}
  const timer = setTimeout(() => { // 開かなかった時と、戻ってきた時は、別の受けとり方も出す
    stop(); if (it !== now) return;
    say(IN_X ? "Xの中からは、受けとれません。\nSafariでひらくと、受けとれます。" : INSIDE ? "App Storeがひらかない時は、\nSafariでひらくと、受けとれます。" : "App Storeで受けとれない時は、\nコードでも受けとれます。");
    show("gift"); show("hand");
    if (INSIDE) outside();
    if (!IN_X) $("claim").href = redeem(it.code, !$("claim").href.startsWith("itms")); // もう一度押すと、もう片方の開き方をためす。Xでは、Safariで開くだけ
    $(INSIDE ? "say" : "hand").scrollIntoView({ block: INSIDE ? "start" : "nearest", behavior: calm.matches ? "auto" : "smooth" });
  }, INSIDE ? 1200 : 2500);
  before = () => { stop(); clearTimeout(timer); };
};
$("copy-code").onclick = async () => {
  count("claim_code");
  try { await navigator.clipboard.writeText(now.code); $("copy-code").textContent = "コピーしました"; }
  catch { getSelection().selectAllChildren($("code")); $("copy-code").textContent = "コードを長押しでコピー"; }
};
$("gift").onclick = async () => {
  if (!now.code) return got(""); // お試しページでは、もらった人の画面を見せる
  const it = now, text = `金のどんぐりが当たったので、あげます。\niPhoneアプリ「とっとく」の＋が、1か月無料になります。\n${HOME}?d=${it.code}`;
  let copied = false;
  try { await navigator.share({ text }); }
  catch (e) {
    if (e.name === "AbortError" || it !== now) return;
    try { await navigator.clipboard.writeText(text); copied = true; say("文とリンクをコピーしました。\nLINEなどに貼ってください。"); }
    catch { show("hand"); return say("コピーできませんでした。\n下のコードを、伝えてください。"); } // 送れていないので、券は残す
  }
  count("gift"); drop(it.code); it.given = true;
  if (new URLSearchParams(location.search).get("d") === it.code) try { history.replaceState(null, "", `${location.pathname}?from=${RISU_SOURCE}`); } catch {} // 読みこみ直しても、あげた券を戻さない
  if (it === now) {
    before();
    for (const id of ["claim", "gift", "used", "hand", "out"]) show(id, false);
    $("code").textContent = "";
    if (!copied) say("受けとり用のリンクを共有しました。");
  }
};
$("used").onclick = () => { drop(now.code); location.replace(`${location.pathname}?from=${RISU_SOURCE}`); };
async function got(code, mine) { // もらった人の画面と、前に当たった券を持っている人の画面（mine は、その券）
  const t = ++turn, android = phone() === "Android";
  await fonts; if (t !== turn) return;
  now = { photo: acornPhoto(), risu: $("risu"), seals: [], code, verdict: "とっとく", line: own ? "ここから、／受けとれます" : mine ? "まだ缶に、／入ってます" : "友だちから、／届きました" };
  document.body.dataset.at = "done"; clear(now); only();
  await slam("とっとく"); await speak(now.line); if (t !== turn) return;
  say(android ? "iPhoneアプリ「とっとく」の＋が、\n1か月無料です。\nAndroid版は、いま準備中です。" : "iPhoneアプリ「とっとく」の＋が、\n1か月無料です。");
  only(...(android ? [] : ["claim"]), ...(android || mine ? ["gift"] : []), ...(mine?.endsWith("!") ? ["used", "hand"] : []), "again", "picks"); $("again").textContent = "リスに、なにか見せる"; small2();
  if (INSIDE && mine?.endsWith("!")) outside();
}

$("take").onclick = () => { $("cam").click(); count("take"); };
$("pick").onclick = () => { $("lib").click(); count("pick"); };
$("cam").onchange = $("lib").onchange = async e => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  count("selected");
  try { await look(await open(file)); }
  catch { count("read_fail"); say("この画像は開けませんでした。\n別の画像で試してください。"); }
};
if (phone() === "Android") {
  $("app").removeAttribute("href"); $("appnote").textContent = "Android版は準備中です。";
} else {
  const leave = () => { // 押したあと、別のアプリへ移れた回数（10秒まで見る）
    const out = () => { if (document.hidden) { stop(); count("app_out"); } }, stop = () => document.removeEventListener("visibilitychange", out);
    document.addEventListener("visibilitychange", out); setTimeout(stop, 10_000);
  };
  $("app").onclick = () => { count("app"); leave(); };
  $("mini").onclick = () => { count("app"); count("app_top"); leave(); }; // app は、上と下の合計
  $("find").hidden = !IN_X;
  if (IN_X) for (const id of ["app", "mini"]) $(id).addEventListener("click", e => { // Xの中では、そのまま進むと真っ白のまま残る。Safariで開くことをためし、だめなら手順を出す
    e.preventDefault(); location.href = "x-safari-https://" + $(id).href.slice(8);
    setTimeout(() => {
      if (document.hidden) return;
      try { history.replaceState(null, "", `${location.pathname}?from=${RISU_SOURCE}&app=1`); } catch {} // Safariで開きなおした時に、アプリの案内から始める
      $("find").textContent = "Xの中からは、App Storeへ進めません。\n下の「⋮」→「Safariで開く」のあとに、\nもう一度、押してください。";
      $("find").scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
    }, 900);
  });
}
function year() { const y = yearNow(); if ($("year").textContent !== y) $("year").textContent = y; return y; }
year(); setInterval(year, 10_000); document.addEventListener("visibilitychange", year); addEventListener("pageshow", year); // 開いたまま元日をまたいだ時も、題を変える
count("open");
const query = new URLSearchParams(location.search), gifted = query.get("d"), isCode = c => /^[A-Za-z0-9]{6,64}$/.test(c || "");
const own = isCode(gifted) && query.has("me"); // 自分で当てた券を、別のブラウザーで開きなおした時
if (own && !tickets().some(t => t.replace("!", "") === gifted)) tickets([gifted, ...tickets()]);
const held = query.has("app") ? undefined : tickets()[0], code = gifted || held?.replace("!", "") || "";
const reopened = !INSIDE && (own || query.has("app")); // Xの中から、Safariで開きなおせた人
if (reopened) count("safari");
if (reopened && !own) document.fonts.ready.then(() => setTimeout(() => $("find").parentElement.scrollIntoView({ block: "center" }), 300));
isCode(code) ? got(code, own ? tickets().find(t => t.replace("!", "") === gifted) || gifted : gifted ? "" : held) : demo();
