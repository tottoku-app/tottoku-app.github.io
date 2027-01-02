'use strict';
(() => {
  const days=[0,31,59,90,120,151,181,212,243,273,304,334];
  function ordinal(md){
    const [m,d]=md.split('-').map(Number);
    return days[m-1]+d;
  }
  // Compare month/day on the same non-leap calendar as the reference vectors.
  function see(place,from,to){
    const a=ordinal(from), b=ordinal(to);
    return place.first.map((first,i)=>{
      if(!first || !place.full[i]) return null;
      const peak=ordinal(place.full[i]);
      if(b>=peak && a<=peak+7) return 'full';
      return b>=ordinal(first) && a<peak ? 'open' : 'none';
    });
  }
  function dates(x,y,year){
    const valid=s=>typeof s==='string' && /^\d{4}-\d\d-\d\d$/.test(s)
      && [year,year+1].includes(Number(s.slice(0,4))) && Number.isFinite(Date.parse(s))
      && new Date(s).toISOString().slice(0,10)===s;
    if(!valid(x)||!valid(y)) return null;
    const [from,to]=[x,y].sort();
    return Date.parse(to)-Date.parse(from)<60*86400000 ? [from,to] : null;
  }
  if(typeof document==='undefined'){module.exports={see,dates};return}
  const $=id=>document.getElementById(id);
  const {years,data,t}=JSON.parse($('records').textContent);
  const lang=document.documentElement.lang;
  const now=new Date(), year=now.getFullYear();
  const format=options=>new Intl.DateTimeFormat(lang,{calendar:'gregory',timeZone:'UTC',...options});
  const short=format({month:lang==='ja'?'numeric':'short',day:'numeric'});
  const long=format({year:'numeric',month:'short',day:'numeric'});
  const labels={full:t.peak,open:t.open,none:t.none,null:t.missing};
  const el=(tag,text,cls)=>{
    const n=document.createElement(tag);
    if(text!=null)n.textContent=text;
    if(cls)n.className=cls;
    return n;
  };
  function row({place,states,full}){
    const n=states.filter(Boolean).length;
    const li=el('li'), name=el('div'), stats=el('div',null,'stats'), icons=el('div',null,'icons');
    name.append(el('h3',place.name));
    if(place.naha)name.append(el('small',t.naha));
    states.forEach((s,i)=>{
      const cell=el('span');
      const icon=document.querySelector(`[data-key="${s||'missing'}"]`).firstElementChild.cloneNode(true);
      cell.append(icon,el('small',years[i]),el('span',labels[s],'sr'));
      cell.title=years[i]+' · '+labels[s];
      icons.append(cell);
    });
    stats.append(el('strong',full+'/'+n),el('span',t.count.replace('{x}',full).replace('{n}',n)));
    li.append(name,stats,icons);
    return li;
  }
  function rank(from,to){
    // A valid cross-year trip can overlap only the January/February end of this dataset.
    const start=from.slice(0,4)===to.slice(0,4)?from.slice(5):'01-01';
    return data.map((place,i)=>{
      const states=see(place,start,to.slice(5));
      const count=type=>states.filter(x=>x===type).length;
      return {place,i,states,full:count('full'),open:count('open')};
    }).sort((a,b)=>b.full-a.full||b.open-a.open||a.i-b.i);
  }
  // 見られた回数だけを数える。入れた日付も、街も、だれかも送らない
  const counted=new Set();
  const robot=navigator.webdriver || /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent); // 検索の巡回や試験は数えない
  function source(){
    if(!document.referrer)return 'direct';
    let host;
    try{host=new URL(document.referrer).hostname}catch{return 'other'}
    if(host===location.hostname)return 'guide';
    if(/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(host))return 'x';
    if(/(^|\.)(line\.me|line-apps\.com)$/.test(host))return 'line';
    return /(^|\.)(google|bing|yahoo|duckduckgo|naver|daum|baidu|ecosia)\./.test(host)?'search':'other';
  }
  function count(name){
    if(location.hostname!=='tottoku-app.jp' || robot || counted.has(name))return;
    counted.add(name);
    fetch('https://ckdlguqmscqhveuoeljf.supabase.co/functions/v1/zairyo?from='+source()+'&n=sk_'+name+'_'+lang.toLowerCase(),
      {method:'POST',keepalive:true,credentials:'omit'}).then(r=>r.text()).catch(()=>{});
  }
  const TOP=8; // はじめに見せる街の数。東京・京都・大阪（data の 0〜2）は、順位にかかわらず入れる
  let current=null;
  // pin＝「いつ行く？」で選んだ街。結果のいちばん上に出す
  function render(pair,pin=-1){
    current=pair;
    $('limit').classList.remove('invalid');
    $('status').textContent='';
    $('status').classList.remove('show');
    $('copy').hidden=true;
    $('link').value='';
    $('list').replaceChildren();
    $('results').hidden=!pair;
    $('method').hidden=false;
    for(const btn of $('examples').children)btn.setAttribute('aria-pressed',String(!!pair && btn.value===pair.join('/')));
    if(!pair)return;
    const [from,to]=pair;
    const ja=s=>s.slice(5).split('-').map(Number).join('月')+'日';
    $('range').textContent=lang==='ja' ? from.slice(0,4)+'年'+ja(from)+'〜'+(from.slice(0,4)===to.slice(0,4)?'':to.slice(0,4)+'年')+ja(to)
      : long.formatRange(new Date(from),new Date(to));
    const season=from.slice(5,7)<='05'||to.slice(5,7)<='05';
    $('season').hidden=season;
    $('matches').hidden=!season;
    if(!season){$('status').textContent=t.season;return}
    $('method').hidden=true;
    $('warning').textContent=t.warn.replace('{year}',to.slice(0,4));
    const ranked=rank(from,to);
    if(pin>=0)ranked.unshift(...ranked.splice(ranked.findIndex(x=>x.i===pin),1));
    $('list').append(...ranked.map(row));
    const show=new Set([0,1,2,ranked[0].i]);
    for(const {i} of ranked)if(show.size<TOP)show.add(i);
    [...$('list').children].forEach((li,i)=>{li.hidden=!show.has(ranked[i].i)});
    $('more').hidden=false;
    $('status').textContent=$('range').textContent+' · '+ranked[0].place.name+' · '+$('list').querySelector('.stats span').textContent;
  }
  function set(pair,pin){
    [$('from').value,$('to').value]=pair||['',''];
    render(pair,pin);
  }
  $('more').onclick=()=>{
    const rest=[...$('list').children].filter(li=>li.hidden);
    for(const li of rest)li.hidden=false;
    $('more').hidden=true;
    rest[0].tabIndex=-1;
    rest[0].focus({preventScroll:true});
  };
  function clearQuery(){
    if(location.search)history.replaceState(null,'',location.pathname+location.hash);
  }
  for(const field of [$('from'),$('to')]){
    field.min=year+'-01-01';
    field.max=(year+1)+'-12-31';
    field.addEventListener('input',()=>{
      clearQuery();
      render(dates($('from').value,$('to').value,year));
      if(current)count('dates');
    });
    field.addEventListener('change',()=>{
      const pair=dates($('from').value,$('to').value,year);
      if(pair)set(pair);
      else {
        render(null);
        $('limit').classList.toggle('invalid',Boolean($('from').value && $('to').value));
      }
    });
  }
  // Keep partial keyboard input editable. Clear invalid ranges once both dates lose focus.
  document.querySelector('.dates').addEventListener('focusout',e=>{
    if(e.currentTarget.contains(e.relatedTarget))return;
    const a=$('from'), b=$('to');
    if((a.value && !a.validity.valid)||(b.value && !b.validity.valid)||
       (a.value && b.value && !dates(a.value,b.value,year)))set(null);
  });
  const sampleYear=year+Number(now.getMonth()>4);
  for(const md of [['03-28','04-04'],['04-03','04-10'],['04-20','04-27']]){
    const pair=md.map(s=>sampleYear+'-'+s);
    const samples=pair.map(s=>new Date(s));
    const btn=el('button',lang==='ja' ? samples.map(d=>short.format(d)).join('〜') : short.formatRange(...samples));
    btn.value=pair.join('/');
    btn.onclick=()=>{clearQuery();set(pair);count('dates')};
    $('examples').append(btn);
  }
  for(const a of document.querySelectorAll('.weeks a'))a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const q=new URLSearchParams(a.search);
    clearQuery();
    set(['from','to'].map(k=>sampleYear+q.get(k).slice(4)),Number(a.dataset.city));
    count('dates');
    $('range').tabIndex=-1;
    $('range').focus({preventScroll:true});
    $('results').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  });
  $('limit').textContent=`${year}–${year+1} · ${ $('limit').textContent }`;
  $('share').onclick=async()=>{
    const pair=current;
    if(!pair)return;
    count('share');
    const url=new URL(location.pathname,location.origin);
    url.search=new URLSearchParams({from:pair[0],to:pair[1]});
    if(navigator.share){
      try{await navigator.share({text:document.querySelector('h1').textContent,url:url.href});return}
      catch(e){if(e.name==='AbortError')return}
    }
    try{await navigator.clipboard.writeText(url.href);if(current===pair){$('status').textContent=t.copied;$('status').classList.add('show')}}
    catch{
      if(current!==pair)return;
      $('copy').hidden=false;
      $('link').value=url.href;
      $('link').select();
    }
  };
  const q=new URLSearchParams(location.search);
  const initial=q.getAll('from').length===1 && q.getAll('to').length===1 && dates(q.get('from'),q.get('to'),year);
  set(initial||null);
  if(!initial)clearQuery();
  $('picker').hidden=false;
  for(const a of document.querySelectorAll('a[href*="apps.apple.com"]'))a.addEventListener('click',()=>count('store'));
  count('open');
  if(initial)count('link');
})();
