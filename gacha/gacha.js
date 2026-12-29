"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const toy = $("toy"), picker = $("picker"), win = $("win");
  const shots = [...document.querySelectorAll(".shot")];
  const covers = shots.map(el => el.getAttribute("href"));
  const prompt = $("lead").textContent;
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
      ["発掘大賞", "過去の私から\n心当たりのない贈り物。"],
      ["二度ぼれ賞", "これいいな。保存しよ。\n……もうしてた。"]
    ],
    yes: [
      ["再会賞", "これこれ！\nこれを忘れないようにしてた。"],
      ["見る目あるで賞", "これ保存した日の私、\nなかなか趣味いいな。"],
      ["年内すべりこみ賞", "「いつか」って、\n今日でもいいのか。"]
    ],
    done: [
      ["有言実行賞", "見てる？ あの日の私。\nちゃんとやったよ。"],
      ["伏線回収賞", "あの日のスクショが、\n今年の思い出になりました。"],
      ["あとで卒業賞", "来年の私へ。\nこれはもう、やっといた。"]
    ]
  };
  const pick = a => a[Math.floor(Math.random()*a.length)];
  // ローカルで開いた場合も画像を書き出せるよう、公式のハンコ絵だけはHTMLに内包。
  const imageForCard = $("stamp-art");
  let pictures = [], bag = [], previous = null, active, busy = false, generation = 0;
  let award, cardURL, preparedCard, on = false, audio;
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
  const paste = $("paste");
  const supportsPaste = typeof navigator.clipboard?.read === "function";
  function refresh() {
    const count = pictures.length;
    $("choose").hidden = $("demo").hidden = !!count;
    $("again").hidden = $("manage").hidden = !count;
    paste.hidden = !supportsPaste || count >= limit;
    $("add").hidden = count < 2 || count >= limit;
    $("more").hidden = !count || count >= limit;
    $("again").querySelector("span").textContent = count===1 ? "写真を足して回す" : "ガチャを回す";
    $("lead").textContent = count ? count+"枚の写真が入っているよ。" : prompt;
    toy.setAttribute("aria-label", count ? "選んだ写真でガチャを回す" : "スクショを選んで回す");
    const drawn = pictures.filter(p => p.src);
    shots.forEach((el,i) => el.setAttribute("href",count ? drawn[shots.length-1-i]?.src || "main.png" : covers[i]));
  }
  refresh();
  function setBusy(value) {
    busy = value;
    [toy,paste,$("again"),$("choose"),$("demo"),$("add"),$("replace"),$("clear"),$("help")].forEach(b => b.disabled = value);
  }
  function clearPictures() {
    for (const p of pictures) if (p.src) URL.revokeObjectURL(p.src);
    pictures = []; bag = []; previous = active = null;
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
        if (current !== generation || files.length + pictures.length > limit) break;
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
  async function draw(current,files,add) {
    const fresh = files.map(f => ({file:f.slice(0,f.size,f.type)}));
    const pool = fresh.length ? fresh : pictures;
    let remaining = fresh.length ? fresh.slice() : bag;
    let failed = 0;
    while (true) {
      if (!remaining.length) remaining = pool.length ? pool.slice() : samples.map(([src,...result])=>({src,result}));
      const chosen = pick(previous && remaining.length>1 ? remaining.filter(p=>p.src !== previous) : remaining);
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
          failed++;
          if (!pool.length) break;
          continue;
        }
        chosen.src = src;
      }
      if (files.length) {
        if (!add || !pictures.length) clearPictures();
        pictures.push(...pool);
        bag.push(...remaining);
      } else bag = remaining;
      previous = chosen.src;
      if (failed) message(failed+"枚を開けなかったので、ほかの写真から引いたよ。");
      return chosen;
    }
    message(failed+"枚を開けませんでした。25MB以下の写真かスクショを選んでね。");
  }
  function cleanupCard() {
    if (cardURL) URL.revokeObjectURL(cardURL);
    cardURL = null;
    $("generated").removeAttribute("src");
    $("fallback").hidden = true;
    $("notice").textContent = "";
  }
  function showAward(answer) {
    cleanupCard();
    award = answer;
    // 共有シートはタップ直後に開けるよう、先に生成を始める。
    preparedCard = answer ? card().catch(()=>null) : null;
    $("award").hidden = $("result-actions").hidden = !answer;
    $("answers").hidden = !!answer;
    $("result-title").textContent = answer ? answer[0] : "これ、覚えてた？";
    $("phrase").textContent = answer ? answer[1] : "写真をタップして拡大";
    win.scrollTop = 0;
    if (win.open) $("result-title").focus({preventScroll:true});
  }
  $("answers").onclick = e => {
    const options = awards[e.target.dataset.feeling];
    if (options) { click(460); showAward(pick(options)); }
  };
  async function spin(files = [],add = false) {
    if (busy || $("guide").open || $("large").open || (win.open && !files.length)) return;
    const room = limit - (add ? pictures.length : 0);
    if (files.length > room) {
      message(room === limit ? "一度に選べるのは30枚までです。" :
        room ? "追加できるのはあと"+room+"枚です。" : "30枚入っています。写真を選び直してね。");
      return;
    }
    const current = ++generation;
    endDrag();
    setBusy(true);
    if (win.open) win.close();
    message("");
    $("lead").textContent = "ガチャガチャ……";
    toy.classList.add("spinning");
    if (on) {
      audio.resume().catch(()=>{});
      for (const delay of [0,110,210,316,470,630,850]) {
        if (reduced.matches && delay) break;
        setTimeout(()=>{if (current===generation) click(delay<600 ? 780 : 350);},delay);
      }
    }
    const animation = new Promise(resolve => setTimeout(resolve,reduced.matches ? 30 : 1050));
    const chosen = await draw(current,files,add);
    if (current !== generation) return;
    if (chosen) {
      active = chosen;
      $("drawn").src = active.src;
      await animation;
      if (current !== generation) return;
    }
    toy.classList.remove("spinning");
    refresh();
    setBusy(false);
    if (!chosen) return;
    $("caption").textContent = pictures.length ? "あなたの1枚" : "おためしの1枚";
    $("prize").classList.toggle("personal",!!pictures.length);
    $("own").hidden = !!pictures.length;
    $("next").textContent = pictures.length===1 ? "別の写真を選ぶ" : "もう一度引く";
    showAward(active.result);
    win.showModal();
    win.scrollTop = 0;
    $("result-title").focus({preventScroll:true});
  }
  win.onclose = () => {
    cleanupCard();
    if (!busy) toy.focus({preventScroll:true});
  };
  $("next").onclick = () => {
    if (pictures.length === 1) return choose(false);
    win.close();
    spin();
  };
  $("demo").onclick = () => spin();
  $("again").onclick = () => pictures.length===1 ? choose(true) : spin();
  toy.onclick = () => pictures.length ? spin() : choose(false);
  let drag;
  toy.onpointerdown = e => { if(e.isPrimary) drag = {x:e.clientX,y:e.clientY}; };
  toy.onpointercancel = () => {drag=null;};
  toy.onpointerup = e => {
    if (drag && Math.abs(e.clientX-drag.x)>38 && Math.abs(e.clientY-drag.y)<40) spin();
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
      spin();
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

  // 共有用の画像は公開素材と決まった文だけで描く。選択した写真の画素は渡さない。
  function shareText() {
    const address = location.hostname==="tottoku-app.jp" ? "\nhttps://tottoku-app.jp/gacha/" : "";
    return "今年のスクショ、私は「"+award[0]+"」でした。\n"+award[1].replace("\n","")+"\n\n#あとでガチャ #とっとく"+address;
  }
  async function card() {
    const [title, phrase] = award;
    await Promise.all([document.fonts.ready,imageForCard.decode()]);
    const c = document.createElement("canvas");
    c.width=1080; c.height=1350;
    const g=c.getContext("2d"), cream="#F6EFE1", green="#1F4A3C", red="#F0644C";
    g.fillStyle=green;
    g.fillRect(0,0,c.width,c.height);
    g.lineWidth=3; g.strokeStyle=cream; g.strokeRect(41,41,998,1268);
    g.textAlign="center";
    const text=(s,y,size,font,max=940)=>{
      g.font=size+"px "+font+", sans-serif";
      g.fillText(s,540,y,max);
    };
    g.fillStyle=cream;
    text("＼  2026  スクショ表彰式  ／",158,42,"Zen");
    text(title,324,108,"Dela");
    const ratio = imageForCard.naturalHeight/imageForCard.naturalWidth;
    g.drawImage(imageForCard,250,370,580,580*ratio);
    g.save();
    g.translate(838,714); g.rotate(-.22);
    g.strokeStyle=g.fillStyle=red;
    for (const r of [85,72]) {
      g.lineWidth=r===85?8:3;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();
    }
    g.font="44px Dela";g.fillText("年末",0,-4);g.fillText("認定",0,43);
    g.restore();
    phrase.split("\n").forEach((line,i)=>text(line,1000+76*i,54,"Zen"));
    text("あとでガチャ　｜　とっとく",1240,41,"Dela");
    return new Promise((resolve,reject)=>c.toBlob(blob=>blob?resolve(blob):reject(),"image/png"));
  }
  function fallback(blob) {
    cleanupCard();
    $("out").value = shareText();
    $("post").href = "https://twitter.com/intent/tweet?text="+encodeURIComponent(shareText());
    $("fallback").hidden = false;
    $("generated").hidden = $("save-hint").hidden = !blob;
    if (blob) {
      cardURL = URL.createObjectURL(blob);
      $("generated").src = cardURL;
    }
    win.scrollTop = 0;
    $("back").focus({preventScroll:true});
  }
  $("back").onclick = () => {
    cleanupCard();
    win.scrollTop = 0;
    $("share").focus({preventScroll:true});
  };
  async function exportResult(download) {
    const chosen = award;
    $("download").disabled = $("share").disabled = true;
    try {
      const blob = await preparedCard;
      if (!win.open || award !== chosen) return;
      const filename = "atode-2026.png";
      if (download && blob) {
        const a = document.createElement("a");
        a.href=URL.createObjectURL(blob);a.download=filename;
        document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(a.href),45000);
        fallback(blob);
        return;
      }
      if (!download && navigator.share) {
        const payload = {text:shareText()};
        if (blob && window.File && navigator.canShare) {
          const files = [new File([blob],filename,{type:"image/png"})];
          if (navigator.canShare({files})) payload.files=files;
        }
        try { await navigator.share(payload);return; }
        catch (e) { if(e.name==="AbortError") return; }
      }
      if (win.open && chosen===award) fallback(blob);
      if (!blob) $("notice").textContent="画像を作れませんでした。文章だけでも共有できます。";
    } finally { $("download").disabled = $("share").disabled = false; }
  }
  $("share").onclick=()=>exportResult(false);
  $("download").onclick=()=>exportResult(true);
  $("copy").onclick=async()=>{
    try {
      await navigator.clipboard.writeText(shareText());
      $("notice").textContent="コピーしました。";
    } catch {
      $("out").focus(); $("out").select();
      $("notice").textContent="選んだ文章をコピーしてね。";
    }
  };
})();
