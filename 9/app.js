// 9つの絵を作るページの動き。外には何も送らない（控えは、この端末のブラウザーの中だけ）
"use strict";
const NineLogic = (() => {
const RING = [0, 1, 2, 3, 5, 6, 7, 8];
const MIN = 3; // これより少ないと、まだシェアしない
const fill = (text, ...v) => text.replace(/\{(\d)\}/g, (_m, i) => v[i]);
const empty = () => Array(9).fill(null);

// 年末年始（12月20日〜1月31日）だけ、題に新しい年を入れる
function season(now) {
  const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
  if (m === 11 && d >= 20) return { past: y, next: y + 1 };
  if (m === 0) return { past: y - 1, next: y };
  return { past: y, next: null };
}
// リンクに種類が書いてあれば、それを開く。無ければ、前に作っていたもの。はじめての人には、大みそかの前は今年のよかったもの、そのあとはやりたいこと
function start(page, now, search, kept) {
  const q = new URLSearchParams(search), k = q.get("k"), mode = q.has("y") ? "past" : "next";
  if (page.kinds[mode].includes(k)) return { mode, kind: k };
  if (/^(?:past|next)$/.test(kept?.mode) && page.kinds[kept.mode].includes(kept.kind)) return { mode: kept.mode, kind: kept.kind };
  const first = page.first ?? (now.getMonth() === 11 && now.getDate() >= 20 && now.getDate() <= 30 ? "past" : "next");
  return { mode: first, kind: page.kinds[first][0] };
}
const linkOf = (page, mode, kind, year) => (page.one ? page.link : `${page.link}?k=${kind}${mode === "past" ? "&y=" + year : ""}`);
function titleOf(page, mode, kind, year) {
  const [a, b] = page.title[mode][kind];
  return year ? [fill(a, year), b] : [page.later, b];
}
// 書いた名前：絵文字と見えない字を外す。丸に入らない長さは、絵のほうで「…」にする
// 200c・200d（つなぐ印）は、インドの言葉やウルドゥー語の、字と字のあいだでは要る。絵文字をつないでいたものは外す
const clean = (v) =>
  [...v.replace(/[\u{1f000}-\u{1faff}\u{2600}-\u{27bf}\u{2b00}-\u{2bff}\u{fe0f}\u{200b}\u{200e}\u{200f}\u{202a}-\u{202e}\u{2060}-\u{2069}\u{0000}-\u{001f}]/gu, " ").replace(/(^|[^\p{L}\p{M}])[\u{200c}\u{200d}]+|[\u{200c}\u{200d}]+(?![\p{L}\p{M}])/gu, "$1 ").replace(/[\s　]+/g, " ").trim()].slice(0, 48).join("").trim();

// 入れる順番。「やりたい」は、まん中を最後に（空けたままだと「募集中」になる）
const order = (mode) => (mode === "next" ? [...RING, 4] : [0, 1, 2, 3, 4, 5, 6, 7, 8]);
// つぎに入れる所：空き → おまかせで入れた所 → 「やりたい」のまん中 → 無ければ -1（どのふたとかえるか聞く）
const spot = (slots, mode) => {
  const at = order(mode), side = mode === "next" ? at.slice(0, 8) : at;
  return side.find((i) => !slots[i]) ?? side.find((i) => slots[i].r) ?? at.find((i) => !slots[i]) ?? -1;
};
const put = (slots, at, item) => slots.map((s, i) => (i === at ? item : s));
const same = (a, b) => !!a && !!b && a.n === b.n && a.c === b.c;
const count = (slots) => slots.filter(Boolean).length;
// 見本：例のはじめから
const sample = (items, mode) => {
  const at = mode === "next" ? RING : order(mode);
  return empty().map((_, i) => (at.includes(i) ? items[at.indexOf(i)] ?? null : null));
};
// おまかせ：空いている所と、前におまかせで入れた所を、まだ絵に無い例でうめる。自分で選んだものは残す。「やりたい」のまん中は空けておく
function auto(slots, items, mode, rnd = Math.random) {
  const own = slots.map((s) => (s && !s.r ? s : null));
  const shown = slots.filter(Boolean);
  const mix = (list) => list.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  const fresh = items.filter((x) => !own.some((o) => same(o, x)));
  const list = [...mix(fresh.filter((x) => !shown.some((o) => same(o, x)))), ...mix(fresh.filter((x) => shown.some((o) => same(o, x))))];
  return own.map((s, i) => s ?? (mode === "next" && i === 4 ? null : list.length ? { ...list.shift(), r: 1 } : null));
}
function shareText(page, mode, kind, year, slots) {
  const tag = page.tag ?? "#" + titleOf(page, mode, kind, year).join("");
  const ask = page.callOf ? page.callOf(slots, mode) : slots.some((s) => !s) && mode === "next" ? page.ask : "";
  return [tag, ask, linkOf(page, mode, kind, year)].filter(Boolean).join("\n");
}
// 控え：形のちがうものは捨てる
function read(text) {
  try {
    const v = JSON.parse(text);
    if (!v || typeof v !== "object" || typeof v.sets !== "object") return null;
    const sets = {};
    for (const [k, list] of Object.entries(v.sets)) {
      if (!/^(?:\d{4}|any)-(?:past|next)-[a-z]+$/.test(k) || !Array.isArray(list)) continue;
      sets[k] = empty().map((_, i) => {
        const s = list[i], str = (x) => (typeof x === "string" && x ? x.slice(0, 80) : undefined);
        return s && (str(s.n) || str(s.c)) ? { ...(str(s.c) ? { c: str(s.c) } : { n: str(s.n) }), ...(s.r === 1 ? { r: 1 } : null) } : null;
      });
    }
    return { mode: v.mode, kind: v.kind, sets };
  } catch {
    return null;
  }
}
return { MIN, fill, empty, season, start, linkOf, titleOf, clean, order, spot, put, same, count, sample, auto, shareText, read };
})();
if (typeof module !== "undefined") module.exports = NineLogic;

