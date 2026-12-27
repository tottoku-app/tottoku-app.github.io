// 缶みくじのページの動き（日本語・英語・繁体字・韓国語で同じ）。外には何も送らない（ひいた番号の控えは、この端末のブラウザーの中だけ）
"use strict";
(() => {
const Kan = makeKan(SLIPS), { ui, BASE } = Kan;
const $ = (id) => document.getElementById(id);
const KEEP = `tottoku.kan.${Kan.S.year}`;
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const coarse = matchMedia("(pointer: coarse)").matches;
const android = /Android/i.test(navigator.userAgent); // アプリはiPhoneだけ。Androidの人には「9つの絵」のほうを案内する
const load = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEEP));
    return Array.isArray(list) ? list.filter((n) => Number.isInteger(n) && Kan.get(n)) : [];
  } catch {
    return [];
  }
};
// シェアの2つのボタン。share は端末の共有の画面。使えないブラウザーでは、文とリンクのコピーに変える
const native = coarse && !!navigator.share;
const ways = ui.share.map((w, i) => ({ ...w, el: $(i ? "two" : "one"), copy: w.to === "share" && !native ? w.copy : "" }));
let mine = load(); // この端末でひいた番号（新しいものが後ろ）
let at = Number(document.body.dataset.no) || 0; // いま見せている番号。0 は、まだひいていない
let busy = 0, picture = null, sent = !!history.state?.sent; // busy：振っているあいだの時計。sent：シェアを開いた（アプリの案内も出す）

function view(fresh) {
  const last = mine.at(-1);
  // 自分の1枚か：この画面でひいた印（再読み込みしても残る）か、最後にひいた番号。友だちのリンクは、前にひいた番号でも「シェアされた1枚」
  const own = at > 0 && (history.state?.own === at || last === at);
  $("hero").hidden = at > 0;
  $("out").hidden = !at;
  $("out").classList.toggle("fresh", !!fresh && !motion.matches);
  if (at) {
    $("slip").innerHTML = Kan.paper(at);
    $("slip").setAttribute("aria-label", ui.say(Kan.name(at), Kan.rank(at)));
  }
  $("from").hidden = !at || own;
  $("tools").hidden = !own;
  $("shake").hidden = own;
  $("shake").textContent = at ? ui.mine : ui.shake;
  // シェアを開いたあとは、アプリの案内を大きく、シェアは小さく（開けなかった人が、もう一度押せるように残す）
  $("bar").classList.toggle("sent", own && sent);
  for (const id of ["after", "store"]) $(id).hidden = !own || !sent;
  for (const w of ways) {
    w.el.hidden = !own || (w.to === "line" && !coarse); // パソコンのLINEでは、このリンクが使えない
    w.el.textContent = w.copy || (sent ? w.small : w.label);
    w.el.setAttribute("aria-label", w.copy || w.label);
  }
  $("again").hidden = !!at || !last;
  if (!at && last) $("again").textContent = ui.again(Kan.name(last), Kan.rank(last));
  document.title = at ? ui.headOne(Kan.name(at), Kan.rank(at)) : `${ui.name} ${Kan.S.year}`;
  if (fresh) $("slip").focus({ preventScroll: true });
  if (!own) return;
  for (const w of ways) w.el.href = w.to === "share" ? Kan.link(at) : w.to === "threads" ? Kan.threads(at, w.tag) : w.to === "line" ? Kan.line(at, new Date()) : Kan.post(at);
  void ready(at);
}
// 保存する絵は、押す前に取っておく（iPhoneは、押してから時間がたつと、共有の画面を開けない）
async function ready(no) {
  picture = null;
  try {
    const got = await fetch(`${BASE}${no}/slip.png`);
    if (!got.ok) return;
    const file = new File([await got.blob()], `${ui.file}-${Kan.S.year}-${no}.png`, { type: "image/png" });
    if (no === at) picture = file;
  } catch {}
}
function go(no, fresh) {
  at = no;
  sent = false;
  const to = no ? `${BASE}${no}/` : BASE;
  try { history[location.pathname === to ? "replaceState" : "pushState"]({ own: no }, "", to); } catch {}
  view(fresh);
}
function shake() {
  if (busy) return;
  const no = Kan.draw(Math.random, at || mine.at(-1));
  if (at) {
    at = 0;
    view();
  }
  scrollTo({ top: 0, behavior: motion.matches ? "auto" : "smooth" });
  $("tin").style.transform = "";
  $("hero").classList.add("shaking");
  $("shake").disabled = true;
  navigator.vibrate?.([40, 90, 40, 90, 40, 90, 30]);
  busy = setTimeout(() => {
    rest();
    mine = [...mine.filter((n) => n !== no), no];
    try { localStorage.setItem(KEEP, JSON.stringify(mine)); } catch {}
    go(no, true);
  }, motion.matches ? 0 : 1000);
}
function rest() {
  clearTimeout(busy);
  busy = 0;
  $("hero").classList.remove("shaking");
  $("shake").disabled = false;
}
async function keep() {
  if (coarse && picture && navigator.canShare?.({ files: [picture] })) {
    try { return await navigator.share({ files: [picture] }); } catch (e) { if (e?.name === "AbortError") return; }
  }
  const src = `${BASE}${at}/slip.png`;
  if (!coarse) return Object.assign(document.createElement("a"), { href: src, download: `${ui.file}-${Kan.S.year}-${at}.png` }).click();
  $("big").src = src;
  $("big").alt = ui.say(Kan.name(at), Kan.rank(at));
  $("hint").textContent = ui.hold;
  $("shot").showModal();
}
// シェアの画面を開いたら、戻ってきたときのために、アプリの案内を出しておく
function done(no) {
  try { history.replaceState({ own: no, sent: true }, ""); } catch {} // 同じ画面でXへ行って戻ると、ページは読み直しになる
  setTimeout(() => { if (no === at && !busy) { sent = true; view(); } }, 1200);
}
async function pass(w, e) {
  const no = at;
  if (w.to !== "share") return done(no);
  e.preventDefault();
  try {
    if (native) await navigator.share({ text: Kan.note(no, new Date()), url: Kan.link(no) });
    else {
      await navigator.clipboard.writeText(Kan.letter(no, new Date()));
      w.el.textContent = w.copied;
    }
    done(no);
  } catch {} // やめた・使えない。リンクは住所の欄にもある
}

