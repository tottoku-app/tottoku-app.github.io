// 1080×1350 の1枚を描く。画面で見える物と、シェアする画像は、ここの同じ絵
"use strict";
const W = 1080, H = 1350, FLOOR = 912; // FLOOR から下が、リスのいる深緑の面
const INK = { green: "#1F4A3C", card: "#285646", cream: "#F6EFE1", soft: "#B7C7BD", red: "#CF3F2A", gold: "#F4CA68" };
// 日本時間の元日に「2026年の」から「2027年も」へ変わる。画面の見出しも、できた画像の文字も、ここの同じ言葉。開いたまま年をまたいでも変わるように、使う時に求める
function yearNow() { const y = new Date(Date.now() + 9 * 3600_000).getUTCFullYear(); return y < 2027 ? "2026年の" : y + "年も"; }
const DELA = '"Dela Gothic One"', ZEN = '"Zen Maru Gothic"';
const RISU_AT = { x: 740, y: 972, w: 312, h: 285 }; // 公式の絵（缶にしまうリス）を置く所

const VERDICTS = {
  "とっとく": { fill: INK.red, ink: INK.cream },
  "すてる": { fill: INK.cream, ink: INK.green },
  "ほりゅう": { fill: INK.card, ink: INK.cream },
  "家宝": { fill: INK.cream, ink: INK.red, double: true },
};

// オマケのシール。リスがあげる賞。値打ちを下げる言葉（半額・見切り品など）は使わない。people は、人と動物に貼ってよいもの
const SEALS = {
  "皆勤賞": { shape: "circle", fill: INK.cream, ink: INK.red, text: ["皆勤賞"], people: true },
  "功労賞": { shape: "label", fill: INK.cream, ink: INK.green, text: ["功労賞"] },
  "がんばったで賞": { shape: "burst", fill: INK.red, ink: INK.cream, text: ["がんばった", "で賞"] },
  "殿堂入り": { shape: "burst", fill: INK.cream, ink: INK.red, text: ["殿堂", "入り"], people: true },
  "本日の目玉": { shape: "burst", fill: INK.red, ink: INK.cream, text: ["本日の", "目玉"] },
  "お取り置き": { shape: "label", fill: INK.red, ink: INK.cream, text: ["お取り置き"] },
  "非売品": { shape: "circle", fill: INK.green, ink: INK.cream, text: ["非売品"], people: true },
  "限定1点": { shape: "burst", fill: INK.cream, ink: INK.red, text: ["限定", "1点"], people: true },
  "一生もの": { shape: "label", fill: INK.cream, ink: INK.red, text: ["一生もの"], people: true },
  "永久保存": { shape: "circle", fill: INK.red, ink: INK.cream, text: ["永久", "保存"], people: true },
  "影の主役": { shape: "circle", fill: INK.cream, ink: INK.green, text: ["影の", "主役"] },
  "リス推薦": { shape: "burst", fill: INK.card, ink: INK.cream, text: ["リス", "推薦"], people: true },
  "名誉会長": { shape: "label", fill: INK.green, ink: INK.cream, text: ["名誉", "会長"] },
  "金のどんぐり": { shape: "acorn" },
};

const sheet = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });

