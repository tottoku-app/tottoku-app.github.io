// 9つの絵を、キャンバスに描く。数字と形は、アプリの app/src/ui/NineCard.tsx と同じ（どちらかを直したら、もう片方も直す）
"use strict";
const NineDraw = (() => {
const { roundText, roundPair, breaks } = typeof module !== "undefined" ? require("./core.js") : NineCore;
const W = 1080, D = 294, GX = 22, GY = 14, LEFT = (W - D * 3 - GX * 2) / 2, TOP = 312;
const BG = "#1F4A3C", CARD = "#285646", INK = "#F6EFE1", SUB = "#B7C7BD", STAMP = "#F0644C";
const ZEN = '"Nine Zen", system-ui, sans-serif', DELA = '"Nine Dela", system-ui, sans-serif';
const PLAIN = '-apple-system, "Segoe UI", Roboto, "Noto Sans", system-ui, sans-serif'; // Zen Maru に字が足りない言葉は、1字ずつ混ざらないように、全部を端末の書体で（日本語の Windows の system-ui には、ベトナム語などの字が無い）
const heightOf = (tall) => (tall ? 1920 : 1350);
// ストーリーズは、上と下がアプリの表示で隠れるので、まん中に寄せて空ける
const shift = (tall) => (tall ? 250 : 0);
const lidAt = (i, tall) => ({ x: LEFT + (i % 3) * (D + GX) + D / 2, y: shift(tall) + TOP + Math.floor(i / 3) * (D + GY) + D / 2, d: D });
const shade = (hex, f) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");

// はさみで切ったような丸。番号ごとに、いつも同じ形
const shapes = new Map();
function blob(seed, rough) {
  const key = seed + "/" + rough;
  if (shapes.has(key)) return shapes.get(key);
  let s = seed * 9301 + 49297;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const a = rnd() * 6.28, b = rnd() * 6.28, out = [];
  for (let i = 0; i < 46; i++) {
    const t = (i / 46) * Math.PI * 2 + (rnd() - 0.5) * 0.05;
    const wave = Math.sin(t * 2 + a) * 0.006 + Math.sin(t * 5 + b) * 0.003;
    out.push([t, 1 + wave + (rnd() - 0.5) * rough]);
    if (rnd() < 0.2) out.push([t + 0.012, 1 + wave + (rnd() - 0.5) * rough * 1.7]);
  }
  shapes.set(key, out);
  return out;
}
function round(x, y, r, seed, rough = 0.009) {
  const p = blob(seed, rough).map(([t, q]) => [x + Math.cos(t) * q * r, y + Math.sin(t) * q * r]);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const path = new Path2D();
  path.moveTo(...mid(p[p.length - 1], p[0]));
  p.forEach((a, i) => path.quadraticCurveTo(a[0], a[1], ...mid(a, p[(i + 1) % p.length])));
  path.closePath();
  return path;
}

// 文字の1行。y は行のまん中（書体の高さから、字の底の位置を出す）。box：入りきらないときに縮める幅
function line(c, text, x, y, size, { w = 900, color = INK, font = ZEN, align = "center", box = 0 } = {}) {
  const set = (px) => (c.font = `${font === DELA ? 400 : w} ${px}px ${font}`);
  set(size);
  if (box) {
    const wide = c.measureText(text).width;
    if (wide > box) set((size *= Math.max(0.5, box / wide)));
  }
  // Safari（iOS 26.5〜26.6）は、タイ語・ヒンディー語・タミル語などを center で描くと、まん中から右へ描く（WebKit の不具合 316235）。幅を測って、左の端を自分で決める
  if (align === "center" && /[\u0590-\u1dff]/.test(text)) {
    set(100);
    x -= (c.measureText(text).width / 200) * size;
    align = "left";
    set(size);
  }
  c.fillStyle = color;
  c.textAlign = align;
  c.direction = /^[^\p{L}]*[֐-ࣿ]/u.test(text) ? "rtl" : "ltr";
  c.fillText(text, x, y + size * 0.379);
}
// ハンコ（二重の輪）。少しかたむける。fill：ふたの上に押すときは、明るい地をしく
function ring(c, text, x, y, r, size, seed, turn, { fill = false, font = ZEN } = {}) {
  const color = fill ? shade(STAMP, 0.84) : STAMP;
  c.save();
  c.translate(x, y);
  c.rotate((turn * Math.PI) / 180);
  c.strokeStyle = color;
  const edge = round(0, 0, r, seed);
  if (fill) (c.fillStyle = INK), c.fill(edge);
  c.lineWidth = r * 0.1;
  c.stroke(edge);
  c.lineWidth = r * 0.036;
  c.stroke(round(0, 0, r * 0.83, seed + 1));
  line(c, text, 0, 0, size, { color, font });
  c.restore();
}

// 名前の切れ目。自由に書かれた文でも、言葉の途中で切らないように、ブラウザーの辞書があれば使う（無ければ、アプリと同じ決め方だけ）
const dict = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("ja", { granularity: "word" }) : null;
const THAI = /[\u0e00-\u0eff\u1000-\u109f\u1780-\u17ff]/; // 空白で語を分けない文字（タイ語・ラオス語・ミャンマー語・クメール語）
const JOIN = /^[をがはもにでとへの]$/; // うしろで切ってよい助詞
const TAIL = /^(?:[ぁ-んー]|ながら|けれど|ください|だった|である|です|でした|ました|ません|られる|させる|すぎる|すぎ|くらい|ばかり|みたい|らしい|なかっ|たい|ない|から|まで|より|だけ|ほど|よう|って|ます|じゃ|とか)$/; // 行のはじめに置かない言葉
function cuts(text) {
  const base = breaks(text);
  let n = 0, before = "";
  if (dict && THAI.test(text)) {
    const at = new Map(base);
    for (const { segment } of new Intl.Segmenter("th", { granularity: "word" }).segment(text)) {
      if (n && THAI.test(segment[0]) && !/^[ๆฯ]/.test(segment) && !at.has(n)) at.set(n, 5); // 地名や外来語は、辞書だと途中でも切れるので、なるべく空白で
      n += [...segment].length;
    }
    return [...at].sort((a, b) => a[0] - b[0]);
  }
  if (!dict || !/[ぁ-んァ-ヶ一-龠]/.test(text)) return base;
  const x = [...text], starts = new Map();
  for (const { segment } of dict.segment(text)) {
    starts.set(n, [before, segment]);
    before = segment;
    n += [...segment].length;
  }
  return base.flatMap(([i, cost]) => {
    if (/[んン]/.test(x[i])) return [];
    if (cost < 0.5 || cost === 1 || cost === 3 || cost > 9) return [[i, cost]]; // 空白・記号と、アプリの一覧にある言葉の前後・途中
    if (/[0-9０-９]/.test(x[i - 1]) && /^(?:[一-龠つカヶ]|キロ|メートル|センチ|グラム|リットル|パーセント|ページ)/.test(x.slice(i).join(""))) return [[i, 9]]; // 「15｜分」
    const at = starts.get(i);
    if (!at) return [[i, 9]]; // 言葉の途中
    const [a, b] = at;
    if (/^[おご]$/.test(a)) return [[i, 9]];
    if (JOIN.test(a) && (/[をが]/.test(a) || !TAIL.test(b))) return [[i, a === "の" ? 0.6 : 1]];
    if (/^[ぁ-ゟー]+$/.test(b)) return [[i, TAIL.test(b) || [...b].length < 3 ? Math.max(cost, 6) : Math.min(cost, 1.5)]];
    return [[i, cost > 5 && [...a].length > 1 && [...b].length > 1 ? 3 : cost]];
  });
}

// やったふたの右下に押すハンコ（ふたのまん中からの位置と大きさ）。海外の絵は、名前の下の読める字をよける
const MARK = { x: 98, y: 92, r: 67, size: 35 }, MARK_W = { x: 100, y: 98, r: 60, size: 31 };
const AREA = { r: D / 2 - 28, max: 54, min: 26, cuts };
// ふたの中の、名前と小さい字の置き方
function japanName(l) {
  const small = l.done ? { text: "", size: 50 } : l.foot ? { text: l.foot, size: 29 } : null;
  const both = small ? roundText(l.name, { ...AREA, foot: small }) : null;
  const only = !both || (both.size < 32 && !l.done) ? roundText(l.name, AREA) : null;
  return only && (!both || only.size > both.size) ? { ...only, foot: "" } : both ? { ...both, foot: small.text } : null;
}
// 日本語の名前の下に、読める字（英語の名前など）か、街の名前。ハンコがあるときは、よけて上へ寄せる
function worldName(l, wide) {
  const area = { ...AREA, wide, min: wide?.(l.name, false) ? 21 : AREA.min, ...(l.done ? { keep: { x: MARK_W.x, y: MARK_W.y + 4, r: MARK_W.r + 6 } } : null) };
  const tails = l.done ? [0, 16, 32, 48, 64, 80] : [0];
  const pair = l.read ? roundPair(l.name, l.read, area, tails) : null;
  if (pair) return pair;
  const town = l.read ? "" : l.foot || "";
  return tails
    .flatMap((tail) => [town, ""].map((text) => ({ foot: text, got: roundText(l.name, { ...area, foot: { text, size: 29, rows: text ? [text] : [], tail } }) })))
    .flatMap(({ foot, got }) => (got ? [{ ...got, foot, score: got.size + (foot && got.size >= 30 ? 12 : 0) - (got.lines.some((x) => x.text.endsWith("…")) ? 40 : 0) }] : []))
    .sort((a, b) => b.score - a.score)[0] ?? null;
}
// 日本の字と英数字のほかの名前（ヒンディー語・タイ語など）は、使う書体で幅を測る。決まった表の幅では、丸からはみ出したり、小さくなりすぎたりするため。端末の書体で書く、下の小さい字も同じ
function ruler(c, l, plain) {
  const odd = l.plain || /[^\0-ÿ　-ヿ㐀-鿿！-･]/.test(l.name), seen = new Map();
  if (!odd && !plain) return undefined;
  return (text, small) => {
    if (small ? !plain : !odd) return undefined;
    const font = small ? `700 100px ${PLAIN}` : `900 100px ${l.plain ? PLAIN : ZEN}`;
    if (!seen.has(font + text)) (c.font = font), seen.set(font + text, c.measureText(text).width / 100);
    return seen.get(font + text);
  };
}
// 置き方は、名前が同じあいだ、使い回す（入れたときの動きで、何度も描くため）。書体があとから来て幅が変わったら、計算し直す
const laid = new Map();
function layout(c, l, o) {
  const wide = o.ja ? undefined : ruler(c, l, o.plain);
  const key = [o.ja, l.name, l.read, l.foot, !!l.done, wide?.(l.name, false), wide?.(l.read || l.foot || "", true)].join("\n");
  if (!laid.has(key)) laid.set(key, o.ja ? japanName(l) : worldName(l, wide));
  return laid.get(key);
}

// o：tall 縦長／ja 日本語の絵／head [年, 題]／lids 9つ（null は空き。{name, foot, read, done, paint}）／blank 空きの言葉
//    call いちばん下の言葉／tag 合い言葉／brand 名前／at 作れる場所／risu 絵／grow ふたごとの大きさ（入れたときの動き）
// plain：小さい字と下の言葉を、端末の書体で（ふたの plain は、そのふたの名前）
function draw(c, o) {
  const dy = shift(o.tall), H = heightOf(o.tall);
  c.fillStyle = BG;
  c.fillRect(0, 0, W, H);
  c.textBaseline = "alphabetic";
  c.lineJoin = "round";
  if (o.risu) c.drawImage(o.risu, 716, dy - 4, 316, 316);
  const [year, title] = o.head;
  if (o.ja) {
    line(c, year, 64, dy + 90, 78, { font: DELA, align: "left", box: 640 });
    line(c, title, 58, dy + 218, [...title].length > 5 ? 118 : 160, { font: DELA, align: "left" });
  } else {
    const [my, ...rest] = title.split(" ");
    line(c, my, 62, dy + 88, 78, { font: DELA, align: "left" });
    if (year) line(c, year, 226, dy + 88, 78, { font: DELA, align: "left", color: SUB });
    line(c, rest.join(" "), 58, dy + 218, 134, { font: DELA, align: "left" });
  }

  const stamp = !o.lids[4] ? 4 : o.lids.findIndex((l) => !l);
  const word = o.blank;
  const latin = [...word].length === 1; // 「?」は見出しの書体で大きく
  o.lids.forEach((l, i) => {
    const { x, y } = lidAt(i, o.tall), r = D / 2, grow = o.grow?.[i] ?? 1;
    c.save();
    if (grow !== 1) c.translate(x, y), c.scale(grow, grow), c.translate(-x, -y);
    if (!l) {
      c.strokeStyle = INK;
      c.globalAlpha = i === stamp ? 1 : 0.55;
      c.lineWidth = 5;
      c.lineCap = "round";
      c.setLineDash([17, 15]);
      c.stroke(round(x, y, r - 7, i + 3));
      c.setLineDash([]);
      c.globalAlpha = 1;
      if (i === stamp) ring(c, word, x, y, 98, latin ? 128 : 50, 77, -10, { font: latin ? DELA : ZEN });
      else line(c, word, x, y, latin ? 84 : 42, { color: SUB, font: latin ? DELA : ZEN });
      c.restore();
      return;
    }
    const paint = l.paint || INK;
    c.fillStyle = shade(paint, 0.85);
    c.fill(round(x, y + 8, r - 2, i + 3));
    c.fillStyle = paint;
    c.fill(round(x, y - 4, r - 2, i + 3));
    c.strokeStyle = BG;
    c.lineWidth = 4;
    c.stroke(round(x, y - 4, r - 16, i + 30, 0.006));
    const n = layout(c, l, o);
    const small = { w: 700, color: CARD, font: o.plain ? PLAIN : ZEN };
    n?.lines.forEach((t) => line(c, t.text, x, y - 4 + t.y, n.size, { color: BG, font: l.plain ? PLAIN : ZEN }));
    if (n && "footSize" in n) n.foot.forEach((t) => line(c, t.text, x, y - 4 + t.y, n.footSize, small));
    else if (n?.foot) line(c, n.foot, x, y - 4 + n.footY, 29, small);
    if (l.done) {
      const m = o.ja ? MARK : MARK_W;
      ring(c, l.done, x + m.x, y + m.y, m.r, o.ja && [...l.done].length < 3 ? 46 : m.size, 90 + i, -14 + (i % 3) * 9, { fill: true });
    }
    c.restore();
  });

  if (o.ja) line(c, o.call, 64, dy + 1306, 35, { align: "left", box: 560 });
  else {
    line(c, o.tag, 64, dy + 1272, 26, { w: 700, color: SUB, align: "left" });
    line(c, o.call, 64, dy + 1316, 36, { align: "left", box: 640, font: o.plain ? PLAIN : ZEN });
  }
  line(c, o.brand, 1018, dy + 1280, 42, { font: DELA, align: "right" });
  line(c, o.at, 1018, dy + 1322, o.ja ? 27 : 24, { w: 700, color: o.ja ? INK : SUB, align: "right" });
}
return { W, heightOf, lidAt, draw, japanName, worldName };
})();
if (typeof module !== "undefined") module.exports = NineDraw;
