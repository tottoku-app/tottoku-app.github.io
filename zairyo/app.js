import { scale } from "./amount.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
function source() {
  const tag = params.get("from");
  if (["search", "x", "line", "guide", "direct", "other"].includes(tag)) {
    return tag;
  }
  if (!document.referrer) return "direct";
  const { hostname: h, pathname: p } = new URL(document.referrer);
  if (h === location.hostname && p.startsWith("/ideas/")) return "guide";
  if (/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(h)) return "x";
  if (/(^|\.)(line\.me|line-apps\.com)$/.test(h)) return "line";
  if (/(^|\.)(google|bing|yahoo|duckduckgo)\./.test(h)) return "search";
  return "other";
}
const api =
  "https://ckdlguqmscqhveuoeljf.supabase.co/functions/v1/zairyo?from=" +
  source();
// 検索の巡回や試験のブラウザーは数えない
const robot = navigator.webdriver ||
  /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent);
function count(event) {
  if (robot) return;
  fetch(api + "&n=" + event, {
    method: "POST",
    keepalive: true,
    credentials: "omit",
  }).then((r) => r.text()).catch(() => {});
}
$("url").value = params.get("u") || "";
count("open");

let mode = "url";
function choose(next) {
  mode = next;
  $("linkBox").hidden = next !== "url";
  $("textBox").hidden = next !== "text";
  for (const id of ["text", "url"]) {
    $(id + "Mode").setAttribute("aria-pressed", id === next);
    $(id).disabled = id !== next;
  }
  $("missing").hidden = true;
  $("status").textContent = "";
  $(next).focus();
}
$("urlMode").onclick = () => choose("url");
$("textMode").onclick = $("retry").onclick = () => choose("text");
$("paste").onclick = async () => {
  try {
    const value = (await navigator.clipboard.readText()).trim();
    if (!value) throw Error();
    $("url").value = value;
    $("status").textContent = "";
  } catch {
    $("status").textContent =
      "欄を長押しするか、キーボードでリンクを貼ってください。";
  }
  $("url").focus();
};
$("form").noValidate = true;
// 共有の文の中にリンクがある時は、リンクだけを使う。
const link = (value) => value.match(/https?:\/\/[^\s<>"'、。）」]+/)?.[0] ?? value;
// この2つは、リンクから説明文を読む公式の方法がない。
const closed = (value) =>
  /^https?:\/\/(?:[\w-]+\.)*(?:tiktok|instagram)\.com(?:\/|$)/i.test(value);
const messages = {
  invalid:
    "このリンクは読めません。動画のリンクを確かめるか、説明文を貼ってください。",
  long: "材料と作り方の部分を6,000字以内で貼ってください。",
  day: "今日の上限に達しました。明日またお試しください。",
  minute: "続けて使える回数に達しました。1分待ってからお試しください。",
  budget: "今日は受付を終了しました。明日またお試しください。",
  paused: "今はお休み中です。時間をおいてもう一度お試しください。",
  busy: "ただいま混んでいます。少し待ってからもう一度お試しください。",
  fail:
    "読み取れませんでした。もう一度試すか、材料が分かる文を貼ってください。",
  offline: "つながりませんでした。通信を確かめて、もう一度お試しください。",
};
function waiting(on) {
  $("form").setAttribute("aria-busy", on);
  for (const control of $("form").elements) control.disabled = on;
  $(mode === "text" ? "url" : "text").disabled = true;
  $("run").textContent = on ? "読み取り中…" : "材料と作り方を見る";
}
$("form").onsubmit = async (e) => {
  e.preventDefault();
  const raw = $(mode).value.trim(), value = mode === "url" ? link(raw) : raw;
  const status = $("status");
  $("missing").hidden = true;
  if (!value) {
    status.textContent = mode === "url"
      ? "動画のリンクを貼ってください。"
      : "材料が分かる説明文を貼ってください。";
    $(mode).focus();
    return;
  }
  if (closed(value) && !/\s/.test(value)) {
    choose("text");
    status.textContent =
      "TikTokとInstagramはリンクから読めません。投稿の説明文を、ここに貼ってください。";
    count("closed");
    return;
  }
  if (mode === "text" && Array.from(value).length > 6000) {
    status.textContent = messages.long;
    return;
  }
  if (mode === "text") $("text").scrollTop = 0;
  waiting(true);
  status.textContent = "材料を探しています。少しお待ちください。";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 65000);
  try {
    const response = await fetch(api, {
      method: "POST",
      credentials: "omit",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [mode]: value }),
    });
    const data = await response.json();
    if (!response.ok) {
      status.textContent = mode === "text" && data.error === "invalid"
        ? "リンクだけでなく、材料が書かれた文を貼ってください。"
        : messages[data.error] || messages.fail;
    } else if (data.enough === false) {
      if (mode === "url") {
        status.replaceChildren(
          element("span", "この動画の説明欄には、"),
          element("span", "材料が書いてありませんでした"),
        );
      } else {
        status.textContent =
          "材料を見つけられませんでした。材料名と分量のある部分を貼ってください。";
      }
      $("missing").hidden = mode !== "url";
    } else {
      show(data, mode === "url" ? value : null);
      status.textContent = "";
    }
  } catch {
    status.textContent = messages.offline;
  } finally {
    clearTimeout(timeout);
    waiting(false);
    if (!$("start").hidden) {
      $("run").focus({ preventScroll: true });
      status.scrollIntoView({ block: "nearest" });
    }
  }
};