function box(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

// 写真。横長と普通の縦写真は面いっぱい、縦に長いスクショは上を合わせて「1枚の画面」として置く
function drawPhoto(c, photo, blur) {
  c.save();
  c.beginPath(); c.rect(0, 0, W, FLOOR); c.clip();
  c.fillStyle = INK.card; c.fillRect(0, 0, W, FLOOR);
  let src = photo;
  if (blur) { // 横26マスまで粗くする。ここから元の字や顔には戻せない
    src = sheet(26, Math.max(1, Math.round(26 * photo.height / photo.width)));
    src.getContext("2d").drawImage(photo, 0, 0, src.width, src.height);
    c.imageSmoothingEnabled = false;
  }
  const tall = photo.height / photo.width;
  if (tall > 1.65) {
    const w = 640, h = w * tall, x = (W - w) / 2, top = 56;
    box(c, x - 10, top - 10, w + 20, h + 20, 58); c.fillStyle = INK.cream; c.fill();
    box(c, x, top, w, h, 48); c.clip();
    c.drawImage(src, x, top, w, h);
  } else {
    const k = Math.max(W / photo.width, FLOOR / photo.height), w = photo.width * k, h = photo.height * k;
    c.drawImage(src, (W - w) / 2, (FLOOR - h) / 2, w, h);
  }
  c.restore();
}

// 画像だけが広まっても、AIのお遊びだと分かって、遊びに来られるように、いつも下に書く
const PLACE = "tottoku-app.jp/risu";
function drawFloor(c, year = yearNow()) {
  c.fillStyle = INK.green; c.fillRect(0, FLOOR, W, H - FLOOR);
  c.fillStyle = INK.soft; c.textAlign = "left"; c.textBaseline = "alphabetic";
  c.font = `700 40px ${ZEN}`; c.fillText(year + " とっとく？すてる？", 56, H - 74);
  c.font = `700 34px ${ZEN}`; c.fillText("AIのリスが自動で決めるお遊びです", 56, H - 32);
  c.textAlign = "right"; c.fillStyle = INK.cream; c.font = `700 36px ${ZEN}`; c.fillText(PLACE, W - 48, H - 32);
}

// 日本語の切れ目：「、」のあとか、漢字・カタカナ・数字で始まる言葉の前
const HAN = /\p{Script=Han}/u;
function breaks(text) {
  const at = [];
  if (globalThis.Intl?.Segmenter) for (const s of new Intl.Segmenter("ja", { granularity: "word" }).segment(text)) {
    const before = text[s.index - 1];
    if (s.index && ("、。？！ 　".includes(before) || !(HAN.test(before) && HAN.test(s.segment[0])) && /^[\p{Script=Han}\p{Script=Katakana}A-Za-z0-9０-９]/u.test(s.segment))) at.push(s.index);
  }
  return at.length ? at : [...text].map((_, i) => i).slice(1);
}

function layLine(c, text, room) {
  const wide = (s, px) => (c.font = `${px}px ${DELA}`, c.measureText(s).width);
  const cut = text.split("／").map(t => t.trim()).filter(Boolean); // 「／」があれば、そこだけで改行する
  if (cut.length === 2) for (const px of [86, 80, 74, 68, 62, 56]) if (cut.every(t => wide(t, px) <= room)) return { px, rows: cut };
  text = cut.join("");
  for (const px of [100, 90, 84, 76, 68, 60, 54]) {
    if (wide(text, px) <= room) return { px, rows: [text] };
    const best = breaks(text).map(i => [text.slice(0, i).trim(), text.slice(i).trim()])
      .map(rows => ({ rows, w: Math.max(...rows.map(r => wide(r, px))) - (/[、。？！]$/.test(rows[0]) ? px * 1.5 : 0), real: Math.max(...rows.map(r => wide(r, px))) }))
      .filter(b => b.real <= room).sort((a, b) => a.w - b.w)[0];
    if (best) return { px, rows: best.rows };
  }
  const rows = []; let row = "";
  c.font = `54px ${DELA}`;
  for (const ch of text) { if (c.measureText(row + ch).width > room) { rows.push(row); row = ""; } row += ch; }
  return { px: 54, rows: [...rows, row].slice(0, 3) };
}

function drawLine(c, text) {
  const { px, rows } = layLine(c, text, RISU_AT.x - 56 - 24);
  const high = px * 1.18, mid = 1130;
  c.fillStyle = INK.cream; c.font = `${px}px ${DELA}`; c.textAlign = "left"; c.textBaseline = "middle";
  rows.forEach((r, i) => c.fillText(r, 56, mid + (i - (rows.length - 1) / 2) * high));
}

// 判定。大きな札
function drawVerdict(c, name) {
  const v = VERDICTS[name], px = name.length > 3 ? 142 : 158;
  c.save();
  c.font = `${px}px ${DELA}`; c.textAlign = "center"; c.textBaseline = "middle";
  const w = c.measureText(name).width + 96, h = 222;
  c.translate(44 + w / 2, FLOOR - 28); c.rotate(-.07);
  box(c, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 40); c.fillStyle = v.fill === INK.cream ? INK.green : INK.cream; c.fill();
  box(c, -w / 2, -h / 2, w, h, 30); c.fillStyle = v.fill; c.fill();
  c.strokeStyle = v.ink; c.lineWidth = 5; box(c, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 20); c.stroke();
  if (v.double) { c.lineWidth = 3; box(c, -w / 2 + 25, -h / 2 + 25, w - 50, h - 50, 13); c.stroke(); }
  c.fillStyle = v.ink; c.fillText(name, 0, 8);
  c.restore();
  return { x: 44 + w / 2, y: FLOOR - 28 };
}

function burst(c, r, points) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = Math.PI * i / points, d = i % 2 ? r * .88 : r;
    c[i ? "lineTo" : "moveTo"](Math.sin(a) * d, -Math.cos(a) * d);
  }
  c.closePath(); c.lineJoin = "round";
}

