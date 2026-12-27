"use strict";
const $=key=>document.getElementById(key);
const copy={
 ja:["旅のしおり","まとめて整理","一緒に、旅の続きを。","保存を無料で仕分けよう","予定を並べ替え、行った場所に印をつけよう。選んだ行だけコピーして、元のトークに返信できます。自動同期はしません。","タイトルや説明をもとに仮分類します。リンク先は開きません。分類は自分で直せます。","端末内だけで処理します。外部送信なし。","1行に1件。届いたしおりもそのまま貼れます。","編集を始める","見本を試す","1〜21件の短い予定を入力してください。URL・連絡先は入れられません。","1〜100件、各500文字まで。","行を追加","行った","共有に含める","上へ","下へ","削除","日目","旅の記録","件を訪問。残りは次の旅へ。","共有する行だけを確認。名前・非公開情報を含めないでください。","選択分をコピー","コピーしました。トークに貼り付けてください。","枠内の文字を選んでコピーしてください。","すべて消す","アプリでできることを見る","行く|作る|買う|観る|知る|贈る|やる|未分類","選んだ行を分類順にまとめました","編集内容を消して切り替えますか？","1日目 京都の喫茶店\n2日目 奈良公園","トマトのレシピ\n京都のカフェ\n好きな映画","行った場所","次の旅","件"],
 en:["Trip","Organize","Plan your trip together","Sort your saves for free","Reorder stops and mark visits. Copy selected stops back into your chat. Edits don’t sync automatically.","We suggest groups from your text. Edit any group. We won’t open links.","Processed on this device only.","Paste your itinerary or enter one item per line.","Start editing","Try a sample","Enter 1–21 short stops without links or contact details.","Enter 1–100 items, up to 500 characters each.","Add a row","Visited","Include","Move up","Move down","Remove","Day","Trip recap"," visited. Keep the rest for next time.","Check the selected text. Leave out names and private details.","Copy selection","Copied. Paste it into your chat.","Select and copy the text above.","Clear all","See Tottoku on the App Store","Places|Recipes|Shopping|Watch|Learn|Gifts|To do|Other","Your picks by group","Discard current edits?","Day 1 Kyoto café\nDay 2 Nara Park","Tomato recipe\nKyoto café\nFavorite film","Visited","Next trip"," items"],
 zh:["旅行手冊","批次整理","一起安排下一站","免費整理收藏","調整順序，標記去過的地方。複製勾選的行程貼回聊天室。編輯不會自動同步。","依照文字建議分類，可以手動修改。不會開啟連結。","只在這台裝置上處理。","貼上行程或每行輸入一項。","開始編輯","試用範例","請輸入 1 至 21 個簡短行程，不要包含網址或聯絡資訊。","請輸入 1 至 100 項，每項不超過 500 字。","新增一項","去過了","加入分享","上移","下移","移除","第","旅行回顧"," 個地點已造訪。其他留給下次旅行。","請確認分享內容，不要包含姓名或私人資訊。","複製所選項目","已複製，請貼回聊天室。","請選取上方文字並複製。","全部清除","前往 App Store","地點|食譜|購物|影音|知識|禮物|待辦|未分類","依分類整理的項目","要捨棄編輯內容嗎？","第1天 京都咖啡店\n第2天 奈良公園","番茄食譜\n京都咖啡店\n電影","去過的地方","下次旅行"," 項"],
 ko:["여행 일정","한 번에 정리","함께 짜는 여행 일정","저장 목록 무료 정리","순서를 바꾸고 가 본 곳을 표시하세요. 선택한 일정만 복사해 대화방에 붙여 넣으세요. 자동 동기화되지 않아요.","입력한 글에 따라 분류해요. 직접 수정할 수 있고 링크는 열지 않아요.","이 기기에서만 처리해요.","일정을 붙여 넣거나 한 줄에 하나씩 입력하세요.","편집 시작","예시 보기","링크와 연락처 없이 짧은 일정 1~21개를 입력하세요.","한 항목당 500자 이내로 1~100개를 입력하세요.","항목 추가","가 본 곳","공유할 항목","위로","아래로","삭제","일차","여행 기록","곳을 다녀왔어요. 나머지는 다음 여행에 가 보세요.","공유할 글을 확인하세요. 이름과 개인 정보는 빼 주세요.","선택 항목 복사","복사했어요. 대화방에 붙여 넣으세요.","위의 글을 선택해 복사하세요.","모두 지우기","App Store에서 보기","장소|레시피|쇼핑|영상|지식|선물|할 일|기타","선택한 항목을 분류했어요","편집한 내용을 지울까요?","1일차 교토 카페\n2일차 나라 공원","토마토 레시피\n교토 카페\n영화","가 본 곳","다음 여행","개"]
};
let lang=navigator.language.slice(0,2);
if(!Object.hasOwn(copy,lang))lang="en";
let sort=new URLSearchParams(location.search).get("mode")==="sort",rows=[];
const c=i=>copy[lang][i];
const group=t=>{const n=[/レシピ|材料|recipe|食譜|레시피/i,/ホテル|カフェ|駅|喫茶|旅行|café|cafe|hotel|park|公園|咖啡|카페|여행/i,/商品|円|通販|shop|購物|쇼핑|amazon\.|rakuten\./i,/配信|番組|映画|映画館|film|movie|youtube\.|電影|영화/i,/学ぶ|解説|記事|learn|tutorial|教學|학습/i,/ギフト|贈|gift|禮物|선물/i,/予定|練習|todo|workout|待辦|할 일/i].findIndex(re=>re.test(t));return [1,0,2,3,4,5,6][n]??7;};
const header="とっとくで選んだプラン";
const unsafe=t=>/(https?:|www\.|@|\/{2}|[\u0000-\u001f\u007f\u2028\u2029\u202a-\u202e\u2066-\u2069])/i.test(t);
const day=n=>lang==="ja"||lang==="ko"?n+c(18):lang==="zh"?"第"+n+"天":"Day "+n;
function read(text){
  let input=text.split(/\r?\n/).map(t=>t.trim()).filter(Boolean);
  if(!sort&&input[0]===header)input=input.filter(t=>t.startsWith("・")).map(t=>t.slice(1).trim());
  if(input.length<1||input.length>(sort?100:21)||input.some(t=>!t||t.length>(sort?500:100)||!sort&&unsafe(t)))return [];
  return input.map(t=>{
    const m=!sort&&t.match(/^(?:Day\s*|第)?([1-7])(?:日目|天|일차)?\s+(.+)$/i);
    return {text:m?m[2]:t,n:sort?group(t):m?+m[1]:1,done:false,include:false};
  });
}
function preview(){
  const picked=rows.filter(r=>r.include);
  $("message").textContent="";
  const bad=picked.some(r=>!r.text.trim()||!sort&&(unsafe(r.text)||("7日目 "+r.text).length>100));
  $("recap").textContent=sort?c(28):c(19)+" · "+rows.filter(r=>r.done).length+c(20);
  $("trail").replaceChildren();
  if(!sort)for(const visited of [true,false]){
    const picks=rows.filter(r=>r.done===visited&&r.text.trim()).map(r=>r.text);
    if(picks.length){const p=document.createElement("p");p.textContent=c(visited?32:33)+"　"+picks.join(" / ");$("trail").append(p);}
  }
  $("status").textContent=bad?c(sort?11:10):rows.length+c(34);
  const payload=sort?picked.sort((a,b)=>a.n-b.n).map(r=>c(27).split("|")[r.n]+"　"+r.text):
    [header,...picked.map(r=>"・"+r.n+"日目 "+r.text.trim()),"https://tottoku-app.jp/relay/"];
  $("result").value=bad||!picked.length?"":payload.join("\n");
  $("copy").disabled=!$("result").value;
  $("add").disabled=rows.length>=(sort?100:21);
}
function draw(){
  const root=$("items");root.replaceChildren();
  $("editor").hidden=!rows.length;
  $("raw").hidden=$("start").hidden=$("hint").hidden=$("example").hidden=!!rows.length;
  rows.forEach((r,i)=>{
    const card=document.createElement("article"),line=document.createElement("div");
    const el=(tag,parent=card)=>parent.appendChild(document.createElement(tag));
    const text=el("input");text.type="text";text.value=r.text;text.maxLength=sort?500:100;text.autocomplete="off";text.spellcheck=false;
    text.setAttribute("aria-label",String(i+1));text.oninput=()=>{r.text=text.value;r.include=false;box.checked=false;preview();};
    card.append(line);
    const select=el("select",line);
    (sort?c(27).split("|"):Array.from({length:7},(_,i)=>day(i+1))).forEach((s,j)=>select.add(new Option(s,String(sort?j:j+1))));
    select.value=String(r.n);select.onchange=()=>{r.n=+select.value;preview();};
    const check=(k,label)=>{const l=el("label",line),e=el("input",l);e.type="checkbox";e.checked=r[k];l.append(label);e.onchange=()=>{r[k]=e.checked;preview();};return e;};
    if(!sort)check("done",c(13));
    const box=check("include",c(14));
    const btn=(label,click)=>{const e=el("button",line);e.textContent=label;e.onclick=()=>{click();draw();};};
    if(i)btn(c(15),()=>rows.splice(i-1,0,...rows.splice(i,1)));
    if(i+1<rows.length)btn(c(16),()=>rows.splice(i+1,0,...rows.splice(i,1)));
    btn(c(17),()=>rows.splice(i,1));
    root.append(card);
  });
  preview();if(!rows.length)$("status").textContent="";
}
function paint(){
  document.documentElement.lang=lang==="zh"?"zh-Hant":lang;
  document.title="とっとく · "+c(sort?1:0);
  $("lang").value=lang;
  const [save,restore]={ja:["このブラウザに下書きを保存","下書きに戻す"],en:["Save draft in this browser","Restore draft"],zh:["在此瀏覽器儲存草稿","還原草稿"],ko:["이 브라우저에 저장","초안 복원"]}[lang];
  $("save").textContent=save;$("reload").textContent=restore;
  $("clear").parentNode.prepend($("reload"));
  for(const [key,n] of Object.entries({trip:0,sort:1,title:sort?3:2,explain:sort?5:4,hint:7,start:8,example:9,add:12,note:21,copy:22,clear:25,store:26}))$(key).textContent=c(n);
  $("explain").textContent+=" "+c(6);
  for(const id of ["sort","trip"])$(id).setAttribute("aria-pressed",String(sort===(id==="sort")));
  draw();
}
$("lang").onchange=e=>{lang=e.target.value;paint();};
$("start").onclick=()=>{rows=read($("raw").value);if(rows.length){$("raw").value="";draw();}else $("status").textContent=c(sort?11:10);};
$("example").onclick=()=>{if(!$("raw").value.trim()){$("raw").value=c(sort?31:30);$("start").click();}};
$("add").onclick=()=>{rows.push({text:"",n:sort?7:rows.at(-1)?.n||1,include:false,done:false});draw();$("items").lastElementChild.firstChild.focus();};
const draftKey=()=>"tottoku.draft.1."+(sort?"sort":"trip");
const resultText=(ok)=>({ja:ok?"このブラウザに保存しました":"下書きがないか、保存領域を利用できません",en:ok?"Saved in this browser":"No draft or storage unavailable",zh:ok?"已儲存":"沒有草稿或無法使用儲存空間",ko:ok?"저장했습니다":"저장된 초안이 없거나 저장할 수 없어요"})[lang];
$("save").onclick=()=>{
  try{localStorage.setItem(draftKey(),JSON.stringify(rows.map(r=>({...r,include:false}))));$("status").textContent=resultText(true);}
  catch{$("status").textContent=resultText(false);}
};
$("reload").onclick=()=>{
  try{
    const data=JSON.parse(localStorage.getItem(draftKey()));
    if(!Array.isArray(data)||!data.length||data.length>(sort?100:21)||!data.every(r=>typeof r?.text==="string"&&r.text.length<=(sort?500:100)&&Number.isInteger(r.n)&&r.n>=(sort?0:1)&&r.n<=7))throw Error();
    if((rows.length||$("raw").value)&&!confirm(c(29)))return;
    rows=data.map(r=>({...r,include:false}));$("raw").value="";draw();
  }catch{$("status").textContent=resultText(false);}
};
function clear(mode,erase=false){if((erase||rows.length||$("raw").value)&&!confirm(c(29)))return;if(erase)try{localStorage.removeItem(draftKey());}catch{$("status").textContent=resultText(false);return;}rows=[];$("raw").value="";sort=mode;paint();}
$("trip").onclick=()=>clear(false);$("sort").onclick=()=>clear(true);$("clear").onclick=()=>clear(sort,true);
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText($("result").value);$("message").textContent=c(23);}
  catch{$("result").focus();$("result").select();$("message").textContent=c(24);}};
paint();
