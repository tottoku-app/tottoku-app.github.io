// node tools/site-nine.cjs で作ったファイル（元は app/src/lib/roundText.ts と japanClassics.ts）。ここでは直さない
"use strict";
const NineCore = (() => {
const ASCII = [28, 30, 48, 60, 63, 78, 67, 26, 40, 40, 52, 83, 30, 50, 26, 54, 50, 42, 45, 48, 49, 47, 50, 42, 51, 48, 26, 29, 60, 83, 60, 49, 79, 66, 64, 67, 67, 59, 57, 66, 69, 26, 53, 61, 57, 77, 71, 73, 63, 73, 64, 63, 59, 66, 64, 83, 63, 64, 57, 40, 54, 40, 53, 77, 38, 53, 57, 49, 57, 52, 37, 55, 53, 27, 26, 52, 24, 78, 53, 54, 57, 57, 38, 46, 39, 52, 51, 69, 54, 50, 43, 52, 24, 52, 60];
const wide = (c        ) => {
  const n = c.codePointAt(0) ;
  if (n >= 0x300 && /\p{M}/u.test(c)) return 0; // 前の字に重なる印（タイ語・ヒンディー語など）
  return n < 32 ? 0 : n < 127 ? ASCII[n - 32] / 100 : n < 0x250 ? 0.7 : other(c) ? 0.7 : n >= 0xff61 && n <= 0xff9f ? 0.5 : 1;
};
const other = (c        ) => /[\u0370-\u10ff\u1200-\u1fff]/.test(c);
const textWidth = (s        ) => [...s].reduce((a, c) => a + wide(c), 0);
const WORDS =
  /サンドイッチ|サンドバッグ|アイスランド|グランプリ|スタンディング|ニンテンドー|プリンター|プリンセス|カフェイン|ライブラリー?|フェスティバル|ランドセル|コーヒー|スタンド|ロースターズ?|ロースタリー|ベーカリー|ブリュワリー|レストラン|ダイニング|キッチン|ビストロ|テラス|ラウンジ|ホテル|ガーデン|マーケット|ストア|ショップ|カフェ|ギャラリー|パティスリー|ショコラ|ジェラート|パンケーキ|チーズ|ケーキ|クリーム|サラダ|スープ|パスタ|カレー|ソース|ライス|バーガー|サンド|トースト|ラーメン|チキン|ポーク|ビーフ|シーフード|キャベツ|ハンバーグ|ステーキ|グラタン|コロッケ|シチュー|チャーシュー|チャーハン|ヌードル|クッキー|パフェ|クロワッサン|ベーグル|タルト|プリン|アイス|チョコレート|バター|トマト|レモン|フルーツ|グリル|スパイス|テーブル|デスク|チェア|ソファ|ベッド|クッション|マットレス|カーテン|ブランケット|タオル|ランプ|バッグ|トート|リュック|シューズ|スニーカー|ブーツ|サンダル|レザー|ジャケット|コート|ワンピース|シャンプー|ドライヤー|フライヤー|フライパン|イヤホン|ヘッドホン|スピーカー|プレーヤー|カメラ|フィルム|レコード|ロボット|クリーナー|ミキサー|トースター|オーブン|メーカー|サーバー|ウォーター|カップ|グラス|ボトル|タンブラー|ホット|プレート|スマホ|ケース|カバー|オーケストラ|ミュージアム|ミュージカル|シアター|スタジオ|コンサート|ライブ|フェス|ツアー|ドラマ|アニメ|ディズニー|パーク|タワー|ツリー|ビーチ|リゾート|クルーズ|ドライブ|キャンプ|マラソン|サウナ|カラオケ|デビュー|レッスン|スクール/g;
const WHOLE = /お好み焼き?|た[いこ]焼き?|すき焼き?|おばんざい|ひつまぶし|だし巻き?|煮びたし|炊き込み|食べ(?:放題|歩き)|飲み放題|立ち(?:食い|飲み)|(?:一人|ひとり|二人|ふたり)暮らし|都道府県|推し活/g;
const NO_START = /[をぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶー々、。，．・：；！？!?,.)\]）」』】〉》〜～…％%]/;
const NO_END = /[(\[（「『【〈《&＆#＃]/;
const NEVER = 99;
const kindOf = (c        )       =>
  /[ぁ-ゟ]/.test(c) ? "hira" : /[ァ-ヺｦ-ﾟ]/.test(c) ? "kata" : /[一-鿿々〇]/.test(c) ? "kanji" : /[A-Za-z0-9À-ɏ'’.\-가-힣]/.test(c) || other(c) ? "latin" : "other";
function breaks(text        )                     {
  const x = [...text];
  const kinds         = [];
  x.forEach((c, i) => kinds.push(c === "ー" && i ? kinds[i - 1] : kindOf(c)));
  const words = new Map                ();
  const kata = (i        ) => kinds[i] === "kata";
  for (const m of text.matchAll(WORDS)) {
    const from = [...text.slice(0, m.index)].length;
    const to = from + [...m[0]].length;
    // 前かうしろに1文字だけ残るのは、別の言葉の一部（ト｜ランプ・ス｜ライス）
    if ((kata(from - 1) && !kata(from - 2)) || (kata(to) && !kata(to + 1))) continue;
    // 前かうしろが2文字だけのときは、続けて書いたほうが読みやすい（サングラス・オムライス）
    words.set(from, Math.max(words.get(from) ?? 0, kata(from - 1) && !kata(from - 3) ? 3 : 1));
    words.set(to, Math.max(words.get(to) ?? 0, kata(to) && !kata(to + 2) ? 3 : 1));
    for (let i = from + 1; i < to; i++) words.set(i, 12); // 言葉の途中
  }
  const inside = new Set        ();
  for (const m of text.matchAll(WHOLE)) for (let i = 1, at = [...text.slice(0, m.index)].length; i < [...m[0]].length; i++) inside.add(at + i);
  const out                     = [];
  for (let i = 1; i < x.length; i++) {
    const a = x[i - 1];
    const b = x[i];
    const p = kinds[i - 1];
    const q = kinds[i];
    let cost        ;
    if (NO_START.test(b) || NO_END.test(a) || b === " " || inside.has(i)) cost = NEVER;
    else if (a === " ") cost = 0;
    else if (a === "を") cost = 0.9;
    else if (p === "latin" && q === "latin") cost = NEVER;
    else if (NO_END.test(b) || /[）」』】)\]・、。：！？]/.test(a)) cost = 0.2;
    else if (p === "kata" && q === "kata") cost = words.get(i) ?? 8;
    else if (p === q) cost = a === "の" && i > 2 ? 2.2 : 7;
    else if (p === "kanji" && q === "hira") {
      // 送りがなの前では切らない。送りがなに見えず、3文字以上つづくひらがなは、別の言葉とみる（とり天｜うどん）
      let n = 0;
      while (kinds[i + n] === "hira") n++;
      cost = n >= 3 && !/[ちりきみしいけせてねめれべげびぎじえらっ]/.test(b) ? 2 : 8;
    } else if (p === "hira") {
      // 助詞のうしろは切りやすい。はじめの1〜2文字だけのひらがなは、つぎの字とひとつの言葉（ひと晩・お茶）
      const head = i < 3 || x[i - 2] === " " || x[i - 3] === " ";
      cost = head && x.slice(0, i).join("").split(" ").pop() .length < 3 ? 6 : a === "の" ? 0.5 : /[をにでとがはもへな]/.test(a) ? 0.9 : 2;
    } else cost = q === "hira" && /[のにでとがはもへや]/.test(b) && kinds[i + 1] !== "hira" ? 8 : 1.8; // 「カウンター｜の寿司」のように、助詞から行を始めない
    if (cost < NEVER) out.push([i, cost]);
  }
  return out;
}
const LINE = 1.14; // 名前の行の高さ
const FOOT = 1.42; // 名前の下の、小さい文字の行の高さ
const LONG = 32; // これより長い名前は、はじめから「…」にする
const SLIM = 48; // 英語など、1字の幅がせまい文字だけの名前のとき
const footStep = (foot                           ) => foot.size * (foot.rows && foot.rows.length > 1 ? 1.2 : FOOT);
function roundText(name        , area      )                   {
  const { r, max, min, foot, keep } = area;
  const text = cut(name.trim().replace(/[\s　]+/g, " "), /[ぁ-ヿ㐀-鿿가-힣]/.test(name) ? LONG : SLIM);
  const x = [...text];
  if (!x.length) return null;
  const at = area.cuts ? area.cuts(text) : breaks(text);
  const rows = foot ? foot.rows ?? [foot.text] : [];
  const step = foot ? footStep(foot) : 0;
  const footH = step * rows.length + (foot?.tail ?? 0); // tail：さらに下を空ける（ハンコを押す所）
  const em = (t        , small = false) => area.wide?.(t, small) ?? textWidth(t);
  const footW = rows.map((t) => em(t, true) * foot .size);
  const inside = (mid        , half        , w        ) => {
    const y = Math.max(Math.abs(mid - half), Math.abs(mid + half));
    if (keep && Math.hypot(Math.max(0, keep.x - w / 2), Math.max(0, Math.abs(keep.y - mid) - half)) < keep.r) return false;
    return y < r && w <= 2 * Math.sqrt(r * r - y * y);
  };
  const fits = (widths          , f        ) => {
    const h = f * LINE;
    const top = -(widths.length * h + footH) / 2;
    return widths.every((w, i) => inside(top + i * h + h / 2, f * 0.44, w * f)) && rows.every((_, i) => inside(top + widths.length * h + step * (i + 0.5), foot .size * 0.44, footW[i]));
  };
  let best                                                          = null;
  const tryOn = (cuts                    ) => {
    const lines           = [];
    let from = 0;
    let cost = 0;
    for (const [i, c] of [...cuts, [x.length, 0]                    ]) {
      lines.push(x.slice(from, i).join("").trim());
      from = i;
      cost += c;
    }
    const w = lines.map((t) => em(t));
    if (!fits(w, min)) return;
    let lo = min;
    let hi = max;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (fits(w, mid)) lo = mid;
      else hi = mid - 1;
    }
    const many = lines.length > 1;
    const score =
      (lo < 38 ? 38 - (38 - lo) * 2.2 : lo) - // 小さい字は、読めなくなるので強く避ける
      cost * 3.2 -
      (many ? w.filter((v) => v < 1.7).length * 8 : 0) - // 1文字だけの行
      (many ? (Math.max(...w) - Math.min(...w)) * 0.35 : 0) - // 長さのそろわない行
      (many ? lines.filter((l) => / |[：:]./.test(l) && !/^[ -~]+$/.test(l)).length * 7 : 0) - // 空白のある所を切らずに、言葉の途中を切った
      (lines.length - 1);
    if (!best || score > best.score) best = { size: lo, lines, score };
  };
  tryOn([]);
  for (let i = 0; i < at.length; i++) {
    tryOn([at[i]]);
    for (let j = i + 1; j < at.length; j++) {
      tryOn([at[i], at[j]]);
      if (x.length > 16) for (let k = j + 1; k < at.length; k++) tryOn([at[i], at[j], at[k]]);
    }
  }
  const got = best                                            ;
  if (got) {
    const h = got.size * LINE;
    const top = -(got.lines.length * h + footH) / 2;
    return { size: got.size, lines: got.lines.map((t, i) => ({ text: t, y: top + i * h + h / 2 })), footY: top + got.lines.length * h + step / 2 };
  }
  // どう分けても入らない長さ：うしろを「…」にして、入る所まで短くする
  return x.length > 4 ? roundText(cut(text, x.length - 1), area) : null;
}
function roundPair(name        , read        , area                    , tails = [0])                   {
  const words = read.trim().split(/\s+/);
  const ways = [[words.join(" ")], ...words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")])];
  let best                                         = null;
  for (const rows of ways)
    for (const size of [31, 29, 27, 25])
      for (const tail of tails) {
        const foot = { text: read, size, rows, tail };
        const got = roundText(name, { ...area, foot });
        if (!got || got.lines.some((l) => l.text.endsWith("…"))) continue;
        const gap = rows.length > 1 ? Math.abs(textWidth(rows[0]) - textWidth(rows[1])) : 0;
        const score = Math.min(got.size, 46) + (size - 25) * 1.6 - (rows.length - 1) * 3 - gap * 0.4 - tail * 0.05;
        if (!best || score > best.score) best = { ...got, foot: rows.map((text, i) => ({ text, y: got.footY + i * footStep(foot) })), footSize: size, score };
      }
  return best;
}
function cut(text        , n        ) {
  const x = [...text];
  if (x.length <= n) return text;
  let to = n - 1;
  while (to > 1 && /\p{M}/u.test(x[to])) to--;
  return x.slice(0, to).join("").replace(/[…\s]+$/, "") + "…";
}
const CLASSICS        = [
  ["浅草寺", "Senso-ji", "浅草", "Asakusa", "센소지"],
  ["渋谷", "Shibuya Crossing", "東京", "Tokyo", "시부야 스크램블"],
  ["明治神宮", "Meiji Jingu", "原宿", "Harajuku", "메이지 신궁"],
  ["築地場外市場", "Tsukiji Outer Market", "築地", "Tsukiji", "쓰키지 시장"],
  ["新宿御苑", "Shinjuku Gyoen", "新宿", "Shinjuku", "신주쿠 교엔"],
  ["谷中銀座", "Yanaka Ginza", "谷中", "Yanaka", "야나카 긴자"],
  ["下北沢", "Shimokitazawa", "東京", "Tokyo", "시모키타자와"],
  ["高尾山", "Mt. Takao", "八王子", "Hachioji", "다카오산"],
  ["鎌倉大仏", "Great Buddha", "鎌倉", "Kamakura", "가마쿠라 대불"],
  ["江の島", "Enoshima", "藤沢", "Fujisawa", "에노시마"],
  ["日光東照宮", "Nikko Toshogu", "日光", "Nikko", "닛코 도쇼구"],
  ["芦ノ湖", "Lake Ashi", "箱根", "Hakone", "아시노코 호수"],
  ["河口湖", "Lake Kawaguchi", "富士山", "Mt. Fuji", "가와구치코"],
  ["草津温泉", "Kusatsu Onsen", "群馬", "Gunma", "구사쓰 온천"],
  ["川越", "Kawagoe", "埼玉", "Saitama", "가와고에"],
  ["白川郷", "Shirakawa-go", "岐阜", "Gifu", "시라카와고"],
  ["飛騨高山", "Takayama", "岐阜", "Gifu", "다카야마"],
  ["兼六園", "Kenrokuen", "金沢", "Kanazawa", "겐로쿠엔"],
  ["松本城", "Matsumoto Castle", "松本", "Matsumoto", "마쓰모토성"],
  ["上高地", "Kamikochi", "長野", "Nagano", "가미코치"],
  ["地獄谷野猿公苑", "Snow Monkeys", "長野", "Nagano", "지고쿠다니 원숭이"],
  ["馬籠宿", "Magome", "岐阜", "Gifu", "마고메"],
  ["伏見稲荷大社", "Fushimi Inari", "京都", "Kyoto", "후시미 이나리"],
  ["金閣寺", "Kinkaku-ji", "京都", "Kyoto", "금각사"],
  ["清水寺", "Kiyomizu-dera", "京都", "Kyoto", "기요미즈데라"],
  ["嵐山の竹林", "Bamboo Grove", "京都", "Kyoto", "아라시야마 대나무숲"],
  ["錦市場", "Nishiki Market", "京都", "Kyoto", "니시키 시장"],
  ["奈良公園", "Nara Park", "奈良", "Nara", "나라 공원"],
  ["道頓堀", "Dotonbori", "大阪", "Osaka", "도톤보리"],
  ["大阪城", "Osaka Castle", "大阪", "Osaka", "오사카성"],
  ["新世界", "Shinsekai", "大阪", "Osaka", "신세카이"],
  ["姫路城", "Himeji Castle", "姫路", "Himeji", "히메지성"],
  ["有馬温泉", "Arima Onsen", "神戸", "Kobe", "아리마 온천"],
  ["城崎温泉", "Kinosaki Onsen", "兵庫", "Hyogo", "기노사키 온천"],
  ["高野山", "Koyasan", "和歌山", "Wakayama", "고야산"],
  ["熊野古道", "Kumano Kodo", "和歌山", "Wakayama", "구마노 고도"],
  ["厳島神社", "Itsukushima Shrine", "宮島", "Miyajima", "이쓰쿠시마 신사"],
  ["直島", "Naoshima", "香川", "Kagawa", "나오시마"],
  ["栗林公園", "Ritsurin Garden", "高松", "Takamatsu", "리쓰린 공원"],
  ["道後温泉", "Dogo Onsen", "松山", "Matsuyama", "도고 온천"],
  ["しまなみ海道", "Shimanami Kaido", "尾道", "Onomichi", "시마나미 해도"],
  ["太宰府天満宮", "Dazaifu Tenmangu", "福岡", "Fukuoka", "다자이후 텐만구"],
  ["由布院", "Yufuin", "大分", "Oita", "유후인"],
  ["別府温泉", "Beppu Onsen", "大分", "Oita", "벳푸 온천"],
  ["熊本城", "Kumamoto Castle", "熊本", "Kumamoto", "구마모토성"],
  ["屋久島", "Yakushima", "鹿児島", "Kagoshima", "야쿠시마"],
  ["首里城", "Shuri Castle", "那覇", "Naha", "슈리성"],
  ["竹富島", "Taketomi Island", "沖縄", "Okinawa", "다케토미섬"],
  ["美ら海水族館", "Churaumi Aquarium", "沖縄", "Okinawa", "추라우미 수족관"],
  ["銀山温泉", "Ginzan Onsen", "山形", "Yamagata", "긴잔 온천"],
  ["松島", "Matsushima", "宮城", "Miyagi", "마쓰시마"],
  ["角館", "Kakunodate", "秋田", "Akita", "가쿠노다테"],
  ["小樽運河", "Otaru Canal", "小樽", "Otaru", "오타루 운하"],
  ["青い池", "Blue Pond", "美瑛", "Biei", "비에이 청의 호수"],
  ["函館山", "Mt. Hakodate", "函館", "Hakodate", "하코다테산"],
];
const FIRST = ["伏見稲荷大社", "浅草寺", "白川郷", "河口湖", "道頓堀", "奈良公園", "厳島神社", "銀山温泉"];
const TOWN_KO                         = {
  Asakusa: "아사쿠사", Tokyo: "도쿄", Harajuku: "하라주쿠", Tsukiji: "쓰키지", Shinjuku: "신주쿠", Yanaka: "야나카", Hachioji: "하치오지", Kamakura: "가마쿠라", Fujisawa: "후지사와", Nikko: "닛코",
  Hakone: "하코네", "Mt. Fuji": "후지산", Gunma: "군마", Saitama: "사이타마", Gifu: "기후", Kanazawa: "가나자와", Matsumoto: "마쓰모토", Nagano: "나가노", Kyoto: "교토", Nara: "나라", Osaka: "오사카",
  Himeji: "히메지", Kobe: "고베", Hyogo: "효고", Wakayama: "와카야마", Miyajima: "미야지마", Kagawa: "가가와", Takamatsu: "다카마쓰", Matsuyama: "마쓰야마", Onomichi: "오노미치", Fukuoka: "후쿠오카",
  Oita: "오이타", Kumamoto: "구마모토", Kagoshima: "가고시마", Naha: "나하", Okinawa: "오키나와", Yamagata: "야마가타", Miyagi: "미야기", Akita: "아키타", Otaru: "오타루", Biei: "비에이", Hakodate: "하코다테",
};
const ZH                                               = {
  しまなみ海道: ["島波海道", "岛波海道"], 美ら海水族館: ["美麗海水族館", "美丽海水族馆"], 青い池: ["青池", "青池"], 江の島: ["江之島", "江之岛"], 芦ノ湖: ["蘆之湖", "芦之湖"], 嵐山の竹林: ["嵐山竹林", "岚山竹林"],
};
const GROUPS =
  "浅淺 渋澀涩 宮宫 築筑 場场 銀银 沢澤泽 鎌鐮镰 倉仓 仏佛 島嶋岛 東东 温溫 郷鄉乡 飛飞 騨驒 園园 獄狱 馬马 籠笼 見见 稲稻 閣阁 嵐岚 錦锦 頓顿 姫姬 厳嚴严 満滿满 別别 館馆 運运 芦蘆 戸戶户 児兒儿 沖冲 縄繩绳 庫库 覇霸 " +
  "広廣广 関關关 長长 門门 黒黑 鉄鐵铁 駅驛驿 橋桥 県縣县 区區 国國 軽輕轻 軒轩 湯汤 滝瀧泷 霊靈灵 竜龍龙 亀龜龟 蔵藏 塩鹽盐 麺麵面 鶏雞鷄鸡 寿壽 楽樂乐 湾灣 鳥鸟 焼燒烧 瀬瀨濑 浜濱滨 辺邊边 桜櫻樱 栄榮荣 恵惠 徳德 斎齋斋 岡冈 静靜 熱热 総總总 会會 横橫 渓溪";
const HAN                         = Object.fromEntries(GROUPS.split(" ").flatMap(([ja, ...rest]) => rest.map((c) => [c, ja])));
return { textWidth, breaks, roundText, roundPair, CLASSICS, FIRST, TOWN_KO, ZH, HAN };
})();
if (typeof module !== "undefined") module.exports = NineCore;