// シール1枚。中心を (0,0) に描く。SEAL×SEAL の中におさまる
const SEAL = 460;
function drawSeal(c, name) {
  const s = SEALS[name];
  if (s.shape === "acorn") return drawAcorn(c);
  const long = Math.max(...s.text.map(t => [...t].length)), two = s.text.length > 1;
  const px = Math.min(two ? 114 : 108, { label: 366, circle: 304, burst: 330 }[s.shape] / long);
  c.font = `${px}px ${DELA}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  const edge = s.fill === INK.cream ? INK.green : INK.cream;
  if (s.shape === "label") {
    const w = Math.max(...s.text.map(t => c.measureText(t).width)) + 62, h = px * 1.16 * s.text.length + 50;
    box(c, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 28); c.fillStyle = edge; c.fill();
    box(c, -w / 2, -h / 2, w, h, 19); c.fillStyle = s.fill; c.fill();
    c.strokeStyle = s.ink; c.lineWidth = 5; box(c, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 10); c.stroke();
  } else if (s.shape === "circle") {
    for (const [r, f] of [[198, edge], [186, s.fill]]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = f; c.fill(); }
    c.beginPath(); c.arc(0, 0, 169, 0, 7); c.strokeStyle = s.ink; c.lineWidth = 5; c.stroke();
  } else {
    burst(c, 204, 18); c.fillStyle = s.fill; c.strokeStyle = edge; c.lineWidth = 24; c.stroke(); c.fill();
  }
  c.fillStyle = s.ink;
  s.text.forEach((t, i) => c.fillText(t, 0, (i - (s.text.length - 1) / 2) * px * 1.12 + px * .04));
}

// 金のどんぐり（tools/gacha-prize の絵と同じ形）
function drawAcorn(c) {
  c.beginPath(); c.arc(0, 0, 200, 0, 7); c.fillStyle = INK.green; c.fill();
  c.lineWidth = 9; c.strokeStyle = INK.gold; c.stroke();
  c.fillStyle = INK.cream; c.font = `54px ${DELA}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("1か月無料", 0, 116);
  c.save(); c.translate(5, -36); c.rotate(.22); c.scale(1.28, 1.28);
  c.lineJoin = c.lineCap = "round"; c.strokeStyle = INK.green; c.fillStyle = INK.gold;
  const part = (d, lw) => { const p = new Path2D(d); c.fill(p); if (lw) { c.lineWidth = lw; c.stroke(p); } };
  part("M-57-19C-58 54-19 51 0 74C19 51 58 54 57-19Q0-41-57-19Z", 5);
  part("M-7-61Q-8-75 1-88L12-83Q3-74 4-60", 4);
  part("M-67-25C-64-81 58-90 67-25Q70-16 60-14Q0-27-61-14Q-69-14-67-25Z", 5);
  c.strokeStyle = INK.cream; c.lineWidth = 6; c.stroke(new Path2D("M-43-7Q-43 9-38 18M-33 28l2 3"));
  c.restore();
}

