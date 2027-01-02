// 分量の中の数字が1つ（か「1〜2」の範囲）の時だけ、人数に合わせて変える。迷う表記は元のまま返す。
const N = String
  .raw`\d{1,7}(?:\.\d{1,6}|\/\d{1,3}|\s*[と・+\s]\s*\d{1,3}\/\d{1,3})?`;
const ONE = new RegExp(
  String.raw`^(\D*)(${N})(?:(\s*[〜~\-–]\s*)(${N}))?(\D*)$`,
);
const SIZE = /直径|厚|幅|角|型|号|倍|%|℃|度/;
const PACK = /[缶袋箱瓶]|パック/;
const gcd = (x, y) => y ? gcd(y, x % y) : x;

const COUNTER = "[個本枚片玉束株袋缶杯合丁尾房匹人つ]|切れ|かけ|パック|カップ";
// 「一本」「ひとつまみ」「半分」「1個半」「2個500g」を、数字1つの形にそろえる。
const plain = (raw) =>
  raw.replace(/([0-9０-９])(?=[¼-¾⅐-⅞])/g, "$1と").normalize("NFKC")
    .replace(/⁄/g, "/").replace(/(\d),(?=\d{3}(?!\d))/g, "$1")
    .replace(
      new RegExp(`[一二三四五六七八九](?=${COUNTER})`, "g"),
      (c) => "一二三四五六七八九".indexOf(c) + 1,
    )
    .replace(
      /(ひと|ふた)(?=つ|かけ|片|切れ|回し|まわし|ふり|振り|握り|にぎり)/g,
      (c) => c === "ひと" ? 1 : 2,
    )
    .replace(
      new RegExp(`(\\d)(${COUNTER}|)半(?![分熟量])`),
      "$1と1/2$2",
    )
    .replace(new RegExp(`^(\\D*)半(?=${COUNTER})`), "$11/2")
    .replace(/^(\D*)半分(?=\D*$)/, "$11/2個分")
    .replace(
      new RegExp(
        `^(\\D*\\d[\\d./と]*\\s*(?:${COUNTER}))\\s*(約?\\d+(?:\\.\\d+)?\\s*(?:k?g|ml|cc))$`,
        "i",
      ),
      "$1($2)",
    );

function times(value, factor, decimal) {
  const mixed = value.match(/^(?:(\d+)[^\d/]+)?(\d+)\/(\d+)$/);
  if (!mixed && (decimal || value.includes(".") || factor !== .5)) {
    return String(Number((Number(value) * factor).toFixed(8)));
  }
  const [, whole = 0, n, d] = mixed || [, 0, value, 1];
  if (!Number(d)) return value;
  const up = (whole * d + Number(n)) * (factor === .5 ? 1 : factor),
    down = d * (factor === .5 ? 2 : 1);
  const g = gcd(up, down), a = up / g, b = down / g, w = Math.floor(a / b);
  return a % b ? (w ? w + "と" : "") + (a % b) + "/" + b : String(w);
}

function one(text, factor) {
  const m = text.match(ONE);
  if (!m || SIZE.test(text)) return null;
  const [, head, first, dash, second, unit] = m;
  // g・ml・人分は小数、個や大さじは分数のほうが台所で読みやすい。
  const decimal = /^\s*(?:[a-zA-Z]|人|名)/.test(unit);
  return head + times(first, factor, decimal) +
    (dash ? dash + times(second, factor, decimal) : "") + unit;
}

export function scale(raw, factor) {
  if (factor === 1) return raw;
  const text = plain(raw);
  const parts = text.split(/(\([^()]*\))/);
  const outside = parts.filter((p, i) => i % 2 === 0 && /\d/.test(p));
  if (outside.length > 1) return raw;
  const many = PACK.test(outside[0] || "") &&
    Number((outside[0].match(/\d+/) || [0])[0]) > 1;
  const result = [];
  for (const [i, p] of parts.entries()) {
    // 「1個（2cm）」「2枚（1枚250g）」「2本（各100g）」のカッコは、1つ分の大きさなので変えない。
    if (
      !/\d/.test(p) ||
      (i % 2 && /cm|mm|サイズ|直径|各|^\(1[^\d\s/.〜~と・]{1,3}\s*約?\d/.test(p))
    ) {
      result.push(p);
      continue;
    }
    // 「3缶（70g）」は、1缶分か合計か分からない。
    if (i % 2 && many && !/計/.test(p)) return raw;
    const scaled = i % 2
      ? one(p.slice(1, -1), factor)?.replace(/^|$/g, (_, at) => at ? ")" : "(")
      : one(p, factor);
    if (scaled == null) return raw;
    result.push(scaled);
  }
  return /\d/.test(text) ? result.join("") : raw;
}