const iphone = /iPhone/i.test(navigator.userAgent);
$("save").href = iphone
  ? "https://apps.apple.com/app/id6839922621?pt=128590581&ct=zairyo&mt=8"
  : "https://tottoku-app.jp/app/";
$("destination").textContent = iphone
  ? "App Storeでとっとくを開きます"
  : "ブラウザ版のとっとくを開きます";
$("save").onclick = () => count(iphone ? "store" : "app");
$("back").onclick = () => {
  $("result").hidden = true;
  $("start").hidden = false;
  globalThis.scrollTo(0, 0);
  $(mode).focus();
  $(mode).select();
};
function element(tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}
function show(data, url) {
  $("dish").textContent = data.dish || "このレシピの材料";
  $("original").hidden = !url;
  if (url) $("original").href = url;
  else $("original").removeAttribute("href");
  $("instructions").textContent = iphone && url
    ? "アプリを入れたら、元の動画の「共有」からとっとくを選んで保存できます。"
    : "元の投稿や、材料のスクショを保存すると、作りたい日に見返せます。";
  $("steps").replaceChildren(...data.steps.map((s) => element("li", s)));
  $("noSteps").hidden = data.steps.length > 0;
  $("groups").replaceChildren();
  const rows = [];
  let shopping = "";
  function update() {
    const list = rows.filter((r) => !r.have).map((r) =>
      (r.name + " " + r.qty.textContent).trim()
    );
    shopping = list.join("\n");
    $("left").textContent = list.length
      ? "あと" + list.length + "品"
      : "全部そろいました";
    $("copy").disabled = !list.length;
    $("line").setAttribute("aria-disabled", !list.length);
    if (list.length) {
      $("line").href = "https://line.me/R/share?text=" +
        encodeURIComponent(
          (data.dish ? data.dish + "の買い物\n" : "") + shopping +
            "\n\n材料と作り方\nhttps://tottoku-app.jp/zairyo/?from=line" +
            (url ? "&u=" + encodeURIComponent(url) : ""),
        );
    } else $("line").removeAttribute("href");
    $("manual").hidden = true;
    $("copied").textContent = "";
  }
  for (const group of data.groups) {
    if (group.name) $("groups").append(element("h4", group.name));
    for (const { name, amount } of group.items) {
      const item = element("div", ""),
        qty = element("span", amount),
        have = element("button", "ある");
      const row = { name, qty, amount, have: false };
      rows.push(row);
      item.className = "item";
      have.setAttribute("aria-label", name + "がある");
      have.setAttribute("aria-pressed", "false");
      have.onclick = () => {
        row.have = !row.have;
        have.setAttribute("aria-pressed", row.have);
        item.classList.toggle("have", row.have);
        update();
      };
      item.append(element("span", name), qty, have);
      $("groups").append(item);
    }
  }
  const buttons = document.querySelectorAll("[data-factor]");
  function resize(factor) {
    for (const b of buttons) {
      b.setAttribute("aria-pressed", Number(b.dataset.factor) === factor);
    }
    const serving = scale(data.servings, factor);
    $("servings").textContent = !serving
      ? "人数の記載なし"
      : (factor !== 1 && serving === data.servings
        ? "元の分量は" + serving
        : serving);
    let unchanged = false;
    rows.forEach((r) => {
      r.qty.textContent = scale(r.amount, factor);
      if (
        factor !== 1 && r.amount === r.qty.textContent &&
        /[0-9０-９½¼一二三四五六七八九半]/.test(r.amount)
      ) unchanged = true;
    });
    $("unchanged").hidden = !unchanged;
    update();
  }
  for (const b of buttons) b.onclick = () => resize(Number(b.dataset.factor));
  resize(1);
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(shopping);
      $("copied").textContent = "買う物だけコピーしました。";
      count("copy");
    } catch {
      $("copied").textContent = "下の文を選んでコピーしてください。";
      $("manual").value = shopping;
      $("manual").hidden = false;
      $("manual").select();
    }
  };
  $("line").onclick = () => {
    if (shopping) count("line");
  };
  $("start").hidden = true;
  $("result").hidden = false;
  globalThis.scrollTo(0, 0);
  $("dish").focus({ preventScroll: true });
}