// 見せる1枚をまとめて描く。parts を絞ると、動かす前の下絵になる
function drawCard(c, it, parts = "photo floor risu line verdict seal") {
  const has = p => parts.split(" ").includes(p);
  c.clearRect(0, 0, W, H);
  if (has("photo") && it.photo) drawPhoto(c, it.photo, it.blur);
  if (has("floor")) drawFloor(c, it.year);
  if (has("risu") && it.risu) c.drawImage(it.risu, RISU_AT.x, RISU_AT.y, RISU_AT.w, RISU_AT.h);
  if (has("line") && it.line) drawLine(c, it.line);
  if (has("verdict") && it.verdict) drawVerdict(c, it.verdict);
  if (has("seal")) for (const s of it.seals ?? []) {
    c.save(); c.translate(s.x, s.y); c.rotate(s.turn); drawSeal(c, s.name); c.restore();
  }
}

// ストーリーズ・TikTok用の縦長（1080×1920）。上と下は、アプリのボタンに隠れるので空けておく
const TALL = 1920;
function drawTall(c, it) {
  const card = sheet(W, H), w = 856, h = w * H / W, x = (W - w) / 2, y = 458;
  drawCard(card.getContext("2d"), it);
  c.fillStyle = INK.green; c.fillRect(0, 0, W, TALL);
  c.fillStyle = INK.cream; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `62px ${DELA}`; c.fillText(it.year ?? yearNow(), W / 2, 286);
  c.font = `102px ${DELA}`; c.fillText("とっとく？すてる？", W / 2, 378);
  c.save(); box(c, x - 12, y - 12, w + 24, h + 24, 58); c.fill(); box(c, x, y, w, h, 46); c.clip(); c.drawImage(card, x, y, w, h); c.restore();
  c.font = `54px ${DELA}`; c.fillText("リスに、なに見せる？", W / 2, y + h + 66);
  c.font = `700 42px ${ZEN}`; c.fillText(PLACE, W / 2, y + h + 126);
}

// Xの投稿に出る横長の1枚（1200×630）。右は、その人が作った1枚の写真・札・シールをそのままの位置で。左に、ひとこととリス。
// 左下は、Xが題名を重ねるので空けておく
const WIDE = 1200, LOW = 630;
function drawWide(c, it) {
  const card = sheet(W, H), w = 666, k = w / W, left = WIDE - w, pad = 44;
  drawCard(card.getContext("2d"), { ...it, seals: (it.seals ?? []).map(s => ({ ...s, y: Math.min(s.y, 820) })) }, "photo floor verdict seal");
  c.fillStyle = INK.green; c.fillRect(0, 0, WIDE, LOW);
  c.imageSmoothingQuality = "high"; c.drawImage(card, 0, 0, W, LOW / k, left, 0, w, LOW);
  c.drawImage(it.risu, left - 206, LOW - 196, 200, 200 * RISU_AT.h / RISU_AT.w);
  c.fillStyle = INK.cream; c.textAlign = "left"; c.textBaseline = "middle";
  c.font = `${it.gold ? 38 : 42}px ${DELA}`; c.fillText(it.gold ? "金のどんぐり、当たり！" : "AIのリスに見せたら", pad, 84);
  const { px, rows } = layLine(c, it.line, left - pad - 26);
  c.font = `${px}px ${DELA}`;
  rows.forEach((r, i) => c.fillText(r, pad, 262 + (i - (rows.length - 1) / 2) * px * 1.24));
}

// 金のどんぐりをもらった人に見せる1枚。写真の代わりに置く
function acornPhoto() {
  const s = sheet(W, FLOOR), c = s.getContext("2d");
  c.fillStyle = INK.card; c.fillRect(0, 0, W, FLOOR);
  c.translate(W / 2, 400); c.scale(1.72, 1.72); drawAcorn(c);
  return s;
}
