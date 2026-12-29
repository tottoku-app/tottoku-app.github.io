"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const toy = $("toy"), picker = $("picker"), win = $("win");
  const shots = [...document.querySelectorAll(".shot")];
  const covers = shots.map(el => el.getAttribute("href"));
  const prompt = Array.from($("lead").childNodes,n=>n.nodeName==="BR" ? "\n" : n.textContent).join("");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const samples = [
    ["go-dessert.webp", "パフェ保留賞", "パフェは別腹。\n行く日は別の日。"],
    ["go-ramen.webp", "深夜の決意賞", "夜中に見つけたラーメン屋、\n昼にはもう忘れてた。"],
    ["go-beach.webp", "脳内旅行賞", "旅のしおりは完璧。\nあとは休みを取るだけ。"],
    ["cook-pancake.webp", "レシピ収集賞", "作り方は保存した。\n朝ごはんはいつものパン。"],
    ["watch-concert.webp", "来年こそ最前賞", "行きたいライブを保存して、\n気づいたときには公演後。"],
    ["go-cafe-latte.webp", "喫茶店の常連賞", "この店、もう何回も見てる。\n写真フォルダの中で。"]
  ];
  const awards = {
    new: [
      ["初対面賞", "はじめまして。\n私が保存したらしいです。"],
      ["全員初対面賞", "全部、私が保存した。\n全部、今日初めて見た。"],
      ["二度ぼれ賞", "これいいな。保存しよ。\n……もうしてた。"]
    ],
    yes: [
      ["再会賞", "これこれ！\nこれを忘れないようにしてた。"],
      ["記憶力満点賞", "全部覚えてる。\nあとは、やるだけ。"],
      ["あと一歩賞", "「いつか」って、\n今日でもいいのか。"]
    ],
    done: [
      ["有言実行賞", "見てる？ あの日の私。\nちゃんとやったよ。"],
      ["あとで卒業賞", "あの日の「いつか」、\n全部やってました。"],
      ["伏線回収賞", "あの日の「いつか」が、\n今年の思い出になりました。"]
    ]
  };
  const pick = a => a[Math.floor(Math.random()*a.length)];
  const feelings = ["new","yes","done"];
  const landing = "https://tottoku-app.jp/gacha/";
  // 回答が増えたら、2番目に多い答えや偏りにも注目する。
  const extra = [
    ["記憶まっさら賞","過去の私から届く、\n毎回ネタバレなしの新作。"],
    ["歩く保存庫賞","何を保存したか全部言える。\nいつやるかは聞かないで。"],
    ["全部回収賞","いつかやるリスト、\n気づけば思い出リスト。"],
    ["記憶のすきま賞","覚えてるのも、やったのも少々。\nあとは本日の新着です。"],
    ["脳内付せん賞","忘れず、消さず、\n頭のすみに貼ってある。"],
    ["行動が主役賞","保存をめくるたび、\n「これやった！」が止まらない。"],
    ["記憶かくれんぼ賞","たまに知ってる顔がある。\n全部、私が選んだのに。"],
    ["抜き打ち実行賞","忘れてばかりかと思ったら、\nちゃっかりやってた。"],
    ["温め上手賞","だいたい覚えてる。\n弱火でじっくり、年を越す。"],
    ["出番待ち賞","やったことより、\n次にやりたいことが多い。"],
    ["本能で回収賞","忘れたものは思い出せない。\nやりたいことはやっていた。"],
    ["次も楽しみ賞","やったことが一番多い。\n次の楽しみも覚えてる。"],
    ["毎日が初見賞","これ誰が選んだの？\nセンスいいな、私。"],
    ["記憶の番人賞","保存したことなら、\nほぼ全部ご説明できます。"],
    ["実行の鬼賞","「いつか」って書いて、\n「だいたいやる」って読む。"],
    ["三等分の奇跡賞","忘れた、覚えてた、やった。\nここまできれいに三等分。"]
  ];
  function extraAward(counts, total, high) {
    const i = counts.indexOf(high);
    if (high === total) return total >= 5 ? extra[i] : null;
    const rest = counts.filter((_, j) => j !== i);
    if (rest.includes(high)) return total >= 6 && rest.every(n => n === high) ? extra[15] : null;
    if (total < 4) return null;
    if (total >= 8 && high * 4 >= total * 3) return extra[12 + i];
    if (rest[0] === rest[1]) return extra[3 + i];
    return extra[6 + i*2 + (rest[0] > rest[1] ? 0 : 1)];
  }
  // 写真ごとの最後の返事を数える。同数なら両方の特徴を反映する。
  function diagnose(counts, legacy=false) {
    const [forgot,remembered,did] = counts;
    const total = forgot+remembered+did, high = Math.max(...counts);
    const leaders = feelings.filter((_,i) => counts[i]===high);
    const kind = leaders[0];
    const ties = {
      "new-yes": [did ? "記憶の綱引き賞" : "半分初対面賞","覚えてた私と、\nすっかり忘れてた私。"],
      "new-done": ["振れ幅大賞","やったことも、忘れたことも。\nどっちも私です。"],
      "yes-done": ["着々と実行賞","覚えてた数だけ、\nちゃんとやってた。"],
      "new-yes-done": ["三拍子そろった賞","忘れる。覚える。やってみる。\n全部、同じくらい私。"]
    };
    const bonus = !legacy && extraAward(counts,total,high);
    const [title,phrase] = bonus || ties[leaders.join("-")] || awards[kind][total===1?0:high===total?1:2];
    const summary = total+"枚中"+(leaders.length>1 ?
      "、忘れてた"+forgot+"枚、覚えてた"+remembered+"枚、もうやった"+did+"枚。" :
      high+"枚"+({new:"、覚えてなかった。",yes:"、まだ覚えてた。",done:"、もうやってた。"}[kind]));
    return {title,phrase,counts,total,summary,kind,link:landing+(bonus?"#r2=":"#r=")+counts.join("-")};
  }
  // 写真を使わない診断。3問目だけで決まらないよう、場面と行動の組み合わせにそれぞれ結末を用意。
  const stories = [
    {
      topic:"おいしそうなお店", image:"go-ramen.webp", question:"そのお店、どう残す？",
      saves:["とりあえずスクショ","口コミも地図も見る","「ここ行こ！」と送る"],
      end:"あのお店、どうなった？", answers:["どのお店だっけ？","まだ行列に並ぶ覚悟がない","実はもう食べた"],
      results:[
        ["幻の常連賞","何度も通った気がする。\nたぶん、タイムラインで。"],
        ["脳内食レポ賞","まだ一口も食べてないのに、\n頼むメニューは決まってる。"],
        ["一枚でごちそう賞","あの日のスクショが、\n今日の一食に化けました。"],
        ["迷子の名店賞","駅から徒歩何分か覚えてる。\n店の名前が出てこない。"],
        ["下調べ五つ星賞","混む時間も裏技も知ってる。\n初来店の日だけが未定。"],
        ["当たりを引く舌賞","口コミを読み込んだ私へ。\n最後のひと口まで正解でした。"],
        ["言い出しっぺ失踪賞","「ここ行こうよ！」\nと言った私が、ここを知らない。"],
        ["日程調整中賞","行きたい人は全員いる。\n全員の空いてる日がない。"],
        ["乾杯まで最速賞","「ここ行こ」の次の写真が、\nもう乾杯だった。"]
      ]
    },
    {
      topic:"次の旅で見たい絶景", image:"go-beach.webp", question:"その景色、どう残す？",
      saves:["写真を一枚保存","行き方と宿まで調べる","旅仲間に送る"],
      end:"あの景色、今は？", answers:["どこの国だっけ？","休みが取れたら行く","自分の目で見てきた"],
      results:[
        ["謎の絶景賞","海、きれい。空、青い。\n手がかり、以上。"],
        ["指先世界一周賞","移動は親指だけ。\n行きたい場所は国境を越えた。"],
        ["画面の向こう側賞","保存したのと同じ景色に、\n今度は自分が写ってる。"],
        ["乗り換えの達人賞","途中駅だけ妙に覚えてる。\n目的地は記憶の彼方。"],
        ["有休待ち賞","旅のしおりは完成した。\n有休の申請は下書きのまま。"],
        ["旅のしおり完走賞","画面でたどった道を、\n自分の足で歩いた。"],
        ["次どこだっけ賞","旅仲間からの「いいね！」\n何の話か、ちょっと遡ります。"],
        ["いつかの修学旅行賞","グループ名はもう旅先。\n出発年はまだ決まってない。"],
        ["集合写真賞","「いつか一緒に」の全員が、\n同じ景色に収まりました。"]
      ]
    },
    {
      topic:"推しのライブ情報", image:"watch-concert.webp", question:"その告知、どう残す？",
      saves:["告知画像をスクショ","日程と会場を調べる","推し仲間に送る"],
      end:"そのライブ、どうなった？", answers:["えっ、いつの話？","行きたい気持ちは最前列","現地で見届けた"],
      results:[
        ["時差で大歓喜賞","初めて見た気分で喜んだ。\n二度目の告知、私のスクショ。"],
        ["心は最前列賞","あとはチケットだけ。\nいちばん大事なやつだけ。"],
        ["生で浴びた賞","あの日の小さな画面が、\n目の前いっぱいのステージに。"],
        ["会場だけ詳しい賞","最寄り駅も出口もわかる。\n何公演の話かは聞かないで。"],
        ["遠征準備万端賞","乗る新幹線も決めてある。\n行けるかは、また別の話。"],
        ["段取りの勝利賞","当日の私が泣けたのは、\nあの日の私が調べたから。"],
        ["自分に初耳賞","教えてくれてありがとう。\n最初に送ったの、私だった。"],
        ["団扇会議賞","うちわに書く言葉まで決めた。\nまだ家にいる。"],
        ["一緒に叫んだ賞","トークの「やばい」が、\n会場で声になった。"]
      ]
    }
  ];
  function quickResult(id) {
    const story = stories[Math.floor(id/9)];
    const [title,phrase] = story.results[id%9];
    const kind = feelings[id%3];
    return {title,phrase,kind,quiz:id,summary:"3問でわかった私の保存グセ",link:landing+"#q="+id};
  }
  const quizzes = Array.from({length:27},(_,id)=>quickResult(id));
  function compareWith(result) {
    const pair = [friend.kind,result.kind].sort().join("-");
    const duo = {
      "new-new":"ふたりで見返せば、毎回サプライズ。",
      "new-yes":"忘れる係と、覚えてる係。いいコンビ。",
      "done-new":"ひとりが忘れる前に、もうひとりが実行。",
      "yes-yes":"ふたりとも覚えてる。あとは日程だけ。",
      "done-yes":"覚えてるうちに誘ってくれそうなふたり。",
      "done-done":"「今度行こう」が本当に実現するふたり。"
    };
    const same = friend.title===result.title;
    const lead = same ? "ふたりとも「"+result.title+"」！" : "友だちは「"+friend.title+"」。";
    const tied = a => a.counts && a.counts.filter(n=>n===Math.max(...a.counts)).length>1;
    if (same) return lead + "\n保存グセまでそっくり。今度は一緒に何する？";
    if (friend.quiz!=null && result.quiz!=null && Math.floor(friend.quiz/9)===Math.floor(result.quiz/9))
      return lead + "\n" + ["行きたい店、送り合ってみる？","次の旅はふたりで計画してみる？","次のライブ、ふたりで行く？"][Math.floor(friend.quiz/9)];
    return lead + "\n" + (tied(friend) || tied(result) ? "次は一緒に撮った写真で勝負？" : duo[pair]);
  }
  function invitation() {
    const quiz = /^#q=(0|[1-9]\d?)$/.exec(location.hash);
    if (quiz) return quizzes[Number(quiz[1])];
    const match = /^#r(2?)=(0|[1-9]\d?)-(0|[1-9]\d?)-(0|[1-9]\d?)$/.exec(location.hash);
    if (!match) return;
    const result = diagnose(match.slice(2).map(Number),!match[1]);
    if (result.total>=1 && result.total<=30) return result;
  }
  const friend = invitation();
  // 各賞が初めて出せる最小の枚数で並べる。記録してよいのは集めた賞の番号だけ。
  const catalog = [[1,0,0],[0,1,0],[0,0,1],[2,0,0],[0,2,0],[0,0,2],[1,1,0],[1,0,1],[0,1,1],
    [2,1,0],[0,2,1],[1,0,2],[1,1,1],[2,2,1],
    [5,0,0],[0,5,0],[0,0,5],[2,1,1],[1,2,1],[1,1,2],
    [3,1,0],[3,0,1],[1,3,0],[0,3,1],[1,0,3],[0,1,3],
    [6,1,1],[1,6,1],[1,1,6],[2,2,2]].map(a=>diagnose(a));
  const albumKey = "tottoku.gacha.2026.awards";
  const allAwards = catalog.concat(quizzes);
  let quizSection = false;
  const earned = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(albumKey));
    if (Array.isArray(saved)) {
      for (const id of saved) if (Number.isInteger(id) && allAwards[id]) earned.add(id);
      $("remember").checked = true;
    }
  } catch { /* 保存できない端末でもこの回は集められる */ }
  function rememberAwards() {
    const keep = $("remember").checked;
    try {
      if (keep) localStorage.setItem(albumKey,JSON.stringify([...earned]));
      else localStorage.removeItem(albumKey);
      $("memory-note").textContent = keep ? "写真やひとことは残りません。オフにすると記録を消します。" :
        "このページを閉じるまで集められます。";
    } catch {
      $("remember").checked = !keep;
      $("memory-note").textContent = keep ? "この端末ではページを閉じるまで集められます。" :
        "記録を消せませんでした。ブラウザのサイトデータをご確認ください。";
    }
  }
  function bookLink(result) {
    const id = result?.quiz!=null ? catalog.length+result.quiz :
      result?.counts ? catalog.findIndex(a=>a.title===result.title) : -1;
    if (id>=0) quizSection = result.quiz!=null;
    else if (!result) quizSection = [...earned].some(i=>i>=catalog.length);
    const isNew = id>=0 && !earned.has(id);
    if (isNew) {
      earned.add(id);
      if ($("remember").checked) rememberAwards();
    }
    const label = "賞あつめ　"+earned.size+" / "+allAwards.length;
    $("home-book").hidden = !earned.size;
    $("home-book").textContent = label;
    $("result-book").hidden = id<0;
    $("result-book").textContent = (isNew ? "新しい賞！　" : "")+label;
  }
  bookLink();
  $("remember").onchange = rememberAwards;
  function showBook(quick) {
    const list = quick ? quizzes : catalog;
    const offset = quick ? catalog.length : 0;
    const first = list.findIndex((_,i)=>!earned.has(offset+i));
    const photoCount = catalog.filter((_,i)=>earned.has(i)).length;
    $("album-title").textContent = "賞あつめ　"+earned.size+" / "+allAwards.length;
    $("quiz-book").textContent = "3問診断　"+(earned.size-photoCount)+" / "+quizzes.length;
    $("photo-book").textContent = "写真　"+photoCount+" / "+catalog.length;
    $("quiz-book").setAttribute("aria-pressed",String(quick));
    $("photo-book").setAttribute("aria-pressed",String(!quick));
    let hint="このページの賞は全部そろったよ！";
    if (earned.size===allAwards.length) hint="全種類そろった！今年の「あとで」名人。";
    else if (first>=0 && quick) {
      const story=stories[Math.floor(first/9)];
      hint="「"+story.topic+"」で「"+story.saves[Math.floor(first/3)%3]+"」を選ぶと、まだ見ぬ賞があるよ。";
    } else if (first>=0) {
      const {counts,total}=list[first];
      const labels=["忘れてた","覚えてた","もうやった"];
      const clues=labels.filter((_,i)=>counts[i]===Math.max(...counts));
      hint=total+"枚で「"+clues.join("」と「")+"」"+(clues.length>1 ? "が同点のときに出る賞があるよ。" : "が一番多いときに出る賞があるよ。");
    }
    $("album-hint").textContent=hint;
    $("restart").hidden = quick || !pictures.length;
    $("stamps").replaceChildren(...list.map((a,i)=>{
      const stamp=document.createElement("span");
      stamp.className = earned.has(offset+i) ? "earned" : "";
      stamp.textContent = earned.has(offset+i) ? a.title : quick ? ["お店","旅","推し"][Math.floor(i/9)]+"の賞" : a.total+"枚から";
      return stamp;
    }));
  }
  $("quiz-book").onclick = () => showBook(true);
  $("photo-book").onclick = () => showBook(false);
  $("home-book").onclick = $("result-book").onclick = () => {
    showBook(quizSection);
    if (!$("memory-note").textContent) $("memory-note").textContent = $("remember").checked ?
      "写真やひとことは残りません。オフにすると記録を消します。" : "今はこのページを閉じるまで集められます。";
    $("album").showModal();
    $("album").scrollTop=0;
  };
  $("keep-playing").onclick = () => $("album").close();
  $("restart").onclick = () => {
    $("album").close();
    if (win.open) win.close();
    for (const picture of pictures) delete picture.feeling;
    bag = [];
    if (selection) spin(selection.files,false,true);
    else spin();
  };
  const app = document.querySelector("#win .app");
  if (friend) {
    $("intro-copy").textContent = "届いたのは「"+friend.title+"」";
    $("friend").textContent = (friend.quiz!=null ? "3問で診断。" : friend.total+"枚で診断。")+"あなたは何賞？";
    $("friend").hidden = false;
  }
  if (friend || location.hash==="#play") {
    for (const link of [app,document.querySelector("footer .store")]) {
      const url = new URL(link.href);
      url.searchParams.set("ct",(friend?"gacha26_friend":"gacha26_play")+(link===app?"_result":"_top"));
      link.href = url.href;
    }
  }
  const pitches = {
    new: ["次は、忘れたころに会える。","気になる投稿を「とっとく」に保存。缶を振ると、前に保存した1枚が出てきます。"],
    yes: ["「いつか行きたい」を、今週末に。","とっとくなら、SNSで見つけたお店をそのまま保存。行きたい日に予定を入れられます。"],
    done: ["あの日の「やった」を残そう。","とっとくで、お店に「行った」、レシピに「作った」のハンコ。後からまとめて見返せます。"],
    demo: ["次は、自分の保存で。","とっとくにお店やレシピを保存して、缶をひと振り。今日の1枚を引けます。"]
  };
  // 同じ写真でも本人の回答でリスの動作とコメントが変わる。
  const quips = {
    new:["証拠はある。記憶はない。","保存した私、趣味が合う。","忘れたおかげで二度ときめいた。"],
    yes:["記憶力はある。決行日がない。","「今度行こう」の今度、いつ？","来年の私へ。よろしくね。"],
    done:["「いつか」を回収してきました。","あの日の私、ナイス保存。","保存して終わらない私、えらい。"],
    demo:["次は自分の写真で運試し。","今年のスクショ、何枚あるかな。"]
  };
  let pictures = [], bag = [], previous = null, active, busy = false, generation = 0;
  let award, cardURL, readyCard, revision = 0, timer, on = false, audio;
  const sound = $("audio");

  // 効果音だけを端末で作る。音をオンにしたときだけ再生。
  function click(hz) {
    if (!on || !audio) return;
    const src = audio.createOscillator(), vol = audio.createGain(), t = audio.currentTime;
    src.type = "triangle";
    src.frequency.setValueAtTime(hz, t);
    src.frequency.exponentialRampToValueAtTime(hz/3,t+.055);
    vol.gain.setValueAtTime(.16,t);
    vol.gain.exponentialRampToValueAtTime(.0001,t+.07);
    src.connect(vol).connect(audio.destination);
    src.start(t);
    src.stop(t+.08);
  }
  const Context = window.AudioContext || window.webkitAudioContext;
  sound.hidden = !Context;
  sound.onclick = () => {
    try {
      audio ??= new Context();
      on = !on;
      sound.setAttribute("aria-pressed",String(on));
      sound.title = on ? "効果音をオフ" : "効果音をオン";
      sound.querySelector("use").setAttribute("href",on ? "#sound" : "#muted");
      if (on) { audio.resume().catch(()=>{}); click(730); }
    } catch { sound.hidden = true; }
  };
  document.querySelectorAll("dialog .x").forEach(el => el.onclick = () => el.closest("dialog").close());
  $("help").onclick = () => $("guide").showModal();
  document.querySelector("#guide .ok").onclick = () => $("guide").close();
  $("view").onclick = () => {
    $("full").src = active.src;
    $("large").showModal();
  };
  $("large").onclose = () => $("full").removeAttribute("src");
  $("large").onclick = e => { if (e.target === $("full")) $("large").close(); };

  const limit = 30;
  // 選択したファイルの参照は、このページを開いている間だけ。画像の展開は引くときの1枚だけ。
  let selection = null;
  function shuffled(values) {
    for (let i=values.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [values[i],values[j]]=[values[j],values[i]];
    }
    return values;
  }
  function round(source) {
    const unseen=[], seen=[];
    source.files.forEach((_,i)=>{
      if (!source.failed.has(i)) (source.seen.has(i) ? seen : unseen).push(i);
    });
    // 既出分を混ぜるのは残りが30枚を切ってから。先頭30枚だけには偏らせない。
    const order = shuffled(seen).concat(shuffled(unseen));
    return {
      take() {
        const index=order.pop();
        if (index===undefined) return;
        return {index,file:source.files[index]};
      }
    };
  }
  const paste = $("paste");
  const supportsPaste = typeof navigator.clipboard?.read === "function";
  function refresh() {
    const count = pictures.length;
    $("quick").hidden = $("choose").hidden = $("demo").hidden = !!count;
    $("open-app").hidden = !!count || !/iPhone|iPod|iPad/.test(navigator.userAgent);
    $("pick-folder").hidden = !!count || !("webkitdirectory" in $("folder"));
    $("folder-info").hidden = $("pick-folder").hidden;
    $("again").hidden = $("manage").hidden = !count;
    paste.hidden = !supportsPaste || count >= limit;
    $("add").hidden = !!selection || count < 2 || count >= limit;
    $("more").hidden = !!selection || !count || count >= limit;
    $("remix").hidden = $("mix-again").hidden = !selection;
    if (selection) {
      paste.hidden = true;
      const left = selection.files.length-selection.failed.size-selection.seen.size;
      $("remix").textContent = "混ぜて最初から";
      $("mix-again").textContent = left ? "混ぜて最初から（未登場"+left+"枚）" : "混ぜて最初から";
    }
    $("again").querySelector("span").textContent = count===1 ? "写真を足して回す" : "ガチャを回す";
    $("lead").textContent = selection ? selection.files.length+"枚からランダムに"+count+"枚。" :
      count ? count+"枚の写真が入っているよ。" : prompt;
    toy.setAttribute("aria-label", count ? "選んだ写真でガチャを回す" : "写真なしで3問診断");
    const drawn = pictures.filter(p => p.src);
    shots.forEach((el,i) => el.setAttribute("href",count ? drawn[shots.length-1-i]?.src || "main.png" : covers[i]));
  }
  refresh();
  function setBusy(value) {
    busy = value;
    [toy,paste,$("again"),$("quick"),$("choose"),$("pick-folder"),$("demo"),$("add"),$("replace"),$("clear"),$("mix-again"),$("help")].forEach(b => b.disabled = value);
  }
  function clearPictures() {
    for (const p of pictures) if (p.src) URL.revokeObjectURL(p.src);
    pictures = []; bag = []; previous = active = selection = null;
    picker.value = "";
    $("drawn").removeAttribute("src");
    $("full").removeAttribute("src");
    refresh();
  }
  $("clear").onclick = () => {
    clearPictures();
    message("写真を外しました。");
    $("choose").focus({preventScroll:true});
  };
  let adding = false, choosing = false;
  function choose(add) {
    adding = add;
    choosing = true;
    picker.click();
  }
  picker.oncancel = () => {choosing = false;};
  $("choose").onclick = $("replace").onclick = $("own").onclick = () => choose(false);
  $("add").onclick = $("more").onclick = () => choose(true);
  picker.onchange = () => {
    choosing = false;
    const files = Array.from(picker.files || []);
    picker.value = "";
    if (files.length) spin(files,adding);
  };

  const imageType = /^image\/(?:png|jpe?g|gif|webp|avif|hei[cf]|bmp)$/i;
  const folder = $("folder");
  $("pick-folder").onclick = () => {
    choosing = true;
    folder.click();
  };
  folder.oncancel = () => { choosing=false; };
  folder.onchange = () => {
    choosing=false;
    const files = Array.from(folder.files || []).filter(file =>
      file.size && file.size<=25000000 && (imageType.test(file.type) ||
      (!file.type && /\.(?:png|jpe?g|gif|webp|avif|hei[cf]|bmp)$/i.test(file.name))));
    folder.value="";
    if (files.length) spin(files);
    else message("25MB以下の画像が入ったフォルダを選んでね。");
  };
  // 画像を選んでから、当たった1枚だけを端末内で縮小する。
  async function localPicture(file) {
    if ((file.type && !imageType.test(file.type)) || !file.size || file.size > 25000000) return;
    let url;
    try {
      const img = new Image();
      url = URL.createObjectURL(file);
      img.src = url;
      await img.decode();
      const factor = Math.min(1, 1440/Math.max(img.naturalWidth,img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.max(1,Math.round(img.naturalWidth*factor));
      c.height = Math.max(1,Math.round(img.naturalHeight*factor));
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#F6EFE1";
      ctx.fillRect(0,0,c.width,c.height);
      ctx.drawImage(img,0,0,c.width,c.height);
      const blob = await new Promise(r => c.toBlob(r,"image/jpeg",.9));
      c.width = c.height = 1;
      if (blob) return URL.createObjectURL(blob);
    } catch { /* 未対応の形式はまとめて案内する */ }
    finally { if (url) URL.revokeObjectURL(url); }
  }
  function message(text) {
    $("state").textContent = $("photo-note").textContent = text;
  }
  function canImport() {
    return !busy && !document.querySelector("dialog[open]");
  }
  // 明示的に押されたときだけ読む。テキストやURLは取り出さない。
  paste.onclick = async () => {
    if (!canImport()) return;
    const current = ++generation;
    setBusy(true);
    message("");
    const files = [];
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const type = item.types.find(t => imageType.test(t));
        if (type) files.push(await item.getType(type));
        if (current !== generation || (pictures.length && files.length + pictures.length > limit)) break;
      }
    } catch {
      if (current === generation) message("貼り付けられませんでした。写真から選んでね。");
      return;
    } finally {
      if (current === generation) setBusy(false);
    }
    if (current !== generation) return;
    if (files.length) spin(files,true);
    else message("画像が見つかりません。スクショをコピーしてから押してね。");
  };
  window.addEventListener("paste",e => {
    if (!canImport()) return;
    const files = Array.from(e.clipboardData?.files || []);
    if (!files.length) return;
    e.preventDefault();
    spin(files,true);
  });
  function endDrag() {
    if (document.body.classList.contains("dropping")) {
      document.body.classList.remove("dropping");
      if (!busy) refresh();
    }
  }
  window.addEventListener("dragover",e => {
    e.preventDefault();
    if (!canImport() || !Array.from(e.dataTransfer.types).includes("Files")) return;
    e.dataTransfer.dropEffect = "copy";
    document.body.classList.add("dropping");
    $("lead").textContent = "ここで離すと回るよ！";
  });
  window.addEventListener("dragleave",e => { if (!e.relatedTarget) endDrag(); });
  window.addEventListener("drop",e => {
    e.preventDefault();
    endDrag();
    if (!canImport()) return;
    const files = Array.from(e.dataTransfer.files);
    if (files.length) spin(files,true);
    else message("画像ファイルをドロップしてね。");
  });

  // 追加分から先に引き、未抽選の写真は次に残す。壊れた写真なら別の1枚を選ぶ。
  async function draw(current,files,add,source) {
    const deck = files.length && source ? round(source) : null;
    const fresh = deck ? Array.from({length:limit},()=>deck.take()).filter(Boolean) :
      files.map(f => ({file:f.slice(0,f.size,f.type)}));
    if (deck && !fresh.length) return;
    const pool = fresh.length ? fresh : pictures;
    let remaining = fresh.length ? fresh.slice() : bag;
    let failed = 0;
    while (true) {
      if (!remaining.length) remaining = pool.length ? pool.slice() : samples.map(([src,...result])=>({src,result}));
      let eligible = remaining;
      if (source) {
        const unseen = remaining.filter(p=>!source.seen.has(p.index));
        if (unseen.length) eligible=unseen;
        else if (remaining.length>1) eligible=remaining.filter(p=>p.index!==source.last);
      } else if (previous && remaining.length>1) eligible=remaining.filter(p=>p.src!==previous);
      const chosen = pick(eligible);
      remaining.splice(remaining.indexOf(chosen),1);
      if (chosen.file) {
        const src = await localPicture(chosen.file);
        if (current !== generation) {
          if (src) URL.revokeObjectURL(src);
          return;
        }
        delete chosen.file;
        if (!src) {
          pool.splice(pool.indexOf(chosen),1);
          if (source) {
            source.failed.add(chosen.index);
            const spare = (deck || source.deck)?.take();
            if (spare) { pool.push(spare); remaining.push(spare); }
          }
          failed++;
          if (!pool.length) break;
          if (!(failed%24)) {
            await new Promise(resolve=>setTimeout(resolve,0));
            if (current!==generation) return;
          }
          continue;
        }
        chosen.src = src;
      }
      if (files.length) {
        if (!add || !pictures.length) clearPictures();
        if (source) {
          selection=source;
          source.deck=deck;
        }
        pictures.push(...pool);
        bag.push(...remaining);
      } else bag = remaining;
      if (source) {
        source.seen.add(chosen.index);
        source.last=chosen.index;
      }
      previous = chosen.src;
      if (failed) message(failed+"枚を開けなかったので、ほかの写真から引いたよ。");
      return chosen;
    }
    message(failed+"枚を開けませんでした。25MB以下の写真かスクショを選んでね。");
  }
  function cleanupCard() {
    revision++;
    clearTimeout(timer);
    if (cardURL) URL.revokeObjectURL(cardURL);
    readyCard = cardURL = award = null;
    $("generated").removeAttribute("src");
    $("generated").hidden = true;
    $("sample-photo").removeAttribute("src");
    $("fallback").hidden = true;
    $("custom").open = false;
    $("comment").value = $("out").value = "";
    resetSharing();
    $("notice").textContent = $("compare").textContent = $("plain-result").textContent = "";
    $("award-name").textContent = $("generated").alt = "";
    document.body.classList.remove("showing-card");
  }
  function showAward(result) {
    cleanupCard();
    award = result;
    bookLink(result);
    app.hidden = $("award").hidden = $("result-actions").hidden = !result;
    $("prize").hidden = $("answers").hidden = !!result;
    const heading = result ? "award-name" : "result-title";
    win.setAttribute("aria-labelledby",heading);
    if (result) {
      // 画面を撮っても背景や前の写真が入らないようにする。
      document.body.classList.add("showing-card");
      $("sample").hidden = result.kind!=="demo";
      if (result.kind==="demo") $("sample-photo").src = active.src;
      $("privacy-note").textContent = result.quiz!=null ? "リンクには賞の番号だけ。\nX・Threadsは画像を保存して添付。" : result.counts ?
        "写真は非公開。X・Threadsは画像を保存して添付。" : "見本で遊んだ結果として共有します。";
      $("award-name").textContent = result.title;
      $("plain-result").textContent = result.title+"\n"+result.phrase;
      $("plain-result").hidden = false;
      $("compare").hidden = !(result.summary && friend);
      if (!$("compare").hidden) $("compare").textContent = compareWith(result);
      [$("benefit").textContent,$("feature").textContent] = pitches[result.kind];
      if (result.quiz!=null) {
        [$("benefit").textContent,$("feature").textContent] = [
          ["「あの店どこだっけ」を、地図で。","とっとくに気になるお店を保存。出かけた先で近くのお店を見つけよう。"],
          ["「いつか行きたい」を旅のしおりに。","とっとくに旅先の投稿を保存して、次の旅の行き先を決めよう。"],
          ["あの告知、どこに保存したっけ？","とっとくに気になる投稿をまとめて、推しの名前で探そう。"]
        ][Math.floor(result.quiz/9)];
      }
      prepareCard();
    } else {
      $("result-title").textContent = "これ、覚えてた？";
      $("phrase").textContent = "タップで拡大。答えると賞が出るよ。";
    }
    win.scrollTop = 0;
    if (win.open) $(heading).focus({preventScroll:true});
  }
  $("answers").onclick = e => {
    const answer = e.target.dataset.feeling;
    if (!feelings.includes(answer) || !pictures.length || award) return;
    active.feeling = answer;
    const counts = feelings.map(f => pictures.filter(p=>p.feeling===f).length);
    click(460);
    showAward(diagnose(counts));
  };
  async function spin(files = [],add = false,remix = false,quizResult = null) {
    if (busy || $("guide").open || $("quiz").open || $("large").open || $("album").open || (win.open && !files.length)) return;
    const room = limit - pictures.length;
    if (add && pictures.length && (selection || files.length > room)) {
      message(selection ? "写真を入れ替えるには「選び直す」を押してね。" :
        room ? "追加できるのはあと"+room+"枚です。" : "30枚入っています。写真を選び直してね。");
      return;
    }
    const source = !files.length || remix ? selection :
      files.length>limit ? {files,seen:new Set(),failed:new Set()} : null;
    const current = ++generation;
    endDrag();
    setBusy(true);
    if (win.open) win.close();
    message("");
    $("lead").textContent = "ガチャガチャ……";
    toy.classList.add("spinning");
    const repeat = !!quizResult || (!files.length && !!pictures.length);
    toy.classList.toggle("quick",repeat);
    if (on) {
      audio.resume().catch(()=>{});
      for (const delay of repeat ? [0,110,210,316,470] : [0,110,210,316,470,630,850]) {
        if (reduced.matches && delay) break;
        setTimeout(()=>{if (current===generation) click(delay<600 ? 780 : 350);},delay);
      }
    }
    const animation = new Promise(resolve => setTimeout(resolve,reduced.matches ? 30 : repeat ? 540 : 1050));
    const chosen = quizResult || await draw(current,files,add,source);
    if (current !== generation) return;
    if (chosen) {
      if (!quizResult) {
        active = chosen;
        $("drawn").src = active.src;
      }
      await animation;
      if (current !== generation) return;
    }
    toy.classList.remove("spinning");
    refresh();
    setBusy(false);
    if (!chosen) return;
    $("caption").textContent = active?.feeling ? "答え直せるよ" :
      selection ? selection.files.length+"枚から抽選　"+(pictures.length-bag.length)+" / "+pictures.length+"枚" :
      pictures.length>1 ? (pictures.length-bag.length)+" / "+pictures.length+"枚" : "あなたの1枚";
    $("prize").classList.toggle("personal",!!pictures.length);
    $("own").hidden = !!pictures.length;
    $("next").textContent = quizResult ? "もう一度診断" : pictures.length===1 ? "別の写真を選ぶ" :
      pictures.length && bag.length ? "次の1枚" : selection ? "同じ写真で続ける" : "もう一度引く";
    showAward(quizResult || (active.result && {title:active.result[0],phrase:active.result[1],kind:"demo",link:landing+"#play"}));
    win.showModal();
    win.scrollTop = 0;
    $(win.getAttribute("aria-labelledby")).focus({preventScroll:true});
  }
  win.onclose = () => {
    if (win.open) return;
    cleanupCard();
    if (!busy) toy.focus({preventScroll:true});
  };
  $("next").onclick = () => {
    if (award?.quiz!=null) {
      win.close();
      return startQuiz();
    }
    if (pictures.length === 1) return choose(false);
    win.close();
    spin();
  };
  $("demo").onclick = () => { $("guide").close(); spin(); };
  const quiz = $("quiz"), choices = $("choices");
  let steps = [];
  function ask() {
    const story = stories[steps[0]];
    const i = steps.length;
    $("step").textContent = "保存グセ診断　"+(i+1)+" / 3";
    $("scene").hidden = !story;
    if (story) $("scene").src = story.image;
    $("question-title").textContent = [ "つい保存するのは？",story?.question,story?.end ][i];
    const options = [stories.map(s=>s.topic),story?.saves,story?.answers][i];
    choices.replaceChildren(...options.map((label,n)=>{
      const button = document.createElement("button");
      button.className="outline";
      button.textContent=label;
      button.onclick = () => {
        if (!quiz.open || !button.isConnected || i!==steps.length) return;
        click(430+i*80);
        steps.push(n);
        if (steps.length<3) return ask();
        const result = quizzes[steps[0]*9+steps[1]*3+n];
        quiz.close();
        steps = [];
        spin([],false,false,result);
      };
      return button;
    }));
    $("previous").hidden=i===0;
    quiz.scrollTop=0;
    if (quiz.open) $("question-title").focus({preventScroll:true});
  }
  function startQuiz() {
    if (!canImport() || pictures.length) return;
    steps=[];
    message("");
    ask();
    quiz.showModal();
    $("question-title").focus({preventScroll:true});
  }
  $("previous").onclick = () => { if (steps.length) { steps.pop(); ask(); } };
  $("quick").onclick = startQuiz;
  $("remix").onclick = $("mix-again").onclick = () => {
    if (selection) spin(selection.files,false,true);
  };
  $("again").onclick = () => pictures.length===1 ? choose(true) : spin();
  function play() { pictures.length ? spin() : startQuiz(); }
  toy.onclick = play;
  let drag;
  toy.onpointerdown = e => { if(e.isPrimary) drag = {x:e.clientX,y:e.clientY}; };
  toy.onpointercancel = () => {drag=null;};
  toy.onpointerup = e => {
    if (drag && Math.abs(e.clientX-drag.x)>38 && Math.abs(e.clientY-drag.y)<40) play();
    drag = null;
  };
  // 振る操作は任意。数値を記録せず、このページが見えているときだけ判定する。
  const motion = $("motion");
  let sensing = false, lastShake = -1600;
  function shake(e) {
    if (busy || choosing || !sensing || document.hidden || document.querySelector("dialog[open]")) return;
    const a = e.accelerationIncludingGravity;
    if (a && Math.hypot(a.x,a.y,a.z)>23 && performance.now()-lastShake>1600) {
      lastShake = performance.now();
      play();
    }
  }
  function setMotion(enabled) {
    sensing = enabled;
    window.removeEventListener("devicemotion",shake);
    if (enabled) window.addEventListener("devicemotion",shake);
    motion.setAttribute("aria-pressed",String(enabled));
    motion.textContent = enabled ? "振る操作をオフにする" : "スマホを振って回す";
    $("motion-info").textContent = enabled ? "遊び方を閉じて、スマホをしっかり持って軽く振ってね。" : "振る操作はオフです。";
  }
  if (window.DeviceMotionEvent && navigator.maxTouchPoints>0 && isSecureContext) {
    $("motion-choice").hidden = false;
    motion.onclick = async () => {
      if (sensing) return setMotion(false);
      try {
        if (typeof DeviceMotionEvent.requestPermission === "function" &&
            await DeviceMotionEvent.requestPermission() !== "granted") throw new Error();
        setMotion(true);
      } catch {
        $("motion-info").textContent = "振る操作を利用できません。タップで遊べます。";
      }
    };
  }
  window.addEventListener("pagehide",()=>{
    generation++;
    choosing = false;
    endDrag();
    if (sensing) setMotion(false);
    for (const d of document.querySelectorAll("dialog[open]")) d.close();
    cleanupCard();
    clearPictures();
    toy.classList.remove("spinning");
    message("");
    setBusy(false);
  });

  // 招待リンクには枚数か3問診断の賞番号だけ。ひとことはカードと投稿文に限る。
  const destinations = {
    post:"https://twitter.com/intent/tweet?text=",
    threads:"https://www.threads.com/intent/post?text=",
    line:"https://line.me/R/share?text="
  };
  function resetSharing() {
    for (const id of Object.keys(destinations)) $(id).removeAttribute("href");
    $("story-help").hidden = true;
    $("copy-text").disabled = true;
  }
  function shareText(channel="post") {
    const {title,phrase,summary,link,kind} = award;
    const line = readyCard.note || phrase.replace("\n","");
    if (award.quiz!=null) {
      const hook = ["行きたいお店、保存して何軒くらい行けた？","次の旅行で、保存してたどこに行く？","推しのスクショ、何枚くらいある？"][Math.floor(award.quiz/9)];
      const invite = channel==="threads" ? hook : channel==="line" ? "同じ賞になるかな？ 3問だけ、やってみて！" : "写真なしで3問。あなたは何賞？ #あとでガチャ #とっとく";
      return [line,"私の保存グセは「"+title+"」",invite,link].join("\n");
    }
    const prize = summary ? "今年の「あとで」は「"+title+"」" : "あとでガチャのおためしで「"+title+"」";
    if (channel==="line") {
      const invite = friend && summary ? (friend.title===title ? "同じ賞だったよ！" : "今度は一緒に撮った写真でやってみる？") :
        "そっちは何賞？ 写真1枚でできるよ。";
      return [friend && summary ? "あとでガチャ「"+title+"」" : prize,line,invite,link].join("\n");
    }
    if (channel==="threads") {
      const question = {
        new:"写真フォルダに、保存した記憶がないものってある？",
        yes:"「いつか行こう」って保存した店、最後に行ったのはいつ？",
        done:"今年、保存しておいて一番よかったものって何？",
        demo:"みんな、撮ったスクショってあとから見返してる？"
      };
      return [line,prize,summary,"\n"+question[kind],"あとでガチャ｜とっとく",link].filter(Boolean).join("\n");
    }
    return [line,"",prize,summary,"あなたは何賞？ #あとでガチャ #とっとく",link].filter(x=>x!=null).join("\n");
  }
  // tools/gacha-qr.py で生成。画像からは回答を含まない共通の遊び場に戻る。
  const qrRows = [533652863,274017089,390930013,391302493,390812765,273654849,534074751,2071296,440905965,301792257,217267675,280302124,109790326,475775786,470432351,163628942,186929123,246601630,75817933,87260476,134216547,521998080,190465407,51736897,234331741,328833885,344864093,189794881,171472255];
  function drawQR(g,left,top,ink,paper) {
    const size = 6;
    g.fillStyle = paper;
    g.fillRect(left,top,37*size,37*size);
    g.fillStyle = ink;
    qrRows.forEach((row,y) => {
      for (let x=0; x<29; x++) if (row & (1<<x)) g.fillRect(left+(x+4)*size,top+(y+4)*size,size,size);
    });
  }
  // 描画に使う画像は同梱の公式リスだけ。写真・ファイル名・メタデータは渡さない。
  async function card(result,note,story=false) {
    const {title,phrase,counts} = result;
    let imageForCard = $(({new:"find-art",yes:"run-art"})[result.kind] || "stamp-art");
    // file: からの別画像でCanvasの書き出しが制限される場合は内蔵のハンコにする。
    if (imageForCard.src.startsWith("file:")) imageForCard = $("stamp-art");
    try { await imageForCard.decode(); }
    catch { imageForCard = $("stamp-art"); await imageForCard.decode(); }
    await document.fonts.ready;
    const c = document.createElement("canvas");
    c.width=1080; c.height=story ? 1920 : 1350;
    const g=c.getContext("2d"), cream="#F6EFE1", green="#1F4A3C", red="#F0644C";
    g.fillStyle=green;
    g.fillRect(0,0,c.width,c.height);
    const extra = story ? 1 : 0;
    g.translate(0,extra*216);
    g.lineWidth=4; g.strokeStyle=cream; g.strokeRect(32,32,1016,1286+extra*116);
    g.textAlign="center";
    const text=(s,x,y,size,font="Zen",max=940)=>{
      g.font=(font==="Zen"?"700 ":"")+size+"px "+font+", sans-serif";
      g.fillText(s,x,y,max);
    };
    g.fillStyle=cream;
    text(result.quiz!=null?"＼  2026  保存グセ診断  ／":counts?"＼  2026  あとでガチャ診断  ／":"＼  2026  あとでガチャ・おためし  ／",540,125,43);
    text(title,540,270,126,"Dela",927);
    g.translate(0,extra*36);
    const width=400;
    g.drawImage(imageForCard,300,310,width,width*imageForCard.naturalHeight/imageForCard.naturalWidth);
    g.save();
    g.translate(791,530); g.rotate(-.21);
    g.strokeStyle=g.fillStyle=red;
    for (const r of [81,68]) {
      g.lineWidth=r===81?8:3;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();
    }
    text("年末",0,-3,42,"Dela");
    text("認定",0,43,42,"Dela");
    g.restore();
    g.translate(0,extra*36);
    let lines=phrase.split("\n");
    if (note) {
      // 絵文字や結合文字もできる限り途中で切らず、実際の幅で改行する。
      g.font="700 58px Zen, sans-serif";
      const chars=typeof Intl.Segmenter==="function" ?
        Array.from(new Intl.Segmenter("ja").segment(note),part=>part.segment) : Array.from(note);
      const half=Math.ceil(chars.length/2);
      lines=g.measureText(note).width<=924 ? [note] : [chars.slice(0,half).join(""),chars.slice(half).join("")];
    }
    lines.forEach((line,i)=>text(line,540,(lines.length===1?787:749)+74*i,58,"Zen",918));
    g.translate(0,extra*24);
    g.beginPath();
    if (g.roundRect) g.roundRect(76,866,928,160,32);
    else g.rect(76,866,928,160);
    g.fill();
    g.fillStyle=green;
    if (counts) {
      ["忘れてた","覚えてた","もうやった"].forEach((label,i)=>{
        const x=232+308*i;
        text(label,x,925,40);
        text(String(counts[i]),x,998,68,"Dela");
      });
      g.fillRect(385,902,3,88);
      g.fillRect(693,902,3,88);
    } else {
      text(result.quiz!=null ? ["あの店、もう行った？","次はどこに行きたい？","推しの告知、覚えてる？"][Math.floor(result.quiz/9)] : "次は、あなたの写真で。",540,971,55,"Dela");
    }
    g.translate(0,extra*20);
    g.fillStyle=cream;
    g.textAlign="left";
    text("SNSの保存を整理するアプリ",82,1103,38,"Zen",645);
    text("とっとく",82,1197,88,"Dela",630);
    text("あなたもガチャを回してみる？",82,1270,41,"Zen",652);
    drawQR(g,780,1060,green,cream);
    try {
      return await new Promise((resolve,reject)=>c.toBlob(blob=>blob?resolve(blob):reject(),"image/png"));
    } finally {
      c.width=c.height=1;
    }
  }
  function prepareCard(defer=false) {
    clearTimeout(timer);
    const current = ++revision;
    const result = award;
    const note = $("comment").value.trim().replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,"")
      .replace(/[\ud800-\udfff]/gu,"");
    readyCard = null;
    $("share").disabled = $("story").disabled = $("download").disabled = true;
    resetSharing();
    $("fallback").hidden = true;
    $("notice").textContent = "";
    $("custom").querySelector("summary").textContent = note ? "ひとことを編集" : "ひとことを添える";
    const finish = async () => {
      const blob = await card(result,note).catch(()=>null);
      if (current!==revision) return;
      readyCard = {note,blob};
      if (cardURL) URL.revokeObjectURL(cardURL);
      cardURL = blob ? URL.createObjectURL(blob) : null;
      const alt = [result.title,result.summary,note || result.phrase].filter(Boolean).join("　");
      $("generated").alt = alt;
      if (blob) $("generated").src = cardURL;
      $("generated").hidden = !blob;
      $("plain-result").hidden = !!blob;
      $("plain-result").textContent = alt;
      $("download").disabled = !blob;
      $("share").disabled = false;
      $("save-hint").hidden = !blob;
      $("copy-text").disabled = false;
      for (const [id,url] of Object.entries(destinations)) {
        $(id).href = url + encodeURIComponent(shareText(id));
      }
      if (!blob) $("notice").textContent="画像を作れませんでした。文章だけでも共有できます。";
      // 共有ボタンから同期的に共有シートを開けるよう、縦長の方も先に用意する。
      if (!blob) return;
      const vertical = await card(result,note,true).catch(()=>null);
      if (current!==revision) return;
      readyCard.vertical = vertical;
      $("story").disabled = !vertical;
      $("story-save").disabled = !vertical;
      if (!vertical) $("notice").textContent="縦長画像を作れませんでした。「画像保存」で投稿用を使ってね。";
    };
    if (defer) timer=setTimeout(finish,140);
    else finish();
  }
  $("comment").oninput = () => {
    award.originalNote = $("comment").value;
    prepareCard(true);
  };
  $("quip").onclick = () => {
    const options = quips[award.kind], field = $("comment");
    field.value = options[options.indexOf(field.value)+1] || award.originalNote || "";
    prepareCard(true);
  };
  function fallback(text=shareText()) {
    $("out").value = text;
    $("fallback").hidden = false;
    win.scrollTop = 0;
    $("copy").focus({preventScroll:true});
  }
  $("back").onclick = () => {
    $("fallback").hidden = true;
    win.scrollTop = 0;
    $("share").focus({preventScroll:true});
  };
  async function share(story=false) {
    const chosen = readyCard;
    if (!chosen || (story && !chosen.vertical)) return;
    const button = $(story ? "story" : "share");
    $("story-help").hidden = !story;
    $("notice").textContent = "";
    if (navigator.share) {
      const payload = story ? {} : {text:shareText()};
      try {
        const image = story ? chosen.vertical : chosen.blob;
        if (image && window.File && navigator.canShare) {
          const files = [new File([image],story?"atode-2026-story.png":"atode-2026.png",{type:"image/png"})];
          if (navigator.canShare({files})) payload.files=files;
        }
        if (story && !payload.files) return saveImage(true);
        button.disabled = true;
        await navigator.share(payload);
        return;
      } catch (e) {
        if (e.name==="AbortError") return;
      } finally {
        if (chosen===readyCard) button.disabled = false;
      }
    }
    if (!win.open || chosen!==readyCard) return;
    if (story) saveImage(true);
    else fallback();
  }
  function saveImage(story) {
    const chosen = readyCard;
    const blob = story ? chosen?.vertical : chosen?.blob;
    if (!blob || !win.open) return;
    try {
      const a = document.createElement("a");
      a.href=URL.createObjectURL(blob);
      a.download=story?"atode-2026-story.png":"atode-2026.png";
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),45000);
      $("notice").textContent = story ? "ストーリーズ用の画像です。保存したらInstagramで選んでね。" :
        "保存した画像は、投稿画面で添付できます。";
    } catch {
      $("notice").textContent="カードを長押しして保存してね。";
    }
  }
  $("share").onclick=()=>share();
  $("download").onclick=()=>saveImage(false);
  $("story").onclick=()=>share(true);
  $("story-save").onclick=()=>saveImage(true);
  async function copyResult(onlyLink) {
    const current = award;
    if (!current || (!onlyLink && !readyCard)) return;
    const text = onlyLink ? current.link : shareText();
    try {
      await navigator.clipboard.writeText(text);
      if (award===current) $("notice").textContent = onlyLink ? "リンクをコピーしました。" : "投稿文をコピーしました。";
    } catch {
      if (award!==current) return;
      fallback(text);
      $("out").focus(); $("out").select();
      $("notice").textContent="選択中の部分をコピーしてね。";
    }
  }
  for (const id of ["copy-link","link-only","story-link"]) $(id).onclick=()=>copyResult(true);
  for (const id of ["copy","copy-text"]) $(id).onclick=()=>copyResult(false);
})();