if (typeof document !== "undefined" && document.getElementById("cv")) (() => {
const L = NineLogic, D = NineDraw, P = NinePage;
const $ = (id) => document.getElementById(id);
const KEEP = P.keepAs ?? "tottoku.nine.web.v1";
const now = new Date(), years = L.season(now);
const store = { get: () => { try { return localStorage.getItem(KEEP); } catch { return null; } }, set: (v) => { try { localStorage.setItem(KEEP, v); } catch {} } };
const kept = L.read(store.get());
const S = { ...L.start(P, now, location.search, kept), sets: kept?.sets ?? {}, tall: false, sel: -1, hand: null, page: 0, gone: null, sent: false, tell: "", find: "" };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const cv = $("cv"), pen = cv.getContext("2d");
const LIST = 12; // 例は、一度に12こ

const year = (mode = S.mode) => years[mode];
const keyOf = () => `${(!P.one && year()) || "any"}-${S.mode}-${S.kind}`; // one：年が変わっても、同じ9つを見せる（海外むけ）
const own = () => S.sets[keyOf()] ?? null;
const items = () => P.items(S.mode, S.kind);
const slots = () => own() ?? L.sample(items().map((x) => x.slot), S.mode);
const lids = () => slots().map((s, i) => s && { ...P.lid(s), done: S.mode === "past" ? P.done[S.kind] : null, paint: S.kind === "all" ? P.paints?.[i] : undefined });
const title = (mode = S.mode) => L.titleOf(P, mode, S.kind, year(mode));
const nameOf = (slot) => P.nameOf?.(slot) ?? P.lid(slot).name; // 画面の文で呼ぶ名前（海外の絵のふたは日本語なので、本人の言葉の名前）
const say = (text) => text.replace("{u}", P.unit?.[S.kind] ?? "");
function save() {
  store.set(JSON.stringify({ mode: S.mode, kind: S.kind, sets: S.sets }));
}
function keep(next) {
  S.sets = { ...S.sets, [keyOf()]: next };
  S.sent = false;
  S.gone = null;
  save();
}

// ── 絵 ─────────────────────────────
const pose = () => (S.mode === "past" ? "stamp" : S.kind === "all" ? "run" : "main");
const pictures = {};
const picture = (name) => (pictures[name] ??= new Promise((ok) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = () => ok(null);
  img.src = P.risu[name];
}));
const loaded = {};
// 書いた名前の字の書体は、分け方の一覧が大きいので、はじめの絵のあとに読む
const more = new Promise((ok) => {
  const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: P.fonts, onload: ok, onerror: ok });
  document.querySelector("link[rel=stylesheet]").before(link); // あとの書体のほうが先に使われるので、いちばん前に置く
});
function what(grow) {
  const list = lids(), open = list.some((l) => !l);
  return { tall: S.tall, ja: !!P.ja, head: title(), lids: list, blank: P.blank[S.mode], call: P.callOf ? P.callOf(slots(), S.mode) : say(open ? P.call.open[S.mode] : P.call.full), plain: P.plain, tag: P.tag, brand: P.brand, at: P.at, risu: loaded[pose()], grow };
}
// 名前の字の書体を先に読む。来ないときは、端末の書体で描いて、来てから描き直す
function type() {
  const o = what();
  const words = o.lids.flatMap((l) => (l ? [l.name, l.done ?? ""] : [])).join("") + o.blank + o.call;
  const small = o.lids.map((l) => (l ? (l.read ?? "") + (l.foot ?? "") : "")).join("") + o.at + (o.tag ?? "");
  return Promise.all([
    document.fonts.load('400 60px "Nine Dela"', o.head.join("") + o.brand + "?"),
    (own() ? more : Promise.resolve()).then(() => document.fonts.load('900 40px "Nine Zen"', words)),
    document.fonts.load('700 24px "Nine Zen"', small),
    picture(pose()).then((img) => (loaded[pose()] = img)),
  ]).catch(() => {});
}
let frame = 0, turn = 0, file = null, making = 0;
const mini = $("mini");
// 画面の絵と、下に出しておく小さい絵（例を選んでいるあいだも、入っていくのが見えるように）
function paint(grow) {
  D.draw(pen, what(grow));
  mini.height = Math.round((mini.width * cv.height) / cv.width);
  mini.getContext("2d").drawImage(cv, 0, 0, mini.width, mini.height);
}
async function show(pops = []) {
  const me = ++turn;
  file = null;
  controls();
  const wait = type();
  await Promise.race([wait, new Promise((ok) => setTimeout(ok, 1500))]);
  if (me !== turn) return;
  if (cv.height !== D.heightOf(S.tall)) cv.height = D.heightOf(S.tall);
  cancelAnimationFrame(frame);
  if (!pops.length || calm) paint();
  else {
    const from = performance.now();
    const step = (t) => {
      const grow = Array(9).fill(1);
      let going = false;
      pops.forEach((i, n) => {
        const p = Math.min(1, Math.max(0, (t - from - n * 45) / 260));
        if (p < 1) going = true;
        grow[i] = p < 0.6 ? 0.5 + 0.58 * (1 - (1 - p / 0.6) ** 2) : 1.08 - 0.08 * ((p - 0.6) / 0.4);
      });
      paint(going ? grow : undefined);
      if (going) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }
  void wait.then(() => me === turn && (pops.length && !calm ? null : paint()));
  clearTimeout(making);
  making = setTimeout(() => void picturefile(), 300);
}
// シェアする絵。画面の絵とは別に、動きの途中や選んでいる印の無いものを作る
async function picturefile() {
  const me = turn;
  await type();
  const c = document.createElement("canvas");
  c.width = D.W;
  c.height = D.heightOf(S.tall);
  D.draw(c.getContext("2d"), what());
  const blob = await new Promise((ok) => c.toBlob(ok, "image/png"));
  const got = blob && new File([blob], P.file, { type: "image/png" });
  if (me === turn) file = got;
  return got;
}

// ── 選ぶ ────────────────────────────
function place(slot) {
  const list = own() ?? L.empty();
  const at = S.sel >= 0 ? S.sel : L.spot(list, S.mode);
  if (at < 0) {
    S.hand = slot;
    tell(L.fill(P.note.which, nameOf(slot)));
    return up();
  }
  keep(L.put(list, at, slot));
  S.sel = -1;
  S.hand = null;
  S.tell = S.find = "";
  $("name").value = "";
  void show([at]);
}
function pick(item) {
  const list = own();
  const at = list ? list.findIndex((s) => L.same(s, item.slot)) : -1;
  if (at < 0) return place(item.slot);
  if (at === S.sel) return choose(-1);
  keep(L.put(list, at, null));
  S.tell = "";
  void show();
}
function choose(i) {
  if (S.hand && i >= 0) return (S.sel = i), place(S.hand);
  if (i >= 0 && !own()) keep(L.empty()), void show();
  S.sel = S.sel === i ? -1 : i;
  S.tell = S.find = "";
  const s = S.sel >= 0 && own()[S.sel];
  $("name").value = s ? nameOf(s) : "";
  controls();
  if (S.sel >= 0) coarse ? $("write").scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" }) : $("name").select();
}
function clear() {
  const was = own(), { [keyOf()]: _gone, ...rest } = S.sets;
  Object.assign(S, { sets: rest, sel: -1, hand: null, sent: false, gone: was, tell: "", find: "" });
  save();
  void show();
}
function up() {
  scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
}
function tell(text) {
  S.tell = text;
  controls();
}
function go(mode, kind) {
  Object.assign(S, { mode, kind, sel: -1, hand: null, page: 0, gone: null, sent: false, tell: "", find: "" });
  $("name").value = "";
  save();
  const query = [L.linkOf(P, mode, kind, year(mode)).split("?")[1], P.query].filter(Boolean).join("&");
  try { history.replaceState(null, "", location.pathname + (query && "?" + query)); } catch {}
  void show();
}

// ── 画面 ────────────────────────────
function node(tag, props, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  for (const [k, v] of Object.entries(props?.set ?? {})) n.setAttribute(k, v);
  n.append(...kids);
  return n;
}
const button = (label, onclick, cls = "text") => node("button", { type: "button", className: cls, textContent: label, onclick });
// 作り直しても、押していたボタンから指（フォーカス）が離れないように、同じ並びならそのまま使う
function swap(box, list) {
  const at = [...box.children].indexOf(document.activeElement);
  box.replaceChildren(...list);
  if (at >= 0) list[Math.min(at, list.length - 1)]?.focus({ preventScroll: true });
}
const spots = Array.from({ length: 9 }, (_, i) => node("button", { type: "button", className: "lid", onclick: () => choose(i) }));
$("card").append(...spots);
function controls() {
  const list = own(), n = list ? L.count(list) : 0, all = lids(), seen = slots(), name = title().filter(Boolean).join(P.ja ? "" : " ");
  document.documentElement.classList.toggle("tall", S.tall);
  document.documentElement.dataset.mode = S.mode;
  swap($("modes"), Object.keys(P.kinds).map((m) => {
    const b = button(P.mode?.[m] ?? (year(m) ? L.fill(P.yearly, year(m)) : P.later), () => m !== S.mode && go(m, P.kinds[m].includes(S.kind) ? S.kind : P.kinds[m][0]), "seg");
    b.setAttribute("aria-pressed", m === S.mode);
    return b;
  }));
  $("kinds").hidden = P.kinds[S.mode].length < 2;
  swap($("kinds"), P.kinds[S.mode].map((k) => {
    const b = node("button", { type: "button", className: "pill", onclick: () => k !== S.kind && go(S.mode, k) }, node("span", { textContent: P.chip[S.mode][k] }));
    b.setAttribute("aria-pressed", k === S.kind);
    return b;
  }));
  cv.setAttribute("aria-label", name);
  $("card").style.aspectRatio = `${D.W} / ${D.heightOf(S.tall)}`;
  spots.forEach((b, i) => {
    const { x, y, d } = D.lidAt(i, S.tall), h = D.heightOf(S.tall);
    b.style.cssText = `left:${((x - d / 2) / D.W) * 100}%;top:${((y - d / 2) / h) * 100}%;width:${(d / D.W) * 100}%`;
    b.setAttribute("aria-label", L.fill(P.lidSay.spot, i + 1, all[i] ? [nameOf(seen[i]), all[i].done].filter(Boolean).join(P.lidSay.join) : P.lidSay.empty));
    b.setAttribute("aria-pressed", i === S.sel);
  });
  $("note").textContent = S.tell || say(
    S.sel >= 0 ? L.fill(P.note.pick, S.sel + 1)
    : S.gone ? P.note.cleared
    : !list ? P.note.sample
    : n < L.MIN ? P.note.few
    : n === 9 ? P.note.full
    : n === 8 && S.mode === "next" && !list[4] ? P.note.center
    : P.note.more);
  // ふたを選んでいるあいだは、例の見出しのかわりに、そのふたのボタンを出す（例の見出しは、下で決める）
  const edit = S.sel >= 0;
  $("edit").hidden = !edit;
  swap($("edit"), !edit ? [] : [
    list?.[S.sel] ? button(P.tool.empty, () => { keep(L.put(own(), S.sel, null)); S.sel = -1; $("name").value = ""; void show(); }) : node("span"),
    button(P.tool.cancel, () => choose(-1)),
  ]);
  const free = !list || list.some((s, i) => !s && !(S.mode === "next" && i === 4));
  $("auto").hidden = !free && !list.some((s) => s?.r);
  $("auto").textContent = !n ? P.tool.first : free ? P.tool.auto : P.tool.mix;
  $("tall").textContent = S.tall ? P.tool.post : P.tool.tall;
  swap($("tools"), S.gone ? [button(P.tool.undo, () => { keep(S.gone); void show(); })] : n ? [button(P.tool.clear, clear)] : []);
  $("name").placeholder = P.hint[S.mode][S.kind];
  $("put").textContent = P.put;
  const picks = items(), shown = (S.find.trim() && P.narrow?.(picks, S.find)) || picks, pages = Math.ceil(picks.length / LIST);
  S.page %= pages;
  // 自分で書いたものも、はじめに並べる（入ったことが、すぐ分かるように。押すと外せる）
  const mine = (list ?? []).filter((s) => s && !picks.some((x) => L.same(s, x.slot))).map((s) => ({ label: nameOf(s), slot: s }));
  const from = [...mine, ...(P.long ? shown : picks.slice(S.page * LIST, S.page * LIST + LIST))];
  swap($("ideas"), from.map((x) => {
    const b = node("button", { type: "button", className: "pill", onclick: () => pick(x) }, node("span", { textContent: x.label }));
    b.setAttribute("aria-pressed", !!list?.some((s) => L.same(s, x.slot)));
    return b;
  }));
  $("more").hidden = P.long || pages < 2;
  $("heads").hidden = edit || !shown.length;
  $("bar").hidden = !n;
  $("share").disabled = n < L.MIN;
  $("share").textContent = n < L.MIN ? L.fill(P.left, L.MIN - n, n) : coarse ? P.share : P.keep;
  const after = $("after");
  after.hidden = !S.sent;
  if (S.sent) {
    const next = title("next").join("");
    after.replaceChildren(
      node("p", { textContent: S.mode === "past" ? L.fill(P.after.past, next) : P.after.next }),
      S.mode === "past" ? button(L.fill(P.goNext, next), () => { go("next", S.kind); up(); }, "main")
        : node("a", { className: "main", href: P.store, textContent: P.app, target: "_blank", rel: "noopener" }),
      ...(coarse ? [] : [button(P.copy, copy)]));
  }
}
$("write").onsubmit = (e) => {
  e.preventDefault();
  const n = L.clean($("name").value);
  if (!n) return $("name").focus();
  const known = P.find?.(items(), n);
  place(known ? known.slot : { n });
};
$("name").oninput = () => P.narrow && ((S.find = $("name").value), controls());
$("more").onclick = () => { S.page++; controls(); };
$("auto").onclick = () => {
  const before = own() ?? L.empty();
  keep(L.auto(before, items().map((x) => x.slot), S.mode));
  S.tell = "";
  void show(own().flatMap((s, i) => (s && !L.same(s, before[i]) ? [i] : [])));
};
$("tall").onclick = () => { S.tall = !S.tall; void show(); };
$("peek").onclick = up;

// ── シェア ───────────────────────────
const words = () => L.shareText(P, S.mode, S.kind, year(), slots());
function done(text) {
  S.sent = true;
  S.tell = text ?? "";
  controls();
  $("after").scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
}
const out = $("out");
let url = "";
async function hold(got) {
  URL.revokeObjectURL(url);
  // 長押しで保存できるように、絵そのものを見せる（アプリの中のブラウザーでは、blob より data のほうが保存しやすい）
  $("shot").src = await new Promise((ok) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.readAsDataURL(got);
  });
  out.showModal();
}
$("share").onclick = async () => {
  const got = file ?? (await picturefile());
  if (!got) return;
  if (!coarse) {
    URL.revokeObjectURL(url);
    node("a", { href: (url = URL.createObjectURL(got)), download: P.file }).click();
    return done(P.saved);
  }
  const data = { files: [got], text: words() };
  if (!navigator.canShare?.(data)) return hold(got);
  try {
    await navigator.share(data);
    done();
  } catch (e) {
    if (e?.name !== "AbortError") void hold(got);
  }
};
async function copy(e) {
  const b = e.currentTarget;
  try {
    await navigator.clipboard.writeText(words());
  } catch {
    const t = node("textarea", { value: words() });
    (out.open ? out : document.body).append(t);
    t.select();
    document.execCommand("copy");
    t.remove();
  }
  b.textContent = P.copied;
  setTimeout(() => (b.textContent = P.copy), 1600);
}
$("copy").onclick = copy;
$("close").onclick = () => out.close();
out.onclose = () => done();
out.onclick = (e) => e.target === out && out.close();
void show();
})();
