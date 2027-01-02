// 友だちのおさそいのページ。リンクの番号（c）を、アプリに渡すだけ。番号は、どこにも送らない・残さない
(() => {
  const code = new URLSearchParams(location.search).get("c") || "";
  const good = /^[a-z2-9]{10}$/.test(code);
  // iPhoneの上に出る、標準のアプリの案内。入れている人は、このおさそいのまま開く
  document.write('<meta name="apple-itunes-app" content="app-id=6839922621' + (good ? ", app-argument=https://tottoku-app.jp/app/f/?c=" + code : "") + '">');

  addEventListener("DOMContentLoaded", () => {
    const $ = id => document.getElementById(id);
    $("broken").hidden = good;
    const ua = navigator.userAgent, android = /Android/i.test(ua);
    if (!/iPhone|iPad|iPod/.test(ua) && !(/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
      $("bar").hidden = true;
      $("other").hidden = false;
      $("android").hidden = !android;
      $("why").textContent = android ? "Androidのアプリは準備中です。" : "iPhoneで、このリンクを開いてください。";
      return;
    }
    if (!good) return;
    const store = $("store"), open = $("open");
    open.href = "tottoku://friend?code=" + code;
    open.hidden = false;
    // ストアへ行って、もどってきたら、「開く」を大きくする
    let went = false;
    const back = () => {
      if (!went || document.visibilityState !== "visible") return;
      open.className = "main";
      store.className = "";
      $("bar").prepend(open);
    };
    store.addEventListener("click", () => { went = true; });
    document.addEventListener("visibilitychange", back);
    addEventListener("pageshow", back);
  });
})();