$("after").innerHTML = Kan.spans(android ? ui.nine.after : ui.after);
if (android) Object.assign($("store"), { href: ui.nine.href, textContent: ui.nine.button });
$("shake").onclick = shake;
$("more").onclick = shake;
$("keep").onclick = keep;
$("again").onclick = () => {
  go(mine.at(-1));
  $("slip").focus({ preventScroll: true });
};
$("big").onerror = () => { $("hint").textContent = ui.bad; };
// アプリの中のブラウザーは、新しい画面を開けないことがある。スマホでは、同じ画面で開く
if (coarse) for (const a of document.querySelectorAll("a[target]")) a.removeAttribute("target");
for (const w of ways) w.el.onclick = (e) => pass(w, e);
$("close").onclick = () => $("shot").close();
$("shot").onclick = (e) => e.target === $("shot") && $("shot").close();
addEventListener("popstate", () => {
  rest(); // 振っている途中に戻ったら、やめる
  sent = !!history.state?.sent;
  if ($("shot").open) $("shot").close();
  at = location.pathname.startsWith(BASE) ? Number(location.pathname.slice(BASE.length).match(/^(\d+)(?:\/|$)/)?.[1]) || 0 : 0;
  if (!Kan.get(at)) at = 0;
  view();
});
// 缶を左右にこすっても、ひける
let from = null, far = 0;
$("tin").onpointerdown = (e) => { from = e.clientX; far = 0; };
addEventListener("pointermove", (e) => {
  if (from === null || busy) return;
  const x = Math.max(-28, Math.min(28, (e.clientX - from) / 2.5));
  far = Math.max(far, Math.abs(e.clientX - from));
  if (!motion.matches) $("tin").style.transform = `translateX(${x}px) rotate(${x / 7}deg)`;
});
addEventListener("pointerup", () => {
  if (from === null) return;
  from = null;
  $("tin").style.transform = "";
  if (far > 40) shake();
});
addEventListener("pointercancel", () => { from = null; $("tin").style.transform = ""; });
$("tin").onclick = shake;
// スマホを振ってもひける（iPhoneは、許可を聞く画面が出てしまうので使わない）
if (window.DeviceMotionEvent && !DeviceMotionEvent.requestPermission && coarse)
  addEventListener("devicemotion", ({ accelerationIncludingGravity: g }) => {
    if (!at && !busy && g && Math.hypot(g.x ?? 0, g.y ?? 0, g.z ?? 0) > 24) shake();
  });
view();
})();
